import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const source = resolve(process.argv[2] || ".cache/pixel-journey-source");
const output = resolve("public/pixel-journey/assets");
const optimizer = process.env.PIXEL_JOURNEY_PYTHON;
assert.notEqual(source, output, "Use a separate source directory");

const json = async file =>
  JSON.parse(await readFile(join(source, file), "utf8"));
async function configs(folder, file) {
  const entries = await readdir(join(source, folder), { withFileTypes: true });
  const definitions = {};
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory()) continue;
    const value = await json(join(folder, entry.name, file));
    assert.equal(value.id, entry.name, "Config ID must match its folder");
    definitions[entry.name] = value;
  }
  return definitions;
}

const bundle = {
  world: await json("world.json"),
  segments: await configs("segments", "segment.json"),
  connectors: await configs("connectors", "connector.json"),
  characters: await configs("characters", "character.json"),
  items: await json("items/items.json"),
  umbrella: await json("gear/umbrella.json"),
  npcs: await configs("npcs", "npc.json"),
};
assert.equal(Object.keys(bundle.world.palette).length, 32, "Mother palette");
const art = new Set();
function addAsset(folder, file) {
  const path = resolve(source, folder, file);
  assert(path.startsWith(source + sep) && path.endsWith(".png"), file);
  art.add(path.slice(source.length + 1));
}
for (const group of ["segments", "connectors"]) {
  for (const [id, piece] of Object.entries(bundle[group])) {
    assert.deepEqual(
      Object.keys(piece.layers).sort(),
      Object.keys(bundle.world.layers).sort(),
      id
    );
    for (const file of Object.values(piece.layers))
      addAsset(join(group, id), file);
  }
}
for (const [id, config] of Object.entries(bundle.characters))
  addAsset(join("characters", id), config.sprite);
addAsset("items", bundle.items.sprite);
addAsset("gear", bundle.umbrella.sprite);
for (const [id, config] of Object.entries(bundle.npcs)) addAsset(join("npcs", id), config.sprite);
for (const segment of Object.values(bundle.segments)) {
  for (const spawn of segment.npcSpawns ?? []) {
    assert(Object.hasOwn(bundle.npcs, spawn.id), "Unknown NPC " + spawn.id);
    assert(spawn.range >= 0 && spawn.x - spawn.range >= 0 &&
      spawn.x + spawn.range < segment.width && spawn.speed >= 0, "Invalid NPC route " + spawn.id);
  }
}

function crc32(buffer) {
  let checksum = 0xffffffff;
  for (const byte of buffer) {
    checksum ^= byte;
    for (let bit = 0; bit < 8; bit++)
      checksum = (checksum >>> 1) ^ (checksum & 1 ? 0xedb88320 : 0);
  }
  return (checksum ^ 0xffffffff) >>> 0;
}

function restoreTransparentRgb(png, original) {
  // The quantizer may replace RGB underneath alpha 0. Preserve those bytes too.
  let palette, alpha, transparentRgb;
  for (let offset = 8; offset < png.length; ) {
    const end = offset + 8 + png.readUInt32BE(offset);
    const type = png.toString("ascii", offset + 4, offset + 8);
    if (type === "PLTE") palette = { offset, end };
    if (type === "tRNS") alpha = png.subarray(offset + 8, end);
    offset = end + 4;
  }
  if (!palette || !alpha) return;
  for (let i = 0; i < original.length; i += 4) {
    if (original[i + 3] !== 0) continue;
    const rgb = original.subarray(i, i + 3);
    if (!transparentRgb) transparentRgb = rgb;
    else assert(rgb.equals(transparentRgb), "Transparent RGB must be uniform");
  }
  if (!transparentRgb) return;
  for (const [index, opacity] of alpha.entries()) {
    if (opacity === 0) transparentRgb.copy(png, palette.offset + 8 + index * 3);
  }
  png.writeUInt32BE(
    crc32(png.subarray(palette.offset + 4, palette.end)),
    palette.end
  );
}

const files = [];
for (const path of [...art].sort()) {
  const input = await readFile(join(source, path));
  let data = await sharp(input)
    .png({ palette: true, compressionLevel: 9, effort: 10, dither: 0, adaptiveFiltering: false })
    .toBuffer();
  assert.equal(data[25], 3, path + " is not an indexed-color PNG");
  const pixels = image =>
    sharp(image).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const before = await pixels(input);
  restoreTransparentRgb(data, before.data);
  if (optimizer) {
    const optimized = execFileSync(
      optimizer,
      [fileURLToPath(new URL("./deflate-indexed.py", import.meta.url))],
      { input: data }
    );
    if (optimized.length < data.length) data = optimized;
  }
  assert.equal(data[24], 8, path + " image bit depth");
  const after = await pixels(data);
  assert.deepEqual(after.info, before.info, path + " image dimensions");
  assert(before.data.equals(after.data), path + " RGBA pixels changed");
  const destination = join(output, path);
  const installed = await readFile(destination).catch(error => {
    if (error.code !== "ENOENT") throw error;
  });
  if (!installed?.equals(data)) {
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, data);
  }
  files.push({
    path,
    before: input.length,
    after: data.length,
    bitDepth: data[24],
    rgbaEqual: true,
  });
}

await writeFile(
  "src/lib/pixel-journey/manifest.json",
  JSON.stringify(bundle, null, 2) + "\n"
);
const before = files.reduce((total, file) => total + file.before, 0);
const after = files.reduce((total, file) => total + file.after, 0);
process.stdout.write(
  JSON.stringify(
    {
      before,
      after,
      reduction: 1 - after / before,
  zopfli: Boolean(optimizer),
      files,
    },
    null,
    2
  ) + "\n"
);
