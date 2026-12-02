import { Raster, random, roof, tree, lamp, vending } from './raster.mjs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { farScenes } from './far-scenes.mjs';

const tokyoArt = Object.fromEntries(await Promise.all(
  ['far-tokyo', 'mid-tokyo', 'mid-tokyo-lights'].map(async name => {
    const { data, info } = await sharp(fileURLToPath(new URL(`./reference/${name}.png`, import.meta.url)))
      .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    return [name, { data, width: info.width }];
  })
));

function copy(target, source, x0, x1, y0, y1, dx = 0) {
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const off = (y * source.width + x) * 4;
      if (source.data[off + 3]) target.data.set(source.data.subarray(off, off + 4), (y * target.width + x + dx) * 4);
    }
  }
}

function horizon(far, mid, width, seed, drawSkyline) {
  const pick = random(seed);
  far.rect(0, 114, width, 3, 'ice');
  far.rect(0, 115, width, 1, 'pale');
  mid.rect(0, 114, width, 2, 'haze');
  mid.rect(0, 116, width, 14, 'water');
  mid.rect(0, 124, width, 1, 'pale');
  mid.rect(0, 129, width, 1, 'mint');
  for (let x = 12; x < width - 22; x += 7 + pick(10)) {
    const y = 117 + pick(12);
    mid.rect(x, y, 3 + pick(9), 1, ['ice', 'pale', 'mint'][pick(3)]);
    if (pick(3) === 0) mid.rect(x + 6, y + 2, 3 + pick(8), 1, 'pale');
  }

  // The distant silhouettes taper down into the common edge strip.
  if (!drawSkyline) return;
  for (let x = 9; x < 28; x += 5) {
    const h = Math.floor(x / 4);
    far.rect(x, 114 - h, 5, h, 'fog');
    far.rect(width - x - 5, 114 - h, 5, h, 'fog');
  }
  const peaks = [[24, 113], [43, 104]];
  for (let x = 45; x < width - 49; x += 20 + pick(22)) {
    peaks.push([x, 90 + pick(13)]);
  }
  peaks.push([width - 43, 104], [width - 24, 113], [width - 24, 114], [24, 114]);
  far.poly(peaks, 'ice');
  for (let x = 45; x < width - 58;) {
    const w = 6 + pick(16);
    const h = 6 + pick(18);
    const y = 114 - h;
    const color = ['ice', 'haze', 'pale'][pick(3)];
    far.rect(x, y, w, h, color);
    if (h > 11) far.rect(x + 3, y - 3, w - 5, 3, color);
    for (let row = y + 3; row < 113; row += 4) {
      for (let col = x + 2; col < x + w - 2; col += 4) far.rect(col, row, 1, 2, 'fog');
    }
    x += w + 2 + pick(4);
  }
}

function streets(ground, width, seed, style) {
  const pick = random(seed);
  ground.rect(0, 119, width, 1, 'pale');
  ground.rect(0, 120, width, 1, 'deep');
  ground.rect(0, 125, width, 1, 'slate');
  for (let x = 8; x < width; x += 16) {
    ground.rect(x - 1, 118, 3, 12, 'deep');
    ground.rect(x - 1, 119, 1, 11, 'haze');
    ground.rect(x - 2, 117, 5, 2, 'slate');
    ground.pixel(x - 1, 117, 'ice');
  }
  ground.rect(0, 130, width, 30, 'sand');
  ground.rect(0, 130, width, 1, 'ice');
  ground.rect(0, 131, width, 1, 'paper');
  ground.rect(0, 133, width, 1, 'stone');
  const materials = {
    tokyo: ['linen', 'peach', 'sand'], port: ['linen', 'peach', 'sand'], hills: ['sand', 'stone', 'linen'],
    osaka: ['sand', 'linen', 'peach'], rail: ['linen', 'stone', 'sand'],
    alley: ['sand', 'stone', 'linen'], bridge: ['linen', 'ice', 'sand'],
  };
  const colors = materials[style];
  for (const [row, [y, h, offset]] of [[134, 5, 7], [139, 6, 11], [145, 7, 8], [152, 8, 4]].entries()) {
    ground.rect(0, y + h - 1, width, 1, 'stone');
    for (let x = offset; x < width - 3; x += 16) {
      ground.rect(x, y, 1, h - 1, 'stone');
      const inside = Math.min(x - 24, width - 24 - x);
      const tint = colors[pick(colors.length)];
      if (inside >= 16 && x + 16 <= width - 24) {
        ground.rect(x + 1, y, 15, h - 1, tint);
        if (pick(3) === 0) ground.rect(x + 3, y + 2, 2 + pick(7), 1, 'stone');
      } else if (inside >= 0 && x + 16 < width - 8) {
        // The material changes in ordered single-color pixels in the 16 px band.
        for (let dx = 1; dx < 16; dx++) {
          const distance = Math.min(x + dx - 24, width - 25 - x - dx);
          for (let dy = 0; dy < h - 1; dy++) {
            if (distance > ((dx * 5 + dy * 7 + row) % 16)) ground.pixel(x + dx, y + dy, tint);
          }
        }
      }
    }
  }
}

function lightbox(art, lights, x, y, width, height, face, dayTrim, nightTrim) {
  art.rect(x, y, width, height, 'ink');
  art.rect(x + 1, y + 1, width - 2, height - 2, dayTrim);
  art.rect(x + 2, y + 2, width - 4, height - 4, face);
  for (let row = y; row < y + height; row++) {
    const start = (row * lights.width + x) * 4;
    lights.data.fill(0, start, start + width * 4);
  }
  const edges = [
    [x + 2, y + 1, width - 4, 1], [x + 2, y + height - 2, width - 4, 1],
    [x + 1, y + 2, 1, height - 4], [x + width - 2, y + 2, 1, height - 4],
  ];
  for (const [left, top, w, h] of edges) lights.rect(left, top, w, h, nightTrim);
}

function iconLight(art, lights, x, y, rows, day, night) {
  art.stamp(x, y, rows, day);
  lights.stamp(x, y, rows, night);
}

function akihabaraSigns(art, lights) {
  lightbox(art, lights, 648, 68, 25, 14, 'cobalt', 'azure', 'ice');
  const gamepad = [
    '..########..',
    '.############.',
    '####.#####.###',
    '###...###.#.##',
    '####.#####.###',
    '####......####',
    '.##........##.',
  ];
  iconLight(art, lights, 653, 72, gamepad, { '#': 'paper' }, { '#': 'ice' });

  lightbox(art, lights, 681, 51, 16, 16, 'wine', 'red', 'coral');
  const star = [
    '....#....', '....#....', '...###...', '#########',
    '.#######.', '..#####..', '..##.##..', '.#.....#.',
  ];
  iconLight(art, lights, 684, 55, star, { '#': 'gold' }, { '#': 'cream' });
  lightbox(art, lights, 677, 70, 23, 9, 'wine', 'ochre', 'gold');
  art.rect(681, 74, 15, 1, 'cream');
  lights.rect(681, 74, 15, 1, 'gold');

  lightbox(art, lights, 705, 74, 17, 20, 'cobalt', 'azure', 'ice');
  const camera = [
    '...####....', '...#..#....', '.#########.', '##.......##',
    '##..###..##', '##.#...#.##', '##.#...#.##', '##..###..##', '.#########.',
  ];
  iconLight(art, lights, 708, 80, camera, { '#': 'paper' }, { '#': 'ice' });
  art.rect(710, 89, 7, 1, 'azure');
  lightbox(art, lights, 724, 73, 7, 22, 'wine', 'red', 'coral');
  art.rect(727, 77, 1, 14, 'gold');
  lights.rect(727, 77, 1, 14, 'cream');
}

