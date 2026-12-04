import { Raster } from "./raster.mjs";

// The illustration grid sets the large color clusters. Half-step coordinates
// make a sharper edge on the 2× atlas without changing the shape of the sprite.
function brush(art, x, y, density) {
  return {
    shape: (color, points) => art.poly(
      points.map(([dx, dy]) => [(x + dx) * density, (y + dy) * density]), color
    ),
    rect: (color, dx, dy, w, h) =>
      art.rect((x + dx) * density, (y + dy) * density, w * density, h * density, color),
  };
}

function frameInto(atlas, tile, column, row) {
  for (let y = 0; y < tile.height; y++) {
    const start = y * tile.width * 4;
    const dest = ((row * tile.height + y) * atlas.width + column * tile.width) * 4;
    atlas.data.set(tile.data.subarray(start, start + tile.width * 4), dest);
  }
}

// Silver-lilac swatches are local to Yarrow's hair.
const yarrowHair = {
  back: Buffer.from("8b7297ff", "hex"),
  base: Buffer.from("d4d0e4ff", "hex"),
  fringe: Buffer.from("ab91b4ff", "hex"),
  shine: Buffer.from("eeeaf7ff", "hex"),
  softShine: Buffer.from("e2dcecff", "hex"),
  edgeShine: Buffer.from("c3bdd3ff", "hex"),
};

// Large unbroken swatches: one hard outline, a violet shadow block along the
// back, and a broken lilac-white arc over the crown.
function journeyHead({ shape, rect }, blink, hair) {
  shape("ink", [[-12,9],[-10,9],[-10,6],[-8,6],[-8,4],[-6,4],[-6,2],[-4,2],[-4,1],[-1,1],[-1,2],[2,2],[2,1],[4,1],[4,2],[6,2],[6,4],[8,4],[8,6],[9,6],[9,9],[10,9],[10,12],[9,12],[9,15],[8,15],[8,17],[5,17],[5,18],[-5,18],[-5,17],[-8,17],[-8,15],[-10,15],[-10,13],[-11,13],[-11,11],[-12,11]]);
  shape(hair.back, [[-11,9],[-9,9],[-9,6],[-7,6],[-7,4],[-5,4],[-5,3],[-3,3],[-3,2],[-1,2],[-1,3],[2,3],[2,2],[4,2],[4,3],[6,3],[6,5],[7,5],[7,7],[8,7],[8,9],[9,9],[9,12],[8,12],[8,15],[7,15],[7,16],[4,16],[4,17],[-4,17],[-4,16],[-7,16],[-7,14],[-9,14],[-9,12],[-10,12],[-10,10],[-11,10]]);
  shape(hair.base, [[-8,8],[-7,6],[-5,4],[-3,3],[5,3],[7,6],[8,8],[8,13],[6,15],[-5,15],[-6,12],[-8,11]]);
  shape(hair.fringe, [[-7,8],[-6,10],[-4,11],[-3,10],[1,10],[1,9],[2,9],[2,11],[5,11],[5,9],[6,9],[6,11],[8,11],[8,14],[7,14],[7,16],[4,16],[4,17],[-4,17],[-4,16],[-6,16],[-6,13],[-7,13]]);
  rect(hair.shine, -7, 5, 2, 2);
  rect(hair.shine, -5, 3, 2, 2);
  rect(hair.shine, -3, 2, 2, 2);
  rect(hair.shine, 1, 3, 3, 1);
  rect(hair.softShine, 4, 4, 2, 1);
  rect(hair.edgeShine, 6, 5, 1, 2);
  rect(hair.softShine, -8, 7, 2, 2);
  rect(hair.base, -8, 9, 1, 2);

  shape("skin", [[-3,11],[0,11],[0,12],[3,12],[3,11],[6,11],[6,12],[7,12],[7,15],[6,15],[6,17],[4,17],[4,18],[-1,18],[-1,17],[-3,17],[-3,15],[-4,15],[-4,13],[-3,13]]);
  shape("peach", [[-1,13],[6,13],[6,16],[5,17],[0,17],[-1,16],[-2,16],[-2,14]]);
  rect("skin", -6, 12, 1, 2);
  rect("coral", -2, 15, 2, 1);
  rect("peach", 5, 15, 1, 1);
  if (blink) {
    rect("deep", -2, 13, 2, 1);
    rect("deep", 4, 13, 2, 1);
  } else {
    rect("ink", -2, 11, 2, 1);
    rect("cobalt", -1, 12, 1, 2);
    rect("azure", -1, 13.5, 1, 0.5);
    rect("ink", 4, 11, 2, 1);
    rect("cobalt", 5, 12, 1, 2);
    rect("azure", 5, 13.5, 1, 0.5);
  }
  rect("paper", -4, 15, 1, 2);
  rect("teal", -4, 14, 1, 1);
}

