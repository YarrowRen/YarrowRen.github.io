import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import type { CollectionEntry } from "astro:content";
import postOgImage from "./og-templates/post";
import siteOgImage from "./og-templates/site";

const font = resolve("src/assets/fonts/plus-jakarta-og-latin-700.ttf");
const cacheDir = resolve(process.env.YARROW_OG_CACHE_DIR || ".cache/og");
const rendererVersion = "resvg-png-v1";
const pngSignature = Buffer.from("89504e470d0a1a0a", "hex");
let fontHash: Promise<string> | undefined;

async function cachedPng(svg: string, id: string) {
  fontHash ??= readFile(font).then(bytes =>
    createHash("sha256").update(bytes).digest("hex")
  );
  // The rendered SVG includes the title, author, date, brand and all template markup.
  const key = createHash("sha256")
    .update(rendererVersion)
    .update("\0")
    .update(await fontHash)
    .update("\0")
    .update(svg)
    .digest("hex");
  const path = join(cacheDir, key + ".png");
  try {
    const png = await readFile(path);
    if (png.length > 33 && png.subarray(0, 8).equals(pngSignature)) {
      process.stdout.write("[og-cache] hit " + id + "\n");
      return png;
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  const png = new Resvg(svg, {
    font: { fontFiles: [font], defaultFontFamily: "WenQuanYi Zen Hei" },
    languages: ["zh-CN", "en"],
  })
    .render()
    .asPng();
  await mkdir(cacheDir, { recursive: true });
  const temporary = path + "." + randomUUID() + ".tmp";
  try {
    await writeFile(temporary, png);
    await rename(temporary, path);
  } finally {
    await rm(temporary, { force: true });
  }
  process.stdout.write("[og-cache] render " + id + "\n");
  return png;
}

export function generateOgImageForPost(post: CollectionEntry<"blog">) {
  return cachedPng(postOgImage(post), post.id);
}

export function generateOgImageForSite() {
  return cachedPng(siteOgImage(), "site");
}
