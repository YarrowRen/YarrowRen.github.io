import { readImage, recolor } from "./assets";
import data from "./living-data.json";
import type { Theme, WorldManifest } from "./types";

const scenery = [
  ...Object.keys(data.props).map(id => "props/" + id),
  ...[...new Set(Object.values(data.liveries))].map(id => "props/bus-" + id),
  ...Object.keys(data.sky).map(id => "sky/" + id),
];

export class LivingArt {
  static readonly sceneryCount = scenery.length;
  private images = new Map<
    string,
    { light: HTMLImageElement; dark?: HTMLCanvasElement }
  >();
  private pending = new Map<string, Promise<HTMLImageElement>>();
  private lazyFailed = new Set<string>();

  constructor(
    private root: URL,
    private manifest: WorldManifest,
    private signal: AbortSignal,
    private onError: (error: unknown) => void
  ) {}

  private url(path: string) {
    return new URL("../" + path, this.root).href;
  }

  private load(path: string) {
    const art = this.images.get(path);
    if (art) return Promise.resolve(art.light);
    let pending = this.pending.get(path);
    if (!pending) {
      pending = readImage(this.url(path + ".png"), this.signal)
        .then(light => {
          this.images.set(path, { light });
          return light;
        })
        .finally(() => this.pending.delete(path));
      this.pending.set(path, pending);
    }
    return pending;
  }

  preloadAll(track: (job: Promise<HTMLImageElement>) => Promise<unknown>) {
    return Promise.allSettled(scenery.map(path => track(this.load(path))));
  }

  preloadPortrait(id: string) {
    return this.load("portraits/" + id);
  }

  portrait(id: string) {
    const path = "portraits/" + id;
    return this.images.get(path)?.light ?? this.url(path + ".png");
  }

  get(path: string, theme: Theme) {
    const art = this.images.get(path);
    if (!art) {
      if (!this.pending.has(path) && !this.lazyFailed.has(path) && !this.signal.aborted) {
        void this.load(path).catch(error => {
          this.lazyFailed.add(path);
          if (!this.signal.aborted) this.onError(error);
        });
      }
      return;
    }
    if (theme === "dark") {
      const remap = this.manifest.themes.dark.remap;
      if (remap) art.dark ??= recolor(art.light, this.manifest.palette, remap);
      return art.dark ?? art.light;
    }
    return art.light;
  }
}
