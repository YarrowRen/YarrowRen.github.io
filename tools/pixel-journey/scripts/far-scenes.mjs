import { cloud } from './raster.mjs';

// Interpolate the elevation and write solid pixel columns down to the shared horizon.
function ridge(art, points, tone) {
  for (let i = 1; i < points.length; i++) {
    const [left, start] = points[i - 1];
    const [right, end] = points[i];
    for (let x = left; x < right; x++) {
      const t = (x - left) / (right - left);
      const eased = t * t * (3 - 2 * t);
      const y = Math.round(start + (end - start) * eased);
      art.rect(x, y, 1, 114 - y, tone);
    }
  }
}

function mist(art, x, y, width, tone = 'fog') {
  art.rect(x + 5, y, width - 14, 1, tone);
  art.rect(x, y + 1, width, 1, tone);
  art.rect(x + 17, y + 2, width - 39, 1, 'ice');
}

function bayBridge(art, lights, x) {
  const deck = 74;
  const towers = [x + 24, x + 94];
  for (const [i, tower] of towers.entries()) {
    const top = 43 + i;
    for (const side of [-1, 1]) {
      for (const [rise, reach] of [[3, 29], [7, 22], [11, 16], [15, 10]]) {
        art.line(tower, top + rise, tower + reach * side, deck, rise === 3 ? 'haze' : 'ice');
      }
    }
    art.poly([[tower - 3, top], [tower + 2, top], [tower + 4, 91], [tower - 4, 91]], 'haze');
    art.line(tower + 1, top + 2, tower + 2, 88, 'ice');
    art.rect(tower - 5, 90, 11, 22, 'ice');
    art.rect(tower - 2, top - 1, 4, 2, 'ice');
    lights.pixel(tower, top - 1, i ? 'coral' : 'amber');
  }
  art.rect(x - 10, deck, 141, 3, 'haze');
  art.rect(x - 10, deck, 141, 1, 'ice');
  art.rect(x + 11, deck + 1, 101, 1, 'haze');
  for (const pier of [x - 1, x + 52, x + 120]) art.rect(pier, deck + 3, 2, 30, 'ice');
  mist(art, x - 17, 105, 153, 'pale');
}

function sailHotel(art, x) {
  art.poly([[x, 113], [x + 2, 46], [x + 9, 43], [x + 17, 45], [x + 26, 49],
    [x + 36, 57], [x + 46, 69], [x + 54, 85], [x + 60, 113]], 'ice');
  art.poly([[x + 1, 113], [x + 4, 46], [x + 10, 44], [x + 19, 47], [x + 27, 51],
    [x + 34, 58], [x + 41, 70], [x + 46, 86], [x + 48, 113]], 'fog');
  art.poly([[x + 4, 85], [x + 5, 48], [x + 12, 46], [x + 20, 50], [x + 28, 57],
    [x + 32, 67], [x + 29, 80], [x + 24, 90]], 'paper');
  art.poly([[x + 28, 75], [x + 35, 76], [x + 41, 85], [x + 47, 101], [x + 47, 113],
    [x + 15, 113], [x + 19, 99]], 'ice');
  for (const [y, width] of [[60, 20], [66, 23], [72, 24], [78, 25], [84, 28], [91, 35]]) {
    art.rect(x + 6, y, width, 1, 'fog');
  }
  art.line(x + 3, 49, x + 1, 108, 'ice');
}

function landmarkTower(art, lights, x) {
  art.poly([[x - 20, 113], [x - 17, 100], [x - 14, 70], [x - 12, 38],
    [x - 8, 32], [x + 12, 32], [x + 16, 38], [x + 17, 69], [x + 19, 100], [x + 23, 113]], 'haze');
  art.poly([[x - 20, 113], [x - 13, 70], [x - 11, 39], [x - 7, 33], [x + 5, 33],
    [x + 5, 108], [x + 10, 113]], 'ice');
  art.rect(x - 6, 30, 18, 2, 'ice');
  art.rect(x + 3, 27, 2, 5, 'haze');
  lights.pixel(x + 3, 27, 'coral');
  for (const [y, span] of [[38, 23], [47, 26], [54, 27], [61, 28], [68, 28], [75, 29], [82, 30], [89, 31], [96, 31]]) {
    art.rect(x - 9, y, span, 1, 'ice');
  }
  art.line(x + 5, 34, x + 5, 103, 'pale');
  art.rect(x - 14, 104, 33, 3, 'fog');
}