function journeyCoat({ shape, rect }, tail) {
  shape("ink", [[-5,-1],[4,-1],[4,0],[6,0],[6,2],[7,2],[7,4],[6,4],[6,6],[7,6],[7,9],[5,9],[5,10],[-5,10],[-5,9],[-7-tail,9],[-7-tail,8],[-8-tail,8],[-8-tail,7],[-7-tail,7],[-7-tail,4],[-6,4],[-6,1],[-5,1]]);
  shape("cobalt", [[-5,1],[4,1],[4,2],[6,2],[6,4],[5,4],[5,6],[6,6],[6,8],[4,9],[-5,9],[-5,8],[-7-tail,8],[-7-tail,5],[-5,5]]);
  shape("blue", [[-5,2],[-2,2],[-2,4],[1,4],[1,5],[5,5],[5,7],[-4,7],[-4,6],[-6,6],[-6,4],[-5,4]]);
  rect("slate", -7-tail, 5, 1, 2);
  shape("paper", [[-4,0],[-2,0],[-2,1],[1,1],[1,0],[3,0],[3,2],[1,2],[1,3],[-2,3],[-2,2],[-4,2]]);
  rect("teal", -1, 2, 2, 3);
  rect("mint", 0, 2, 1, 1);
  rect("ink", -3, 6, 8, 3);
  rect("linen", -2, 6, 6, 2);
  rect("paper", -1, 6, 5, 1);
  rect("ochre", 0, 7, 1, 1);
  rect("gold", 0, 6.5, 1, 0.5);
  rect("skin", 6, 3, 1, 2);
  rect("peach", 6, 3, 1, 1);
}

function journeyBoot({ rect }, lift) {
  rect("ink", 0, -4 - lift, 3, 4);
  rect("ink", 2, -2 - lift, 2, 2);
  rect("slate", 1, -4 - lift, 1, 1);
}

function drawJourneyPose(art, density, [bob, stride, rear, lead, lean, crouch], blink, hair) {
  const mid = art.width / (2 * density) + 1;
  const ground = art.height / density - 2;
  journeyBoot(brush(art, mid - 4 - stride, ground, density), rear);
  journeyBoot(brush(art, mid + 1 + stride, ground, density), lead);
  const shoulder = ground - 13 + bob + Math.min(crouch, 2);
  const tail = Math.min(1, Math.max(0, stride + rear));
  journeyCoat(brush(art, mid + lean, shoulder, density), tail);
  journeyHead(brush(art, mid + lean, ground - 30 + bob + crouch, density), blink, hair);
}

export function drawYarrow({ frameWidth, frameHeight, pixelDensity, animations }, hair = yarrowHair) {
  const poses = {
    idle: [[0,0,0,0,0,0], [0.5,0,0,0,0,0], [0.5,0,0,0,0,0], [0,0,0,0,0,0]],
    walk: [[0,2,0,1,1,0], [-0.5,1,0,2,1,0], [0,0,0,1,0,0],
      [0,-2,1,0,1,0], [-0.5,-1,2,0,1,0], [0,0,1,0,0,0]],
    jump_up: [[0,1,2,0,1,0], [0,0,3,1,1,0]],
    jump_fall: [[0,1,1,3,1,0], [0,1,1,1,0,0]],
    crouch: [[0,-1,0,0,2,4], [0.5,-1,0,0,2,4]],
  };
  const rows = Object.entries(animations);
  const atlas = new Raster(
    Math.max(...rows.map(([, clip]) => clip.frames)) * frameWidth,
    Math.max(...rows.map(([, clip]) => clip.row + 1)) * frameHeight
  );
  for (const [action, clip] of rows) {
    for (let frame = 0; frame < clip.frames; frame++) {
      const tile = new Raster(frameWidth, frameHeight);
      drawJourneyPose(tile, pixelDensity, poses[action][frame], action === "idle" && frame === 2, hair);
      frameInto(atlas, tile, frame, clip.row);
    }
  }
  return atlas;
}
export function drawUmbrella({ frameSize, rain, snow }) {
  const art = new Raster(frameSize * 2, frameSize);
  const colors = { h: "haze", s: "slate", f: "fog", c: "ice", d: "deep", w: "paper" };
  const canopy = [
    "..........hhhs..........",
    ".......hhhf...shh.......",
    ".....hhf.c...h...shh....",
    "...hfh..c...h..h....sh..",
    "..hf...c...h....h....sh.",
    ".hf...c...h.......h...sh",
    "hf...c...h.........h...s",
    "hccchhhhssshhhhhssshhsss",
    "...............hs.......",
    "...............hs.......",
    "...............hs.......",
    "...............hs.......",
    "...............hs.......",
    "...............hs.......",
    "...............hs.......",
    "...............hs.......",
    "...............hs.......",
    "...............hs.......",
    "...............hs.......",
    "...............hs.......",
    "...............hs..d....",
    "...............hs..d....",
    "...............hsssd....",
    "................ssss....",
  ];
  const snowcap = [
    "..........wwww..........",
    ".......www....www.......",
    ".....ww..........ww.....",
    "...ww...............ww..",
    "..w..................w..",
  ];
  for (const frame of [rain, snow]) art.stamp(frame * frameSize, 0, canopy, colors);
  art.stamp(snow * frameSize, 0, snowcap, colors);
  return art;
}
