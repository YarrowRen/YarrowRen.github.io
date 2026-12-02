import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { Raster } from "./raster.mjs";

const colors = {
  d: "deep", s: "slate", b: "blue", c: "ice", h: "haze", p: "skin",
  q: "peach", f: "fog", n: "linen", g: "gold", o: "ochre", l: "sand",
  r: "rose", v: "wine", m: "mauve", t: "teal", a: "mint", k: "plum",
  w: "paper", u: "cobalt",
};

export async function crouchSheet({ frameWidth, frameHeight, animations }) {
  const source = fileURLToPath(new URL("./reference/heroine.png", import.meta.url));
  const { data, info } = await sharp(source).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const sheet = new Raster(info.width, info.height + frameHeight);
  sheet.data.set(data);
  const row = animations.crouch.row * frameHeight;
  const torso = [
    "....ddddd....", "...duuucdd...", "..dbfccnddd..", ".ddnlllnkdd..",
    ".dofndndkddd.", ".dooodkddldd.", "..dddddkddkd.", "...dddddddd..",
  ];
  for (let frame = 0; frame < animations.crouch.frames; frame++) {
    const left = frame * frameWidth;
    sheet.stamp(left + 8, row + 22, torso, colors);
    for (let y = 1; y <= 16; y++) {
      for (let x = 6; x <= 24; x++) {
        const i = (y * info.width + x) * 4;
        if (data[i + 3] === 0) continue;
        const j = ((row + y + 6 + frame) * sheet.width + left + x + 2) * 4;
        sheet.data.set(data.subarray(i, i + 4), j);
      }
    }
  }
  return sheet;
}

export function drawUmbrella({ frameSize, rain, snow }) {
  const art = new Raster(frameSize * 2, frameSize);
  const canopy = [
    "......hhhs......", "....hhf...hh....", "...hf..c....h...",
    "..hf..c..h...h..", ".hf..c....h...h.", "hf..c......h...h",
    "hhhhhhhsssssssss", "......hs........", "......hs........",
    "......hs........", "......hs........", "......hs........",
    "......hs........", "......hs.d......", "......hssd......",
    ".......ss.......",
  ];
  for (const frame of [rain, snow]) art.stamp(frame * frameSize, 0, canopy, colors);
  art.stamp(snow * frameSize + 3, 0, ["...www....", ".ww...ww..", "ww.....ww."], colors);
  return art;
}

const outfits = {
  "akiba-maid": {
    head: [".sfsfsfs..", "sfsfsfsfs.", "sddssssd..", "sdppppps..", "sdqppdpps.", "sdqpppppps", ".sdqpppps.", "..sdppps.."],
    body: ["...ss....", "..sfdss..", ".sdffdds.", "sdfffnss.", "sdfffnds.", ".dffffdds", ".dfffnnds", "sdffnnndd", "sddddddds"],
    legs: "s", prop: "flyer",
  },
  salaryman: {
    head: ["..ssss....", ".sddsss...", "sdddddss..", "sdqqppps..", ".dqppdpps.", ".dqpppppps", "..dppppps.", "...dppps.."],
    body: ["...dd....", "..sfcdd..", ".shbsdds.", ".shbsdds.", ".shbsdds.", "..sbsdds.", "..sbsdd..", "..sdsdd..", "..sdsdd.."],
    legs: "d", prop: "case",
  },
  "harbor-visitor": {
    head: ["...ccc....", "..cffffc..", ".cfffbffc.", ".cbbbbbbcs", "..spqppps.", "..sqppdpps", "...spppps.", "....spps.."],
    body: ["...cc....", "..cbfc...", ".sffffcs.", ".sbbbbcs.", ".sffffcs.", "..sbbbcs.", "..sfffcs.", "..ssssss.", "..saaass."],
    legs: "s", prop: "bag",
  },
  "kimono-woman": {
    head: ["..sss.....", ".sddss....", ".sddddss..", "sddsddds..", "sddqppps..", ".sdqpdpps.", "..dqppppps", "...dpppps."],
    body: ["...rr....", "..rrnrr..", ".mrrnrmm.", ".mrmnmmm.", ".mggggmm.", ".mggggmm.", "..mrrrmm.", "..mrrrmm.", "..mrrrmm.", ".mrrmrmm."],
    legs: "k", prop: "sleeve",
  },
  "kimono-man": {
    head: ["...sss....", "..sdddss..", ".sddddds..", ".sdddqps..", ".sdqpppps.", ".sdqpdppps", "..sppppps.", "...sppps.."],
    body: ["...bb....", "..bcbbs..", ".sbbcbbs.", ".sbbcbbs.", ".sllllbs.", ".sllllbs.", "..sbbbs..", "..sbbbs..", "..sbbbs..", ".sbbbs..."],
    legs: "s", prop: "sleeve",
  },
  "osaka-local": {
    head: ["..sss.....", ".sdddss...", "sddsdddss.", "sddqpppps.", ".sdssdsdss", ".sdqppppps", "..dppppps.", "...dppps.."],
    body: ["...ss....", "..sbkds..", ".sbggmds.", ".sbmkgds.", ".sbggmds.", ".sbkmgds.", "..bbmds..", "..sbdds..", "..sbdds.."],
    legs: "k", prop: "sleeve",
  },
};

export function drawNpc({ id, frameWidth: w, frameHeight: h, frames }) {
  const { head, body, legs, prop } = outfits[id];
  const art = new Raster(w * frames, h);
  for (let frame = 0; frame < frames; frame++) {
    const x = frame * w;
    const stride = [0, 2, 0, -2][frame];
    const outfitBob = frame % 2;
    art.stamp(x + 5, 2 + outfitBob, head, colors);
    art.stamp(x + 5, 10 + outfitBob, body, colors);
    for (const [leg, toe] of [[8 - stride, "s"], [11 + stride, legs]]) {
      art.rect(x + leg, 19, 2, 4, colors[legs]);
      art.rect(x + leg, 23, 3, 1, colors[toe]);
    }
    if (prop === "flyer") {
      const y = [13, 10, 8, 10][frame];
      art.line(x + 12, 15, x + 16, y + 1, "slate");
      art.rect(x + 15, y, 2, 2, "peach");
      art.stamp(x + 16, y - 2, [".wf", "wf.", "f.."], colors);
    } else if (prop === "case") {
      const swing = frame === 1 ? 1 : 0;
      art.rect(x + 12 + swing, 17, 5, 5, "plum");
      art.rect(x + 13 + swing, 17, 3, 1, "ochre");
      art.pixel(x + 14 + swing, 19, "gold");
    } else if (prop === "bag") {
      art.stamp(x + 3, 13, [".t..", "ttt.", "taat", "taat", ".tt."], colors);
    } else {
      art.rect(x + 13, 15 + outfitBob, 2, 2, "skin");
    }
  }
  return art;
}
