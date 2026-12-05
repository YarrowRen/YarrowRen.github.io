import { clamp, readImage } from "./assets";
import type { PixelJourneyPlugin, PluginContext, PluginState } from "./plugins";
import type { View } from "./scene";
import type { DropsConfig, Item, ItemManifest } from "./types";

interface Drop {
  item: Item;
  x: number;
  y: number;
  age: number;
  art?: HTMLImageElement;
}
interface Feedback {
  drop: Drop;
  age: number;
}
const sparks = [
  [
    [-3, -2],
    [2, -3],
    [0, 1],
  ],
  [
    [-5, -3],
    [4, -4],
    [0, -6],
    [-2, 2],
    [3, 2],
  ],
  [
    [-7, -3],
    [6, -5],
    [-4, 2],
    [5, 1],
  ],
];

export class CollectibleDropsPlugin implements PixelJourneyPlugin {
  private context?: PluginContext;
  private drops: Drop[] = [];
  private seen = new Set<string>();
  private feedback?: Feedback;
  private next: number;
  private list?: HTMLDetailsElement;
  private summary?: HTMLElement;
  private toast?: HTMLElement;
  private marks = new Map<string, HTMLElement>();

  avoid?: (x: number) => boolean;
  private icons = new Map<string, Promise<HTMLImageElement>>();

  constructor(
    readonly manifest: ItemManifest,
    readonly config: DropsConfig,
    private base: URL,
    private palette: Record<string, string>,
    private signal: AbortSignal,
    private random = Math.random
  ) {
    const { renderSize, items } = manifest;
    if (
      !items.length || !Number.isInteger(renderSize) || renderSize <= 0 ||
      new Set(items.map(({ id }) => id)).size !== items.length ||
      items.some(({ icon }) => !/^\.\.\/ui\/drop-[a-z0-9-]+\.png$/.test(icon))
    ) throw new Error("彩蛋图标路径或 ID 不符");
    this.next = this.delay();
  }

  iconUrl(item: Item) {
    return new URL(item.icon, this.base);
  }

  private loadIcon(item: Item) {
    let pending = this.icons.get(item.id);
    if (!pending) {
      pending = readImage(this.iconUrl(item), this.signal).then(image => {
        if (image.naturalWidth !== 48 || image.naturalHeight !== 48)
          throw new Error("彩蛋图标尺寸不符 " + item.id);
        return image;
      }).catch(error => {
        this.icons.delete(item.id);
        throw error;
      });
      this.icons.set(item.id, pending);
    }
    return pending;
  }

  itemIcon(id: string) {
    const item = this.manifest.items.find(item => item.id === id);
    return item ? this.loadIcon(item) : undefined;
  }

  preloadAll(track: (job: Promise<HTMLImageElement>) => Promise<unknown>) {
    return Promise.allSettled(this.manifest.items.map(item => track(this.loadIcon(item))));
  }

  restore(ids: string[]) {
    for (const { id } of this.manifest.items) {
      if (ids.includes(id)) this.seen.add(id);
    }
  }

  setup(context: PluginContext) {
    this.context = context;
    if (!context.root.hasAttribute("data-panorama")) this.createGallery(context.root);
    this.toast = document.createElement("output");
    this.toast.className = "pj-pickup";
    this.toast.setAttribute("aria-live", "polite");
    this.toast.hidden = true;
    context.root.append(this.toast);
    const subscriptions = [
      context.events.on("tick", ({ dt, player }) => this.tick(dt, player)),
      context.events.on("draw", view => this.draw(view)),
      context.events.on("teleport", () => {
        this.drops = [];
        this.feedback = undefined;
        this.toast!.hidden = true;
        this.next = this.delay();
      }),
    ];
    return () => {
      subscriptions.forEach(unsubscribe => unsubscribe());
      this.list?.remove();
      this.toast?.remove();
      this.marks.clear();
      this.context = undefined;
    };
  }

  private delay() {
    const [from, to] = this.config.interval;
    return from + (to - from) * this.random();
  }

