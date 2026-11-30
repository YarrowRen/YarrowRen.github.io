import { readFile } from "node:fs/promises";
import sharp from "sharp";
import {
  digest,
  hasFile,
  readCache,
  recipeKey,
  writeAtomic,
  writeJson,
} from "./media-cache.mjs";

const assetDir = "public/avatar-widget";
const texture = `${assetDir}/live2d/model-gaze-static-v3/texture_00`;
const cachePath = ".cache/avatar-assets.json";
const recipe = await recipeKey(import.meta.url);
const cache = await readCache(cachePath);
const outputs = {};
const webpDesk = { quality: 86, alphaQuality: 95 };
const webpTexture = { quality: 88, alphaQuality: 100 };
const assets = [
  {
    input: `${assetDir}/desk.png`,
    variants: [
      [`${assetDir}/desk.webp`, 720, image => image.webp(webpDesk), 150_000],
      [
        `${assetDir}/desk.avif`,
        720,
        image => image.avif({ quality: 75, effort: 3 }),
        150_000,
      ],
    ],
  },
  {
    input: `${texture}.png`,
    variants: [
      [`${texture}.1024.webp`, 1024, image => image.webp(webpTexture), 800_000],
      [`${texture}.2048.webp`, 2048, image => image.webp(webpTexture), 800_000],
    ],
  },
];

for (const { input, variants } of assets) {
  const source = await readFile(input);
  const hash = digest(Buffer.concat([Buffer.from(recipe), source]));
  for (const [path, width, encode, budget] of variants) {
    const cached = cache[path];
    const hit = cached?.hash === hash && (await hasFile(path, cached.bytes));
    const data = hit
      ? null
      : await encode(
          sharp(source).resize({ width, withoutEnlargement: true })
        ).toBuffer();
    const bytes = data?.length ?? cached.bytes;
    if (bytes > budget)
      throw new Error(`${path}: ${bytes} bytes exceeds ${budget}-byte budget`);
    if (data) await writeAtomic(path, data);
    outputs[path] = { hash, bytes };
    process.stdout.write(
      `Avatar: ${path} ${bytes} bytes (${hit ? "cached" : "generated"}).\n`
    );
  }
}
await writeJson(cachePath, outputs);