function yokohama(art, lights) {
  cloud(art, 50, 15, 0.72);
  cloud(art, 201, 20, 0.86);
  cloud(art, 560, 14, 0.55);

  ridge(art, [[24, 114], [71, 109], [105, 109], [143, 103], [181, 108], [217, 102],
    [267, 104], [323, 102], [379, 109], [446, 107], [483, 96], [528, 98], [579, 104],
    [616, 114]], 'ice');
  ridge(art, [[24, 114], [68, 112], [113, 110], [177, 109], [227, 111], [283, 108], [347, 110],
    [405, 112], [458, 108], [517, 106], [570, 112], [616, 114]], 'pale');

  bayBridge(art, lights, 247);
  for (const [x, y, w] of [[427, 92, 18], [445, 82, 14], [457, 74, 17], [517, 92, 13],
    [577, 86, 13], [587, 91, 11]]) {
    art.rect(x, y, w, 112 - y, 'ice');
    art.rect(x + 1, y + 3, w - 2, 1, 'fog');
  }
  sailHotel(art, 474);
  landmarkTower(art, lights, 550);
  const ship = 585;
  art.poly([[ship, 105], [ship + 25, 105], [ship + 20, 108], [ship + 4, 108]], 'paper');
  art.rect(ship + 5, 101, 14, 4, 'white');
  art.rect(ship + 8, 99, 7, 3, 'fog');
  art.rect(ship + 8, 103, 10, 1, 'ice');
  art.rect(ship - 3, 109, 24, 1, 'ice');
  art.rect(ship - 6, 111, 18, 1, 'fog');
  for (const [x, y, width] of [[31, 111, 22], [91, 107, 14], [196, 112, 26],
    [346, 109, 22], [394, 111, 31], [468, 111, 35], [523, 110, 23]]) {
    art.rect(x, y, width, 1, 'fog');
  }
}

function yasakaPagoda(art, x, top) {
  art.rect(x, top, 1, 8, 'haze');
  art.rect(x - 2, top + 5, 5, 2, 'haze');
  for (let level = 0; level < 5; level++) {
    const y = top + 8 + level * 5;
    const half = 4 + level;
    art.rect(x - half + 2, y + 2, 2 * half - 3, 5, 'ice');
    art.poly([[x - half - 1, y + 1], [x - half + 1, y + 1], [x - 2, y - 1],
      [x + 3, y - 1], [x + half - 1, y + 1], [x + half + 2, y + 1],
      [x + half + 1, y + 3], [x - half, y + 3]], 'haze');
    art.rect(x - half, y + 2, 2 * half + 1, 1, 'blue');
    art.rect(x - half + 2, y + 3, 2 * half - 3, 1, 'pale');
  }
  art.rect(x - 7, top + 34, 15, 3, 'ice');
}

function higashiyama(art) {
  cloud(art, 78, 18, 0.68);
  cloud(art, 239, 22, 0.8);
  cloud(art, 676, 18, 0.93);
  ridge(art, [[24, 114], [76, 97], [136, 71], [208, 58], [266, 71], [312, 57],
    [371, 51], [406, 45], [447, 53], [518, 67], [589, 61], [654, 51],
    [721, 58], [796, 73], [848, 91], [872, 114]], 'fog');
  ridge(art, [[24, 114], [84, 104], [151, 84], [216, 69], [263, 76], [304, 69],
    [365, 54], [406, 51], [444, 55], [487, 69], [528, 77], [599, 73],
    [655, 64], [717, 70], [761, 78], [823, 95], [872, 114]], 'ice');
  ridge(art, [[24, 114], [80, 111], [143, 95], [191, 80], [264, 86], [316, 79],
    [368, 59], [410, 54], [446, 59], [482, 73], [536, 88], [584, 84],
    [643, 73], [694, 80], [749, 87], [803, 99], [872, 114]], 'haze');
  ridge(art, [[24, 114], [102, 113], [155, 105], [223, 97], [276, 105], [333, 102],
    [383, 95], [462, 92], [530, 102], [593, 98], [644, 91], [731, 99], [796, 106],
    [872, 114]], 'pale');

  mist(art, 284, 84, 86, 'ice');
  yasakaPagoda(art, 327, 69);
  mist(art, 89, 100, 161);
  mist(art, 270, 101, 113);
  mist(art, 360, 91, 116, 'ice');
  mist(art, 461, 103, 121);
  mist(art, 588, 95, 142);
  mist(art, 692, 105, 122, 'ice');
  art.rect(290, 98, 44, 1, 'ice');
  art.rect(579, 99, 77, 1, 'pale');
}

function harukas(art, lights, x) {
  art.poly([[x - 23, 113], [x - 23, 71], [x - 17, 71], [x - 17, 52],
    [x - 11, 52], [x - 11, 36], [x + 8, 33], [x + 15, 36],
    [x + 15, 52], [x + 21, 52], [x + 21, 71], [x + 26, 71], [x + 26, 113]], 'haze');
  art.poly([[x - 23, 113], [x - 23, 71], [x - 17, 71], [x - 17, 52], [x - 11, 52],
    [x - 11, 36], [x + 6, 33], [x + 6, 113]], 'ice');
  art.rect(x - 12, 51, 28, 2, 'pale');
  art.rect(x - 18, 70, 40, 2, 'pale');
  for (const [y, width] of [[39, 24], [45, 24], [57, 34], [63, 34], [76, 44], [83, 44], [90, 44]]) {
    art.rect(x + 24 - width, y, width - 10, 1, 'fog');
  }
  art.pixel(x + 8, 33, 'paper');
  lights.pixel(x + 8, 33, 'amber');
}

