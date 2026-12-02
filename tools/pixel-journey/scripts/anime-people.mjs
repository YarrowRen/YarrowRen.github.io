import assert from "node:assert/strict";
import { actorStamps, stampColors } from "./anime-stamps.mjs";
import { Raster } from "./raster.mjs";

const grid = 32;
const boots = {
  stockings: ["XDXX", "XDDX", "XDDX", "XSXX", "XSSXX", "XXXXX"],
  trousers: ["XDXX", "XSDX", "XSDX", "XBDX", "XDDXX", "XXXXX"],
  hakama: ["XSPX", "XDPX", "XPDX", "XSDX", "XDDXX", "XXXXX"],
  sandals: ["XeeX", "XesX", "XesX", "XWSX", "XogXX", "XXXXX"],
  brown: ["XodX", "XdoX", "XolX", "XdoX", "XodXX", "XXXXX"],
  trainers: ["XSBX", "XSAX", "XDAX", "XWIX", "XWIXX", "XXXXX"],
  lace: ["XPPX", "XmPX", "XmgX", "XmPX", "XPmXX", "XXXXX"],
};
const wardrobe = {
  "akiba-maid": "stockings", salaryman: "trousers", "harbor-visitor": "stockings",
  "kimono-woman": "sandals", "kimono-man": "hakama", "osaka-local": "trousers",
  "heroine-sailor": "stockings", "heroine-traveler": "brown",
  "heroine-hoodie": "trainers", "heroine-taisho": "lace",
};
const tall = new Set(["salaryman", "kimono-man", "osaka-local"]);
const flyer = [
  "......XXX",
  ".....XWWX",
  "...XXXIFX",
  ".XXssXXX",
  "XCBXsX.",
  "XCBXX..",
  ".XXX...",
];
const hips = ["XDDDDSDDDX", "XDDSSSDDDX", "XXDDDDSDXX"];

function put(tile, x, y, rows) {
  tile.stamp(x, y, rows, stampColors);
}

function figure(id, floor, options = {}) {
  const { stride = 0, lean = 0, raise = 0, duck = 0, closed = false, wave = 0 } = options;
  const tile = new Raster(grid, grid);
  const { head, body, tail } = actorStamps[id];
  const shoulders = floor - 14 + duck - raise;
  const crown = floor - (tall.has(id) ? 29 : 28) + duck - raise;
  const trousers = boots[wardrobe[id]];
  const legY = floor - trousers.length - raise;
  const legs = [[11 - stride, Math.max(0, -stride)], [17 + stride, Math.max(0, stride)]];
  if (tail) put(tile, lean - Math.sign(stride), crown, tail);

  // The waistband joins each 6-row leg's upper two rows. The skirt or
  // jacket covers that joint, leaving four exposed rows at the heel.
  put(tile, 11 + lean, floor - 8 - raise, hips);
  for (const [x, lift] of legs) put(tile, x, legY - lift, trousers);
  put(tile, lean, shoulders, body);
  if (id === "akiba-maid") put(tile, 20, shoulders - 1 + wave, flyer);
  put(tile, lean, crown, head);
  if (closed) put(tile, 13 + lean, crown + 9, ["XX....XX", "ee....ee", "ee....ee"]);

  validatePose(tile, id, shoulders, floor - raise, duck, legs);
  return tile;
}

