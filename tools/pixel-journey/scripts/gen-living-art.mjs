import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { dirname } from "node:path";
import sharp from "sharp";
import { Raster } from "./raster.mjs";

const root = new URL("../../../", import.meta.url);
const data = JSON.parse(
  await readFile(new URL("src/lib/pixel-journey/living-data.json", root))
);
const manifest = JSON.parse(
  await readFile(new URL("src/lib/pixel-journey/manifest.json", root))
);
const path = name => new URL("public/pixel-journey/" + name, root).pathname;
async function write(name, art, grounded = false) {
  if (grounded) {
    assert(
      art.data
        .slice((art.height - 1) * art.width * 4)
        .some((value, index) => index % 4 === 3 && value === 255),
      name
    );
  }
  await mkdir(dirname(path(name)), { recursive: true });
  await sharp(Buffer.from(art.data), {
    raw: { width: art.width, height: art.height, channels: 4 },
  })
    .resize(art.width * 2, art.height * 2, { kernel: "nearest" })
    .png({ palette: true, dither: 0 })
    .toFile(path(name));
}
const block = (a, x, y, w, h, body, highlight, shadow) => {
  a.rect(x, y, w, h, "ink");
  a.rect(x + 1, y + 1, w - 2, h - 2, body);
  a.rect(x + 1, y + 1, w - 2, 1, highlight);
  a.rect(x + w - 2, y + 2, 1, h - 3, shadow);
};
const base = (a, x, w) => {
  const y = a.height - 4;
  a.poly(
    [
      [x + 2, y],
      [x + w - 2, y],
      [x + w, y + 2],
      [x + w, y + 4],
      [x, y + 4],
      [x, y + 2],
    ],
    "ink"
  );
  a.rect(x + 2, y + 1, w - 4, 1, "linen");
  a.rect(x + 1, y + 2, w - 2, 1, "stone");
};
const shide = (a, x, y) => {
  a.line(x, y, x + 1, y + 1, "white");
  a.line(x - 1, y + 2, x + 1, y + 2, "paper");
  a.pixel(x, y + 3, "white");
  a.pixel(x - 1, y + 4, "paper");
};
const props = {
  shrine(a) {
    base(a, 2, 28);
    block(a, 5, 13, 21, 20, "ochre", "linen", "wine");
    a.rect(9, 14, 13, 10, "deep");
    for (const x of [6, 23]) a.rect(x, 14, 1, 17, "sand");
    a.poly(
      [
        [0, 13],
        [4, 9],
        [12, 3],
        [15, 0],
        [17, 0],
        [24, 6],
        [32, 13],
        [32, 16],
        [27, 16],
        [16, 6],
        [5, 16],
        [0, 16],
      ],
      "ink"
    );
    a.line(2, 13, 16, 2, "blue");
    a.line(16, 2, 29, 13, "slate");
    a.line(3, 14, 16, 5, "sand");
    a.line(16, 5, 28, 14, "ochre");
    a.line(9, 16, 14, 18, "gold");
    a.line(14, 18, 22, 16, "amber");
    for (const x of [11, 15, 20]) shide(a, x, 18 + (x === 15 ? 1 : 0));
    block(a, 8, 24, 16, 9, "ochre", "amber", "wine");
    for (let x = 10; x < 22; x += 3) a.rect(x, 25, 1, 1, "ink");
    a.poly(
      [
        [15, 28],
        [18, 28],
        [19, 30],
        [16, 32],
        [14, 30],
      ],
      "gold"
    );
    a.rect(27, 15, 1, 3, "ink");
    block(a, 25, 18, 7, 9, "red", "amber", "wine");
    a.rect(27, 20, 3, 4, "amber");
    a.rect(28, 20, 1, 4, "gold");
  },
  torii(a) {
    base(a, 2, 44);
    for (const x of [8, 32]) {
      block(a, x, 9, 8, 42, "red", "coral", "wine");
      a.rect(x + 2, 13, 2, 31, "coral");
      block(a, x - 1, 44, 10, 7, "deep", "slate", "ink");
    }
    block(a, 3, 18, 42, 7, "red", "coral", "wine");
    a.poly(
      [
        [0, 0],
        [7, 4],
        [41, 4],
        [48, 0],
        [48, 7],
        [44, 11],
        [4, 11],
        [0, 7],
      ],
      "ink"
    );
    a.line(2, 3, 7, 6, "slate");
    a.rect(7, 6, 34, 1, "blue");
    a.line(41, 6, 46, 3, "slate");
    a.rect(5, 8, 38, 2, "wine");
    a.rect(6, 10, 36, 2, "red");
    block(a, 20, 10, 8, 13, "ochre", "gold", "wine");
    a.line(23, 14, 24, 19, "cream");
    for (let x = 9; x <= 39; x++) {
      const y = 21 + Math.round(8 * Math.sin(((x - 9) / 30) * Math.PI));
      a.rect(x, y, 1, 2, x % 2 ? "gold" : "ochre");
    }
    for (const x of [14, 20, 27, 34])
      shide(a, x, x === 14 || x === 34 ? 26 : 29);
  },
  vending(a) {
    base(a, 1, 22);
    a.poly(
      [
        [3, 3],
        [6, 0],
        [20, 0],
        [23, 3],
        [23, 31],
        [2, 31],
        [2, 5],
      ],
      "ink"
    );
    a.rect(4, 4, 17, 25, "white");
    a.rect(20, 4, 2, 26, "azure");
    a.rect(5, 2, 15, 2, "cobalt");
    a.rect(6, 2, 12, 1, "ice");
    block(a, 4, 5, 16, 17, "cream", "paper", "ochre");
    const colors = [
      "red",
      "azure",
      "mint",
      "gold",
      "coral",
      "cobalt",
      "teal",
      "ochre",
      "rose",
    ];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 6; col++) {
        const x = 6 + 2 * col,
          y = 7 + 4 * row;
        a.rect(x, y, 1, 3, colors[(row * 3 + col) % colors.length]);
        a.pixel(x, y + 1, "white");
      }
      a.rect(5, 10 + 4 * row, 13, 1, "slate");
    }
    block(a, 5, 22, 8, 4, "azure", "ice", "blue");
    a.rect(15, 22, 4, 4, "deep");
    a.pixel(17, 23, "gold");
    a.rect(6, 27, 11, 2, "ink");
    a.rect(7, 27, 9, 1, "deep");
  },
  "bus-stop"(a) {
    base(a, 2, 12);
    a.rect(6, 11, 4, 24, "ink");
    a.rect(7, 11, 1, 24, "haze");
    a.poly(
      [
        [4, 0],
        [12, 0],
        [16, 4],
        [16, 11],
        [12, 15],
        [4, 15],
        [0, 11],
        [0, 4],
      ],
      "ink"
    );
    a.poly(
      [
        [4, 1],
        [12, 1],
        [15, 4],
        [15, 11],
        [12, 14],
        [4, 14],
        [1, 11],
        [1, 4],
      ],
      "white"
    );
    a.poly(
      [
        [5, 2],
        [11, 2],
        [14, 5],
        [14, 10],
        [11, 13],
        [5, 13],
        [2, 10],
        [2, 5],
      ],
      "cobalt"
    );
    a.rect(4, 6, 8, 4, "white");
    a.rect(5, 6, 6, 2, "ice");
    for (const x of [5, 8, 10]) a.pixel(x, 7, "blue");
    a.pixel(5, 10, "deep");
    a.pixel(10, 10, "deep");
    block(a, 3, 18, 10, 10, "linen", "white", "stone");
    for (const y of [21, 23, 25]) a.rect(5, y, 5, 1, "slate");
  },
};
for (const [id, entry] of Object.entries(data.props)) {
  const art = new Raster(...entry.size);
  props[id](art);
  await write("props/" + id + ".png", art, true);
}

