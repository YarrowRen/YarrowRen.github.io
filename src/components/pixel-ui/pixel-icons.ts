type Tone = "ink" | "blue" | "ice" | "gold" | "paper" | "red" | "green";
type PixelRect = [
  x: number,
  y: number,
  width: number,
  height: number,
  tone?: Tone,
];

const up: PixelRect[] = [
  [7, 3, 2, 2],
  [6, 5, 4, 1],
  [5, 6, 6, 1],
  [4, 7, 8, 1],
  [3, 8, 10, 2],
  [6, 10, 4, 3],
];
const rotate = (turns: number) =>
  up.map(([x, y, w, h]) => {
    for (let i = 0; i < turns; i++) [x, y, w, h] = [16 - y - h, x, h, w];
    return [x, y, w, h] as PixelRect;
  });

const icons = {
  backpack: [
    [6, 1, 4, 1],
    [5, 2, 1, 2],
    [10, 2, 1, 2],
    [4, 3, 8, 1],
    [3, 4, 10, 2],
    [2, 6, 12, 7],
    [3, 13, 10, 2],
    [4, 5, 8, 8, "gold"],
    [5, 5, 6, 4, "paper"],
    [7, 7, 2, 2, "ink"],
    [5, 10, 6, 1, "ink"],
    [5, 11, 6, 2, "blue"],
  ],
  camera: [
    [5, 2, 6, 2],
    [2, 4, 12, 1],
    [1, 5, 14, 7],
    [2, 12, 12, 2],
    [2, 6, 12, 6, "blue"],
    [3, 5, 2, 2, "paper"],
    [6, 6, 4, 5],
    [5, 7, 6, 3],
    [7, 7, 2, 3, "ice"],
    [6, 8, 4, 1, "paper"],
  ],
  profile: [
    [5, 2, 6, 1],
    [4, 3, 8, 6],
    [5, 9, 6, 1],
    [3, 10, 10, 2],
    [2, 12, 12, 3],
    [5, 4, 6, 5, "gold"],
    [6, 6, 1, 1],
    [9, 6, 1, 1],
    [5, 11, 6, 1, "ice"],
    [3, 12, 10, 2, "blue"],
    [7, 11, 2, 2, "paper"],
  ],
  map: [
    [1, 4, 4, 10],
    [5, 3, 5, 10],
    [10, 4, 5, 10],
    [2, 5, 3, 7, "gold"],
    [5, 4, 5, 7, "paper"],
    [10, 5, 4, 7, "gold"],
    [3, 9, 3, 1, "green"],
    [6, 7, 2, 2, "green"],
    [8, 8, 2, 2, "green"],
    [10, 9, 2, 1, "green"],
    [12, 7, 1, 2, "red"],
  ],
  book: [
    [4, 1, 8, 1],
    [2, 2, 12, 12],
    [3, 14, 10, 1],
    [4, 3, 9, 9, "red"],
    [4, 12, 8, 2, "paper"],
    [6, 5, 5, 4],
    [7, 6, 3, 2, "gold"],
    [3, 4, 1, 7, "gold"],
  ],
  search: [
    [5, 2, 5, 1],
    [4, 3, 2, 1],
    [9, 3, 2, 1],
    [3, 4, 2, 5],
    [10, 4, 2, 5],
    [4, 9, 7, 2],
    [6, 5, 4, 3, "ice"],
    [5, 6, 5, 1, "ice"],
    [10, 10, 3, 2],
    [11, 11, 3, 2],
    [12, 12, 3, 2],
  ],
  "sound-on": [
    [2, 6, 3, 5],
    [5, 5, 1, 7],
    [6, 4, 1, 9],
    [7, 3, 2, 11],
    [3, 7, 2, 3, "gold"],
    [10, 6, 1, 5],
    [12, 5, 1, 2],
    [13, 7, 1, 3],
    [12, 10, 1, 2],
  ],
  "sound-off": [
    [1, 6, 3, 5],
    [4, 5, 1, 7],
    [5, 4, 1, 9],
    [6, 3, 2, 11],
    [2, 7, 2, 3, "ice"],
    [10, 6, 1, 1, "red"],
    [14, 6, 1, 1, "red"],
    [11, 7, 1, 1, "red"],
    [13, 7, 1, 1, "red"],
    [12, 8, 1, 1, "red"],
    [11, 9, 1, 1, "red"],
    [13, 9, 1, 1, "red"],
    [10, 10, 1, 1, "red"],
    [14, 10, 1, 1, "red"],
  ],
  sun: [
    [6, 4, 4, 8],
    [4, 6, 8, 4],
    [5, 5, 6, 6, "gold"],
    [7, 1, 2, 2, "gold"],
    [7, 13, 2, 2, "gold"],
    [1, 7, 2, 2, "gold"],
    [13, 7, 2, 2, "gold"],
    [3, 3, 2, 2, "gold"],
    [11, 3, 2, 2, "gold"],
    [3, 11, 2, 2, "gold"],
    [11, 11, 2, 2, "gold"],
  ],
  moon: [
    [6, 2, 5, 1],
    [4, 3, 5, 2],
    [3, 5, 5, 6],
    [4, 11, 10, 2],
    [6, 13, 6, 1],
    [8, 9, 6, 2],
    [8, 10, 7, 1],
    [11, 4, 3, 1, "gold"],
    [12, 3, 1, 3, "gold"],
    [5, 5, 2, 5, "gold"],
    [6, 10, 7, 2, "gold"],
    [7, 12, 5, 1, "gold"],
  ],
  pin: [
    [5, 2, 6, 1],
    [4, 3, 8, 2],
    [3, 5, 10, 4],
    [4, 9, 8, 2],
    [6, 11, 4, 2],
    [7, 13, 2, 1],
    [5, 4, 6, 5, "blue"],
    [6, 9, 4, 2, "blue"],
    [7, 5, 2, 3, "paper"],
  ],
  close: [
    [4, 3, 2, 2],
    [10, 3, 2, 2],
    [5, 5, 2, 2],
    [9, 5, 2, 2],
    [7, 7, 2, 2],
    [5, 9, 2, 2],
    [9, 9, 2, 2],
    [4, 11, 2, 2],
    [10, 11, 2, 2],
  ],
  cloud: [
    [4, 5, 8, 7],
    [2, 7, 12, 4],
    [5, 4, 5, 1],
    [3, 8, 10, 2, "paper"],
    [5, 6, 6, 2, "ice"],
  ],
  blossom: [
    [7, 2, 2, 11, "red"],
    [3, 6, 10, 3, "red"],
    [5, 4, 6, 6, "red"],
    [6, 5, 4, 4, "paper"],
    [7, 6, 2, 2, "gold"],
  ],
  rain: [
    [4, 4, 8, 4],
    [2, 6, 12, 2],
    [3, 6, 10, 1, "ice"],
    [4, 9, 2, 2, "blue"],
    [3, 11, 2, 2, "blue"],
    [9, 10, 2, 2, "blue"],
    [8, 12, 2, 2, "blue"],
  ],
  snow: [
    [7, 2, 2, 12, "blue"],
    [2, 7, 12, 2, "blue"],
    [4, 4, 2, 2, "blue"],
    [10, 4, 2, 2, "blue"],
    [4, 10, 2, 2, "blue"],
    [10, 10, 2, 2, "blue"],
    [7, 7, 2, 2, "paper"],
  ],
  breeze: [
    [2, 5, 9, 1, "green"],
    [10, 3, 2, 3, "green"],
    [4, 8, 10, 1, "green"],
    [13, 7, 2, 2, "green"],
    [2, 11, 8, 1, "green"],
    [8, 12, 2, 1, "green"],
  ],
  "arrow-up": up,
  "arrow-right": rotate(1),
  "arrow-down": rotate(2),
  "arrow-left": rotate(3),
  "action-a": [
    [5, 3, 6, 2],
    [4, 5, 2, 2],
    [10, 5, 2, 2],
    [3, 7, 2, 6],
    [11, 7, 2, 6],
    [5, 8, 6, 2],
  ],
  "action-b": [
    [3, 3, 2, 10],
    [5, 3, 6, 2],
    [10, 4, 2, 4],
    [11, 5, 2, 2],
    [5, 7, 6, 2],
    [10, 8, 2, 4],
    [11, 9, 2, 2],
    [5, 11, 6, 2],
  ],
} satisfies Record<string, PixelRect[]>;