function towerBlock(a, l, x, y, w, kind, seed) {
  const pick = random(seed);
  const tones = {
    glass: ['blue', 'haze', 'ice', 'slate'],
    slate: ['slate', 'haze', 'pale', 'blue'],
    cream: ['sand', 'stone', 'paper', 'slate'],
    brick: ['red', 'wine', 'linen', 'deep'],
  };
  const [face, shade, bright, cornice] = tones[kind];
  a.rect(x, y, w, 114 - y, face);
  a.rect(x + w - 5, y + 1, 5, 113 - y, shade);
  a.rect(x - 1, y, w + 2, 2, cornice);
  a.rect(x + 2, y - 3, w - 9, 3, cornice);
  if (w >= 23) a.rect(x + w - 9, y - 7, 1, 7, cornice);
  for (let row = y + 5; row < 111; row += 5) {
    for (let col = x + 3; col < x + w - 5; col += 5) {
      a.rect(col, row, 2, 2, bright);
      if (pick(5) === 0) l.rect(col, row, 2, 2, pick(2) ? 'cream' : 'amber');
    }
    if (kind === 'glass') a.rect(x + 1, row + 3, w - 4, 1, shade);
  }
}

function house(a, l, x, y, w, type = 'house') {
  const traditional = type === 'machiya';
  const h = 114 - y;
  a.rect(x, y, w, h, traditional ? 'linen' : 'sand');
  a.rect(x + w - 4, y, 4, h, traditional ? 'ochre' : 'stone');
  a.poly([[x - 3, y + 4], [x + Math.floor(w / 2), y - 10], [x + w + 3, y + 4]], 'deep');
  a.line(x - 2, y + 2, x + Math.floor(w / 2), y - 9, 'blue');
  a.line(x + Math.floor(w / 2) + 1, y - 8, x + w + 1, y + 3, 'slate');
  a.rect(x - 3, y + 4, w + 6, 2, 'ink');
  for (let xx = x + 4; xx < x + w - 5; xx += 8) {
    a.rect(xx, y + 8, 5, 7, 'deep');
    a.rect(xx + 1, y + 9, 3, 5, 'ice');
    if ((xx + x) % 3 !== 0) l.rect(xx + 1, y + 9, 3, 4, 'cream');
  }
  if (traditional) {
    const latticeY = y + 19;
    const latticeHeight = Math.max(1, 112 - latticeY);
    a.rect(x + 2, y + 16, w - 4, 2, 'deep');
    a.rect(x + 3, latticeY, w - 7, Math.min(8, latticeHeight), 'ochre');
    for (let xx = x + 3; xx < x + w - 3; xx += 3) a.rect(xx, latticeY, 1, Math.min(10, latticeHeight), 'wine');
    a.rect(x + 4, y + 18, Math.min(9, w - 9), 4, 'mauve');
    a.rect(x + 7, y + 18, 1, 4, 'paper');
    l.rect(x + w - 8, latticeY + 1, 2, Math.min(5, latticeHeight - 1), 'amber');
  } else {
    a.rect(x + 3, y + 14, w - 6, 4, 'blue');
    for (let xx = x + 4; xx < x + w - 4; xx += 3) a.pixel(xx, y + 15, 'ice');
    a.rect(x + 4, y + 20, 7, Math.max(4, h - 20), 'deep');
    a.rect(x + 15, y + 22, w - 19, 4, 'teal');
  }
  a.rect(x - 1, 112, w + 2, 2, 'stone');
}

function plantedCherry(art, x, seed, size) {
  art.rect(x - 10, 132, 22, 2, 'stone');
  tree(art, x, 133 - Math.round(27 * size), seed, size);
}

function pine(art, x, y, height) {
  art.line(x, y, x - 3, y - height + 2, 'plum');
  art.line(x + 1, y, x - 2, y - height + 3, 'ochre');
  for (let i = 0; i < 3; i++) {
    const w = 8 + i * 3;
    const p = y - height + i * 7;
    const shift = i % 2 ? 3 : -3;
    art.poly([[x + shift - w, p + 5], [x + shift - w + 3, p], [x + shift + 1, p - 5],
      [x + shift + w - 3, p - 2], [x + shift + w, p + 2], [x + shift + w - 3, p + 6]], 'teal');
    art.rect(x + shift - w + 4, p, w, 2, 'mint');
    art.rect(x + shift - 2, p - 2, w - 2, 1, 'pale');
  }
}

function pole(a, x, y, bottom = 132) {
  a.rect(x, y, 2, bottom - y, 'deep');
  a.rect(x, y + 2, 1, bottom - y - 3, 'slate');
  a.rect(x - 6, y + 3, 14, 1, 'deep');
  a.rect(x - 4, y, 1, 4, 'slate');
  a.rect(x + 5, y, 1, 4, 'slate');
  a.rect(x + 2, y + 6, 4, 7, 'slate');
}

function lit(a, l, x, y, w, h, color = 'gold') {
  a.rect(x, y, w, h, 'cream');
  l.rect(x, y, w, h, color);
}

function tokyo({ far, mid, lights, ground }) {
  for (const [target, file, start, end, y0, y1] of [
    [far, 'far-tokyo', 9, 617, 0, 114], [mid, 'mid-tokyo', 8, 632, 0, 129],
    [lights, 'mid-tokyo-lights', 8, 632, 0, 129],
  ]) {
    copy(target, tokyoArt[file], start, end, y0, y1, 27);
  }
  // Blend the cropped left foothill into the existing horizon and snow-mountain slope.
  for (let x = 29; x < 52; x++) {
    const progress = (x - 29) / 22;
    const crest = 108 - Math.round(18 * progress);
    const bank = 114 - Math.round(6 * progress);
    for (let y = 89; y < crest; y++) {
      const offset = (y * far.width + x) * 4;
      far.data.fill(0, offset, offset + 4);
    }
    far.rect(x, crest, 1, bank - crest, 'ice');
    far.rect(x, bank, 1, 114 - bank, 'pale');
  }
  for (const [x, y, seed, scale] of [[54, 106, 226, 1.05], [374, 107, 310, 0.98], [604, 111, 508, 0.87]]) {
    ground.rect(x + 17, 132, 22, 2, 'stone');
    tree(ground, x + 27, y, seed, scale);
  }
  for (const [x, height] of [[114, 32], [193, 29], [421, 33], [573, 30]]) lamp(ground, x + 27, height);
  vending(ground, 358);
  house(mid, lights, 604, 86, 27);
  house(mid, lights, 628, 84, 25);
  towerBlock(mid, lights, 646, 63, 32, 'glass', 9);
  towerBlock(mid, lights, 674, 44, 29, 'cream', 10);
  towerBlock(mid, lights, 703, 69, 30, 'slate', 12);
  akihabaraSigns(mid, lights);
  mid.rect(619, 99, 116, 5, 'slate');
  mid.rect(619, 99, 116, 1, 'ice');
  mid.rect(619, 103, 116, 1, 'deep');
  for (const x of [626, 654, 686, 721]) {
    mid.rect(x, 103, 4, 11, 'deep');
    mid.rect(x, 103, 1, 10, 'haze');
  }
  mid.rect(642, 91, 74, 8, 'fog');
  mid.rect(642, 91, 74, 1, 'slate');
  mid.rect(643, 97, 72, 2, 'mint');
  for (let x = 645; x < 713; x += 6) {
    mid.rect(x, 93, 4, 3, 'blue');
    lights.rect(x + 1, 94, 3, 2, 'ice');
  }
  lamp(ground, 671, 31);
  vending(ground, 702);
}

