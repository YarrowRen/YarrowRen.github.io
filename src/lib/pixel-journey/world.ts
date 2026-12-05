import {
  assetDirectory,
  clamp,
  readImage,
  recolor,
  smooth,
  wrap,
} from "./assets";
import type {
  JourneyBundle,
  LayerId,
  SegmentConfig,
  Theme,
  WorldManifest,
} from "./types";

interface LayerAsset {
  light: HTMLImageElement;
  dark?: HTMLCanvasElement;
}

export interface Piece {
  config: SegmentConfig;
  sources: Record<LayerId, string>;
  start: number;
  end: number;
  connector: boolean;
}
export interface ZoneBlend {
  from: Piece;
  to: Piece;
  active: Piece;
  progress: number;
}

export class WorldAssembler {
  readonly width: number;
  readonly segments: Piece[];
  readonly joints: { center: number; from: Piece; to: Piece; piece: Piece }[];
  artVersion = 0;
  private readonly loaded = new Map<string, LayerAsset>();
  private readonly pending = new Map<string, Promise<void>>();

  private constructor(
    readonly manifest: WorldManifest,
    readonly pieces: Piece[]
  ) {
    this.width = pieces.at(-1)!.end;
    this.segments = pieces.filter(piece => !piece.connector);
    this.joints = this.segments.map((from, index) => {
      const piece = pieces[index * 2 + 1];
      const to = this.segments[(index + 1) % this.segments.length];
      return { center: (piece.start + piece.end) / 2, from, to, piece };
    });
  }

  static create(base: URL, bundle: JourneyBundle) {
    const manifest = bundle.world;
    if (
      manifest.version !== 2 ||
      !manifest.route.length ||
      manifest.virtualHeight !== 160 ||
      manifest.groundY !== 140
    ) {
      throw new Error("旅途清单的版本或世界尺寸不符合 v2 契约");
    }

    function describe(id: string, connector: boolean) {
      const folder = assetDirectory(
        base,
        connector ? "connectors" : "segments",
        id
      );
      const config = (connector ? bundle.connectors : bundle.segments)[id];
      if (
        !config ||
        config.id !== id ||
        !Number.isInteger(config.width) ||
        config.width <= 0 ||
        config.width % 16 ||
        config.groundY !== manifest.groundY ||
        (connector
          ? config.width !== manifest.seam.connectorWidth
          : !config.edgeLeft || !config.edgeRight)
      ) {
        throw new Error("场景尺寸或边缘锚点不符 " + id);
      }
      const sources = Object.fromEntries(
        (Object.keys(manifest.layers) as LayerId[]).map(layer => {
          const file = config.layers[layer];
          if (!file) throw new Error("场景缺少图层 " + id + "/" + layer);
          return [layer, new URL(file, folder).href];
        })
      ) as Piece["sources"];
      return { config, sources, connector };
    }

    const cities = manifest.route.map(id => describe(id, false));
    const connectors = cities.map(({ config }, index) => {
      const closing = index === cities.length - 1;
      const next = cities[(index + 1) % cities.length].config;
      return (
        manifest.connectors.rules.find(
          rule =>
            (rule.closing === undefined || rule.closing === closing) &&
            (!rule.from || rule.from === config.edgeRight) &&
            (!rule.to || rule.to === next.edgeLeft)
        )?.id ?? manifest.connectors.fallback
      );
    });
    const ordered = cities.flatMap((city, index) => [
      city,
      describe(connectors[index], true),
    ]);
    let offset = 0;
    return new WorldAssembler(
      manifest,
      ordered.map(asset => {
        const start = offset;
        offset += asset.config.width;
        return { ...asset, start, end: offset };
      })
    );
  }

  async loadArt(piece: Piece, signal: AbortSignal, theme?: Theme) {
    await Promise.all(
      (Object.keys(piece.sources) as LayerId[])
        .filter(layer => theme !== "light" || !this.manifest.layers[layer].nightOnly)
        .map(layer => this.loadLayer(piece, layer, signal))
    );
  }

  arrivalLayers(first: Piece) {
    const ordered = [first, ...this.pieces.filter(piece => piece !== first)];
    const unique = new Map<string, { piece: Piece; layer: LayerId }>();
    for (const piece of ordered) {
      for (const layer of Object.keys(piece.sources) as LayerId[]) {
        const source = piece.sources[layer];
        if (!unique.has(source)) unique.set(source, { piece, layer });
      }
    }
    return [...unique.values()];
  }

  loadLayer(piece: Piece, layer: LayerId, signal: AbortSignal) {
    const source = piece.sources[layer];
    if (this.loaded.has(source)) return Promise.resolve();
    let pending = this.pending.get(source);
    if (!pending) {
      pending = readImage(source, signal)
        .then(light => {
          if (
            light.naturalWidth !== piece.config.width ||
            light.naturalHeight !== this.manifest.virtualHeight
          )
            throw new Error("场景图层尺寸不符 " + piece.config.id + "/" + layer);
          this.loaded.set(source, { light });
          this.artVersion++;
        })
        .finally(() => this.pending.delete(source));
      this.pending.set(source, pending);
    }
    return pending;
  }

  readyFor(piece: Piece, theme: Theme) {
    return (Object.keys(piece.sources) as LayerId[]).every(layer =>
      (theme === "light" && this.manifest.layers[layer].nightOnly) ||
      this.loaded.has(piece.sources[layer])
    );
  }

  artFor(piece: Piece, layer: LayerId, theme: Theme) {
    const art = this.loaded.get(piece.sources[layer]);
    if (!art) return;
    const remap = this.manifest.themes.dark.remap;
    if (theme === "dark" && remap && !this.manifest.layers[layer].nightOnly)
      return (art.dark ??= recolor(art.light, this.manifest.palette, remap));
    return art.light;
  }

  private at(x: number) {
    const position = wrap(x, this.width);
    return this.pieces.find(
      ({ start, end }) => position >= start && position < end
    )!;
  }

  floorAt(x: number) {
    const position = wrap(x, this.width);
    const { start, config } = this.at(position);
    const step = config.raisedPaving?.find(
      ({ startX, endX }) =>
        position >= start + startX && position < start + endX
    );
    return this.manifest.groundY - (step?.rise ?? 0);
  }

  zoneAt(x: number): ZoneBlend {
    const size = this.manifest.seam.blendDistance;
    const position = wrap(x, this.width);
    for (const { center, from, to } of this.joints) {
      const difference =
        wrap(position - center + this.width / 2, this.width) - this.width / 2;
      if (Math.abs(difference) > size) continue;
      const progress = smooth(clamp((difference + size) / (2 * size), 0, 1));
      return { from, to, active: progress < 0.5 ? from : to, progress };
    }
    const active = this.at(position);
    return { from: active, to: active, active, progress: 0 };
  }

  parallaxLag(x: number) {
    const position = wrap(x, this.width);
    const piece = this.at(position);
    if (piece.connector) return 0;
    const local = position - piece.start;
    const focus = piece.config.reviewX ?? piece.config.width * 0.5;
    // Local parallax converges at the edges so far art stays in its own city.
    // The sine window and its first derivative are zero at both seams.
    return (
      (local - focus) * Math.sin((Math.PI * local) / piece.config.width) ** 2
    );
  }
}