  dropOnce() {
    if (!this.context || this.drops.length >= this.config.maxActive)
      return false;
    const player = this.context.state();
    const available =
      player.facing === 1 ? player.viewWidth - player.anchor : player.anchor;
    const range = Math.min(
      this.config.front[1],
      available - this.manifest.renderSize
    );
    const from = Math.max(6, Math.min(this.config.front[0], range));
    const gaps = Array.from({ length: Math.max(1, Math.floor(range) - from + 1) },
      (_, distance) => player.travelX + player.facing * (from + distance));
    const free = this.avoid ? gaps.filter(x => !this.avoid?.(x)) : gaps;
    if (!free.length) return false;
    const x = free[Math.floor(this.random() * free.length)];
    const active = new Set(this.drops.map(({ item }) => item.id));
    const other = this.manifest.items.filter(({ id }) => !active.has(id));
    const unseen = other.filter(({ id }) => !this.seen.has(id));
    const pool = unseen.length
      ? unseen
      : other.length
        ? other
        : this.manifest.items;
    const drop: Drop = {
      item: pool[
        Math.min(pool.length - 1, Math.floor(this.random() * pool.length))
      ],
      x,
      y: this.context.floorAt(x) - (player.reduced ? 8 : 40),
      age: 0,
    };
    this.drops.push(drop);
    void this.loadIcon(drop.item).then(image => {
      if (!this.signal.aborted) drop.art = image;
    }).catch(() => {
      this.drops = this.drops.filter(activeDrop => activeDrop !== drop);
    });
    return true;
  }

  snapshot() {
    return {
      active: this.drops.map(({ x, y, item, art }) => ({ x, y, id: item.id, ready: !!art })),
      collected: this.seen.size,
      total: this.manifest.items.length,
    };
  }

  private tick(dt: number, player: PluginState) {
    this.next -= player.reduced ? 0 : dt;
    if (this.next <= 0) {
      this.dropOnce();
      this.next = this.delay();
    }
    if (this.feedback) {
      this.feedback.age += dt;
      if (this.feedback.age >= this.config.feedback) {
        this.feedback = undefined;
        this.toast!.hidden = true;
      }
    }
    const context = this.context!;
    this.drops = this.drops.filter(drop => {
      if (!drop.art) return true;
      drop.age += dt;
      if (drop.age >= this.config.lifetime) return false;
      const floor = context.floorAt(drop.x);
      drop.y = Math.min(floor - 7, drop.y + dt * 49);
      const touches =
        Math.abs(drop.x - player.travelX) <=
          Math.min(11, player.frameWidth / 3) &&
        drop.y + 4 >= player.y - player.frameHeight + 5 &&
        drop.y - 4 <= player.y;
      if (touches) {
        this.collect(drop);
        return false;
      }
      return true;
    });
  }

  private collect(drop: Drop) {
    const { item } = drop;
    this.seen.add(item.id);
    if (this.summary) {
      this.mark(item, true);
      this.summary.textContent =
        "偶遇 " + this.seen.size + "/" + this.manifest.items.length;
    }
    this.feedback = { drop, age: 0 };
    this.toast!.textContent = item.label;
    this.toast!.hidden = false;
    this.context!.events.emit("collect", {
      id: item.id,
      label: item.label,
      collectedCount: this.seen.size,
      totalCount: this.manifest.items.length,
    });
  }

  private icon(ctx: CanvasRenderingContext2D, art: HTMLImageElement, x: number, y: number) {
    const size = this.manifest.renderSize;
    const half = Math.floor(size / 2);
    ctx.drawImage(art, x - half, y - half, size, size);
  }

  private bubble: HTMLCanvasElement | undefined;