function bus(a, stripe, trim) {
  a.poly(
    [
      [1, 12],
      [5, 5],
      [13, 4],
      [19, 2],
      [48, 2],
      [51, 5],
      [101, 5],
      [107, 10],
      [108, 35],
      [104, 39],
      [2, 39],
      [0, 35],
    ],
    "ink"
  );
  a.poly(
    [
      [2, 13],
      [6, 6],
      [15, 5],
      [102, 6],
      [106, 12],
      [106, 34],
      [101, 37],
      [4, 37],
      [2, 34],
    ],
    "paper"
  );
  a.rect(7, 8, 95, 2, trim);
  a.rect(5, 12, 98, 16, "ink");
  a.rect(3, 28, 103, 3, stripe);
  a.rect(4, 34, 101, 2, trim);
  a.rect(6, 37, 98, 2, "deep");
  block(a, 20, 0, 31, 6, "linen", "paper", "stone");
  a.rect(43, 2, 5, 1, "slate");
  for (const [x, w] of [
    [9, 8],
    [20, 16],
    [39, 15],
    [57, 15],
    [75, 13],
    [91, 6],
  ]) {
    a.rect(x, 14, w, 11, "deep");
    a.rect(x, 14, w, 3, "blue");
    a.rect(x, 23, w, 2, "slate");
    a.line(x + 1, 15, x + Math.floor(w / 2), 15, "haze");
  }
  block(a, 6, 14, 12, 23, stripe, trim, "deep");
  block(a, 90, 14, 11, 23, stripe, trim, "deep");
  for (const x of [8, 13, 92, 96]) {
    a.rect(x, 17, 3, 13, "deep");
    a.rect(x, 18, 1, 5, "azure");
    a.pixel(x + 1, 31, "gold");
  }
  for (const x of [26, 80]) {
    a.poly(
      [
        [x - 6, 32],
        [x + 6, 32],
        [x + 8, 35],
        [x + 8, 41],
        [x + 5, 44],
        [x - 5, 44],
        [x - 8, 41],
        [x - 8, 35],
      ],
      "ink"
    );
    a.rect(x - 5, 35, 10, 7, "deep");
    a.rect(x - 3, 36, 6, 5, "stone");
    a.rect(x - 2, 37, 4, 3, "haze");
    a.pixel(x, 38, "ink");
    a.pixel(x - 1, 37, "white");
  }
  a.rect(103, 27, 3, 3, "cream");
  a.rect(1, 30, 2, 3, "red");
  a.rect(102, 10, 3, 2, "gold");
  a.rect(53, 9, 14, 3, "deep");
  for (const x of [55, 58, 62, 64]) a.pixel(x, 10, "gold");
  a.rect(64, 33, 9, 1, "stone");
}
for (const [id, [stripe, trim]] of Object.entries({
  blue: ["cobalt", "azure"],
  green: ["teal", "mint"],
  orange: ["amber", "gold"],
})) {
  const art = new Raster(108, 44);
  bus(art, stripe, trim);
  await write("props/bus-" + id + ".png", art, true);
}