function validatePose(tile, id, shoulders, heel, duck, legs) {
  const opaque = (x, y) => tile.data[(y * grid + x) * 4 + 3] !== 0;
  const middle = (y) => Array.from({ length: 17 }, (_, i) => i + 8).some(x => opaque(x, y));
  for (let y = shoulders + 2; y < heel; y++)
    assert(middle(y), id + " has a transparent torso-to-sole row at " + y);

  // A prop cannot mask a disconnected leg. Trace both heels back to the
  // torso using only orthogonally touching opaque pixels.
  const visited = new Set();
  const pending = [((shoulders + 4) * grid) + 16];
  assert(opaque(16, shoulders + 4), id + " torso anchor is transparent");
  while (pending.length) {
    const index = pending.pop();
    if (visited.has(index)) continue;
    visited.add(index);
    const x = index % grid;
    const y = Math.floor(index / grid);
    for (const [dx, dy] of [[-1,0],[1,0],[0,-1],[0,1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && nx < grid && ny >= 0 && ny < grid && opaque(nx, ny))
        pending.push(ny * grid + nx);
    }
  }
  for (const [left, lift] of legs) {
    const y = heel - 1 - lift;
    for (let x = left; x < left + 5; x++) {
      assert(opaque(x, y) && visited.has(y * grid + x), id + " heel is disconnected from torso");
    }
  }
  for (const [width, height] of [[5,4], [4,5]]) {
    for (let y = 0; y <= grid - height; y++) {
      for (let x = 0; x <= grid - width; x++) {
        if (!opaque(x, y)) continue;
        const rgba = (px, py) => (py * grid + px) * 4;
        const color = tile.data.subarray(rgba(x, y), rgba(x, y) + 4);
        const flat = Array.from({ length: height }, (_, dy) => dy).every(dy =>
          Array.from({ length: width }, (_, dx) => dx).every(dx => {
            const i = rgba(x + dx, y + dy);
            return color.every((value, channel) => value === tile.data[i + channel]);
          })
        );
        assert(!flat, id + " contains a flat block larger than 4×4");
      }
    }
  }
  if (!duck) {
    let first = grid;
    for (let y = 0; y < heel; y++) if (middle(y)) { first = y; break; }
    assert(heel - first >= 27 && heel - first <= 29, id + " standing or walking height");
  }
}

function doubleFrame(atlas, tile, column, row) {
  const frame = grid * 2;
  const doubled = new Uint8ClampedArray(frame * 4);
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      const i = (y * grid + x) * 4;
      const rgba = tile.data.subarray(i, i + 4);
      doubled.set(rgba, x * 8);
      doubled.set(rgba, x * 8 + 4);
    }
    const offset = ((row * frame + y * 2) * atlas.width + column * frame) * 4;
    atlas.data.set(doubled, offset);
    atlas.data.set(doubled, offset + atlas.width * 4);
  }
}

export function drawNpc({ id, frameWidth, frameHeight, frames }) {
  assert.equal(frameWidth, grid * 2);
  assert.equal(frameHeight, grid * 2);
  const atlas = new Raster(frameWidth * frames, frameHeight);
  for (let index = 0; index < frames; index++) {
    const stride = id === "akiba-maid" ? 0 : [0,1,0,-1][index];
    const tile = figure(id, 32, { stride, wave: [0,-1,-2,-1][index] });
    doubleFrame(atlas, tile, index, 0);
  }
  return atlas;
}

export function drawCandidate({ id, frameWidth, frameHeight, animations }) {
  assert.equal(frameWidth, grid * 2);
  assert.equal(frameHeight, grid * 2);
  const clips = Object.entries(animations);
  const atlas = new Raster(frameWidth * Math.max(...clips.map(([, clip]) => clip.frames)),
    frameHeight * Math.max(...clips.map(([, clip]) => clip.row + 1)));
  for (const [action, clip] of clips) {
    for (let index = 0; index < clip.frames; index++) {
      const tile = figure(id, 30, {
        stride: action === "walk" ? [2,1,0,-2,-1,0][index] : 0,
        lean: action === "walk" ? 1 : action === "crouch" ? 2 : 0,
        duck: action === "crouch" ? 2 + index : 0,
        raise: action === "jump_up" || action === "jump_fall" ? 1 + index : 0,
        closed: action === "idle" && index === 2,
      });
      doubleFrame(atlas, tile, index, clip.row);
    }
  }
  return atlas;
}