export const rasterPixelIcons = new Set([
  "backpack",
  "camera",
  "profile",
  "book",
  "map",
  "search",
  "sound-on",
  "sound-off",
  "sun",
  "moon",
  "scroll",
  "pin",
  "equip-llm",
  "equip-train",
  "equip-mas",
  "drop-omamori",
  "drop-takeuma",
  "drop-takoyaki",
  "drop-ochoko",
  "drop-goshuincho",
] as const);

export type RasterPixelIconName =
  typeof rasterPixelIcons extends Set<infer T> ? T : never;
export type PixelIconName = keyof typeof icons | RasterPixelIconName;

export function isRasterPixelIcon(
  name: PixelIconName
): name is RasterPixelIconName {
  return (rasterPixelIcons as ReadonlySet<string>).has(name);
}

export function pixelIcon(name: keyof typeof icons) {
  // Consecutive rectangles of the same tone may share a path. Keep layer order
  // so highlights and outlines can be placed over the preceding colour.
  const paths: { tone: Tone; d: string }[] = [];
  for (const [x, y, w, h, tone = "ink"] of icons[name] as PixelRect[]) {
    const d = `M${x} ${y}h${w}v${h}h-${w}z`;
    const last = paths.at(-1);
    if (last?.tone === tone) last.d += d;
    else paths.push({ tone, d });
  }
  return paths;
}