function plane(a, jal) {
  a.poly(
    [
      [0, 10],
      [4, 7],
      [8, 7],
      [29, 7],
      [33, 4],
      [36, 0],
      [41, 0],
      [40, 2],
      [37, 8],
      [42, 10],
      [38, 13],
      [5, 14],
      [0, 12],
    ],
    "ink"
  );
  a.poly(
    [
      [1, 10],
      [5, 8],
      [32, 8],
      [37, 1],
      [40, 1],
      [35, 9],
      [41, 10],
      [37, 12],
      [5, 13],
      [1, 12],
    ],
    "white"
  );
  if (jal) {
    a.rect(35, 4, 3, 1, "red");
    a.rect(35, 5, 2, 2, "red");
    a.pixel(36, 5, "white");
    a.pixel(36, 3, "red");
  } else {
    a.poly(
      [
        [31, 8],
        [37, 1],
        [40, 1],
        [36, 8],
      ],
      "cobalt"
    );
    a.pixel(36, 4, "white");
    a.pixel(37, 3, "paper");
  }
  a.rect(2, 11, 33, 1, jal ? "haze" : "cobalt");
  a.rect(5, 12, 29, 1, "azure");
  a.rect(4, 9, 4, 1, "deep");
  for (let x = 10; x < 34; x += 2) a.pixel(x, 9, "slate");
  a.poly(
    [
      [18, 10],
      [24, 10],
      [34, 13],
      [29, 15],
      [25, 15],
      [17, 12],
    ],
    "blue"
  );
  a.line(19, 11, 30, 14, "ice");
  block(a, 16, 12, 7, 4, "slate", "haze", "deep");
}
for (const id of ["plane-ana", "plane-jal"]) {
  const art = new Raster(...data.sky[id]);
  plane(art, id === "plane-jal");
  await write("sky/" + id + ".png", art);
}

const witch = new Raster(...data.sky.witch);
witch.stamp(
  0,
  0,
  [
    "..............iii...........",
    "............iidddi..........",
    "...........idddiii..........",
    "..........idddii............",
    ".........iddwddii...........",
    ".......iidwwwdddi...........",
    ".....iiddddwdwvddi..........",
    "....iiidwwwwwwddii..........",
    "......iiioooooiii...........",
    "........ogpgpgi.............",
    ".......ogpppgiog............",
    ".......oggpgoiog............",
    ".......ioogaidoi......oo....",
    ".......idippdii.....ooaao...",
    "......iddwddiid....ooaaaao..",
    ".ooooooiawwooooooooaaaoaooo.",
    "ooooaooidwwdiiii...ooaaoo...",
    ".......iiwpddiii.....ooo....",
    ".........ipipii.............",
    ".........ididi..............",
    ".........ii.ii..............",
  ],
  {
    i: "ink",
    d: "deep",
    w: "white",
    v: "slate",
    o: "ochre",
    g: "gold",
    a: "amber",
    p: "skin",
  }
);
await write("sky/witch.png", witch);

for (const [id, config] of Object.entries(manifest.npcs)) {
  const raw = sharp(path("assets/npcs/" + id + "/" + config.sprite));
  const density = config.pixelDensity ?? 1;
  const size = 24 * density;
  await mkdir(dirname(path("portraits/" + id + ".png")), { recursive: true });
  await raw
    .extract({
      left: Math.floor((config.frameWidth - size) / 2),
      top: 0,
      width: size,
      height: size,
    })
    .resize(48, 48, { kernel: "nearest" })
    .png({ palette: true, dither: 0 })
    .toFile(path("portraits/" + id + ".png"));
}
