import { clamp, pick, smooth, wrap } from "./assets";
import type { View } from "./scene";
import type {
  Theme,
  WeatherMode,
  WeatherProfile,
  WorldManifest,
} from "./types";

interface Particle {
  x: number;
  y: number;
  phase: number;
  variation: number;
}
type Density = { [mode: string]: number };

export class WeatherSystem {
  private elapsed = 0;
  private bloomTime = 0;
  private readonly bloomSeeds = Array.from({ length: 110 }, (() => {
    const random = pick(8757);
    return () => [random(), random(), random() * Math.PI * 2];
  })());

  bloom() { this.bloomTime = 10; }
  clearBloom() { this.bloomTime = 0; }
  private remaining = 0;
  private changeTime = 0;
  private mode: WeatherMode = "auto";
  private from: Density = {};
  private target: string;
  private cloudSeeds: Particle[];
  private particles = new Map<string, { seeds: Particle[]; extend: () => Particle }>();
  private starPositions: Particle[];
  private readonly config: WorldManifest["weather"];

  constructor(
    private manifest: WorldManifest,
    private random = Math.random
  ) {
    this.config = manifest.weather;
    this.target = this.config.initial;
    this.from = { [this.target]: 1 };
    const baseSeed = manifest.themes.dark.stars?.seed ?? 304;
    const makeSeed = (random: () => number) => () => ({
      x: random(),
      y: random(),
      phase: random() * Math.PI * 2,
      variation: random(),
    });
    const seed = makeSeed(pick(baseSeed));
    for (const [index, [id, profile]] of Object.entries(this.config.profiles).entries()) {
      this.particles.set(id, {
        seeds: Array.from({ length: profile.count ?? 0 }, seed),
        extend: makeSeed(pick(baseSeed + 101 * (index + 1))),
      });
    }
    this.cloudSeeds = Array.from({ length: 3 }, seed);
    this.starPositions = Array.from(
      { length: manifest.themes.dark.stars?.count ?? 0 },
      seed
    );
    this.remaining = this.delay();
  }

  private delay() {
    const [low, high] = this.config.interval;
    return low + this.random() * (high - low);
  }

  setMode(mode: WeatherMode, reduced: boolean) {
    if (mode !== "auto" && !Object.hasOwn(this.config.profiles, mode))
      throw new Error("未知天气 " + mode);
    this.mode = mode;
    if (mode === "auto") this.remaining = this.delay();
    else this.change(mode, reduced);
  }

  private change(mode: string, reduced: boolean) {
    if (mode === this.target && !reduced) return;
    this.from = reduced ? { [mode]: 1 } : this.weights();
    this.target = mode;
    this.changeTime = reduced ? this.config.transition : 0;
  }

  private weights() {
    const progress = smooth(
      clamp(this.changeTime / this.config.transition, 0, 1)
    );
    const weights: Density = {};
    for (const [id, value] of Object.entries(this.from)) {
      if (value * (1 - progress) > 0.0001) weights[id] = value * (1 - progress);
    }
    weights[this.target] = (weights[this.target] ?? 0) + progress;
    return weights;
  }

  step(dt: number, reduced: boolean) {
    this.bloomTime = Math.max(0, this.bloomTime - dt);
    if (reduced) {
      this.changeTime = this.config.transition;
      return;
    }
    this.elapsed += dt;
    this.changeTime += dt;
    if (this.mode !== "auto") return;
    this.remaining -= dt;
    if (this.remaining > 0) return;
    this.remaining = this.delay();
    const candidates = Object.entries(this.config.profiles).filter(
      ([, profile]) => profile.weight > 0
    );
    let draw =
      this.random() *
      candidates.reduce((total, [, { weight }]) => total + weight, 0);
    for (const [id, profile] of candidates) {
      draw -= profile.weight;
      if (draw >= 0) continue;
      this.change(id, false);
      break;
    }
  }

  precipitation() {
    const { rain = 0, snow = 0 } = this.weights();
    if (Math.max(rain, snow) < 0.35) return undefined;
    return rain >= snow ? "rain" : "snow";
  }

  snapshot() {
    return { mode: this.mode, target: this.target, weights: this.weights(), bloom: this.bloomTime };
  }

