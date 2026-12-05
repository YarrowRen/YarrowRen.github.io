import type { Character, CharacterConfig } from "./types";

export const wrap = (value: number, period: number) =>
  ((value % period) + period) % period;
export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
export const smooth = (t: number) => t * t * (3 - 2 * t);

export function pick(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Astro keeps the module alive on trips between the world and an article.
const decodedImages = new Map<string, HTMLImageElement>();
const decodedImageLimit = 96;

export async function readImage(url: URL | string, signal?: AbortSignal) {
  signal?.throwIfAborted();
  const source = String(url);
  const decoded = decodedImages.get(source);
  if (decoded) return decoded;
  const image = new Image();
  const cancel = () => image.removeAttribute("src");
  signal?.addEventListener("abort", cancel, { once: true });
  try {
    image.src = source;
    await image.decode();
    signal?.throwIfAborted();
    if (decodedImages.size >= decodedImageLimit)
      decodedImages.delete(decodedImages.keys().next().value!);
    decodedImages.set(source, image);
    return image;
  } finally {
    signal?.removeEventListener("abort", cancel);
  }
}

export function assetDirectory(base: URL, folder: string, id: string) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) throw new Error("无效的资产 ID " + id);
  return new URL(folder + "/" + id + "/", base);
}

function rgb(hex: string) {
  return Number.parseInt(hex.slice(1), 16);
}

export function recolor(
  image: HTMLImageElement,
  palette: Record<string, string>,
  remap: Record<string, string>
) {
  const colors = new Map(
    Object.entries(remap).map(([name, color]) => [
      rgb(palette[name]),
      rgb(color),
    ])
  );
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d")!;
  context.drawImage(image, 0, 0);
  const frame = context.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = frame.data;
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] === 0) continue;
    const next = colors.get(
      (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2]
    );
    if (next === undefined) continue;
    pixels[i] = next >> 16;
    pixels[i + 1] = (next >> 8) & 255;
    pixels[i + 2] = next & 255;
  }
  context.putImageData(frame, 0, 0);
  return canvas;
}

export class CharacterRegistry {
  private entries = new Map<string, Promise<Character>>();

  constructor(
    private base: URL,
    private configs: Record<string, CharacterConfig>,
    private signal: AbortSignal
  ) {}

  load(id: string) {
    if (!this.entries.has(id)) {
      const pending = this.fetch(id).catch(error => {
        this.entries.delete(id);
        throw error;
      });
      this.entries.set(id, pending);
    }
    return this.entries.get(id)!;
  }

  private async fetch(id: string) {
    const folder = assetDirectory(this.base, "characters", id);
    const config = this.configs[id];
    if (!config) throw new Error("未知角色 " + id);
    const art = await readImage(new URL(config.sprite, folder), this.signal);
    const { frameWidth, frameHeight, animations } = config;
    const clips = Object.values(animations);
    if (
      config.id !== id ||
      !Number.isInteger(frameWidth) ||
      !Number.isInteger(frameHeight) ||
      frameWidth <= 0 ||
      frameHeight <= 0 ||
      !["idle", "walk", "jump_up", "jump_fall"].every(
        key => key in animations
      ) ||
      clips.some(
        ({ row, frames, fps }) =>
          row < 0 ||
          frames <= 0 ||
          fps <= 0 ||
          frames * frameWidth > art.naturalWidth ||
          (row + 1) * frameHeight > art.naturalHeight
      )
    ) {
      throw new Error("角色图集尺寸或动作不符 " + id);
    }
    return { art, config };
  }
}