  private paintBubble(ctx: CanvasRenderingContext2D, x: number, y: number) {
    if (!this.bubble) {
      const art = document.createElement("canvas");
      art.width = art.height = 25;
      const glass = art.getContext("2d")!;
      for (let dy = -12; dy <= 12; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const distance = dx * dx + dy * dy;
          if (distance > 144) continue;
          glass.fillStyle = distance >= 122
            ? (dy > 0 ? "#BBD9E2AA" : "#F4FCFFE8")
            : (dy < -7 ? "#E5FCFF38" : "#C4F7FF27");
          glass.fillRect(dx + 12, dy + 12, 1, 1);
        }
      }
      glass.fillStyle = "#FFFFFFEB";
      glass.fillRect(5, 5, 3, 1);
      glass.fillRect(4, 6, 2, 2);
      glass.fillRect(3, 8, 1, 2);
      glass.fillStyle = "#ECFAFFBA";
      glass.fillRect(18, 19, 2, 1);
      glass.fillRect(17, 20, 1, 1);
      this.bubble = art;
    }
    ctx.drawImage(this.bubble, x - 12, y - 12);
  }

  private draw({ ctx, cameraX, anchor, scale, top, skyRows, reduced }: View) {
    for (const { art, x, y, age } of this.drops) {
      if (!art) continue;
      ctx.globalAlpha = clamp((this.config.lifetime - age) / this.config.fade, 0, 1);
      const float = reduced ? 0 : Math.round(Math.sin(age * 4));
      const px = Math.round(x - cameraX);
      const py = Math.round(y) + float;
      this.paintBubble(ctx, px, py);
      this.icon(ctx, art, px, py);
    }
    const feedback = this.feedback;
    if (feedback) {
      const player = this.context!.state();
      const row = Math.min(
        Math.round(player.y - player.frameHeight - 8),
        this.configTop(top, scale, 24)
      );
      const safeRow = Math.max(row, Math.round(-top / scale) + 22);
      const opacity = reduced
        ? 1
        : clamp((this.config.feedback - feedback.age) / 0.55, 0, 1);
      ctx.globalAlpha = opacity;
      this.icon(ctx, feedback.drop.art!, anchor, safeRow);
      const frame = Math.floor(feedback.age * 15);
      if (!reduced && frame < sparks.length) {
        const x = Math.round(feedback.drop.x - cameraX);
        const y = Math.round(feedback.drop.y);
        for (const [i, [dx, dy]] of sparks[frame].entries()) {
          ctx.fillStyle = i % 2 ? this.palette.cream : this.palette.ice;
          ctx.fillRect(x + dx * 2, y + dy * 2, 1, 2);
          if (i % 2) ctx.fillRect(x + dx * 2 - 1, y + dy * 2 + 1, 3, 1);
        }
      }
      const toast = this.toast!;
      toast.style.opacity = String(opacity);
      toast.style.translate =
        anchor * scale + "px " + (top + (safeRow + skyRows + 8) * scale) + "px";
    }
    ctx.globalAlpha = 1;
  }

  private configTop(top: number, scale: number, padding: number) {
    return Math.round(-top / scale) + this.context!.state().groundY - padding;
  }

  private mark(item: Item, collected: boolean) {
    const entry = this.marks.get(item.id)!;
    entry.dataset.collected = String(collected);
    entry.setAttribute(
      "aria-label",
      item.label + (collected ? "，已收集" : "，尚未收集")
    );
  }

  private createGallery(root: HTMLElement) {
    const details = document.createElement("details");
    details.className = "pj-collection";
    const summary = document.createElement("summary");
    summary.textContent =
      "偶遇 " + this.seen.size + "/" + this.manifest.items.length;
    const list = document.createElement("ul");
    for (const item of this.manifest.items) {
      const entry = document.createElement("li");
      const image = document.createElement("span");
      image.className = "pj-item";
      image.setAttribute("aria-hidden", "true");
      image.style.backgroundImage = 'url("' + this.iconUrl(item) + '")';
      entry.append(image, document.createTextNode(item.label));
      list.append(entry);
      this.marks.set(item.id, entry);
      this.mark(item, this.seen.has(item.id));
    }
    details.append(summary, list);
    root.append(details);
    this.list = details;
    this.summary = summary;
  }
}