  sky(
    ctx: CanvasRenderingContext2D,
    width: number,
    theme: Theme,
    reduced: boolean
  ) {
    const { stars } = this.manifest.themes[theme];
    const weights = this.weights();
    const clear = Object.entries(weights).reduce(
      (amount, [id, value]) =>
        amount + (this.config.profiles[id].kind === "clear" ? value : 0),
      0
    );
    if (theme === "light") {
      ctx.globalAlpha = clear * 0.42;
      for (const { x, y } of this.cloudSeeds) {
        const pos =
          Math.round(
            wrap(x * width - (reduced ? 0 : this.elapsed * 1.5), width + 80)
          ) - 40;
        const row = 10 + Math.round(y * 42);
        ctx.fillStyle = this.manifest.palette.white;
        ctx.fillRect(pos + 10, row, 19, 1);
        ctx.fillRect(pos + 4, row + 1, 37, 1);
        ctx.fillStyle = this.manifest.palette.fog;
        ctx.fillRect(pos, row + 2, 49, 1);
      }
    } else if (stars) {
      ctx.globalAlpha = 0.68 + clear * 0.32;
      this.starPositions.forEach(({ x, y, variation }, i) => {
        const col = Math.round(x * (width - 1));
        const row = Math.round(y * stars.maxY);
        ctx.fillStyle =
          stars.colors[Math.floor(variation * stars.colors.length)];
        ctx.fillRect(col, row, 1, 1);
        if (i % stars.crossEvery === 0) {
          ctx.fillStyle = stars.colors[0];
          ctx.fillRect(col - 1, row, 1, 1);
          ctx.fillRect(col + 1, row, 1, 1);
          ctx.fillRect(col, row - 1, 1, 1);
          ctx.fillRect(col, row + 1, 1, 1);
        }
      });
      const meteor = wrap(this.elapsed, 34);
      if (!reduced && clear > 0.3 && meteor > 30.2 && meteor < 30.85) {
        const head = Math.round(width * 0.7 - (meteor - 30.2) * 118);
        const y = Math.round(15 + (meteor - 30.2) * 40);
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = stars.colors[i < 2 ? 2 : i < 4 ? 1 : 0];
          ctx.fillRect(head + i * 2, y - i, 2, 1);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  foreground({ ctx, width, skyRows, reduced }: View, theme: Theme) {
    const time = reduced ? 0 : this.elapsed;
    const ground = this.manifest.groundY;
    const sky = -skyRows;
    const bloom = Math.min(1, this.bloomTime / 2.5);
    for (const [id, density] of Object.entries(this.weights())) {
      const profile = this.config.profiles[id];
      const colors = (theme === "dark"
        ? (profile.nightColors ?? profile.colors)
        : profile.colors) ?? ["paper"];
      const baseCount = profile.count ?? 0;
      const opacity = (1 - bloom) * density * (profile.opacity ?? 0.88);
      if (!baseCount || opacity <= 0.001) continue;
      const { seeds, extend } = this.particles.get(id)!;
      const { kind, drift = 0, speed = 0, sway = 0 } = profile;
      const rain = kind === "rain";
      const fallsFromSky = rain || kind === "snow" || kind === "petal" ||
        (kind === "breeze" && theme === "light");
      const top = fallsFromSky ? sky : 0;
      const baseSpan = ground + (rain ? 24 : 8);
      const span = baseSpan - top;
      const count = Math.ceil(baseCount * span / baseSpan);
      // Grow each profile's own deterministic pool when a taller view needs it.
      while (seeds.length < count) seeds.push(extend());
      for (let i = 0; i < count; i++) {
        const { x: px, y: py, phase, variation } = seeds[i];
        const wind = Math.sin(time * 1.2 + phase) * sway;
        const x =
          Math.round(wrap(px * width + time * drift + wind, width + 12)) - 6;
        const fall = speed * (rain ? 1 : 0.75 + variation * 0.5);
        const y = Math.round(wrap(py * span + time * fall, span)) + top - 4;
        ctx.globalAlpha = opacity;
        ctx.fillStyle =
          this.manifest.palette[colors[i % colors.length]] ??
          colors[i % colors.length];
        this.drawParticle(
          ctx,
          profile,
          colors,
          i,
          x,
          y,
          phase + time,
          ground,
          theme
        );
      }
    }
    if (this.bloomTime > 0) {
      const colors = theme === "dark" ? ["#F1BAC9", "#FDE3D9", "#DD8075"] : ["#F4C7CF", "#FFFDF3", "#EAA4B2"];
      const seeds = reduced ? this.bloomSeeds.slice(0, 24) : this.bloomSeeds;
      const span = ground + 10 - sky;
      seeds.forEach(([px, py, phase], i) => {
        const x = Math.round(wrap(px * width + time * 13 + Math.sin(phase + time * 2) * 11, width + 12)) - 6;
        const y = Math.round(wrap(py * span + time * (12 + (i % 5) * 2), span)) + sky - 4;
        ctx.globalAlpha = bloom * (i % 3 === 0 ? 0.92 : 0.72);
        ctx.fillStyle = colors[i % colors.length];
        this.drawParticle(ctx, { kind: "petal", weight: 0, label: "" }, colors, i, x, y, phase + time, ground, theme);
      });
    }
    ctx.globalAlpha = 1;
  }

  private drawParticle(
    ctx: CanvasRenderingContext2D,
    profile: WeatherProfile,
    colors: string[],
    i: number,
    x: number,
    y: number,
    phase: number,
    ground: number,
    theme: Theme
  ) {
    if (profile.kind === "rain") {
      if (y < ground) {
        for (let step = 0; step < 5; step++)
          ctx.fillRect(x - step, y - step, 1, 1);
      } else if (y < ground + 13) {
        const ring = y < ground + 6 ? 2 : 4;
        ctx.fillRect(x - (y - ground) - ring / 2, ground + (i % 4), ring, 1);
      }
    } else if (profile.kind === "petal") {
      const turn = Math.sin(phase * 2.3) > 0 ? 1 : 0;
      ctx.fillRect(x + turn, y, 2, 1);
      ctx.fillRect(x + (i % 4 === 0 ? turn : 1 - turn), y + 1, 2, 1);
    } else if (profile.kind === "snow") {
      const size = i % 4 === 0 ? 2 : 1;
      ctx.fillRect(x, y, size, size);
    } else if (profile.kind === "breeze") {
      const height = theme === "dark" ? 89 + Math.round(wrap(y, 45)) : y;
      if (theme === "dark")
        ctx.globalAlpha *= 0.55 + (0.45 * (Math.sin(phase * 1.5) + 1)) / 2;
      ctx.fillRect(x, height, i % 4 === 0 ? 2 : 1, 1);
    } else if (profile.kind === "stamp" && profile.stamps?.length) {
      const frame =
        profile.stamps[Math.floor(wrap(phase * 2, profile.stamps.length))];
      frame.forEach((row, dy) =>
        [...row].forEach((glyph, dx) => {
          if (glyph === ".") return;
          const color = colors[Number(glyph)];
          if (!color) return;
          ctx.fillStyle = this.manifest.palette[color] ?? color;
          ctx.fillRect(x + dx, y + dy, 1, 1);
        })
      );
    }
  }
}
