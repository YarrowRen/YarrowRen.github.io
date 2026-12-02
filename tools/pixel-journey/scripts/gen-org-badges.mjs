import sharp from "sharp";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const { world: { palette } } = JSON.parse(await readFile(
  new URL("../../../src/lib/pixel-journey/manifest.json", import.meta.url)
));
const colors = {
  I: "ink", d: "deep", s: "slate", b: "cobalt", a: "azure",
  P: "paper", W: "white", c: "cream", g: "gold", o: "amber",
  r: "red", v: "wine", R: "coral", T: "teal", m: "mint", p: "pale",
};
const stamps = {
  zuoyebang: [
    "................", ".....IIIIII.....", "...IImmppmmII...", "..ImpTTTTTTmpI..",
    "..ImTTTTTTTTmI..", ".ImTTWPTPWTTTmI.", ".ImTWPPWPPWTTmI.", ".ImTWcPWcPWTTmI.",
    ".ImTgPPWPPWTTmI.", ".ImTTggWccWTTmI.", ".ImTTTPWTPTTTmI.", "..ImTTTTTTTTmI..",
    "..IpmTTTTTTpmI..", "...IIppmmppII...", ".....IIIIII.....", "................",
  ],
  lightspeed: [
    "................", ".......II.......", "......IaaI......", "....IIabbbII....",
    "...IabbbbbbaI...", "..IabIbgcbbaWI..", ".IaIbIgcgbWIbaI.", ".IabIgcWgbbIbaI.",
    ".IabIbgWcgbIbaI.", ".IaIbWgbcgbIbaI.", "..IabaabcgbbaI..", "...IabbbbbbaI...",
    "....IIabbbII....", "......IbaI......", ".......II.......", "................",
  ],
  hougarden: [
    "................", ".....IIIIII.....", "...IIpppmmpII...", "..IpmmTTmmgmpI..",
    "..ImmTTTTgTTmI..", ".ImTTTTWWTTTTmI.", ".ImTTTWccWTTTmI.", ".ImTTWcgccWTTmI.",
    ".ImTWccccccPWmI.", ".ImTTPcTTcPTTmI.", ".ImTmPcTTcPmTmI.", "..ImpPccccPpmI..",
    "..IpmmmTTmppmI..", "...IIpmmmmmII...", ".....IIIIII.....", "................",
  ],
  uoa: [
    "................", "......gggg......", "...IIIccccIII...", "..IgccccccccgI..",
    "..IgabbbbbbagI..", "..IgbbWbbbWbgI..", "..IgbWWbbWWbgI..", "..IgbPWbWPbbgI..",
    "..IgbWPWWPWbgI..", "...IgbWWWPbgI...", "...IgbWbWPbgI...", "....IgbbbbgI....",
    ".....IggggI.....", "......IggI......", ".......II.......", "................",
  ],
  swu: [
    "................", ".....IIIIII.....", "...IIgccccgII...", "..IgRRrrrrRRgI..",
    "..IgrrrcgrrrgI..", ".IgrrrcWcgrrrgI.", ".IgrgcWWWcgrrgI.", ".IgrcggggggcrgI.",
    ".IgrrgvggvgrrgI.", ".IgrrgvvvvgRrgI.", ".IgrcgvrvvgcrgI.", "..IggggggggggI..",
    "..IgRRrrrrRRgI..", "...IIgccccgII...", ".....IIIIII.....", "................",
  ],
};

const target = new URL("../../../public/pixel-journey/ui/", import.meta.url);
for (const [name, rows] of Object.entries(stamps)) {
  if (rows.length !== 16 || rows.some(row => row.length !== 16))
    throw new Error("Expected a 16×16 badge: " + name);
  const pixels = Buffer.alloc(16 * 16 * 4);
  rows.forEach((row, y) => [...row].forEach((cell, x) => {
    if (cell === ".") return;
    const hex = palette[colors[cell]];
    if (!hex) throw new Error("Unknown palette entry: " + cell);
    pixels.set([...Buffer.from(hex.slice(1), "hex"), 255], (y * 16 + x) * 4);
  }));
  await sharp(pixels, { raw: { width: 16, height: 16, channels: 4 } })
    .resize(48, 48, { kernel: "nearest" })
    .png({ palette: true, dither: 0 })
    .toFile(fileURLToPath(new URL(`org-${name}.png`, target)));
}
