import sharp from "sharp";
import { fileURLToPath } from "node:url";

const destination = new URL("../../../public/pixel-journey/ui/", import.meta.url);
const skins = {
  day: { e: "#293849", s: "#8f8064", t: "#ddd4c1", h: "#f7f3e6", b: "#b2a483", g: "#594f3d" },
  night: { e: "#0b0f17", s: "#525e75", t: "#1d2430", h: "#f5c879", b: "#8694ab", g: "#e8b054" },
};
const track = [
  ".eeee.",
  "estthe",
  "estthe",
  "estthe",
  "estthe",
  "estthe",
  "estthe",
  "estthe",
  "estthe",
  "estthe",
  "esssse",
  ".eeee.",
];
const thumb = [
  ".eeee.",
  "ehhhbe",
  "ehbbse",
  "ehbbse",
  "ehggse",
  "ehbbse",
  "ehggse",
  "ehbbse",
  "ehbbse",
  "ehbbse",
  "esssse",
  ".eeee.",
];

for (const [theme, colors] of Object.entries(skins)) {
  for (const [part, rows] of Object.entries({ track, thumb })) {
    const shades = part === "track" && theme === "night"
      ? { ...colors, s: "#252d3d", h: "#525e75" }
      : colors;
    const width = rows[0].length;
    const pixels = Buffer.alloc(width * rows.length * 4);
    for (const [y, row] of rows.entries()) {
      for (const [x, key] of [...row].entries()) {
        if (key === ".") continue;
        const offset = (y * width + x) * 4;
        Buffer.from(shades[key].slice(1) + "ff", "hex").copy(pixels, offset);
      }
    }
    await sharp(pixels, { raw: { width, height: rows.length, channels: 4 } })
      .png({ palette: true, colours: 8, dither: 0 })
      .toFile(fileURLToPath(new URL(`scrollbar-${part}-${theme}.png`, destination)));
  }
}
