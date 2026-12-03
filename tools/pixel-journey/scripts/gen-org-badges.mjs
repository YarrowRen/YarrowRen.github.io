import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { Raster } from "./raster.mjs";

const size = 24;
const output = new URL("../../../public/pixel-journey/ui/", import.meta.url);

function disk(art, radius, color) {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if ((x - 11.5) ** 2 + (y - 11.5) ** 2 <= radius ** 2)
        art.pixel(x, y, color);
    }
  }
}

const badges = {
  zuoyebang(art) {
    art.poly([[6, 2], [18, 2], [21, 5], [21, 19], [18, 22], [6, 22], [3, 19], [3, 5]], "cobalt");
    art.poly([[6, 3], [18, 3], [20, 5], [20, 19], [17, 21], [7, 21], [4, 19], [4, 5]], "azure");
    art.poly([[6, 4], [18, 4], [19, 6], [19, 18], [17, 20], [7, 20], [5, 18], [5, 6]], "white");
    art.poly([[6, 4], [18, 4], [19, 8], [5, 8], [5, 6]], "gold");
    art.stamp(6, 9, [
      "..r..rr...rr.",
      ".rr.r..r.r..r",
      "..r.r..r.r..r",
      ".r..r..r.r..r",
      ".r...rr...rr.",
      "r............",
      "......rrrrrr.",
      ".rrrrr.......",
    ], { r: "red" });
  },
  lightspeed(art) {
    disk(art, 11, "cobalt");
    disk(art, 9.5, "white");
    disk(art, 8.5, "cobalt");
    disk(art, 7, "white");
    disk(art, 6.2, "cobalt");
    art.poly([[16, 2], [8, 12], [12, 12], [8, 22], [17, 10], [13, 10]], "white");
    art.line(16, 3, 8, 12, "white");
    art.line(9, 20, 17, 10, "fog");
  },
  hougarden(art) {
    disk(art, 11, "blue");
    disk(art, 10.3, "azure");
    disk(art, 9.2, "white");
    disk(art, 8.2, "azure");
    art.poly([[7, 6], [10, 6], [10, 10], [12, 8], [17, 10], [17, 17],
      [14, 17], [14, 12], [12, 11], [10, 13], [10, 17], [7, 17]], "white");
  },
  uoa(art) {
    art.poly([[8, 7], [12, 5], [17, 6], [20, 9], [20, 13], [17, 16], [12, 16],
      [9, 14], [8, 11], [6, 11], [4, 14], [2, 15], [4, 11], [5, 8]], "ink");
    art.poly([[8, 8], [12, 6], [16, 7], [19, 9], [19, 12], [16, 15], [12, 15],
      [10, 13], [9, 10], [7, 10], [4, 13], [5, 9]], "ochre");
    art.poly([[10, 8], [13, 7], [16, 8], [18, 10], [17, 11], [12, 10]], "amber");
    art.rect(6, 9, 1, 1, "ink");
    art.line(6, 10, 3, 14, "gold");
    art.line(13, 15, 11, 19, "wine");
    art.line(17, 15, 16, 18, "ink");
    art.line(11, 18, 8, 19, "ochre");
    art.line(16, 18, 13, 19, "ochre");
    art.line(11, 19, 9, 20, "ink");
  },
  swu(art) {
    disk(art, 11, "cobalt");
    disk(art, 10, "white");
    disk(art, 9, "cobalt");
    art.stamp(5, 4, [
      "....w...w.....",
      ".....w.w......",
      "......w.......",
      "....wwwww.....",
      "...w..w..w....",
      "..w...w...w...",
      "..wwwwwwwww...",
      "..w...w...w...",
      "..w..w.w..w...",
      "..w.w...w.w...",
      "..ww.wwww.w...",
      "..w..w..w.w...",
      "..w..wwww.w...",
      ".w...w..w..w..",
      ".w....ww...w..",
      "w.....ww....w.",
    ], { w: "white" });
  },
};

for (const [id, draw] of Object.entries(badges)) {
  const art = new Raster(size, size);
  draw(art);
  await sharp(Buffer.from(art.data), { raw: { width: size, height: size, channels: 4 } })
    .resize(48, 48, { kernel: "nearest" })
    .png({ palette: true, dither: 0 })
    .toFile(fileURLToPath(new URL(`org-${id}.png`, output)));
}
