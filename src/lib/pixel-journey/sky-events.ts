import { clamp } from "./assets";
import data from "./living-data.json";
import type { LivingArt } from "./living-art";
import type { View } from "./scene";
import type { Theme } from "./types";

export type SkyId = keyof typeof data.sky;
const skyIds: SkyId[] = ["plane-ana", "plane-jal", "witch"];

export class SkyEvents {
  private flight?: {
    id: SkyId;
    x: number;
    direction: number;
    phase: number;
    speed: number;
    height: number;
  };
  private cooldown = 12;
  private trail: { x: number; y: number; age: number }[] = [];
  private emission = 0;
  private row?: number;

  constructor(
    private art: LivingArt,
    private random: () => number
  ) {}

  launch(id: SkyId, width: number) {
    this.art.get("sky/" + id, "light");
    const direction = this.random() < 0.5 ? 1 : -1;
    const [spriteWidth] = data.sky[id];
    this.flight = {
      id,
      direction,
      x: direction === 1 ? -spriteWidth - 2 : width + spriteWidth + 2,
      phase: 0,
      speed: (id === "witch" ? 30 : 16) + this.random() * 6,
      height: this.random(),
    };
    this.trail = [];
    this.emission = 0;
  }

  step(dt: number, view: View, theme: Theme) {
    if (view.reduced) return;
    if (!this.flight) {
      this.cooldown -= dt;
      if (this.cooldown > 0) return;
      const roll = this.random();
      const first = theme === "dark" ? 0.275 : 0.45;
      this.launch(
        skyIds[roll < first ? 0 : roll < first * 2 ? 1 : 2],
        view.width
      );
      return;
    }
    const flight = this.flight;
    flight.phase += dt;
    flight.x += dt * flight.speed * flight.direction;
    this.emission += dt;
    const [width] = data.sky[flight.id];
    if (flight.x < -width - 3 || flight.x > view.width + width + 3) {
      this.flight = undefined;
      this.trail = [];
      this.cooldown = 35 + 30 * this.random();
      return;
    }
    if (this.emission >= (flight.id === "witch" ? 0.09 : 0.08)) {
      this.emission = 0;
      this.trail.push({
        x: flight.x - flight.direction * (width / 2 - 4),
        y:
          this.height(view, flight) +
          (flight.id === "witch" ? (this.random() - 0.5) * 11 : 1),
        age: 0,
      });
    }
    for (const mote of this.trail) mote.age += dt;
    while (this.trail[0]?.age > (flight.id === "witch" ? 1.5 : 4))
      this.trail.shift();
  }

  private height(view: View, flight: NonNullable<SkyEvents["flight"]>) {
    const top = Math.max(-view.skyRows + 16, -68);
    const [low, high] = top <= -14 ? [top, -14] : [8, 22];
    const bob = flight.id === "witch" ? Math.sin(flight.phase * 2.4) * 5 : 0;
    return Math.round(
      clamp(low + (high - low) * flight.height + bob, low, high)
    );
  }

  get active() {
    return !!this.flight;
  }

  draw(view: View, theme: Theme) {
    const flight = this.flight;
    if (!flight) return;
    const ctx = view.ctx;
    const witch = flight.id === "witch";
    const [width, height] = data.sky[flight.id];
    const y = this.height(view, flight);
    this.row = y;
    ctx.save();
    for (const [index, mote] of this.trail.entries()) {
      ctx.fillStyle = witch && index % 3 !== 0 ? "#F4BC69" : "#FFFDF3";
      ctx.globalAlpha =
        (witch ? 0.82 : theme === "dark" ? 0.37 : 0.73) *
        (1 - mote.age / (witch ? 1.5 : 4));
      const x = Math.round(mote.x);
      const top = Math.round(mote.y - (witch ? mote.age * 5 : 0));
      ctx.fillRect(x, top, witch ? 1 : 2, 1);
      if (witch && index % 4 === 0) {
        ctx.fillRect(x - 1, top, 3, 1);
        ctx.fillRect(x, top - 1, 1, 3);
      }
    }
    ctx.globalAlpha = 1;
    const sprite = this.art.get("sky/" + flight.id, theme);
    if (sprite) {
      ctx.translate(Math.round(flight.x), y);
      // The original silhouettes point left.
      ctx.scale(-flight.direction, 1);
      ctx.drawImage(sprite, -width / 2, -height / 2, width, height);
      if (!witch && theme === "dark") {
        for (let x = -10; x < 12; x += 3) {
          ctx.fillStyle = flight.id === "plane-jal" ? "#FDE3A5" : "#C4D6DA";
          ctx.fillRect(x, 1, 1, 1);
        }
        if (flight.phase % 1.5 < 0.3) {
          ctx.fillStyle = "#DD8075";
          ctx.fillRect(4, 5, 1, 1);
          ctx.fillStyle = "#72A6A2";
          ctx.fillRect(9, 3, 1, 1);
        }
      }
    }
    ctx.restore();
  }

  inspect() {
    return {
      flight: this.flight ? { ...this.flight, y: this.row } : undefined,
      cooldown: this.cooldown,
    };
  }
}