function tokyoTower(a, l, x) {
  a.rect(x, 11, 1, 12, 'red');
  a.rect(x - 1, 20, 3, 10, 'coral');
  a.poly([[x - 2, 26], [x + 2, 26], [x + 4, 57], [x + 8, 75], [x + 20, 114],
    [x + 11, 114], [x + 6, 94], [x - 6, 94], [x - 11, 114], [x - 20, 114], [x - 8, 75], [x - 4, 57]], 'wine');
  for (const [side, color] of [[-1, 'red'], [1, 'coral']]) {
    a.line(x, 27, x + 7 * side, 74, color);
    a.line(x + 7 * side, 74, x + 17 * side, 111, color);
    l.line(x + 7 * side, 74, x + 17 * side, 111, 'amber');
    for (let i = 0; i < 6; i++) {
      const y = 38 + i * 10;
      const d = Math.max(2, Math.floor((y - 26) / 6));
      a.line(x, y + 5, x + d * side, y, i % 2 ? 'paper' : 'coral');
      a.line(x, y, x + (d + 1) * side, y + 5, i % 2 ? 'linen' : 'red');
      l.pixel(x + d * side, y, 'gold');
    }
  }
  for (const [y, w] of [[42, 9], [69, 23], [88, 24]]) {
    a.rect(x - Math.floor(w / 2), y, w, 4, 'paper');
    a.rect(x - Math.floor(w / 2), y + 1, w, 2, 'red');
    l.rect(x - Math.floor(w / 2), y + 1, w, 2, 'gold');
  }
  a.rect(x - 20, 112, 9, 2, 'coral');
  a.rect(x + 12, 112, 8, 2, 'coral');
}

function chineseGate(a, l, x) {
  const roofY = 68;
  a.rect(x - 44, 113, 88, 2, 'stone');
  for (const dx of [-40, -17, 13, 36]) {
    a.rect(x + dx, 77, 5, 37, 'wine');
    a.rect(x + dx + 1, 78, 3, 33, 'red');
    a.rect(x + dx + 1, 80, 1, 29, 'coral');
    a.rect(x + dx - 1, 109, 7, 4, 'slate');
  }
  a.rect(x - 46, 79, 92, 4, 'red');
  a.rect(x - 39, 84, 78, 2, 'gold');
  for (const [y, half] of [[roofY, 42], [roofY - 13, 26]]) {
    a.poly([[x - half - 5, y + 4], [x - half, y + 7], [x - half / 2, y], [x + half / 2, y],
      [x + half, y + 7], [x + half + 5, y + 4], [x + half + 1, y + 11], [x - half - 1, y + 11]], 'wine');
    a.poly([[x - half - 3, y + 5], [x - half + 1, y + 7], [x - half / 2, y], [x + half / 2, y],
      [x + half - 1, y + 7], [x + half + 3, y + 5], [x + half - 1, y + 9], [x - half + 1, y + 9]], 'gold');
    for (let dx = -half + 4; dx < half; dx += 4) a.line(x + Math.round(dx / 2), y + 1, x + dx, y + 8, 'ochre');
    a.rect(x - half / 2, y - 1, half, 1, 'cream');
    l.rect(x - half / 2, y - 1, half, 1, 'gold');
  }
  a.rect(x - 14, 72, 28, 10, 'ink');
  a.rect(x - 13, 73, 26, 8, 'wine');
  const gateTitle = [
    ['...#...', '.#####.', '.#.#.#.', '.#####.', '...#...', '...#...'],
    ['..#.#..', '.#####.', '..#.#..', '#######', '.#####.', '...#...'],
    ['.#..###', '#..#.#.', '.#..###', '##.#.#.', '.#..#..', '.#.#.##'],
  ];
  gateTitle.forEach((rows, i) => {
    a.stamp(x - 11 + i * 8, 74, rows, { '#': 'cream' });
    l.stamp(x - 11 + i * 8, 74, rows, { '#': 'gold' });
  });
  for (const dx of [-30, -21, 21, 30]) {
    a.rect(x + dx, 86, 1, 5, 'ochre');
    a.rect(x + dx - 2, 90, 5, 7, 'red');
    lit(a, l, x + dx - 1, 91, 2, 4, 'coral');
    a.rect(x + dx - 1, 97, 3, 1, 'ochre');
  }
}

function redWarehouse(a, l, x, y, w) {
  a.rect(x, y, w, 114 - y, 'red');
  a.rect(x + w - 6, y, 6, 114 - y, 'wine');
  a.poly([[x - 4, y], [x + 11, y - 9], [x + w - 11, y - 9], [x + w + 4, y]], 'deep');
  a.rect(x + 7, y - 7, 7, 4, 'slate');
  a.rect(x + w - 19, y - 8, 8, 5, 'slate');
  for (let row = y + 5; row < 111; row += 9) {
    a.rect(x, row + 6, w - 3, 1, 'coral');
    for (let col = x + 4; col < x + w - 7; col += 8) {
      a.rect(col, row, 4, 6, 'wine');
      a.rect(col + 1, row - 1, 2, 1, 'linen');
      a.rect(col + 1, row + 1, 2, 4, 'deep');
      if ((col + row) % 3 < 2) l.rect(col + 1, row + 1, 2, 4, 'amber');
    }
  }
  a.rect(x - 1, 112, w + 2, 2, 'stone');
}

function bay({ mid, lights, ground }) {
  towerBlock(mid, lights, 38, 72, 29, 'glass', 11);
  towerBlock(mid, lights, 71, 54, 33, 'slate', 37);
  towerBlock(mid, lights, 151, 34, 38, 'glass', 49);
  towerBlock(mid, lights, 188, 49, 31, 'slate', 72);
  towerBlock(mid, lights, 225, 66, 32, 'glass', 517);
  towerBlock(mid, lights, 265, 78, 22, 'cream', 61);
  tokyoTower(mid, lights, 124);
  house(mid, lights, 293, 86, 29, 'machiya');
  house(mid, lights, 416, 87, 31, 'machiya');
  chineseGate(mid, lights, 367);
  redWarehouse(mid, lights, 468, 81, 63);
  redWarehouse(mid, lights, 530, 88, 54);
  mid.poly([[575, 121], [599, 121], [593, 125], [579, 125]], 'deep');
  mid.rect(582, 117, 10, 4, 'paper');
  mid.rect(584, 115, 4, 2, 'blue');
  mid.rect(581, 126, 21, 1, 'ice');
  for (const x of [67, 210, 324, 443, 576]) lamp(ground, x, 31);
  plantedCherry(ground, 263, 866, 0.82);
  for (const x of [452, 589]) {
    ground.rect(x, 128, 17, 2, 'deep');
    ground.rect(x, 125, 17, 2, 'ochre');
    ground.rect(x + 2, 130, 1, 3, 'slate');
    ground.rect(x + 14, 130, 1, 3, 'slate');
  }
}

