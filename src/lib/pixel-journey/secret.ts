import { clamp, smooth } from "./assets";
import type { Direction } from "./input";
import type { Player } from "./player";
import type { View } from "./scene";

const sequence = "UUDDLRLR";
const code: Record<Direction, string> = {
  up: "U",
  down: "D",
  left: "L",
  right: "R",
};

export class SecretFlight {
  private entered = "";
  private lastKey = -Infinity;
  private started = 0;
  private origin?: { x: number; y: number };
  private reduced = false;
  private sent = false;
  private elapsed = 0;
  private overlay?: HTMLDivElement;

  constructor(
    private root: HTMLElement,
    private url: string | undefined,
    private palette: Record<string, string>
  ) {}

  get active() {
    return !!this.origin;
  }

  input(direction: Direction, at = performance.now()) {
    if (!this.url || this.active) return false;
    if (at - this.lastKey > 1200) this.entered = "";
    this.lastKey = at;
    this.entered += code[direction];
    while (!sequence.startsWith(this.entered))
      this.entered = this.entered.slice(1);
    return this.entered === sequence;
  }

  clearKeys() {
    this.entered = "";
    this.lastKey = -Infinity;
  }

  start(player: Player, reduced: boolean, now = performance.now()) {
    player.teleport(player.travelX);
    this.origin = { x: player.travelX, y: player.y };
    this.reduced = reduced;
    this.started = now;
    this.elapsed = 0;
    this.root.dataset.pixelFlight = "";
  }

  advance(player: Player, now: number, origin: () => { x: number; y: number }) {
    if (!this.origin || this.sent) return;
    this.elapsed = Math.max(0, (now - this.started) / 1000);
    const duration = this.reduced ? 0.6 : 2.2;
    if (!this.reduced)
      player.y = this.origin.y - 41 * smooth(clamp(this.elapsed - 0.35, 0, 1));
    if (this.reduced || this.elapsed >= 1.35) {
      if (!this.overlay) this.createOverlay(origin());
      const fade = smooth(
        clamp(
          this.reduced ? this.elapsed / duration : (this.elapsed - 1.35) / 0.7,
          0,
          1
        )
      );
      if (this.reduced) this.overlay!.style.opacity = String(fade);
      else {
        this.overlay!.style.setProperty("--pj-glow-scale", String(fade));
        this.overlay!.style.setProperty(
          "--pj-wash-opacity",
          String(smooth(clamp((fade - 0.68) / 0.32, 0, 1)))
        );
      }
    }
    if (this.elapsed < duration) return;
    this.sent = true;
    const proceed = this.root.dispatchEvent(
      new CustomEvent("pixel-journey:secret-navigate", {
        bubbles: true,
        cancelable: true,
        detail: { url: this.url },
      })
    );
    if (proceed && this.url) location.assign(this.url);
  }

  private createOverlay({ x, y }: { x: number; y: number }) {
    const overlay = document.createElement("div");
    overlay.className = "pj-secret-overlay";
    overlay.setAttribute("aria-hidden", "true");
    if (this.reduced) overlay.dataset.reduced = "";
    else {
      const distance = Math.hypot(
        Math.max(x, innerWidth - x),
        Math.max(y, innerHeight - y)
      );
      overlay.style.setProperty("--pj-glow-x", x + "px");
      overlay.style.setProperty("--pj-glow-y", y + "px");
      overlay.style.setProperty(
        "--pj-glow-diameter",
        Math.ceil(distance * 3.4) + "px"
      );
    }
    document.body.append(overlay);
    this.overlay = overlay;
  }

  paint({ ctx, anchor }: View, player: Player) {
    if (!this.origin || this.reduced) return;
    const { paper, gold, cream } = this.palette;
    const ring = Math.min(23, 4 + this.elapsed * 42);
    ctx.fillStyle = gold;
    for (let i = 0; i < 18; i++) {
      const angle = (i * Math.PI) / 9;
      ctx.fillRect(
        Math.round(anchor + Math.cos(angle) * ring),
        Math.round(this.origin.y + Math.sin(angle) * ring * 0.26),
        i % 3 === 0 ? 2 : 1,
        1
      );
    }
    if (this.elapsed < 0.35) return;
    const rise = Math.min(1, this.elapsed - 0.35);
    for (let i = 0; i < 19; i++) {
      const progress = (i / 19 + rise * 1.4) % 1;
      const x = Math.sin(i * 2.4 + progress) * (6 + rise * 14);
      const y = player.y - 19 + progress * (22 + rise * 25);
      ctx.fillStyle = i % 3 === 0 ? paper : i % 3 === 1 ? gold : cream;
      ctx.fillRect(
        Math.round(anchor + x),
        Math.round(y),
        i % 5 === 0 ? 2 : 1,
        1
      );
    }
  }

  reset(player: Player) {
    if (this.origin) player.teleport(this.origin.x);
    this.origin = undefined;
    this.sent = false;
    this.elapsed = 0;
    this.clearKeys();
    this.overlay?.remove();
    this.overlay = undefined;
    delete this.root.dataset.pixelFlight;
  }
}
