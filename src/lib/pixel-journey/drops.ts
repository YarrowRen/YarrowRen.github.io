import { clamp, readImage } from "./assets";
import type { PixelJourneyPlugin, PluginContext, PluginState } from "./plugins";
import type { View } from "./scene";
import type { DropsConfig, Item, ItemManifest } from "./types";

interface Drop {
  item: Item;
  x: number;
  y: number;
  age: number;
}
interface Feedback {
  item: Item;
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

  private constructor(
    readonly art: HTMLImageElement,
    readonly manifest: ItemManifest,
    readonly config: DropsConfig,
    private palette: Record<string, string>,
    private random: () => number
  ) {
    this.next = this.delay();
  }

  static async load(
    base: URL,
    manifest: ItemManifest,
    config: DropsConfig,
    palette: Record<string, string>,
    signal: AbortSignal,
    random = Math.random
  ) {
    const folder = new URL("items/", base);
    const art = await readImage(new URL(manifest.sprite, folder), signal);
    const { frameWidth, frameHeight, items } = manifest;
    if (
      !items.length ||
      !Number.isInteger(frameWidth) ||
      !Number.isInteger(frameHeight) ||
      frameWidth <= 0 ||
      frameHeight <= 0 ||
      new Set(items.map(({ id }) => id)).size !== items.length ||
      items.some(
        ({ col, row = 0 }) =>
          col < 0 ||
          row < 0 ||
          (col + 1) * frameWidth > art.naturalWidth ||
          (row + 1) * frameHeight > art.naturalHeight
      )
    ) {
      throw new Error("彩蛋图集尺寸或 ID 不符");
    }
    return new CollectibleDropsPlugin(art, manifest, config, palette, random);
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
      available - this.manifest.frameWidth
    );
    const from = Math.max(6, Math.min(this.config.front[0], range));
    const x =
      player.travelX +
      player.facing *
        Math.round(from + Math.max(0, range - from) * this.random());
    const active = new Set(this.drops.map(({ item }) => item.id));
    const other = this.manifest.items.filter(({ id }) => !active.has(id));
    const unseen = other.filter(({ id }) => !this.seen.has(id));
    const pool = unseen.length
      ? unseen
      : other.length
        ? other
        : this.manifest.items;
    this.drops.push({
      item: pool[
        Math.min(pool.length - 1, Math.floor(this.random() * pool.length))
      ],
      x,
      y: this.context.floorAt(x) - (player.reduced ? 8 : 40),
      age: 0,
    });
    return true;
  }

  snapshot() {
    return {
      active: this.drops.map(({ x, y, item }) => ({ x, y, id: item.id })),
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
        this.collect(drop.item);
        return false;
      }
      return true;
    });
  }

  private collect(item: Item) {
    this.seen.add(item.id);
    if (this.summary) {
      this.mark(item, true);
      this.summary.textContent =
        "偶遇 " + this.seen.size + "/" + this.manifest.items.length;
    }
    this.feedback = { item, age: 0 };
    this.toast!.textContent = item.label;
    this.toast!.hidden = false;
    this.context!.events.emit("collect", {
      id: item.id,
      label: item.label,
      collectedCount: this.seen.size,
      totalCount: this.manifest.items.length,
    });
  }

  private icon(
    ctx: CanvasRenderingContext2D,
    item: Item,
    x: number,
    y: number
  ) {
    const { frameWidth: w, frameHeight: h } = this.manifest;
    ctx.drawImage(
      this.art,
      item.col * w,
      (item.row ?? 0) * h,
      w,
      h,
      x - Math.floor(w / 2),
      y - Math.floor(h / 2),
      w,
      h
    );
  }

  private draw({ ctx, cameraX, anchor, scale, top, skyRows, reduced }: View) {
    for (const { item, x, y, age } of this.drops) {
      ctx.globalAlpha = clamp(
        (this.config.lifetime - age) / this.config.fade,
        0,
        1
      );
      const float = reduced ? 0 : Math.round(Math.sin(age * 4));
      this.icon(ctx, item, Math.round(x - cameraX), Math.round(y) + float);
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
      this.icon(ctx, feedback.item, anchor, safeRow);
      const frame = Math.floor(feedback.age * 15);
      if (!reduced && frame < sparks.length) {
        ctx.fillStyle = this.palette.cream;
        for (const [dx, dy] of sparks[frame])
          ctx.fillRect(anchor + dx * 2, safeRow + dy * 2, 1, 1);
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
    const { frameWidth: w, frameHeight: h } = this.manifest;
    for (const item of this.manifest.items) {
      const entry = document.createElement("li");
      const image = document.createElement("span");
      image.className = "pj-item";
      image.setAttribute("aria-hidden", "true");
      image.style.width = w * 2 + "px";
      image.style.height = h * 2 + "px";
      image.style.backgroundImage = 'url("' + this.art.src + '")';
      image.style.backgroundSize =
        this.art.naturalWidth * 2 + "px " + this.art.naturalHeight * 2 + "px";
      image.style.backgroundPosition =
        -item.col * w * 2 + "px " + -(item.row ?? 0) * h * 2 + "px";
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