function kyotoTower(a, l, x) {
  a.rect(x, 20, 1, 11, 'red');
  a.rect(x - 3, 30, 7, 5, 'slate');
  a.rect(x - 5, 34, 11, 8, 'wine');
  a.rect(x - 7, 39, 15, 4, 'coral');
  a.rect(x - 5, 35, 11, 3, 'ice');
  lit(a, l, x - 4, 39, 9, 2, 'gold');
  a.poly([[x - 3, 43], [x + 4, 43], [x + 6, 60], [x + 8, 80], [x + 11, 103],
    [x - 10, 103], [x - 7, 80], [x - 5, 61]], 'slate');
  a.poly([[x - 2, 43], [x + 3, 43], [x + 4, 69], [x + 9, 101], [x - 9, 101],
    [x - 5, 73]], 'paper');
  a.line(x + 3, 44, x + 8, 101, 'ice');
  a.rect(x - 19, 101, 38, 13, 'sand');
  a.rect(x - 22, 102, 44, 3, 'slate');
  for (let dx = -15; dx <= 13; dx += 7) lit(a, l, x + dx, 106, 4, 5);
}

function kyotoStation(art, lights, x) {
  // Two glass wings and the slanted roof enclosing the central concourse.
  art.rect(x - 48, 78, 39, 35, 'slate');
  art.rect(x - 47, 75, 38, 3, 'deep');
  art.rect(x - 44, 74, 34, 1, 'ice');
  art.rect(x + 23, 71, 21, 42, 'slate');
  art.rect(x + 22, 69, 23, 2, 'deep');
  art.rect(x + 27, 68, 16, 1, 'ice');

  for (const [start, top, columns, rows] of [[-45, 80, 6, 5], [25, 73, 3, 6]]) {
    for (let col = 0; col < columns; col++) {
      for (let row = 0; row < rows; row++) {
        const xx = x + start + col * 6;
        const yy = top + 5 * row;
        const reflection = (col + row) % 5 === 0 ? 'fog' : col % 3 === 0 ? 'ice' : 'haze';
        art.rect(xx, yy, 5, 4, reflection);
        if ((col * 3 + row * 5) % 7 < 2) {
          lights.rect(xx + 1, yy + 2, 3, 1, row % 2 ? 'amber' : 'cream');
        }
      }
    }
  }

  art.poly([[x - 21, 84], [x - 8, 73], [x + 16, 65], [x + 26, 70], [x + 26, 107], [x - 21, 107]], 'deep');
  art.poly([[x - 19, 84], [x - 7, 75], [x + 16, 67], [x + 24, 71], [x + 24, 91], [x - 19, 91]], 'haze');
  art.poly([[x - 15, 83], [x - 6, 76], [x + 14, 69], [x + 19, 71], [x + 13, 81], [x - 8, 86]], 'ice');
  for (const [xx, y, foot] of [[-16, 81, -19], [-9, 76, -12], [-2, 72, -5], [5, 70, 2], [12, 68, 9], [19, 68, 16], [24, 71, 23]]) {
    art.line(x + xx, y, x + foot, 89, 'slate');
  }
  art.line(x - 21, 84, x - 8, 73, 'deep');
  art.line(x - 8, 73, x + 16, 65, 'deep');
  art.line(x + 16, 65, x + 26, 70, 'deep');
  art.line(x - 14, 81, x + 23, 73, 'blue');
  art.line(x - 19, 85, x + 24, 79, 'slate');
  art.rect(x - 21, 88, 47, 2, 'deep');
  art.rect(x - 18, 88, 43, 1, 'ice');
  art.rect(x - 20, 94, 45, 3, 'slate');
  for (let xx = -17; xx <= 21; xx += 5) {
    art.rect(x + xx, 94, 3, 1, 'ice');
    if (xx % 2) lights.rect(x + xx, 94, 2, 1, 'cream');
  }

  art.poly([[x - 7, 92], [x + 5, 92], [x + 18, 112], [x - 17, 112]], 'slate');
  for (let step = 0; step < 7; step++) {
    const left = x - 7 - Math.floor(step * 1.6);
    const row = 93 + step * 3;
    const width = 13 + step * 3;
    art.rect(left, row, width, 1, step % 2 ? 'fog' : 'ice');
    art.rect(left, row + 1, width, 1, 'blue');
    lights.rect(left + 1, row, step < 3 ? 2 : 3, 1, 'gold');
    lights.rect(left + width - 4, row, 3, 1, 'amber');
  }
  art.line(x - 8, 92, x - 19, 112, 'ice');
  art.line(x + 6, 92, x + 19, 112, 'haze');
  art.rect(x - 48, 112, 93, 2, 'deep');
  art.rect(x - 47, 112, 91, 1, 'ice');
}

function raisedBank(a, x, end, y) {
  a.poly([[x, 112], [x + 12, y + 10], [x + 26, y + 10], [x + 36, y], [end - 19, y - 1],
    [end, y + 8], [end, 114], [x, 114]], 'pale');
  a.poly([[x + 5, 113], [x + 32, y + 13], [x + 64, y + 12], [end - 13, y + 5], [end, y + 12],
    [end, 114]], 'mint');
}

