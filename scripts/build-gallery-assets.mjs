import { availableParallelism } from "node:os";
import { basename, join } from "node:path";
import { mkdir, readdir, readFile, rm } from "node:fs/promises";
import exifr from "exifr";
import sharp from "sharp";
import {
  digest,
  hasFile,
  readCache,
  recipeKey,
  writeAtomic,
  writeJson,
} from "./media-cache.mjs";

const inputDir = "public/assets/gallery";
const outputDir = "public/generated/gallery";
const manifestPath = "src/generated/gallery-manifest.json";
const cachePath = ".cache/gallery-manifest.json";
const recipe = await recipeKey(import.meta.url);
const cache = await readCache(cachePath);
const nextEntries = {};
const albums = [];
const jobs = [];
const exifTags = {
  Model: "camera",
  LensModel: "lens",
  FocalLength: "focalLength",
  FNumber: "aperture",
  ExposureTime: "shutterSpeed",
  ISO: "iso",
};
const exifHeader = Buffer.from("Exif\0\0");

for (const dir of (await readdir(inputDir, { withFileTypes: true }))
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name)
  .sort()) {
  const slug = dir
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (!slug || albums.some(album => album.slug === slug)) {
    throw new Error(`Invalid or duplicate album slug for ${dir}`);
  }
  const input = join(inputDir, dir);
  const metadata = JSON.parse(await readFile(join(input, "meta.json"), "utf8"));
  const filenames = (await readdir(input, { withFileTypes: true }))
    .filter(entry => entry.isFile() && /\.(jpe?g|png|webp)$/i.test(entry.name))
    .map(entry => entry.name)
    .sort();
  if (!filenames.includes(metadata.cover)) {
    throw new Error(`Missing album cover for ${dir}: ${metadata.cover}`);
  }
  const album = {
    directory: dir,
    slug,
    href: `/gallery/${encodeURIComponent(dir)}/`,
    metadata,
    photos: Array(filenames.length),
  };
  albums.push(album);
  filenames.forEach((filename, index) => jobs.push({ album, filename, index }));
}

async function buildPhoto(source, full, albumSlug, hash, cover) {
  const image = sharp(source);
  const {
    width,
    height,
    orientation,
    exif: exifBuffer,
  } = await image.metadata();
  const [displayWidth, displayHeight] =
    orientation >= 5 && orientation <= 8 ? [height, width] : [width, height];
  const oriented = image.rotate();
  const thumb = oriented
    .clone()
    .resize({ width: 640, withoutEnlargement: true });
  const medium = oriented
    .clone()
    .resize({ width: 1440, withoutEnlargement: true });

  const variants = {};
  const files = {};
  const encoders = [
    ["avif", "640.avif", thumb.clone().avif({ quality: 60, effort: 2 })],
    ["webp", "640.webp", thumb.webp({ quality: 80 })],
    ["medium", "1440.webp", medium.clone().webp({ quality: 84 })],
  ];
  if (cover)
    encoders.push([
      "mediumAvif",
      "1440.avif",
      medium.avif({ quality: 62, effort: 2 }),
    ]);
  for (const [name, suffix, encoder] of encoders) {
    const src = `/generated/gallery/${albumSlug}/${hash}-${suffix}`;
    const path = "public" + src;
    const { data, info } = await encoder.toBuffer({ resolveWithObject: true });
    await writeAtomic(path, data);
    variants[name] = { src, width: info.width, height: info.height };
    files[path] = data.length;
  }

  const preview = await oriented
    .clone()
    .resize({ width: 16, withoutEnlargement: true })
    .webp({ quality: 42 })
    .toBuffer();
  const { dominant } = await sharp(preview).stats();
  const dominantColor =
    "#" +
    [dominant.r, dominant.g, dominant.b]
      .map(channel => channel.toString(16).padStart(2, "0"))
      .join("");
  const exifData = exifBuffer
    ? await exifr.parse(
        exifBuffer.subarray(
          exifBuffer.subarray(0, exifHeader.length).equals(exifHeader)
            ? exifHeader.length
            : 0
        ),
        Object.keys(exifTags)
      )
    : undefined;
  const exif = Object.fromEntries(
    Object.entries(exifTags)
      .filter(([tag]) => exifData?.[tag] != null)
      .map(([tag, name]) => [name, exifData[tag]])
  );

  return {
    hash,
    files,
    photo: {
      ...variants,
      full,
      width: displayWidth,
      height: displayHeight,
      aspectRatio: displayWidth / displayHeight,
      orientation:
        displayWidth === displayHeight
          ? "square"
          : displayWidth > displayHeight
            ? "landscape"
            : "portrait",
      lqip: `data:image/webp;base64,${preview.toString("base64")}`,
      dominantColor,
      ...(Object.keys(exif).length ? { exif } : {}),
    },
  };
}

let hits = 0;
let nextJob = 0;
async function worker() {
  while (nextJob < jobs.length) {
    const { album, filename, index } = jobs[nextJob++];
    const cover = filename === album.metadata.cover;
    const source = await readFile(join(inputDir, album.directory, filename));
    const full = `/assets/gallery/${encodeURIComponent(album.directory)}/${encodeURIComponent(filename)}`;
    const hash = digest(Buffer.concat([Buffer.from(recipe), source]));
    let entry = cache.entries?.[full];
    if (
      entry?.hash === hash &&
      Object.keys(entry.files).length === (cover ? 4 : 3) &&
      (
        await Promise.all(
          Object.entries(entry.files).map(([path, bytes]) =>
            hasFile(path, bytes)
          )
        )
      ).every(Boolean)
    ) {
      hits++;
    } else {
      entry = await buildPhoto(source, full, album.slug, hash, cover);
    }
    nextEntries[full] = entry;
    album.photos[index] = { filename, ...entry.photo };
  }
}

await Promise.all(
  Array.from({ length: Math.min(availableParallelism(), 3) }, worker)
);

await writeJson(manifestPath, { version: 1, albums });
await writeJson(cachePath, { entries: nextEntries });

// Remove stale derivatives after publishing the new manifest.
await mkdir(outputDir, { recursive: true });
for (const album of await readdir(outputDir, { withFileTypes: true })) {
  if (!album.isDirectory()) continue;
  const dir = join(outputDir, album.name);
  const current = new Set(
    albums
      .find(item => item.slug === album.name)
      ?.photos.flatMap(photo =>
        [photo.avif, photo.webp, photo.medium, photo.mediumAvif]
          .filter(Boolean)
          .map(variant => basename(variant.src))
      )
  );
  for (const file of await readdir(dir)) {
    if (
      /^[a-f0-9]{64}-(640|1440)\.(avif|webp)$/.test(file) &&
      !current.has(file)
    ) {
      await rm(join(dir, file), { force: true });
    }
  }
}

process.stdout.write(
  `Gallery: ${albums.length} albums, ${jobs.length} photos (${hits} cached, ${jobs.length - hits} generated).\n`
);