function sunTower(art, x, y) {
  const silhouette = [[-16, 73], [-15, 52], [-10, 38], [-8, 29], [-14, 26], [-23, 16],
    [-24, 10], [-21, 9], [-17, 15], [-10, 18], [-5, 17], [-3, 10], [-4, 8],
    [-5, 5], [-3, 1], [0, 0], [4, 1], [6, 5], [5, 8], [3, 10], [5, 17],
    [10, 18], [17, 15], [20, 10], [23, 9], [24, 12], [21, 19], [13, 26],
    [8, 29], [10, 38], [15, 54], [18, 73]];
  art.poly(silhouette.map(([dx, dy]) => [x + dx, y + dy]), 'fog');
  art.poly([[-16, 73], [-14, 52], [-8, 34], [-5, 29], [-5, 40], [-7, 49], [-5, 73]]
    .map(([dx, dy]) => [x + dx, y + dy]), 'ice');
  art.poly([[1, 12], [4, 19], [7, 21], [14, 20], [19, 15], [21, 16],
    [18, 23], [10, 28], [6, 31], [9, 42], [2, 40], [-2, 33], [-3, 23]]
    .map(([dx, dy]) => [x + dx, y + dy]), 'paper');
  art.poly([[-5, 5], [-3, 1], [0, 0], [4, 1], [6, 5], [4, 8], [-3, 8]]
    .map(([dx, dy]) => [x + dx, y + dy]), 'linen');
  art.rect(x - 2, y + 3, 6, 1, 'paper');
  art.pixel(x - 1, y + 5, 'stone');
  art.pixel(x + 2, y + 5, 'stone');
  art.poly([[-4, 30], [-2, 27], [3, 27], [5, 30], [4, 35], [0, 37], [-4, 34]]
    .map(([dx, dy]) => [x + dx, y + dy]), 'pale');
  art.rect(x - 2, y + 31, 5, 1, 'stone');
  art.pixel(x + 1, y + 33, 'stone');
}

function shinkansen(art, lights, x, y) {
  art.poly([[x - 13, y + 13], [x - 4, y + 10], [x + 5, y + 8], [x + 67, y + 8],
    [x + 76, y + 10], [x + 83, y + 15], [x + 75, y + 21], [x - 17, y + 21]], 'pale');
  art.poly([[x, y + 7], [x + 5, y + 7], [x + 12, y + 3], [x + 18, y + 1],
    [x + 59, y + 1], [x + 65, y + 4], [x + 69, y + 6], [x + 69, y + 8], [x, y + 8]], 'paper');
  art.rect(x + 9, y + 6, 55, 1, 'haze');
  art.line(x + 9, y + 6, x + 16, y + 3, 'haze');
  for (let dx = 20; dx < 61; dx += 5) art.rect(x + dx, y + 4, 3, 1, 'ice');
  for (const dx of [21, 31, 46, 56]) lights.pixel(x + dx, y + 4, 'amber');
}

function ikoma(art, lights) {
  cloud(art, 42, 20, 0.76);
  cloud(art, 277, 17, 0.97);
  cloud(art, 634, 23, 0.77);

  ridge(art, [[24, 114], [104, 93], [166, 76], [244, 52], [277, 49], [307, 44],
    [344, 44], [403, 51], [462, 49], [520, 56], [580, 63], [650, 74], [706, 91],
    [744, 114]], 'fog');
  ridge(art, [[24, 114], [91, 101], [148, 87], [221, 75], [274, 62], [304, 53],
    [336, 53], [381, 58], [421, 61], [456, 55], [499, 62], [544, 69],
    [611, 72], [671, 87], [716, 103], [744, 114]], 'ice');
  ridge(art, [[24, 114], [115, 109], [179, 96], [231, 89], [279, 78], [323, 80],
    [379, 72], [423, 74], [487, 77], [541, 83], [612, 84], [680, 98], [744, 114]], 'pale');
  mist(art, 74, 97, 150, 'ice');
  mist(art, 215, 85, 115);
  mist(art, 619, 94, 90, 'ice');
  harukas(art, lights, 222);
  shinkansen(art, lights, 294, 76);
  sunTower(art, 552, 36);
}

export const farScenes = { 'tokyo-yokohama': yokohama, kyoto: higashiyama, osaka: ikoma };