function kiyomizu(art, lights, x) {
  // Mount Otowa rises to the hall and continues behind the full timber frame.
  const shape = (points, color) => art.poly(points.map(([dx, y]) => [x + dx, y]), color);
  shape([[-62, 114], [-57, 103], [-52, 101], [-48, 89], [-43, 85], [-39, 74],
    [-30, 71], [-25, 66], [-13, 63], [-7, 58], [2, 61], [6, 57], [12, 58],
    [16, 63], [23, 64], [28, 69], [34, 69], [38, 66], [44, 67], [48, 71],
    [53, 73], [56, 79], [61, 80], [63, 88], [69, 94], [72, 102], [76, 114]], 'mint');
  shape([[-59, 114], [-54, 104], [-43, 102], [-35, 92], [-26, 88], [-10, 89],
    [6, 80], [18, 79], [25, 76], [30, 78], [40, 75], [50, 76], [55, 83],
    [62, 86], [65, 94], [72, 104], [75, 114]], 'teal');
  shape([[43, 92], [50, 87], [57, 91], [61, 90], [68, 97], [72, 101],
    [75, 111], [64, 113], [58, 108], [48, 111], [40, 107]], 'mint');
  shape([[-54, 111], [-47, 103], [-41, 103], [-34, 102], [-25, 107], [-10, 108],
    [2, 103], [17, 104], [33, 108], [46, 107], [58, 111], [66, 110], [72, 114], [-54, 114]], 'pale');

  for (const [dx, y, width] of [[-39, 73, 8], [-28, 67, 9], [18, 68, 7], [38, 69, 7],
    [49, 76, 5], [56, 83, 5], [56, 96, 8], [63, 101, 6], [-49, 101, 5], [-53, 108, 7]]) {
    art.rect(x + dx, y, width - 2, 1, 'pale');
    art.rect(x + dx - 2, y + 1, width, 2, 'mint');
    art.rect(x + dx, y + 3, width + 2, 1, 'teal');
  }

  shape([[-46, 82], [-39, 76], [-10, 76], [-5, 79], [2, 87], [-2, 94],
    [-9, 102], [-18, 106], [-44, 111], [-51, 109]], 'slate');
  shape([[-45, 82], [-39, 78], [-10, 78], [-6, 82], [-9, 92], [-14, 102],
    [-30, 105], [-46, 105], [-49, 109]], 'stone');
  for (const [start, end, y] of [[-44, -10, 83], [-45, -11, 88], [-47, -14, 93], [-48, -17, 98], [-48, -25, 103]]) {
    art.rect(x + start, y, end - start, 1, 'slate');
    for (let dx = start + 3 + y % 3; dx < end - 2; dx += 7) {
      art.rect(x + dx, y - 2, 4, 1, 'sand');
      art.pixel(x + dx + 4, y - 1, 'slate');
    }
  }

  // Behind the ribs is the shaded slope, with the stone foundations stepping downhill.
  shape([[-8, 80], [47, 79], [47, 106], [38, 108], [30, 106], [21, 105],
    [10, 100], [2, 98], [-5, 91]], 'deep');
  shape([[3, 95], [15, 96], [25, 102], [39, 103], [47, 104], [47, 108],
    [27, 109], [14, 104], [5, 101]], 'plum');
  for (const [dx, bottom] of [[0, 93], [7, 98], [14, 101], [21, 103], [28, 105], [35, 106], [42, 108]]) {
    art.rect(x + dx - 1, bottom, 5, 2, 'stone');
    art.rect(x + dx, bottom + 1, 4, 1, 'slate');
    art.rect(x + dx, 79, 2, bottom - 79, 'ink');
    art.rect(x + dx, 81, 1, bottom - 81, 'plum');
  }
  for (const [start, end, y] of [[-2, 46, 83], [1, 46, 89], [8, 46, 95], [20, 46, 101]]) {
    art.rect(x + start, y, end - start, 2, 'wine');
    art.rect(x + start, y, end - start, 1, 'ochre');
  }
  for (const [dx, bottom] of [[-4, 93], [4, 97], [12, 101], [20, 104], [28, 106], [36, 107], [44, 109]]) {
    art.rect(x + dx - 1, bottom, 5, 2, 'slate');
    art.rect(x + dx, bottom, 3, 1, 'sand');
    art.rect(x + dx, 80, 2, bottom - 80, 'wine');
    for (let y = 84; y < bottom; y += 6) art.pixel(x + dx, y, 'ochre');
  }

  art.rect(x - 40, 77, 88, 5, 'ink');
  art.rect(x - 40, 77, 88, 1, 'linen');
  art.rect(x - 40, 79, 88, 2, 'wine');
  art.rect(x - 37, 60, 47, 17, 'ochre');
  art.rect(x - 36, 61, 45, 2, 'linen');
  for (let dx = -34; dx < 7; dx += 7) {
    art.rect(x + dx, 63, 4, 12, 'deep');
    if (dx % 3) lit(art, lights, x + dx + 1, 65, 2, 6, 'amber');
  }
  art.rect(x + 10, 73, 37, 1, 'ochre');
  for (let dx = 11; dx < 48; dx += 4) art.rect(x + dx, 73, 1, 4, 'deep');
  roof(art, x - 16, 44, 29, 12);
}

function pagoda(a, l, x, y) {
  a.rect(x, y - 11, 1, 13, 'wine');
  for (let k = 0; k < 3; k++) {
    const yy = y + k * 11;
    const w = 6 + k * 3;
    a.rect(x - w, yy + 4, w * 2, 9, 'red');
    a.rect(x - w, yy + 5, w * 2, 1, 'gold');
    for (let dx = -w + 2; dx < w - 2; dx += 4) lit(a, l, x + dx, yy + 7, 1, 3, 'amber');
    a.poly([[x - w - 3, yy + 3], [x - w, yy + 3], [x - 3, yy], [x + 3, yy], [x + w, yy + 3],
      [x + w + 3, yy + 3], [x + w + 1, yy + 6], [x - w - 1, yy + 6]], 'deep');
    a.rect(x - w, yy + 5, w * 2, 1, 'stone');
  }
  a.rect(x - 17, y + 33, 35, 3, 'stone');
}

function torii(a, l, x, y, w) {
  const h = Math.round(w * 1.04);
  const q = Math.round(w * .34);
  for (const dx of [-q, q]) {
    a.rect(x + dx - 1, y + 4, 3, h, 'red');
    a.rect(x + dx - 1, y + 5, 1, h - 3, 'coral');
    a.rect(x + dx - 1, y + h, 3, 4, 'ink');
  }
  a.rect(x - q - 2, y + 7, 2 * q + 5, 2, 'wine');
  a.rect(x - Math.floor(w / 2), y + 2, w, 3, 'red');
  a.rect(x - Math.floor(w / 2) - 1, y + 1, w + 2, 1, 'deep');
  a.rect(x - 1, y + 4, 3, 5, 'ochre');
  l.rect(x, y + 5, 1, 3, 'gold');
}

function stoneLamp(art, x, y) {
  art.rect(x - 1, y + 4, 3, 9, 'slate');
  art.rect(x - 3, y + 2, 7, 5, 'stone');
  art.rect(x - 1, y + 3, 3, 2, 'cream');
  art.rect(x - 2, y, 5, 2, 'slate');
  art.rect(x - 3, y + 12, 7, 2, 'deep');
}

