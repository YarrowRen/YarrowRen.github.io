import { clamp, pick, wrap } from "./assets";
import type { Player } from "./player";
import type { Character, LayerId, Theme } from "./types";
import type { WeatherSystem } from "./weather";
import type { WorldAssembler, ZoneBlend } from "./world";

const pixelDensity = 2;

export interface View {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  scale: number;
  top: number;
  skyRows: number;
  cameraX: number;
  anchor: number;
  reduced: boolean;
}

function channels(hex: string) {
  const rgb = Number.parseInt(hex.slice(1), 16);
  return [rgb >> 16, (rgb >> 8) & 255, rgb & 255];
}

function skyTint(
  base: string,
  a: string,
  weightA: number,
  b: string,
  weightB: number
) {
  const first = channels(a);
  const second = channels(b);
  const rgb = channels(base).map((channel, i) =>
    Math.round(
      channel * (1 - weightA - weightB) +
        first[i] * weightA +
        second[i] * weightB
    )
  );
  return "#" + rgb.map(value => value.toString(16).padStart(2, "0")).join("");
}

const moon = [
  ".....ccccc.....",
  "...ccccccccc...",
  "..ccchccccccc..",
  ".ccchhhhccwccc.",
  ".ccchhccccwwcc.",
  "ccccchhccccwccc",
  "cccchhhcccccccc",
  "ccccccchhcccccc",
  "ccchcccchhccccc",
  "cchhccccccccgcc",
  ".ccchccccccggc.",
  ".cccchccccgggc.",
  "..cccccccggg...",
  "...ccccccgg....",
  ".....ccccc.....",
];
const skyRandom = pick(9217);
const skyStars = Array.from({ length: 170 }, () => [skyRandom(), skyRandom(), skyRandom()]);

export class Scene {
  private readonly context: CanvasRenderingContext2D;
  private readonly layerIds: LayerId[];
  private anchor = 0;
  private scale = 1;
  private top = 0;
  private viewportWidth = 0;
  private viewportHeight = 0;
  private logicalWidth = 1;
  private logicalHeight = 160;
  private skyRows = 0;
  private skyColorRows?: { from: ZoneBlend["from"]; to: ZoneBlend["to"]; theme: Theme; progress: number; colors: string[]; extension: string };
  private readonly terrain = document.createElement("canvas");
  private terrainContext?: CanvasRenderingContext2D;
  private terrainKey = "";
  private readonly nearTerrain = document.createElement("canvas");
  private nearTerrainKey = "";
  private readonly paving = new Map<Theme, HTMLCanvasElement>();
  private readonly started = performance.now();

  constructor(
    private canvas: HTMLCanvasElement,
    private world: WorldAssembler,
    private panorama = false
  ) {
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("此浏览器无法打开 Canvas 2D");
    this.context = context;
    this.layerIds = Object.keys(world.manifest.layers) as LayerId[];
  }

  resize(width: number, height: number) {
    if (width === this.viewportWidth && height === this.viewportHeight)
      return false;
    this.viewportWidth = width;
    this.viewportHeight = height;
    const { virtualHeight, camera } = this.world.manifest;
    const preferred = width >= 1920 ? 4 : width >= 1200 ? 3 : 2;
    // A short viewport can step down an integer zoom before it would crop a landmark.
    this.scale = this.panorama
      ? clamp(Math.floor(height / virtualHeight), 1, preferred)
      : Math.max(camera.minimumScale, Math.ceil(height / virtualHeight));
    this.logicalWidth = Math.max(1, Math.ceil(width / this.scale));
    this.logicalHeight = this.panorama
      ? Math.max(virtualHeight, Math.ceil(height / this.scale))
      : virtualHeight;
    this.skyRows = this.panorama
      ? clamp(
          Math.round((height / this.scale) * (width < 768 ? 0.81 : 0.79)) -
            this.world.manifest.groundY,
          0,
          this.logicalHeight - virtualHeight
        )
      : 0;
    this.skyColorRows = undefined;
    this.terrainKey = this.nearTerrainKey = "";
    this.canvas.width = this.logicalWidth * pixelDensity;
    this.canvas.height = this.logicalHeight * pixelDensity;
    this.top = this.panorama
      ? 0
      : -Math.round(
          (Math.max(0, virtualHeight * this.scale - height) *
            camera.verticalCropBias) /
            this.scale
        ) * this.scale;
    this.canvas.style.width = this.logicalWidth * this.scale + "px";
    this.canvas.style.height = this.logicalHeight * this.scale + "px";
    this.canvas.style.top = this.top + "px";
    this.context.setTransform(pixelDensity, 0, 0, pixelDensity, 0, this.skyRows * pixelDensity);
    this.context.imageSmoothingEnabled = false;
    const anchor = this.panorama ? (width < 768 ? 0.48 : 0.46) : camera.anchor;
    this.anchor = Math.round(this.logicalWidth * anchor);
    return true;
  }

