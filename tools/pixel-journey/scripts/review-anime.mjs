import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { candidates, npcs, umbrella, world, yarrow } from "./route.mjs";

const source = process.argv[2] ?? ".cache/pixel-journey-pixel-stamp-source";
const output = process.argv[3] ?? "artifacts/redesign-v2/pixel-journey-v2-3-pixel-stamp";
const production = "public/pixel-journey/assets";
const factor = 6;
const frame = 64;
const backdrop = { light: "#c5d5d9", dark: "#263049" };
const remap = new Map(Object.entries(world.themes.dark.remap).map(([key, hex]) =>
  [Number.parseInt(world.palette[key].slice(1), 16), Number.parseInt(hex.slice(1), 16)]
));
const palette = new Set(Object.values(world.palette).map(hex => Number.parseInt(hex.slice(1), 16)));

function canvas(width, height, background) {
  return sharp({ create: { width, height, channels: 3, background } });
}

function label(text, size, color) {
  return sharp({ text: { text: '<span foreground="' + color + '">' + text + "</span>", font: "sans " + size, rgba: true } }).png().toBuffer();
}

async function sprite(file, clip, theme, scale = factor) {
  const { data, info } = await sharp(file).extract(clip).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const color = data.readUIntBE(i, 3);
    assert.ok(data[i + 3] === 255 && palette.has(color), "Palette violation " + file);
    if (theme === "dark" && remap.has(color))
      data.writeUIntBE(remap.get(color), i, 3);
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .resize(info.width * scale, info.height * scale, { kernel: "nearest" }).png().toBuffer();
}

const atlas = (folder, config) => join(folder, config.id, config.sprite);
const crop = (row, column) => ({ left: column * frame, top: row * frame, width: frame, height: frame });
await mkdir(output, { recursive: true });

const standing = [yarrow, ...npcs];
const rosterWidth = standing.length * frame * factor + 32;
const rosterTiles = [];
for (const [index, config] of standing.entries()) {
  const left = 16 + index * frame * factor;
  const atlasPath = atlas(join(production, index ? "npcs" : "characters"), config);
  rosterTiles.push({ input: await label(config.label, 24, "#293849"), left: left + 18, top: 15 });
  rosterTiles.push({ input: await sprite(atlasPath, crop(0, 0), "light"), left, top: 50 + (index ? 0 : 4 * factor) });
}
await canvas(rosterWidth, 48 + (frame + 7) * factor, backdrop.light)
  .composite(rosterTiles).png().toFile(join(output, "npc-roster-6x.png"));

const roster = [yarrow, ...candidates];
const poses = [["站立", "idle", 0], ["行走", "walk", 0], ["下蹲", "crouch", 0], ["撑伞", "idle", 0]];
const planeWidth = roster.length * poses.length * frame * factor + 46;
const rowHeight = (frame + 23) * factor + 80;
const themes = ["light", "dark"];
const complete = [];
for (const [index, theme] of themes.entries()) {
  const ink = theme === "dark" ? "#edf3f2" : "#293849";
  const tiles = [{ input: await label(theme === "light" ? "晴昼" : "星夜", 26, ink), left: 24, top: 12 }];
  for (const [person, config] of roster.entries()) {
    const groupLeft = 24 + (person * poses.length * frame * factor);
    const atlasPath = atlas(person ? join(source, "candidates") : join(production, "characters"), config);
    tiles.push({ input: await label(config.label, 26, ink), left: groupLeft + 120, top: 12 });
    for (const [index, [title, action, column]] of poses.entries()) {
      const left = groupLeft + index * frame * factor;
      const top = 64 + 17 * factor;
      tiles.push({ input: await label(title, 22, ink), left: left + 18, top: 57 });
      if (title === "撑伞") {
        const [x, y] = config.umbrellaAnchor[action];
        const size = umbrella.frameSize;
        const umbrellaTile = await sprite(join(production, "gear", umbrella.sprite), {
          left: umbrella.rain * size, top: 0, width: size, height: size,
        }, theme, factor * 2);
        const xOffset = (frame / 2 + (x - size / 2) * 2) * factor;
        const yOffset = (frame + (y - config.footOffsetY) * 2) * factor;
        tiles.push({ input: umbrellaTile, left: left + xOffset, top: top + yOffset });
      }
      tiles.push({ input: await sprite(atlasPath, crop(config.animations[action].row, column), theme), left, top });
    }
  }
  complete.push({ input: await canvas(planeWidth, rowHeight, backdrop[theme]).composite(tiles).png().toBuffer(), left: 0, top: rowHeight * index });
}
const comparison = await canvas(planeWidth, rowHeight * themes.length, backdrop.light)
  .composite(complete).png().toBuffer();
await writeFile(join(output, "heroine-candidates-6x.png"), comparison);
const groupWidth = poses.length * frame * factor;
for (const [index, { id }] of candidates.entries()) {
  const panel = await sharp(comparison).extract({
    left: 24 + (index + 1) * groupWidth, top: 0,
    width: groupWidth, height: rowHeight * themes.length,
  }).png().toBuffer();
  await sharp(panel).composite([
    { input: await label("晴昼", 26, "#293849"), left: 16, top: 12 },
    { input: await label("星夜", 26, "#edf3f2"), left: 16, top: rowHeight + 12 },
  ]).png().toFile(join(output, id + "-6x.png"));
}

const bundle = JSON.parse(await readFile("src/lib/pixel-journey/manifest.json"));
assert.deepEqual(Object.keys(bundle.characters), ["yarrow"]);
assert.equal(bundle.world.character.defaultId, "yarrow");
assert.equal(bundle.umbrella.frameSize, 24);
for (const config of [...npcs, ...candidates]) {
  const sourceFolder = config.animations ? join(source, "candidates") : join(production, "npcs");
  const { data, info } = await sharp(atlas(sourceFolder, config)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const pixel = (x, y) => data.readUInt32BE((y * info.width + x) * 4);
  for (let y = 0; y < info.height; y += 2) {
    for (let x = 0; x < info.width; x += 2) {
      const color = pixel(x, y);
      assert(color === pixel(x + 1, y) && color === pixel(x, y + 1) && color === pixel(x + 1, y + 1),
        config.id + " has an uneven 2×2 pixel block");
    }
  }
}
for (const config of npcs) {
  const path = atlas(join(production, "npcs"), config);
  const png = await readFile(path);
  assert.equal(png[24], 8);
  assert.equal(png[25], 3);
  for (let i = 0; i < config.frames; i++) {
    const { data } = await sharp(png).extract(crop(0, i)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let first = frame;
    let last = -1;
    for (let j = 0; j < data.length; j += 4) {
      if (!data[j + 3]) continue;
      assert.equal(data[j + 3], 255);
      assert.ok(palette.has(data.readUIntBE(j, 3)));
      const y = Math.floor(j / (4 * frame));
      first = Math.min(first, y);
      last = Math.max(last, y);
    }
    assert((last - first + 1) / 2 >= 27 && (last - first + 1) / 2 <= 29, config.id + " height");
  }
}
process.stdout.write("All ten 64×64 atlases have uniform 2×2 pixel blocks. Six NPCs are 27–29 logical pixels tall. Only Yarrow is registered in production. Both 6× review planes rendered.\n");