function kyoto({ mid, lights, ground }, segment) {
  for (const [x, y, w] of [[45, 84, 33], [79, 89, 27], [171, 91, 26], [285, 89, 30], [725, 83, 35], [763, 87, 28], [800, 86, 42]]) {
    house(mid, lights, x, y, w, 'machiya');
  }
  kyotoTower(mid, lights, 151);
  kyotoStation(mid, lights, 241);
  raisedBank(mid, 306, 481, 98);
  for (const [x, w] of [[329, 30], [371, 39], [424, 32]]) {
    mid.rect(x, 107, w, 4, 'ochre');
    mid.rect(x, 107, w, 1, 'linen');
    mid.rect(x + 2, 111, 2, 8, 'deep');
    mid.rect(x + w - 5, 111, 2, 8, 'deep');
    for (let dx = 4; dx < w - 2; dx += 7) mid.rect(x + dx, 104, 1, 3, 'wine');
    mid.rect(x + 3, 104, w - 7, 1, 'ochre');
  }
  for (const [x, y, width] of [[340, 122, 8], [362, 125, 11], [387, 127, 13], [409, 124, 8], [438, 126, 9]]) {
    mid.rect(x, y, width, 2, 'slate');
    mid.rect(x + 1, y, width - 2, 1, 'linen');
  }
  kiyomizu(mid, lights, 540);
  pagoda(mid, lights, 597, 63);
  const shrineHill = [[617, 114], [641, 108], [662, 104], [678, 98], [694, 91],
    [708, 84], [721, 79], [737, 93], [745, 114]];
  mid.poly(shrineHill, 'mint');
  mid.poly([[620, 114], [645, 109], [670, 104], [681, 100], [695, 92],
    [714, 84], [729, 81], [733, 85], [713, 89], [699, 97], [684, 105], [676, 109], [658, 114]], 'pale');
  for (const [x, y, w] of [[646, 110, 17], [665, 104, 13], [682, 98, 11], [697, 92, 9], [710, 86, 8]]) {
    mid.rect(x, y, w, 1, 'stone');
  }
  for (const [x, y, w] of [[715, 66, 12], [707, 66, 14], [698, 68, 17], [688, 70, 20], [675, 73, 23], [658, 76, 27]]) torii(mid, lights, x, y, w);
  stoneLamp(mid, 644, 93);
  stoneLamp(mid, 702, 96);
  for (const x of [116, 299, 462, 617, 811]) lamp(ground, x, 26);
  for (const x of [59, 320, 575, 787]) {
    ground.rect(x - 3, 133, 8, 1, 'slate');
    pine(ground, x, 133, 30);
  }
  plantedCherry(ground, 192, 964, 0.71);
  const willow = 435;
  ground.line(willow, 132, willow - 3, 104, 'ochre');
  ground.line(willow, 131, willow + 10, 105, 'plum');
  ground.poly([[willow - 18, 105], [willow - 11, 97], [willow + 5, 97], [willow + 20, 106], [willow + 20, 114], [willow - 18, 114]], 'mint');
  for (let dx = -16; dx <= 19; dx += 3) {
    ground.rect(willow + dx, 106, 1, 11 + ((dx + 16) % 5), dx % 2 ? 'pale' : 'teal');
  }
  const [{ startX, endX, rise }] = segment.raisedPaving;
  ground.rect(startX, 140 - rise, endX - startX, rise + 2, 'stone');
  ground.rect(startX + 1, 140 - rise, endX - startX - 2, 2, 'linen');
  ground.rect(startX + 13, 138, 1, 3, 'sand');
}

function castleRoof(a, x, y, half) {
  a.poly([[x - half - 4, y + 2], [x - half + 1, y + 4], [x - half / 2, y], [x + half / 2, y],
    [x + half - 1, y + 4], [x + half + 4, y + 2], [x + half + 1, y + 7], [x - half - 1, y + 7]], 'deep');
  a.poly([[x - half, y + 4], [x - half / 2, y], [x + half / 2, y], [x + half, y + 4], [x + half - 1, y + 6], [x - half + 1, y + 6]], 'teal');
  for (let dx = -half + 3; dx < half; dx += 5) a.line(x + Math.round(dx / 2), y + 1, x + dx, y + 5, 'mint');
  a.rect(x - Math.floor(half / 2), y, half, 1, 'pale');
  a.pixel(x - half - 3, y + 2, 'gold');
  a.pixel(x + half + 2, y + 2, 'gold');
}

function osakaCastle(a, l, x) {
  a.poly([[x - 48, 113], [x - 36, 93], [x + 35, 93], [x + 51, 113]], 'slate');
  a.poly([[x - 44, 113], [x - 36, 94], [x + 28, 94], [x + 37, 113]], 'stone');
  const pick = random(212);
  for (let row = 96; row < 113; row += 4) {
    const size = 37 + Math.floor((row - 94) / 3);
    for (let dx = -size + 4 + pick(4); dx < size - 5; dx += 7) {
      a.rect(x + dx, row, 4 + pick(3), 1, 'linen');
      a.pixel(x + dx + 1, row + 2, 'slate');
    }
  }
  for (const [y, w] of [[40, 15], [52, 23], [64, 27], [76, 34], [88, 42]]) {
    a.rect(x - w + 4, y + 5, w * 2 - 8, 10, 'linen');
    a.rect(x - w + 4, y + 12, w * 2 - 8, 3, 'deep');
    for (let dx = -w + 7; dx <= w - 10; dx += 8) {
      a.rect(x + dx, y + 8, 3, 5, 'slate');
      if (pick(3)) l.rect(x + dx, y + 9, 2, 3, 'gold');
    }
    castleRoof(a, x, y, w);
  }
  a.rect(x - 6, 37, 2, 4, 'gold');
  a.rect(x + 4, 37, 2, 4, 'gold');
  a.pixel(x - 6, 36, 'cream');
  a.pixel(x + 5, 36, 'cream');
}

function tsutenkaku(a, l, x) {
  a.rect(x, 22, 1, 11, 'wine');
  a.rect(x - 3, 33, 7, 4, 'blue');
  a.rect(x - 7, 37, 15, 8, 'slate');
  a.rect(x - 9, 43, 19, 5, 'ice');
  a.rect(x - 6, 45, 13, 2, 'blue');
  l.rect(x - 7, 44, 15, 2, 'gold');
  a.rect(x - 8, 48, 17, 5, 'blue');
  a.rect(x - 10, 52, 21, 3, 'slate');
  a.poly([[x - 5, 54], [x + 5, 54], [x + 6, 82], [x + 15, 114], [x + 10, 114], [x + 5, 96],
    [x - 5, 96], [x - 10, 114], [x - 15, 114], [x - 6, 82]], 'haze');
  for (let y = 58; y < 112; y += 5) {
    const d = Math.round(Math.max(5, (y - 69) / 4));
    a.line(x - d, y, x + d, y + 4, 'slate');
    a.line(x + d, y, x - d, y + 4, 'paper');
  }
  a.rect(x + 5, 58, 5, 20, 'teal');
  for (let y = 60; y < 76; y += 4) lit(a, l, x + 6, y, 3, 2, 'ice');
  a.rect(x - 17, 112, 34, 2, 'deep');
}

function ring(art, x, y, radius, thickness, color) {
  const outer = radius ** 2;
  const inner = (radius - thickness) ** 2;
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const square = dx * dx + dy * dy;
      if (square > inner && square <= outer) art.pixel(x + dx, y + dy, color);
    }
  }
}

