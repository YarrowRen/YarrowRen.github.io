import { readImage, recolor } from "./assets";
import type { Player } from "./player";
import type { View } from "./scene";
import type {
  Character,
  Precipitation,
  Theme,
  UmbrellaConfig,
  UmbrellaPose,
  WorldManifest,
} from "./types";

interface Speck {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export class JourneyAccents {
  private particles: Speck[] = [];
  private night?: HTMLCanvasElement;
  umbrella?: { weather: Precipitation; pose: UmbrellaPose; y: number };

  constructor(
    private image: HTMLImageElement | undefined,
    private config: UmbrellaConfig,
    private manifest: WorldManifest
  ) {}

  useUmbrella(loaded: JourneyAccents) {
    this.image = loaded.image;
  }

  static async load(
    base: URL,
    config: UmbrellaConfig,
    manifest: WorldManifest,
    signal: AbortSignal
  ) {
    const image = await readImage(
      new URL("gear/" + config.sprite, base),
      signal
    );
    if (
      image.naturalHeight !== config.frameSize ||
      image.naturalWidth <
        (Math.max(config.rain, config.snow) + 1) * config.frameSize
    )
      throw new Error("雨伞图集尺寸不符");
    return new JourneyAccents(image, config, manifest);
  }

  clear() {
    this.particles = [];
    this.umbrella = undefined;
  }

  step(dt: number, reduced: boolean) {
    if (reduced) {
      this.particles = [];
      return;
    }
    this.particles = this.particles.filter(particle => particle.life > dt);
    for (const particle of this.particles) {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += dt * 56;
    }
  }

  jumpRing(player: Player) {
    const { cream, paper, azure } = this.manifest.palette;
    const colors = [cream, paper, azure];
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      const x = Math.cos(angle);
      const y = Math.sin(angle);
      this.particles.push({
        x: player.travelX + x * 5,
        y: player.y + y * 2,
        vx: x * 26,
        vy: y * 16,
        life: 0.36,
        color: colors[i % colors.length],
      });
    }
  }

  shed(player: Player, character: Character, weather: Precipitation) {
    const anchor = character.config.umbrellaAnchor?.idle;
    if (!anchor) return;
    const color = this.manifest.palette[weather === "rain" ? "ice" : "paper"];
    const brim = this.config.frameSize / 2;
    for (const dx of [1 - brim, brim - 5, brim - 1]) {
      this.particles.push({
        x: player.travelX + player.facing * (anchor[0] + dx),
        y: player.y + anchor[1] + 7,
        vx: dx * 2,
        vy: weather === "rain" ? 19 : 4,
        life: 0.38,
        color,
      });
    }
  }

  draw(view: View) {
    const { ctx, cameraX } = view;
    for (const { x, y, color } of this.particles) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x - cameraX), Math.round(y), 1, 1);
    }
  }

  drawUmbrella(
    view: View,
    player: Player,
    character: Character,
    theme: Theme,
    weather?: Precipitation
  ) {
    this.umbrella = undefined;
    const anchor = character.config.umbrellaAnchor;
    if (!anchor || !weather || !this.image) return;
    if (!this.night && theme === "dark" && this.manifest.themes.dark.remap)
      this.night = recolor(
        this.image,
        this.manifest.palette,
        this.manifest.themes.dark.remap
      );
    const pose = player.crouched
      ? "crouch"
      : !player.grounded
        ? "jump"
        : player.animation === "walk"
          ? "walk"
          : "idle";
    const [x, y] = anchor[pose];
    const sway =
      pose === "jump" && !view.reduced
        ? Math.round(Math.sin(player.animationTime * 15))
        : 0;
    const top = Math.round(player.y) + y;
    const size = this.config.frameSize;
    const { ctx } = view;
    ctx.save();
    ctx.translate(view.anchor, top);
    ctx.scale(player.facing, 1);
    ctx.drawImage(
      theme === "dark" ? (this.night ?? this.image) : this.image,
      this.config[weather] * size,
      0,
      size,
      size,
      x - (size >> 1) + sway,
      0,
      size,
      size
    );
    ctx.restore();
    this.umbrella = { weather, pose, y: top };
  }

  get count() {
    return this.particles.length;
  }
}
