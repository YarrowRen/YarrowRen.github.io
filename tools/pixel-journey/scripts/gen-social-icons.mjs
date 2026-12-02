import sharp from "sharp";
import { fileURLToPath } from "node:url";

const stamps = {
  github: [
    "............", "............", "...p....p...", "..pppppppp..",
    "..pppppppp..", ".pp.pp.pppp.", ".pp.pp.pppp.", "..pppppppp..",
    "...pppppp...", "..p..pp.....", "...pppp.....", ".....pp.....",
  ],
  x: [
    "............", ".ppp....pp..", "..ppp..pp...", "...pp.pp....",
    "...pppp.....", "....ppp.....", "....pppp....", "...pp.ppp...",
    "..pp...ppp..", ".pp.....ppp.", "............", "............",
  ],
  bilibili: [
    "............", "...p....p...", "....p..p....", "..pppppppp..",
    ".pp......pp.", ".p........p.", ".p.p....p.p.", ".p........p.",
    ".p..pppp..p.", ".pp......pp.", "..pppppppp..", "............",
  ],
  email: [
    "............", "............", ".pppppppppp.", ".pph....hpp.",
    ".php....php.", ".p.hp..ph.p.", ".p..pppp..p.", ".p...pp...p.",
    ".p........p.", ".pppppppppp.", "............", "............",
  ],
  rss: [
    "............", "............", ".gppp.......", "....ppp.....",
    "......pp....", ".gpp...pp...", "...pp...pp..", "....pp...p..",
    ".gg..pp..p..", ".gg...p..p..", "............", "............",
  ],
};

const colors = { p: [248,247,243,255], h: [196,214,218,255], g: [244,188,105,255] };
const directory = new URL("../../../public/pixel-journey/ui/", import.meta.url);

for (const [name, rows] of Object.entries(stamps)) {
  const size = rows.length;
  const data = Buffer.alloc(size * size * 4);
  rows.forEach((row, y) => [...row].forEach((cell, x) => {
    if (cell in colors) data.set(colors[cell], (y * size + x) * 4);
  }));
  await sharp(data, { raw: { width: size, height: size, channels: 4 } })
    .resize(48, 48, { kernel: "nearest" })
    .png({ palette: true, dither: 0 })
    .toFile(fileURLToPath(new URL(`social-${name}.png`, directory)));
}