function wheel(art, lights, x, y) {
  const radius = 34;
  for (const side of [-1, 1]) {
    art.poly([[x + 2 * side, y + 2], [x + 35 * side, 111],
      [x + 28 * side, 111], [x - 2 * side, y + 5]], 'slate');
    art.line(x + 2 * side, y + 5, x + 33 * side, 110, 'ochre');
    art.line(x + 4 * side, y + 15, x + 29 * side, 110, 'stone');
    art.rect(x + 31 * side - 5, 111, 11, 3, 'deep');
    art.rect(x + 31 * side - 4, 111, 9, 1, 'sand');
  }
  art.rect(x - 25, 100, 51, 3, 'slate');
  art.rect(x - 25, 100, 51, 1, 'ochre');
  art.line(x - 14, 84, x + 24, 101, 'stone');
  art.line(x + 14, 84, x - 24, 101, 'stone');

  const point = (distance, index, count) => {
    const angle = 2 * Math.PI * index / count;
    return [x + Math.round(Math.cos(angle) * distance), y + Math.round(Math.sin(angle) * distance)];
  };
  for (let i = 0; i < 12; i++) {
    const [xx, yy] = point(radius - 1, i, 12);
    art.line(x, y, xx, yy, i % 2 ? 'sand' : 'ochre');
  }
  ring(art, x, y, radius, 3, 'wine');
  ring(art, x, y, radius - 1, 1, 'gold');
  ring(art, x, y, radius - 6, 1, 'ochre');

  for (let i = 0; i < 24; i++) {
    const [xx, yy] = point(radius - 0.8, i, 24);
    art.pixel(xx, yy, i % 2 ? 'cream' : 'ice');
    lights.pixel(xx, yy, i % 2 ? 'gold' : 'ice');
  }
  for (let i = 0; i < 12; i++) {
    const [xx, yy] = point(radius, i, 12);
    art.rect(xx, yy - 1, 1, 4, 'plum');
    art.rect(xx - 2, yy + 2, 5, 3, 'wine');
    art.rect(xx - 1, yy + 1, 3, 1, 'ochre');
    art.rect(xx - 1, yy + 2, 3, 2, i % 2 ? 'cream' : 'ice');
    lights.rect(xx - 1, yy + 2, 3, 1, i % 2 ? 'gold' : 'azure');
  }

  art.rect(x - 3, y - 3, 7, 7, 'wine');
  art.rect(x - 4, y - 2, 9, 5, 'ochre');
  lit(art, lights, x - 2, y - 2, 5, 5, 'gold');
  art.pixel(x, y, 'white');
  lights.pixel(x, y, 'cream');
}

function crabSign(art, lights, x, y) {
  lightbox(art, lights, x - 19, y - 3, 39, 24, 'wine', 'red', 'coral');
  for (const side of [-1, 1]) {
    for (let leg = 0; leg < 3; leg++) {
      const top = y + 8 + leg * 2;
      const elbow = x + (13 - leg * 2) * side;
      const toe = x + (16 - leg * 2) * side;
      art.line(x + 6 * side, top + 1, elbow, top, 'red');
      art.line(x + 6 * side, top, elbow, top - 1, 'coral');
      art.line(elbow, top - 1, toe, top + 3, 'red');
      lights.line(x + 6 * side, top, elbow, top - 1, 'coral');
      lights.line(elbow, top - 1, toe, top + 3, 'amber');
    }
    const claw = [
      [7, 10], [9, 6], [8, 4], [9, 0], [11, -1], [11, 3], [13, 3],
      [15, 0], [17, 1], [17, 4], [15, 7], [12, 8], [10, 11],
    ].map(([dx, dy]) => [x + side * dx, y + dy]);
    art.poly(claw, 'coral');
    lights.poly(claw, 'coral');
    art.line(x + 10 * side, y + 1, x + 10 * side, y + 4, 'gold');
    art.line(x + 16 * side, y + 2, x + 14 * side, y + 5, 'amber');
    lights.line(x + 10 * side, y + 1, x + 10 * side, y + 4, 'gold');
    lights.line(x + 16 * side, y + 2, x + 14 * side, y + 5, 'gold');
  }
  const shell = [[x - 8, y + 7], [x - 5, y + 5], [x + 6, y + 5], [x + 9, y + 7],
    [x + 9, y + 12], [x + 6, y + 15], [x - 5, y + 15], [x - 9, y + 12]];
  art.poly(shell, 'red');
  lights.poly(shell, 'red');
  art.rect(x - 5, y + 6, 11, 2, 'coral');
  lights.rect(x - 5, y + 6, 11, 2, 'coral');
  for (const eye of [-4, 4]) {
    art.rect(x + eye, y + 4, 2, 2, 'cream');
    art.pixel(x + eye, y + 5, 'ink');
    lights.pixel(x + eye, y + 4, 'cream');
  }
  art.rect(x - 3, y + 11, 7, 1, 'amber');
  lights.rect(x - 3, y + 11, 7, 1, 'gold');
}

function dotonboriSigns(art, lights) {
  crabSign(art, lights, 462, 81);
  lightbox(art, lights, 487, 85, 32, 29, 'cobalt', 'azure', 'ice');
  art.rect(491, 106, 24, 1, 'azure');
  art.rect(494, 109, 18, 1, 'blue');
  const runner = [
    '.hh............hh', '..hh..........hh.', '...hh..hhh....hh.',
    '...hh.hhhhh..hh..', '....hh.hh.h..hh..', '.....hh.hh..hh...',
    '......##h###.....', '......######.....', '......#####......',
    '......#####......', '....@@@@@@@......', '...@@@...@@@.....',
    '..##......##.....', '..##.......###...', '..##........####.',
    '.###..........##.', '###............##',
  ];
  iconLight(art, lights, 494, 88, runner,
    { '#': 'white', '@': 'ice', h: 'peach' }, { '#': 'cream', '@': 'azure', h: 'cream' });

  lightbox(art, lights, 531, 78, 13, 15, 'deep', 'teal', 'mint');
  art.rect(534, 83, 7, 1, 'mint');
  art.rect(534, 87, 7, 1, 'ice');
  lights.rect(534, 83, 7, 1, 'mint');
  lights.rect(534, 87, 7, 1, 'ice');
  art.rect(553, 79, 5, 5, 'wine');
  art.poly([[551, 82], [560, 82], [565, 87], [565, 93], [561, 98],
    [550, 98], [546, 94], [546, 87]], 'wine');
  art.poly([[551, 83], [560, 83], [564, 88], [564, 93], [560, 97],
    [551, 97], [547, 93], [547, 88]], 'amber');
  art.rect(552, 85, 7, 10, 'gold');
  art.rect(554, 85, 3, 10, 'cream');
  art.rect(548, 90, 16, 1, 'ochre');
  lights.rect(551, 86, 9, 3, 'gold');
  lights.rect(551, 91, 9, 4, 'gold');
  lights.rect(554, 85, 3, 10, 'cream');
  art.rect(552, 98, 7, 2, 'wine');

  lightbox(art, lights, 530, 101, 34, 12, 'wine', 'ochre', 'gold');
  art.rect(536, 109, 22, 1, 'linen');
  for (const x of [539, 546, 553]) {
    art.rect(x - 2, 105, 5, 3, 'amber');
    art.rect(x - 1, 104, 3, 1, 'gold');
    art.rect(x - 1, 108, 3, 1, 'ochre');
    art.pixel(x, 106, 'cream');
    lights.rect(x - 1, 105, 3, 2, 'gold');
    lights.pixel(x, 106, 'cream');
  }

  for (const [x, y, width, face, trim, glow] of [
    [583, 104, 45, 'wine', 'ochre', 'gold'], [646, 77, 23, 'wine', 'red', 'coral'],
    [645, 90, 24, 'cobalt', 'azure', 'ice'],
  ]) {
    lightbox(art, lights, x, y, width, 8, face, trim, glow);
    art.rect(x + 5, y + 4, width - 10, 1, trim);
    lights.rect(x + 5, y + 4, width - 10, 1, glow);
  }

  for (const [x, near, far] of [[462, 'coral', 'wine'], [502, 'azure', 'blue'],
    [550, 'gold', 'ochre'], [604, 'gold', 'ochre'], [658, 'azure', 'blue']]) {
    for (const [dx, y, width, glint] of [[-10, 117, 7, true], [1, 118, 10, true], [-7, 121, 11, false],
      [5, 122, 6, false], [-13, 124, 6, false], [0, 126, 9, false], [-5, 128, 4, false]]) {
      art.rect(x + dx, y, width, 1, glint ? 'pale' : 'haze');
      lights.rect(x + dx, y, width, 1, glint ? near : far);
    }
  }
}

