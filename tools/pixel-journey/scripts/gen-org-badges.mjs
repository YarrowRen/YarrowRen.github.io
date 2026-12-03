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
    art.poly([[6, 4], [18, 4], [19, 6], [19, 8], [5, 8], [5, 6]], "gold");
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
    // The folded ribbon ends sit behind the shield.
    const tail = [[1, 33], [8, 32], [12, 34], [11, 40], [1, 40], [4, 36]];
    const ribbonFold = [[2, 34], [8, 33], [11, 35], [10, 39], [3, 39], [5, 36]];
    const flip = points => points.map(([x, y]) => [48 - x, y]);
    art.poly(tail, "ink");
    art.poly(flip(tail), "ink");
    art.poly(ribbonFold, "linen");
    art.poly(flip(ribbonFold), "linen");

    art.poly([[7, 1], [41, 1], [41, 19], [39, 26], [35, 32], [29, 38],
      [24, 41], [19, 38], [13, 32], [9, 26], [7, 19]], "ink");
    art.poly([[8, 2], [40, 2], [40, 19], [38, 26], [34, 32], [28, 38],
      [24, 40], [20, 38], [14, 32], [10, 26], [8, 19]], "cobalt");
    art.poly([[8, 2], [40, 2], [40, 12], [36, 12], [32, 15], [28, 14],
      [25, 12], [22, 12], [18, 14], [15, 15], [11, 13], [8, 13]], "white");

    // The same ten-pixel kiwi silhouette appears three times in the chief.
    for (const x of [8, 19, 30]) {
      art.stamp(x, 3, [
        "....bbbb..",
        "..bbhhhhb.",
        ".bbbhhbbhb",
        ".bbbhbbbbb",
        "b..bbbbbb.",
        "...b.bbb..",
        "....b.b...",
        "...bb.bb..",
      ], { b: "ochre", h: "amber" });
      art.pixel(x + 2, 5, "ink");
    }

    const star = [
      "...w...",
      "...w...",
      "wwwwwww",
      ".wwwww.",
      "..www..",
      ".w...w.",
    ];
    for (const [x, y] of [[14, 16], [27, 16], [21, 33]])
      art.stamp(x, y, star, { w: "white" });

    // Gold binding and clasps under the two white leaves.
    art.poly([[14, 22], [20, 21], [24, 23], [28, 21], [34, 22], [34, 30],
      [31, 32], [26, 31], [24, 33], [22, 31], [17, 32], [14, 30]], "ink");
    art.poly([[15, 22], [20, 22], [24, 24], [28, 22], [33, 22], [33, 30],
      [31, 31], [27, 30], [24, 32], [21, 30], [17, 31], [15, 30]], "gold");
    for (const y of [23, 25, 27, 29]) {
      art.pixel(14, y, "gold");
      art.pixel(33, y, "gold");
    }
    art.poly([[16, 22], [20, 21], [23, 22], [23, 30], [20, 29], [16, 30]], "white");
    art.poly([[24, 22], [28, 21], [32, 22], [32, 30], [28, 29], [24, 30]], "white");
    art.line(17, 23, 17, 29, "linen");
    art.line(25, 23, 25, 29, "linen");
    art.line(24, 23, 24, 31, "amber");

    art.poly([[5, 35], [11, 37], [17, 41], [22, 43], [26, 43], [31, 41],
      [37, 37], [43, 35], [42, 41], [36, 44], [30, 47], [18, 47], [12, 44], [6, 41]], "ink");
    art.poly([[6, 36], [11, 38], [17, 42], [22, 44], [26, 44], [31, 42],
      [37, 38], [42, 36], [41, 40], [35, 43], [29, 46], [19, 46], [13, 43], [7, 40]], "paper");
    art.line(12, 42, 19, 45, "linen");
    art.line(29, 45, 36, 42, "linen");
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
  const extent = id === "uoa" ? 48 : size;
  const art = new Raster(extent, extent);
  draw(art);
  await sharp(Buffer.from(art.data), { raw: { width: extent, height: extent, channels: 4 } })
    .resize(48, 48, { kernel: "nearest" })
    .png({ palette: true, dither: 0 })
    .toFile(fileURLToPath(new URL(`org-${id}.png`, output)));
}
