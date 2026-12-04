import sharp from 'sharp';

export const palette = {
  ink: '#293849', deep: '#394B5C', slate: '#53677D', blue: '#5476A0',
  cobalt: '#2954A3', azure: '#749AC1', haze: '#91AAC0', ice: '#C4D6DA',
  fog: '#D9E5E3', paper: '#F8F7F3', white: '#FFFDF3', peach: '#F2D8C1',
  skin: '#F0BB98', ochre: '#B87D58', amber: '#D79348', gold: '#F4BC69',
  cream: '#FDE3A5', coral: '#DD8075', red: '#BE5556', wine: '#88475B',
  plum: '#695365', mauve: '#916B86', rose: '#CF98AB', blush: '#EABAC0',
  petal: '#F7D8D7', teal: '#497F87', mint: '#72A6A2', water: '#98BCBE',
  pale: '#BBD1CA', stone: '#A79D99', sand: '#CBB8A5', linen: '#E5D1BA',
};

const rgba = Object.fromEntries(Object.entries(palette).map(([key, hex]) => {
  const code = Number.parseInt(hex.slice(1), 16);
  return [key, [code >> 16, (code >> 8) & 255, code & 255, 255]];
}));

export class Raster {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.data = new Uint8ClampedArray(width * height * 4);
  }

  pixel(x, y, color) {
    if (!Number.isInteger(x) || !Number.isInteger(y)) throw new Error("Noninteger pixel " + x + "," + y);
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      this.data.set(typeof color === "string" ? rgba[color] : color, (y * this.width + x) * 4);
    }
  }

  rect(x, y, width, height, color) {
    for (let row = y; row < y + height; row++) {
      for (let col = x; col < x + width; col++) this.pixel(col, row, color);
    }
  }

  line(x, y, endX, endY, color) {
    const dx = Math.abs(endX - x);
    const dy = -Math.abs(endY - y);
    const sx = Math.sign(endX - x);
    const sy = Math.sign(endY - y);
    let error = dx + dy;
    while (true) {
      this.pixel(x, y, color);
      if (x === endX && y === endY) return;
      const step = 2 * error;
      if (step >= dy) { error += dy; x += sx; }
      if (step <= dx) { error += dx; y += sy; }
    }
  }

  poly(points, color) {
    const rows = points.map(([, y]) => y);
    for (let y = Math.min(...rows); y < Math.max(...rows); y++) {
      const cuts = [];
      for (let i = 0; i < points.length; i++) {
        const [x1, y1] = points[i];
        const [x2, y2] = points[(i + 1) % points.length];
        const sample = y + 0.5;
        if (sample >= Math.min(y1, y2) && sample < Math.max(y1, y2)) {
          cuts.push(x1 + (sample - y1) * (x2 - x1) / (y2 - y1));
        }
      }
      cuts.sort((a, b) => a - b);
      for (let i = 0; i < cuts.length; i += 2) {
        const start = Math.ceil(cuts[i] - 0.5);
        const end = Math.ceil(cuts[i + 1] - 0.5);
        this.rect(start, y, end - start, 1, color);
      }
    }
  }

  stamp(x, y, rows, colors) {
    for (const [dy, row] of rows.entries()) {
      for (const [dx, glyph] of [...row].entries()) {
        if (glyph === '.') continue;
        if (!colors[glyph]) throw new Error('Unknown sprite glyph ' + glyph);
        this.pixel(x + dx, y + dy, colors[glyph]);
      }
    }
  }

  encode() {
    return sharp(Buffer.from(this.data), { raw: { width: this.width, height: this.height, channels: 4 } })
      .png({ compressionLevel: 9, palette: false })
      .toBuffer();
  }
}

export function random(seed) {
  return (max) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * max);
  };
}

export function cloud(raster, x, y, size) {
  const points = [[0, 11], [6, 11], [9, 7], [17, 7], [19, 4], [27, 4], [31, 0], [41, 0], [45, 4], [53, 4], [58, 8], [68, 8], [72, 11], [87, 11], [91, 14], [3, 14]];
  const adjust = (shape) => shape.map(([dx, dy]) => [x + Math.round(dx * size), y + Math.round(dy * size)]);
  raster.poly(adjust(points), 'white');
  raster.poly(adjust([[4, 13], [22, 12], [29, 9], [39, 9], [43, 11], [61, 11], [66, 12], [84, 12], [91, 14], [4, 14]]), 'fog');
  raster.rect(x + Math.round(29 * size), y + Math.round(17 * size), Math.round(36 * size), 1, 'paper');
}