function arcade(a, l, x, width) {
  a.rect(x, 89, width, 25, 'linen');
  a.poly([[x - 3, 89], [x + 9, 82], [x + width - 9, 82], [x + width + 3, 89]], 'slate');
  a.rect(x - 2, 89, width + 4, 2, 'ice');
  for (let dx = 4; dx < width - 6; dx += 12) {
    a.rect(x + dx, 98, 8, 15, 'deep');
    lit(a, l, x + dx + 2, 103, 4, 6, 'amber');
    a.rect(x + dx - 1, 96, 10, 3, dx % 3 ? 'mauve' : 'teal');
  }
}

function osaka({ mid, lights, ground }) {
  for (const [x, y, w, c] of [[42, 86, 34, 'glass'], [216, 78, 35, 'cream'], [253, 68, 31, 'slate'],
    [291, 85, 29, 'glass'], [383, 64, 30, 'glass'], [419, 74, 22, 'cream'], [449, 78, 32, 'cream'],
    [484, 69, 36, 'slate'], [527, 76, 40, 'glass'], [581, 94, 49, 'cream'], [641, 73, 33, 'slate']]) {
    towerBlock(mid, lights, x, y, w, c, x + 51);
  }
  osakaCastle(mid, lights, 153);
  tsutenkaku(mid, lights, 348);
  house(mid, lights, 698, 87, 28);
  arcade(mid, lights, 209, 96);
  wheel(mid, lights, 605, 59);
  dotonboriSigns(mid, lights);
  for (const x of [91, 199, 314, 461, 559, 679]) lamp(ground, x, 30);
  plantedCherry(ground, 51, 803, 0.71);
  plantedCherry(ground, 368, 769, 0.62);
  vending(ground, 691);
}

function rail({ far, mid, lights, ground }) {
  far.rect(21, 106, 56, 8, 'ice');
  far.rect(32, 102, 15, 4, 'pale');
  pole(mid, 26, 64, 105);
  pole(mid, 70, 59, 105);
  mid.line(23, 67, 47, 70, 'slate');
  mid.line(47, 70, 76, 62, 'slate');
  mid.rect(15, 104, 67, 4, 'slate');
  mid.rect(15, 104, 67, 1, 'ice');
  for (const x of [33, 62]) mid.rect(x, 108, 4, 6, 'deep');
  mid.rect(29, 95, 37, 8, 'paper');
  mid.rect(29, 100, 37, 2, 'teal');
  for (let x = 32; x < 64; x += 6) lit(mid, lights, x, 97, 3, 2, 'ice');
  for (const x of [34, 68]) {
    ground.rect(x, 103, 2, 29, 'deep');
    for (let y = 108; y <= 127; y += 5) ground.rect(x, y, 2, 2, 'gold');
    ground.line(x - 4, 98, x + 5, 106, 'gold');
    ground.line(x - 4, 106, x + 5, 98, 'gold');
    ground.rect(x - 3, 108, 8, 3, 'ink');
    ground.pixel(x - 2, 109, 'red');
    ground.pixel(x + 3, 109, 'coral');
  }
  for (let y = 134; y < 160; y += 3) ground.rect(42, y, 14, 1, 'stone');
  ground.rect(42, 134, 1, 26, 'deep');
  ground.rect(55, 134, 1, 26, 'deep');
}

function alley({ far, mid, lights, ground }) {
  far.poly([[12, 113], [28, 100], [43, 95], [70, 101], [83, 113]], 'ice');
  pine(mid, 29, 113, 23);
  house(mid, lights, 45, 83, 31, 'machiya');
  for (let y = 117; y < 131; y += 3) mid.rect(36 - (y - 117), y, 31 + (y - 117) * 2, 2, 'stone');
  stoneLamp(ground, 25, 115);
  stoneLamp(ground, 73, 115);
  for (let x = 31; x < 65; x += 6) {
    ground.pixel(x, 138 + (x % 5), 'stone');
    ground.pixel(x + 1, 149 + (x % 4), 'linen');
  }
}

function seaBridge({ far, mid, lights, ground }) {
  far.poly([[9, 114], [22, 109], [33, 105], [51, 101], [72, 109], [91, 114]], 'ice');
  far.rect(56, 87, 5, 24, 'fog');
  far.rect(55, 87, 7, 4, 'blue');
  far.rect(54, 86, 9, 2, 'slate');
  far.rect(57, 88, 3, 2, 'cream');
  mid.rect(10, 110, 76, 3, 'blue');
  mid.rect(10, 109, 76, 1, 'ice');
  for (const x of [26, 70]) {
    mid.rect(x - 1, 84, 3, 34, 'slate');
    mid.rect(x - 1, 118, 2, 12, 'slate');
    mid.rect(x, 82, 1, 48, 'ice');
  }
  for (let x = 10; x <= 86; x++) {
    const arch = x >= 26 && x <= 70 ? Math.round(89 + 13 * (1 - ((x - 48) / 22) ** 2)) : 89 + Math.round(Math.min(Math.abs(x - 26), Math.abs(x - 70)) / 2);
    mid.pixel(x, arch, 'azure');
    if (x % 5 === 0) mid.rect(x, arch, 1, 109 - arch, 'blue');
  }
  for (const x of [16, 76]) lamp(ground, x, 25);
  // Retain the reflection in the right seam strip, clear of the tower foot.
  mid.rect(72, 125, 4, 1, 'ice');
  lights.rect(26, 110, 1, 1, 'cream');
  lights.rect(70, 110, 1, 1, 'cream');
}

const painters = {
  'tokyo-east': [tokyo, 'tokyo', 71],
  'tokyo-yokohama': [bay, 'port', 219],
  kyoto: [kyoto, 'hills', 295],
  osaka: [osaka, 'osaka', 336],
  'connector-rail': [rail, 'rail', 361],
  'connector-alley': [alley, 'alley', 374],
  'connector-bridge': [seaBridge, 'bridge', 489],
};

export function paint(piece, height) {
  const images = Object.fromEntries(Object.keys(piece.layers).map((id) => [id, new Raster(piece.width, height)]));
  const { far, mid, lights, ground } = images;
  const [draw, style, seed] = painters[piece.id];
  const farPainter = farScenes[piece.id];
  horizon(far, mid, piece.width, seed, piece.edgeLeft && !farPainter);
  farPainter?.(far, images['far-lights']);
  streets(ground, piece.width, seed + 1, style);
  draw(images, piece);

  // Leave the night layer strictly attached to visible daytime geometry.
  for (let i = 0; i < lights.data.length; i += 4) {
    if (lights.data[i + 3] && !mid.data[i + 3]) lights.data.fill(0, i, i + 4);
  }
  return images;
}
