import { resolve } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { type CollectionEntry } from "astro:content";
import postOgImage from "./og-templates/post";
import siteOgImage from "./og-templates/site";

function svgBufferToPngBuffer(svg: string) {
  const resvg = new Resvg(svg, {
    font: {
      fontFiles: [resolve("src/assets/fonts/plus-jakarta-og-latin-700.ttf")],
      defaultFontFamily: "WenQuanYi Zen Hei",
    },
    languages: ["zh-CN", "en"],
  });
  const pngData = resvg.render();
  return pngData.asPng();
}

export async function generateOgImageForPost(post: CollectionEntry<"blog">) {
  const svg = postOgImage(post);
  return svgBufferToPngBuffer(svg);
}

export async function generateOgImageForSite() {
  const svg = siteOgImage();
  return svgBufferToPngBuffer(svg);
}
