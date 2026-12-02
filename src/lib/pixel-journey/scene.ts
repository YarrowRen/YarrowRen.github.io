import { clamp } from "./assets";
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
  return "rgb(" + rgb.join(",") + ")";
}

export class Scene {
  private readonly context: CanvasRenderingContext2D;
  private readonly layerIds: LayerId[];
  private anchor = 0;
  private scale = 1;
  private top = 0;
  private viewportWidth = 0;
  private viewportHeight = 0;
  private logicalWidth = 1;

  constructor(
    private canvas: HTMLCanvasElement,
    private world: WorldAssembler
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
    this.scale = Math.max(
      camera.minimumScale,
      Math.ceil(height / virtualHeight)
    );
    this.logicalWidth = Math.max(1, Math.ceil(width / this.scale));
    this.canvas.width = this.logicalWidth * pixelDensity;
    this.canvas.height = virtualHeight * pixelDensity;
    this.top =
      -Math.round(
        (Math.max(0, virtualHeight * this.scale - height) *
          camera.verticalCropBias) /
          this.scale
      ) * this.scale;
    this.canvas.style.width = this.logicalWidth * this.scale + "px";
    this.canvas.style.height = virtualHeight * this.scale + "px";
    this.canvas.style.top = this.top + "px";
    // Keep the camera, landmark layers and particles in world coordinates.
    // Detailed atlases can address the half pixels between those coordinates.
    this.context.setTransform(pixelDensity, 0, 0, pixelDensity, 0, 0);
    this.context.imageSmoothingEnabled = false;
    this.anchor = Math.round(this.logicalWidth * camera.anchor);
    return true;
  }

  view(player: Player, reduced: boolean): View {
    return {
      ctx: this.context,
      width: this.logicalWidth,
      height: this.world.manifest.virtualHeight,
      scale: this.scale,
      top: this.top,
      cameraX: player.travelX - this.anchor,
      anchor: this.anchor,
      reduced,
    };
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
        (player.y -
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

  private layer(id: LayerId, offset: number, theme: Theme) {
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
        if (art) this.context.drawImage(art, base + piece.start - left, 0);
      }
    }
  }

  worldLayers(
    player: Player,
    weather: WeatherSystem,
    blend: ZoneBlend,
    theme: Theme,
    reduced: boolean
  ) {
    const { manifest } = this.world;
    const ctx = this.context;
    const width = this.logicalWidth;
    const height = manifest.virtualHeight;
    const sky = manifest.themes[theme].sky;
    const from = blend.from.config.atmosphere;
    const to = blend.to.config.atmosphere;
    for (const [i, [y, color]] of sky.entries()) {
      ctx.fillStyle =
        from || to
          ? skyTint(
              color,
              from?.[theme] ?? color,
              (from?.strength ?? 0) * (1 - blend.progress),
              to?.[theme] ?? color,
              (to?.strength ?? 0) * blend.progress
            )
          : color;
      ctx.fillRect(0, y, width, (sky[i + 1]?.[0] ?? height) - y);
    }
    weather.sky(ctx, width, theme, reduced);
    const offsets = this.offsets(player);
    for (const id of this.layerIds) {
      if (manifest.layers[id].nightOnly && theme !== "dark") continue;
      this.layer(id, offsets[id], theme);
    }
    ctx.fillStyle = manifest.dust.color;
    const cameraX = player.travelX - this.anchor;
    for (const mote of player.dust)
      ctx.fillRect(Math.round(mote.x - cameraX), Math.round(mote.y), 1, 1);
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