  view(player: Player, reduced: boolean): View {
    return {
      ctx: this.context,
      width: this.logicalWidth,
      height: this.world.manifest.virtualHeight,
      scale: this.scale,
      top: this.top,
      skyRows: this.skyRows,
      cameraX: player.travelX - this.anchor,
      anchor: this.anchor,
      reduced,
    };
  }

  geometry() {
    return { top: this.top, skyRows: this.skyRows, scale: this.scale, height: this.logicalHeight };
  }

  jumpClearance(character: Character) {
    return (
      Math.ceil(-this.top / this.scale) +
      character.config.frameHeight / (character.config.pixelDensity ?? 1) -
      character.config.footOffsetY +
      2
    );
  }

  screenPosition(player: Player, character: Character) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: rect.left + this.anchor * this.scale,
      y:
        rect.top +
        (player.y + this.skyRows -
          character.config.frameHeight / (2 * (character.config.pixelDensity ?? 1)) +
          character.config.footOffsetY) *
          this.scale,
    };
  }

  offsets(player: Player) {
    const lag = this.world.parallaxLag(player.travelX);
    return Object.fromEntries(
      this.layerIds.map(id => {
        const layer = this.world.manifest.layers[id];
        return [id, player.travelX - this.anchor - (1 - layer.parallax) * lag];
      })
    ) as Record<LayerId, number>;
  }

  visiblePieces(player: Player) {
    const positions = Object.values(this.offsets(player)).map(Math.round);
    const left = Math.min(...positions);
    const right = Math.max(...positions) + this.logicalWidth;
    const { width } = this.world;
    return this.world.pieces.filter(({ start, end }) => {
      const cycle = Math.floor((left - end) / width) + 1;
      return start + cycle * width < right;
    });
  }

  private layer(context: CanvasRenderingContext2D, id: LayerId, offset: number, theme: Theme) {
    const left = Math.round(offset);
    const right = left + this.logicalWidth;
    const { width, pieces } = this.world;
    for (
      let base = Math.floor(left / width) * width;
      base < right;
      base += width
    ) {
      for (const piece of pieces) {
        if (base + piece.end <= left || base + piece.start >= right) continue;
        const art = this.world.artFor(piece, id, theme);
        if (art) context.drawImage(art, base + piece.start - left, 0);
      }
    }
  }

  worldLayers(
    player: Player,
    weather: WeatherSystem,
    blend: ZoneBlend,
    theme: Theme,
    reduced: boolean,
    skyEvent?: () => void
  ) {
    const { manifest } = this.world;
    const ctx = this.context;
    const width = this.logicalWidth;
    const sky = this.skyColors(blend, theme);
    for (let start = 0; start < sky.colors.length;) {
      let end = start + 1;
      while (sky.colors[end] === sky.colors[start]) end++;
      ctx.fillStyle = sky.colors[start];
      ctx.fillRect(0, start, width, end - start);
      start = end;
    }
    if (this.skyRows) {
      ctx.fillStyle = sky.extension;
      ctx.fillRect(0, -this.skyRows, width, this.skyRows);
      this.extendedSky(theme, weather, reduced);
    }
    weather.sky(ctx, width, theme, reduced);
    const offsets = this.offsets(player);
    if (skyEvent) {
      this.drawTerrain(offsets, theme, "far");
      skyEvent();
      this.drawTerrain(offsets, theme, "near");
    } else {
      this.drawTerrain(offsets, theme);
    }
    const cameraX = player.travelX - this.anchor;
    ctx.fillStyle = manifest.dust.color;
    for (const mote of player.dust)
      ctx.fillRect(Math.round(mote.x - cameraX), Math.round(mote.y), 1, 1);
  }

  private drawTerrain(offsets: Record<LayerId, number>, theme: Theme, section: "far" | "near" | "all" = "all") {
    const height = this.logicalHeight - this.skyRows;
    const layers = this.layerIds.filter(id =>
      section === "all" || id.startsWith("far") === (section === "far"));
    const key = section + "/" + theme + "/" + this.world.artVersion + "/" +
      layers.map(id => Math.round(offsets[id])).join("/");
    const near = section === "near";
    const terrain = near ? this.nearTerrain : this.terrain;
    if (key !== (near ? this.nearTerrainKey : this.terrainKey)) {
      if (terrain.width !== this.logicalWidth) terrain.width = this.logicalWidth;
      if (terrain.height !== height) terrain.height = height;
      const paint = near
        ? terrain.getContext("2d")!
        : (this.terrainContext ??= terrain.getContext("2d")!);
      paint.clearRect(0, 0, terrain.width, terrain.height);
      for (const id of layers) {
        if (this.world.manifest.layers[id].nightOnly && theme !== "dark") continue;
        this.layer(paint, id, offsets[id], theme);
      }
      if (this.panorama && section !== "far") this.extendedPaving(paint, offsets.ground, theme);
      if (near) this.nearTerrainKey = key;
      else this.terrainKey = key;
    }
    this.context.drawImage(terrain, 0, 0);
  }

  private skyColors(blend: ZoneBlend, theme: Theme) {
    let cached = this.skyColorRows;
    if (cached?.from === blend.from && cached.to === blend.to &&
        cached.theme === theme && cached.progress === blend.progress) return cached;
    const { manifest } = this.world;
    const from = blend.from.config.atmosphere;
    const to = blend.to.config.atmosphere;
    const bands = manifest.themes[theme].sky.map(([y, color]) => [
      y,
      from || to ? skyTint(color,
        from?.[theme] ?? color, (from?.strength ?? 0) * (1 - blend.progress),
        to?.[theme] ?? color, (to?.strength ?? 0) * blend.progress,
      ) : color,
    ] as const);
    const colors: string[] = [];
    for (const [i, [y, color]] of bands.entries()) {
      const next = bands[i + 1];
      const end = next?.[0] ?? manifest.virtualHeight;
      for (let row = y; row < end; row++)
        colors[row] = this.skyRows && i < 2 && next
          ? skyTint(color, next[1], (row - y) / (end - y), color, 0)
          : color;
    }
    cached = { ...blend, theme, colors, extension: bands[0][1] };
    this.skyColorRows = cached;
    return cached;
  }

  private extendedSky(theme: Theme, weather: WeatherSystem, reduced: boolean) {
    const ctx = this.context;
    const { palette } = this.world.manifest;
    const width = this.logicalWidth;
    const height = this.skyRows;
    const time = reduced ? 0 : (performance.now() - this.started) / 1000;
    const wet = weather.precipitation();
    ctx.save();
    if (theme === "dark") {
      const colors = this.world.manifest.themes.dark.stars!.colors;
      const density = Math.min(skyStars.length, Math.ceil(width * height / 950));
      for (let i = 0; i < density; i++) {
        const [u, v, shade] = skyStars[i];
        const x = Math.floor(u * width);
        const y = -1 - Math.floor(v * height);
        ctx.fillStyle = colors[Math.floor(shade * colors.length)];
        ctx.globalAlpha = wet ? 0.35 : 0.61 + Math.sin(time * 0.9 + i) * 0.22;
        ctx.fillRect(x, y, 1, 1);
        if (i % 13 === 2) {
          ctx.fillRect(x - 1, y, 3, 1);
          ctx.fillRect(x, y - 1, 1, 3);
        }
      }
      if (height >= 24) {
        const x = Math.round(width * 0.77) - 7;
        const y = -Math.round(height * 0.56) - 7;
        const tone: Record<string, string> = {
          c: palette.cream, h: palette.linen, w: palette.white, g: palette.gold,
        };
        ctx.fillStyle = palette.cream;
        ctx.globalAlpha = wet ? 0.035 : 0.09;
        ctx.fillRect(x + 1, y - 2, 13, 19);
        ctx.fillRect(x - 2, y + 1, 19, 13);
        ctx.globalAlpha = wet ? 0.52 : 0.98;
        for (const [dy, row] of moon.entries()) {
          for (let dx = 0; dx < row.length; dx++) {
            if (row[dx] === ".") continue;
            ctx.fillStyle = tone[row[dx]];
            ctx.fillRect(x + dx, y + dy, 1, 1);
          }
        }
      }
    } else {
      const clouds = [
        [0.19, 0.49, 67],
        [0.48, 0.25, 50],
        [0.79, 0.55, 85],
        [0.95, 0.16, 40],
      ];
      ctx.globalAlpha = wet ? 0.28 : 0.84;
      for (const [fraction, row, size] of clouds) {
        const x = Math.round(wrap(width * fraction - time * 0.75, width + 120)) - 38;
        const y = -Math.round(height * row) - 5;
        ctx.fillStyle = palette.fog;
        ctx.fillRect(x - 6, y + 6, size + 8, 2);
        ctx.fillStyle = palette.white;
        ctx.fillRect(x, y + 3, size - 7, 3);
        ctx.fillRect(x + 8, y + 1, Math.round(size * 0.58), 2);
        ctx.fillRect(x + 14, y - 2, Math.round(size * 0.29), 4);
        ctx.fillRect(x + Math.round(size * 0.53), y, Math.round(size * 0.2), 4);
        ctx.fillStyle = palette.fog;
        ctx.fillRect(x + Math.round(size * 0.31), y + 5, Math.round(size * 0.62), 1);
      }
    }
    ctx.restore();
  }

  private extendedPaving(context: CanvasRenderingContext2D, cameraX: number, theme: Theme) {
    const { manifest } = this.world;
    const base = manifest.virtualHeight;
    const end = this.logicalHeight - this.skyRows;
    if (end <= base) return;
    let tile = this.paving.get(theme);
    if (!tile) {
      const palette = theme === "dark" ? manifest.themes.dark.remap! : manifest.palette;
      tile = document.createElement("canvas");
      tile.width = 16 * 9;
      tile.height = 9 * 18;
      const paint = tile.getContext("2d")!;
      paint.fillStyle = palette.sand;
      paint.fillRect(0, 0, tile.width, tile.height);
      for (let row = 0; row < 18; row++) {
        const shade = row % 2 ? 2 : 10;
        const y = row * 9;
        for (let column = -1; column < 9; column++) {
          const x = column * 16 + shade;
          const pattern = wrap(column * 13 + row * 17, 9);
          if (pattern < 3) {
            paint.fillStyle = palette.linen;
            paint.fillRect(x + 1, y, 15, 8);
          }
          paint.fillStyle = palette.stone;
          paint.fillRect(x, y, 1, 8);
          if (pattern === 3) paint.fillRect(x + 5, y + 5, 3, 1);
        }
        paint.fillStyle = palette.stone;
        paint.fillRect(0, y + 8, tile.width, 1);
      }
      this.paving.set(theme, tile);
    }
    const height = end - base;
    const left = wrap(Math.round(cameraX), tile.width);
    for (let y = 0; y < height; y += tile.height) {
      const rows = Math.min(tile.height, height - y);
      for (let x = -left; x < this.logicalWidth; x += tile.width)
        context.drawImage(tile, 0, 0, tile.width, rows, x, base + y, tile.width, rows);
    }
  }

  drawCharacter(
    character: Character,
    player: Player,
    reduced: boolean,
    x = this.anchor,
    y = player.y,
    companion = false
  ) {
    const { animations, frameWidth, frameHeight, footOffsetY, pixelDensity = 1 } =
      character.config;
    const width = frameWidth / pixelDensity;
    const height = frameHeight / pixelDensity;
    const fast = Math.abs(player.vx) > this.world.manifest.physics.walkSpeed;
    let clip = animations[player.animation];
    let time = player.animationTime;
    let hold = !player.grounded;
    if (player.animation === "walk" && fast && animations.run)
      clip = animations.run;
    if (
      !companion &&
      animations.land &&
      player.grounded &&
      player.landTime < animations.land.frames / animations.land.fps
    ) {
      clip = animations.land;
      time = player.landTime;
      hold = true;
    }
    if (!clip) clip = animations.idle;
    const fps = fast ? (clip.runFps ?? clip.fps) : clip.fps;
    const ticks =
      reduced && player.animation === "idle" ? 0 : Math.floor(time * fps);
    const frame = hold ? clamp(ticks, 0, clip.frames - 1) : ticks % clip.frames;
    const ctx = this.context;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y) - height + footOffsetY);
    ctx.scale(player.facing, 1);
    ctx.drawImage(
      character.art,
      frame * frameWidth,
      clip.row * frameHeight,
      frameWidth,
      frameHeight,
      -Math.floor(width / 2),
      0,
      width,
      height
    );
    ctx.restore();
  }
}
