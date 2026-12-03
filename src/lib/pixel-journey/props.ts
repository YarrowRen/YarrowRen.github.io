import { wrap } from "./assets";
import type { LivingArt } from "./living-art";
import data from "./living-data.json";
import type { View } from "./scene";
import type { Theme } from "./types";

export type PropId = keyof typeof data.props;
export type CityId = keyof typeof data.slots;
export type Livery = (typeof data.liveries)[CityId];

export interface StreetProp {
  city: CityId;
  localX: number;
  x: number;
  id: PropId;
  added: number;
  fired?: number;
}

export const propIds = Object.keys(data.props) as PropId[];
export const signedGap = (x: number, center: number, width: number) =>
  wrap(x - center + width / 2, width) - width / 2;

export function drawProp(
  view: View,
  art: LivingArt,
  prop: StreetProp,
  left: number,
  baseY: number,
  elapsed: number,
  theme: Theme,
  opacity: number
) {
  const { ctx, reduced } = view;
  const { id } = prop;
  const {
    size: [width, height],
    base,
  } = data.props[id];
  const sprite = art.get("props/" + id, theme);
  if (!sprite) return;
  const since = elapsed - (prop.fired ?? -Infinity);
  const lit = since < 1.5;
  const shake =
    !reduced && since < 0.45
      ? Math.round(Math.sin(since * 70) * (1 - since) * 2)
      : 0;
  const x = Math.round(left);
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x, baseY);
  ctx.fillStyle = "rgba(24, 30, 44, 0.32)";
  ctx.fillRect(-base / 2 - 1, 0, base + 2, 2);
  ctx.translate(shake, 0);
  ctx.drawImage(sprite, -width / 2, -height, width, height);
  if (id === "vending" && theme === "dark") {
    ctx.fillStyle = "rgba(244,188,105,.28)";
    ctx.fillRect(-8, -29, 13, 14);
    ctx.fillStyle = "#F4BC69";
    for (let row = -26; row <= -18; row += 4)
      for (let col = -7; col <= 3; col += 3) ctx.fillRect(col, row, 1, 1);
  } else if (id === "torii" && since < 7.5) {
    for (let col = -15; col <= 15; col++) {
      const row =
        21 - height + Math.round(8 * Math.sin(((col + 15) / 30) * Math.PI));
      ctx.fillStyle = col % 6 === 0 ? "#F7D8D7" : "rgba(234,186,192,.65)";
      ctx.fillRect(col, row, 1, col % 6 === 0 ? 2 : 1);
    }
  } else if (id === "bus-stop" && (lit || theme === "dark")) {
    ctx.fillStyle =
      lit && Math.floor(since * 8) % 2 === 0 ? "#FFFDF3" : "#F4BC69";
    ctx.fillRect(-5, -34, 10, 2);
  }
  if (id === "shrine" && since < 0.8) {
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 3 ? "#F4BC69" : "#FFFDF3";
      const y = -19 - Math.round(since * (10 + ((i * 11) % 22))) - (i % 5);
      const x = Math.round((i - 4) * (1 + since * 3));
      ctx.fillRect(x, y, i % 3 ? 1 : 3, 1);
      if (i % 3 === 0) ctx.fillRect(x + 1, y - 1, 1, 3);
    }
  }
  ctx.restore();
}

export const busWidth = 108;
export const busHeight = 44;

export function drawBus(
  view: View,
  art: LivingArt,
  livery: Livery,
  x: number,
  wheelY: number,
  direction: number,
  elapsed: number,
  theme: Theme
) {
  const sprite = art.get("props/bus-" + livery, theme);
  if (!sprite) return;
  const { ctx } = view;
  ctx.save();
  ctx.translate(Math.round(x), wheelY);
  ctx.scale(direction, 1);
  ctx.fillStyle = "rgba(24, 30, 44, 0.32)";
  ctx.fillRect(-busWidth / 2 + 1, 0, busWidth - 2, 2);
  const bounce = view.reduced
    ? 0
    : Math.round((Math.sin(elapsed * 12) + 1) / 2);
  const sourceWidth =
    "naturalWidth" in sprite ? sprite.naturalWidth : sprite.width;
  const sourceHeight =
    "naturalHeight" in sprite ? sprite.naturalHeight : sprite.height;
  const body = 35;
  ctx.drawImage(
    sprite,
    0,
    0,
    sourceWidth,
    (body + 1) * 2,
    -busWidth / 2,
    -busHeight - bounce,
    busWidth,
    body + 1
  );
  ctx.drawImage(
    sprite,
    0,
    body * 2,
    sourceWidth,
    sourceHeight - body * 2,
    -busWidth / 2,
    body - busHeight,
    busWidth,
    busHeight - body
  );
  ctx.fillStyle =
    theme === "dark" ? "rgba(249,200,139,.35)" : "rgba(227,242,240,.16)";
  for (let column = -47; column < 45; column += 16)
    ctx.fillRect(column, -34 - bounce, 12, 9);
  if (theme === "dark") {
    for (let row = 0; row < 6; row++) {
      ctx.fillStyle =
        row < 2 || row > 3 ? "rgba(244,188,105,.08)" : "rgba(244,188,105,.18)";
      ctx.fillRect(52, -13 + row, 30 + row * 3, 1);
    }
    ctx.fillStyle = "#FDE3A5";
    ctx.fillRect(49, -14, 4, 3);
  }
  ctx.restore();
}