export function roof(art, x, ridge, halfWidth, depth) {
  const edge = ridge + depth;
  const hip = Math.floor(halfWidth * 0.58);
  art.poly([
    [x - halfWidth - 7, edge - 4], [x - halfWidth, edge - 2], [x - hip, ridge + 3],
    [x - hip + 3, ridge], [x + hip - 3, ridge], [x + hip, ridge + 3],
    [x + halfWidth, edge - 2], [x + halfWidth + 7, edge - 4],
    [x + halfWidth + 3, edge + 2], [x - halfWidth - 3, edge + 2],
  ], 'deep');
  art.poly([
    [x - halfWidth, edge - 2], [x - hip, ridge + 3], [x + hip, ridge + 3],
    [x + halfWidth, edge - 2],
  ], 'slate');
  for (let i = -halfWidth + 5; i <= halfWidth - 5; i += 5) {
    art.line(x + Math.round(i * 0.57), ridge + 3, x + i, edge - 2, 'blue');
    art.pixel(x + i + 1, edge - 1, 'azure');
  }
  art.rect(x - hip - 1, ridge + 1, 2 * hip + 2, 1, 'azure');
  art.rect(x - halfWidth - 3, edge + 2, 2 * halfWidth + 6, 2, 'ink');
  art.rect(x - halfWidth + 2, edge + 4, 2 * halfWidth - 4, 1, 'ochre');
  art.rect(x - hip - 1, ridge - 2, 3, 2, 'deep');
  art.rect(x + hip - 2, ridge - 2, 3, 2, 'deep');
}

export function tree(art, x, y, seed, size) {
  const pick = random(seed);
  const shape = [[-27, -15], [-26, -23], [-19, -27], [-17, -34], [-8, -36], [-4, -41], [6, -41], [11, -35], [21, -35], [27, -30], [28, -25], [34, -22], [34, -14], [29, -9], [24, -9], [20, -4], [11, -3], [5, -7], [-4, -3], [-12, -5], [-17, -10], [-24, -10]];
  const place = (shape) => shape.map(([dx, dy]) => [x + Math.round(dx * size), y + Math.round(dy * size)]);
  art.poly(place([[-8, 26], [-5, 21], [-4, 2], [-14, -11], [-11, -16], [-3, -7], [0, -16], [3, -17], [3, -5], [15, -17], [17, -12], [4, 5], [4, 19], [7, 25], [11, 27]]), 'plum');
  art.line(x - 2, y + Math.round(24 * size), x, y - 2, 'ochre');
  art.line(x, y + 3, x + Math.round(13 * size), y - Math.round(11 * size), 'ochre');
  art.poly(place(shape), 'mauve');
  art.poly(place([[-26, -19], [-25, -24], [-18, -28], [-16, -34], [-7, -36], [-4, -40], [6, -40], [11, -35], [21, -34], [26, -30], [27, -24], [32, -22], [33, -16], [28, -12], [22, -13], [17, -8], [9, -8], [3, -13], [-6, -9], [-13, -13], [-20, -12]]), 'rose');
  const blooms = [[-17, -24], [-11, -30], [0, -34], [8, -29], [18, -27], [25, -20], [-17, -18], [-5, -24], [4, -20], [15, -17], [-3, -16]];
  for (const [dx, dy] of blooms) {
    const bx = x + Math.round(dx * size);
    const by = y + Math.round(dy * size);
    const w = Math.max(3, Math.round((6 + pick(5)) * size));
    art.rect(bx - 2, by - 2, w - 3, 2, 'petal');
    art.rect(bx - 4, by, w, 3, 'blush');
    art.rect(bx - 2, by + 3, w - 2, 2, 'blush');
    art.rect(bx - 3, by, 3, 1, 'petal');
    art.pixel(bx + 1, by - 1, 'paper');
  }
  for (const [dx, dy] of [[-26, -5], [-19, 3], [16, 2], [28, -2], [19, 11], [-29, 9], [32, 15]]) {
    art.rect(x + Math.round(dx * size), y + Math.round(dy * size), 2, 1, 'blush');
  }
}

export function lamp(art, x, height) {
  const y = 132 - height;
  art.rect(x, y + 6, 2, height - 6, 'deep');
  art.rect(x, y + 12, 1, height - 13, 'slate');
  art.rect(x - 2, 130, 6, 3, 'deep');
  art.rect(x - 2, y + 1, 7, 7, 'deep');
  art.rect(x - 1, y, 5, 1, 'slate');
  art.rect(x - 1, y + 2, 5, 4, 'cream');
  art.rect(x, y + 2, 3, 3, 'paper');
  art.rect(x - 3, y + 7, 9, 1, 'slate');
}

export function vending(art, x) {
  art.rect(x - 3, 132, 27, 2, 'stone');
  art.rect(x, 101, 20, 32, 'wine');
  art.rect(x + 1, 101, 16, 29, 'red');
  art.rect(x + 1, 101, 16, 2, 'coral');
  art.rect(x + 2, 104, 13, 15, 'ink');
  art.rect(x + 3, 105, 11, 13, 'ice');
  for (const [row, colors] of [[107, ['mint', 'gold', 'red', 'blue']], [111, ['red', 'blue', 'mint', 'gold']], [115, ['gold', 'mint', 'red', 'blue']]]) {
    for (let i = 0; i < colors.length; i++) {
      art.rect(x + 4 + 2 * i, row, 1, 2, colors[i]);
    }
    art.rect(x + 3, row + 2, 11, 1, 'paper');
  }
  art.rect(x + 15, 120, 3, 5, 'deep');
  art.pixel(x + 16, 121, 'mint');
  art.rect(x + 4, 124, 8, 3, 'wine');
  art.rect(x + 5, 124, 6, 1, 'plum');
  art.rect(x + 1, 131, 18, 1, 'ochre');
}
