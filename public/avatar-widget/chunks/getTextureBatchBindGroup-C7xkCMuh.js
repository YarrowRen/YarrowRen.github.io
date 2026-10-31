import { B as p } from "./CanvasPool-CuTM4B60.js";
import { T as a } from "./widget-Be8mMeV5.js";
const d = {};
function G(t, o, u) {
  let e = 2166136261;
  for (let r = 0; r < o; r++)
    e ^= t[r].uid, e = Math.imul(e, 16777619), e >>>= 0;
  return d[e] || f(t, o, e, u);
}
function f(t, o, u, e) {
  const r = {};
  let i = 0;
  for (let n = 0; n < e; n++) {
    const s = n < o ? t[n] : a.EMPTY.source;
    r[i++] = s.source, r[i++] = s.style;
  }
  const c = new p(r);
  return d[u] = c, c;
}
export {
  G as g
};
