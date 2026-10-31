import { w as Xt, R as $, d as xt, m as Ze, M as H, f as K, P as st, a as It, N as Qe, C as j, T as J, I as re, D as Ke, B as yt, h as ve, e as Je, Q as Oe, n as Ae, E as tn, v as en } from "./widget-DMT5CwCS.js";
import { g as nn } from "./getTextureBatchBindGroup-Bv2wQhyE.js";
import { G as sn, D as rn } from "./RenderTargetSystem-72wVSIjP.js";
const pt = /* @__PURE__ */ new Set();
let Bt = !1;
function oe(s, t, e = 2) {
  const n = t && t.length, r = n ? t[0] * e : s.length;
  pt.size && pt.clear();
  let i = Re(s, 0, r, e, !0);
  const o = [];
  if (!i || i.next === i.prev) return o;
  let a = 0, c = 0, l = 0;
  if (n && (i = ln(s, t, i, e)), s.length > 80 * e) {
    a = s[0], c = s[1];
    let h = a, d = c;
    for (let f = e; f < r; f += e) {
      const u = s[f], x = s[f + 1];
      u < a && (a = u), x < c && (c = x), u > h && (h = u), x > d && (d = x);
    }
    l = Math.max(h - a, d - c), l = l !== 0 ? 32767 / l : 0;
  }
  return qt(i, o, a, c, l), o;
}
function Re(s, t, e, n, r) {
  let i = null;
  if (r === Sn(s, t, e, n) > 0)
    for (let o = t; o < e; o += n) i = he(o / n | 0, s[o], s[o + 1], i);
  else
    for (let o = e - n; o >= t; o -= n) i = he(o / n | 0, s[o], s[o + 1], i);
  return i && gt(i, i.next) && (bt(i), i = i.next), i;
}
function O(s, t = s) {
  const e = t === s;
  let n = s, r;
  do
    r = !1, n !== n.next && (pt.size === 0 || !pt.has(n)) && (gt(n, n.next) || L(n.prev, n, n.next) === 0) ? ((e || n === t) && (t = n.prev), Bt = !0, bt(n), n = n.prev, r = !0) : (e || n !== t) && (n = n.next, r = !e);
  while (r || n !== t);
  return t;
}
function qt(s, t, e, n, r) {
  r && gn(s, e, n, r);
  let i = s, o = !1;
  for (; s.prev !== s.next; ) {
    const a = s.prev, c = s.next;
    if (L(a, s, c) < 0 && (r ? an(s, e, n, r) : on(s))) {
      t.push(a.i, s.i, c.i), bt(s), s = c, i = c;
      continue;
    }
    if (s = c, s === i) {
      if (Bt = !1, s = O(s), Bt) {
        i = s;
        continue;
      }
      if (!o) {
        s = cn(s, t), i = s, o = !0;
        continue;
      }
      hn(s, t, e, n, r);
      break;
    }
  }
}
function on(s) {
  const t = s.prev, e = s, n = s.next, r = t.x, i = e.x, o = n.x, a = t.y, c = e.y, l = n.y, h = Math.min(r, i, o), d = Math.min(a, c, l), f = Math.max(r, i, o), u = Math.max(a, c, l);
  let x = n.next;
  for (; x !== t; ) {
    if (x.x >= h && x.x <= f && x.y >= d && x.y <= u && !(r === x.x && a === x.y) && Rt(r, a, i, c, o, l, x.x, x.y) && L(x.prev, x, x.next) >= 0) return !1;
    x = x.next;
  }
  return !0;
}
function an(s, t, e, n) {
  const r = s.prev, i = s, o = s.next, a = r.x, c = i.x, l = o.x, h = r.y, d = i.y, f = o.y, u = Math.min(a, c, l), x = Math.min(h, d, f), y = Math.max(a, c, l), g = Math.max(h, d, f), b = Wt(u, x, t, e, n), p = Wt(y, g, t, e, n);
  let M = s.prevZ;
  for (; M && M.z >= b; ) {
    if (M.x >= u && M.x <= y && M.y >= x && M.y <= g && M !== o && !(a === M.x && h === M.y) && Rt(a, h, c, d, l, f, M.x, M.y) && L(M.prev, M, M.next) >= 0) return !1;
    M = M.prevZ;
  }
  let m = s.nextZ;
  for (; m && m.z <= p; ) {
    if (m.x >= u && m.x <= y && m.y >= x && m.y <= g && m !== o && !(a === m.x && h === m.y) && Rt(a, h, c, d, l, f, m.x, m.y) && L(m.prev, m, m.next) >= 0) return !1;
    m = m.nextZ;
  }
  return !0;
}
function cn(s, t) {
  let e = s, n = !1;
  do {
    const r = e.prev, i = e.next.next;
    De(r, e, e.next, i, !1) && mt(r, i) && mt(i, r) && (t.push(r.i, e.i, i.i), bt(e), bt(e.next), e = s = i, n = !0), e = e.next;
  } while (e !== s);
  return n ? O(e) : e;
}
function hn(s, t, e, n, r) {
  let i = s;
  do {
    let o = i.next.next;
    for (; o !== i.prev; ) {
      if (i.i !== o.i && _n(i, o)) {
        let a = Fe(i, o);
        i = O(i, i.next), a = O(a, a.next), qt(i, t, e, n, r), qt(a, t, e, n, r);
        return;
      }
      o = o.next;
    }
    i = i.next;
  } while (i !== s);
}
let Ht = !1;
function ln(s, t, e, n) {
  const r = [];
  for (let i = 0, o = t.length; i < o; i++) {
    const a = t[i] * n, c = i < o - 1 ? t[i + 1] * n : s.length, l = (
      /** @type {Node} */
      Re(s, a, c, n, !1)
    );
    l === l.next && pt.add(l), r.push(bn(l));
  }
  r.sort(un), fn(s.length / n, t.length), ze(e, e), Ht = !0;
  for (let i = 0; i < r.length; i++)
    e = dn(r[i], e);
  return Ht = !1, O(e);
}
function un(s, t) {
  return s.x - t.x || s.y - t.y || (s.next.y - s.y) / (s.next.x - s.x) - (t.next.y - t.y) / (t.next.x - t.x);
}
function dn(s, t) {
  const e = yn(s, t);
  if (!e)
    return t;
  const n = Fe(e, s), r = n.next;
  return ze(e, r.next), O(n, n.next), O(e, e.next);
}
const Ie = 16;
let F = new Float64Array(0), At = 0;
const Et = [], Nt = [];
function fn(s, t) {
  const e = Math.ceil((s + 2 * t) / Ie) + t + 2;
  F.length < e * 4 && (F = new Float64Array(e * 4)), At = 0;
}
function ze(s, t) {
  let e = s;
  do {
    const n = At++;
    Et[n] = e;
    let r = e.x, i = e.y, o = e.x, a = e.y, c = 0;
    do {
      const h = e.next;
      e.z = n, h.x < r && (r = h.x), h.x > o && (o = h.x), h.y < i && (i = h.y), h.y > a && (a = h.y), e = h;
    } while (++c < Ie && e !== t);
    Nt[n] = e;
    const l = n * 4;
    F[l] = r, F[l + 1] = i, F[l + 2] = o, F[l + 3] = a;
  } while (e !== t);
}
function xn(s, t) {
  const e = s.z * 4;
  t.x < F[e] && (F[e] = t.x), t.y < F[e + 1] && (F[e + 1] = t.y), t.x > F[e + 2] && (F[e + 2] = t.x), t.y > F[e + 3] && (F[e + 3] = t.y);
}
function ae(s) {
  let t = Nt[s];
  for (; t.prev.next !== t; ) t = t.next;
  return Nt[s] = t, t;
}
function ce(s) {
  let t = Et[s];
  for (; t.prev.next !== t; ) t = t.next;
  return Et[s] = t, t;
}
function yn(s, t) {
  let e = t;
  const n = s.x, r = s.y;
  let i = -1 / 0, o;
  if (gt(s, e)) return e;
  for (let f = 0, u = 0; f < At; f++, u += 4) {
    if (r < F[u + 1] || r > F[u + 3] || F[u] > n || F[u + 2] <= i) continue;
    const x = ae(f);
    e = ce(f);
    do {
      if (e.prev.next === e) {
        if (gt(s, e.next)) return e.next;
        if (r <= e.y && r >= e.next.y && e.next.y !== e.y) {
          const y = e.x + (r - e.y) * (e.next.x - e.x) / (e.next.y - e.y);
          if (y <= n && y > i && (i = y, o = e.x < e.next.x ? e : e.next, y === n))
            return o;
        }
      }
      e = e.next;
    } while (e !== x);
  }
  if (!o) return null;
  const a = o.x, c = o.y, l = Math.min(r, c), h = Math.max(r, c);
  let d = 1 / 0;
  for (let f = 0, u = 0; f < At; f++, u += 4) {
    if (F[u + 2] < a || F[u] > n || F[u + 3] < l || F[u + 1] > h) continue;
    const x = ae(f);
    e = ce(f);
    do {
      if (e.prev.next === e && n >= e.x && e.x >= a && n !== e.x && // skip dead nodes
      Rt(r < c ? n : i, r, a, c, r < c ? i : n, r, e.x, e.y)) {
        const y = Math.abs(r - e.y) / (n - e.x);
        (mt(e, s) || e.y === r && e.next.y === r && e.next.x > n) && (y < d || y === d && (e.x > o.x || e.x === o.x && pn(o, e))) && (o = e, d = y);
      }
      e = e.next;
    } while (e !== x);
  }
  return o;
}
function pn(s, t) {
  return L(s.prev, s, t.prev) < 0 && L(t.next, s, s.next) < 0;
}
const B = [];
let nt = [], Z = new Uint32Array(0), ht = new Uint32Array(0);
const lt = new Uint32Array(256);
function gn(s, t, e, n) {
  let r = s, i = 0;
  do
    r.z = Wt(r.x, r.y, t, e, n), B[i++] = r, r = r.next;
  while (r !== s);
  mn(i);
  let o = null;
  for (let a = 0; a < i; a++) {
    const c = B[a];
    c.prevZ = o, o && (o.nextZ = c), o = c;
  }
  o.nextZ = null, B.fill(
    /** @type {Node} */
    /** @type {unknown} */
    null,
    0,
    i
  ), nt.fill(
    /** @type {Node} */
    /** @type {unknown} */
    null,
    0,
    i
  );
}
function mn(s) {
  if (s <= 32) {
    for (let t = 1; t < s; t++) {
      const e = B[t], n = e.z;
      let r = t - 1;
      for (; r >= 0 && B[r].z > n; )
        B[r + 1] = B[r], r--;
      B[r + 1] = e;
    }
    return;
  }
  Z.length < s && (Z = new Uint32Array(s), ht = new Uint32Array(s), nt = new Array(s));
  for (let t = 0; t < s; t++) Z[t] = B[t].z;
  wt(s, B, Z, nt, ht, 0), wt(s, nt, ht, B, Z, 8), wt(s, B, Z, nt, ht, 16), wt(s, nt, ht, B, Z, 24);
}
function wt(s, t, e, n, r, i) {
  lt.fill(0);
  for (let a = 0; a < s; a++) lt[e[a] >>> i & 255]++;
  let o = 0;
  for (let a = 0; a < 256; a++) {
    const c = lt[a];
    lt[a] = o, o += c;
  }
  for (let a = 0; a < s; a++) {
    const c = e[a], l = lt[c >>> i & 255]++;
    n[l] = t[a], r[l] = c;
  }
}
function Wt(s, t, e, n, r) {
  return s = (s - e) * r | 0, t = (t - n) * r | 0, s = (s | s << 8) & 16711935, s = (s | s << 4) & 252645135, s = (s | s << 2) & 858993459, s = (s | s << 1) & 1431655765, t = (t | t << 8) & 16711935, t = (t | t << 4) & 252645135, t = (t | t << 2) & 858993459, t = (t | t << 1) & 1431655765, s | t << 1;
}
function bn(s) {
  let t = s, e = s;
  do
    (t.x < e.x || t.x === e.x && t.y < e.y) && (e = t), t = t.next;
  while (t !== s);
  return e;
}
function Rt(s, t, e, n, r, i, o, a) {
  return (r - o) * (t - a) >= (s - o) * (i - a) && (s - o) * (n - a) >= (e - o) * (t - a) && (e - o) * (i - a) >= (r - o) * (n - a);
}
function _n(s, t) {
  const e = gt(s, t) && L(s.prev, s, s.next) > 0 && L(t.prev, t, t.next) > 0;
  return s.next.i !== t.i && (e || mt(s, t) && mt(t, s) && // // locally visible
  (L(s.prev, s, t.prev) !== 0 || L(s, t.prev, t) !== 0)) && // no opposite-facing sectors
  !Pn(s, t) && (e || Mn(s, t));
}
function L(s, t, e) {
  return (t.y - s.y) * (e.x - t.x) - (t.x - s.x) * (e.y - t.y);
}
function gt(s, t) {
  return s.x === t.x && s.y === t.y;
}
function De(s, t, e, n, r = !0) {
  const i = L(s, t, e), o = L(s, t, n), a = L(e, n, s), c = L(e, n, t);
  return (i > 0 && o < 0 || i < 0 && o > 0) && (a > 0 && c < 0 || a < 0 && c > 0) ? !0 : r ? !!(i === 0 && Tt(s, e, t) || o === 0 && Tt(s, n, t) || a === 0 && Tt(e, s, n) || c === 0 && Tt(e, t, n)) : !1;
}
function Tt(s, t, e) {
  return t.x <= Math.max(s.x, e.x) && t.x >= Math.min(s.x, e.x) && t.y <= Math.max(s.y, e.y) && t.y >= Math.min(s.y, e.y);
}
function Pn(s, t) {
  const e = Math.min(s.x, t.x), n = Math.max(s.x, t.x), r = Math.min(s.y, t.y), i = Math.max(s.y, t.y);
  let o = s;
  do {
    const a = o.next;
    if (o.x > n && a.x > n || o.x < e && a.x < e || o.y > i && a.y > i || o.y < r && a.y < r) {
      o = a;
      continue;
    }
    if (o.i !== s.i && a.i !== s.i && o.i !== t.i && a.i !== t.i && De(o, a, s, t)) return !0;
    o = a;
  } while (o !== s);
  return !1;
}
function mt(s, t) {
  return L(s.prev, s, s.next) < 0 ? L(s, t, s.next) >= 0 && L(s, s.prev, t) >= 0 : L(s, t, s.prev) < 0 || L(s, s.next, t) < 0;
}
function Mn(s, t) {
  let e = s, n = !1;
  const r = (s.x + t.x) / 2, i = (s.y + t.y) / 2;
  do {
    const o = e.next;
    e.y > i != o.y > i && r < (o.x - e.x) * (i - e.y) / (o.y - e.y) + e.x && (n = !n), e = o;
  } while (e !== s);
  return n;
}
function Fe(s, t) {
  const e = jt(s.i, s.x, s.y), n = jt(t.i, t.x, t.y), r = s.next, i = t.prev;
  return s.next = t, t.prev = s, e.next = r, r.prev = e, n.next = e, e.prev = n, i.next = n, n.prev = i, n;
}
function he(s, t, e, n) {
  const r = jt(s, t, e);
  return n ? (r.next = n.next, r.prev = n, n.next.prev = r, n.next = r) : (r.prev = r, r.next = r), r;
}
function bt(s) {
  s.next.prev = s.prev, s.prev.next = s.next, s.prevZ && (s.prevZ.nextZ = s.nextZ), s.nextZ && (s.nextZ.prevZ = s.prevZ), Ht && xn(s.prev, s.next);
}
function jt(s, t, e) {
  return (
    /** @type {Node} */
    /** @type {unknown} */
    {
      i: s,
      // vertex index in coordinates array
      x: t,
      y: e,
      // vertex coordinates
      prev: null,
      // previous and next vertex nodes in a polygon ring
      next: null,
      z: 0,
      // z-order curve value; doubles as owning block in the hole-bridge index during eliminateHoles
      prevZ: null,
      // previous and next nodes in z-order
      nextZ: null
    }
  );
}
function Sn(s, t, e, n) {
  let r = 0;
  for (let i = t, o = e - n; i < e; i += n)
    r += (s[o] - s[i]) * (s[i + 1] + s[o + 1]), o = i;
  return r;
}
const kn = oe.default || oe, Ft = {
  a: 7,
  c: 6,
  h: 1,
  l: 2,
  m: 2,
  q: 4,
  s: 4,
  t: 2,
  v: 1,
  z: 0
}, wn = /([astvzqmhlc])([^astvzqmhlc]*)/gi, Tn = /-?[0-9]*\.?[0-9]+(?:e[-+]?\d+)?/gi;
function Cn(s) {
  const t = [];
  return s.replace(wn, (e, n, r) => {
    let i = n.toLowerCase(), o = n;
    const a = vn(r);
    for (i === "m" && a.length > 2 && (t.push([o, ...a.splice(0, 2)]), i = "l", o = o === "m" ? "l" : "L"); ; ) {
      if (a.length === Ft[i])
        return t.push([o, ...a]), "";
      if (a.length < Ft[i]) throw new Error("malformed path data");
      t.push([o, ...a.splice(0, Ft[i])]);
    }
  }), t;
}
function vn(s) {
  const t = s.match(Tn);
  return t ? t.map(Number) : [];
}
function An(s, t) {
  const e = Cn(s), n = [];
  let r = null, i = 0, o = 0;
  for (let a = 0; a < e.length; a++) {
    const c = e[a], l = c[0], h = c;
    switch (l) {
      case "M":
        i = h[1], o = h[2], t.moveTo(i, o);
        break;
      case "m":
        i += h[1], o += h[2], t.moveTo(i, o);
        break;
      case "H":
        i = h[1], t.lineTo(i, o);
        break;
      case "h":
        i += h[1], t.lineTo(i, o);
        break;
      case "V":
        o = h[1], t.lineTo(i, o);
        break;
      case "v":
        o += h[1], t.lineTo(i, o);
        break;
      case "L":
        i = h[1], o = h[2], t.lineTo(i, o);
        break;
      case "l":
        i += h[1], o += h[2], t.lineTo(i, o);
        break;
      case "C":
        i = h[5], o = h[6], t.bezierCurveTo(
          h[1],
          h[2],
          // First control point
          h[3],
          h[4],
          // Second control point
          i,
          o
          // End point
        );
        break;
      case "c":
        t.bezierCurveTo(
          i + h[1],
          o + h[2],
          // First control point
          i + h[3],
          o + h[4],
          // Second control point
          i + h[5],
          o + h[6]
          // End point
        ), i += h[5], o += h[6];
        break;
      case "S":
        i = h[3], o = h[4], t.bezierCurveToShort(
          h[1],
          h[2],
          // Control point
          i,
          o
          // End point
        );
        break;
      case "s":
        t.bezierCurveToShort(
          i + h[1],
          o + h[2],
          // Control point
          i + h[3],
          o + h[4]
          // End point
        ), i += h[3], o += h[4];
        break;
      case "Q":
        i = h[3], o = h[4], t.quadraticCurveTo(
          h[1],
          h[2],
          // Control point
          i,
          o
          // End point
        );
        break;
      case "q":
        t.quadraticCurveTo(
          i + h[1],
          o + h[2],
          // Control point
          i + h[3],
          o + h[4]
          // End point
        ), i += h[3], o += h[4];
        break;
      case "T":
        i = h[1], o = h[2], t.quadraticCurveToShort(
          i,
          o
          // End point
        );
        break;
      case "t":
        i += h[1], o += h[2], t.quadraticCurveToShort(
          i,
          o
          // End point
        );
        break;
      case "A":
        i = h[6], o = h[7], t.arcToSvg(
          h[1],
          // rx
          h[2],
          // ry
          h[3],
          // x-axis-rotation
          h[4],
          // large-arc-flag
          h[5],
          // sweep-flag
          i,
          o
          // End point
        );
        break;
      case "a":
        i += h[6], o += h[7], t.arcToSvg(
          h[1],
          // rx
          h[2],
          // ry
          h[3],
          // x-axis-rotation
          h[4],
          // large-arc-flag
          h[5],
          // sweep-flag
          i,
          o
          // End point
        );
        break;
      case "Z":
      // Close Path
      case "z":
        t.closePath(), n.length > 0 && (r = n.pop(), r ? (i = r.startX, o = r.startY) : (i = 0, o = 0)), r = null;
        break;
      default:
        Xt(`Unknown SVG path command: ${l}`);
    }
    l !== "Z" && l !== "z" && r === null && (r = { startX: i, startY: o }, n.push(r));
  }
  return t;
}
class Zt {
  /**
   * @param x - The X coordinate of the center of this circle
   * @param y - The Y coordinate of the center of this circle
   * @param radius - The radius of the circle
   */
  constructor(t = 0, e = 0, n = 0) {
    this.type = "circle", this.x = t, this.y = e, this.radius = n;
  }
  /**
   * Creates a clone of this Circle instance.
   * @example
   * ```ts
   * // Basic circle cloning
   * const original = new Circle(100, 100, 50);
   * const copy = original.clone();
   *
   * // Clone and modify
   * const modified = original.clone();
   * modified.radius = 75;
   *
   * // Verify independence
   * console.log(original.radius); // 50
   * console.log(modified.radius); // 75
   * ```
   * @returns A copy of the Circle
   * @see {@link Circle.copyFrom} For copying into existing circle
   * @see {@link Circle.copyTo} For copying to another circle
   */
  clone() {
    return new Zt(this.x, this.y, this.radius);
  }
  /**
   * Checks whether the x and y coordinates given are contained within this circle.
   *
   * Uses the distance formula to determine if a point is inside the circle's radius.
   *
   * Commonly used for hit testing in PixiJS events and graphics.
   * @example
   * ```ts
   * // Basic containment check
   * const circle = new Circle(100, 100, 50);
   * const isInside = circle.contains(120, 120);
   *
   * // Check mouse position
   * const circle = new Circle(0, 0, 100);
   * container.hitArea = circle;
   * container.on('pointermove', (e) => {
   *     // only called if pointer is within circle
   * });
   * ```
   * @param x - The X coordinate of the point to test
   * @param y - The Y coordinate of the point to test
   * @returns Whether the x/y coordinates are within this Circle
   * @see {@link Circle.strokeContains} For checking stroke intersection
   * @see {@link Circle.getBounds} For getting bounding box
   */
  contains(t, e) {
    if (this.radius <= 0) return !1;
    const n = this.radius * this.radius;
    let r = this.x - t, i = this.y - e;
    return r *= r, i *= i, r + i <= n;
  }
  /**
   * Checks whether the x and y coordinates given are contained within this circle including the stroke.
   * @example
   * ```ts
   * // Basic stroke check
   * const circle = new Circle(100, 100, 50);
   * const isOnStroke = circle.strokeContains(150, 100, 4); // 4px line width
   *
   * // Check with different alignments
   * const innerStroke = circle.strokeContains(150, 100, 4, 1);   // Inside
   * const centerStroke = circle.strokeContains(150, 100, 4, 0.5); // Centered
   * const outerStroke = circle.strokeContains(150, 100, 4, 0);   // Outside
   * ```
   * @param x - The X coordinate of the point to test
   * @param y - The Y coordinate of the point to test
   * @param width - The width of the line to check
   * @param alignment - The alignment of the stroke, 0.5 by default
   * @returns Whether the x/y coordinates are within this Circle's stroke
   * @see {@link Circle.contains} For checking fill containment
   * @see {@link Circle.getBounds} For getting stroke bounds
   */
  strokeContains(t, e, n, r = 0.5) {
    if (this.radius === 0) return !1;
    const i = this.x - t, o = this.y - e, a = this.radius, c = (1 - r) * n, l = Math.sqrt(i * i + o * o);
    return l <= a + c && l > a - (n - c);
  }
  /**
   * Returns the framing rectangle of the circle as a Rectangle object.
   * @example
   * ```ts
   * // Basic bounds calculation
   * const circle = new Circle(100, 100, 50);
   * const bounds = circle.getBounds();
   * // bounds: x=50, y=50, width=100, height=100
   *
   * // Reuse existing rectangle
   * const rect = new Rectangle();
   * circle.getBounds(rect);
   * ```
   * @param out - Optional Rectangle object to store the result
   * @returns The framing rectangle
   * @see {@link Rectangle} For rectangle properties
   * @see {@link Circle.contains} For point containment
   */
  getBounds(t) {
    return t || (t = new $()), t.x = this.x - this.radius, t.y = this.y - this.radius, t.width = this.radius * 2, t.height = this.radius * 2, t;
  }
  /**
   * Copies another circle to this one.
   * @example
   * ```ts
   * // Basic copying
   * const source = new Circle(100, 100, 50);
   * const target = new Circle();
   * target.copyFrom(source);
   * ```
   * @param circle - The circle to copy from
   * @returns Returns itself
   * @see {@link Circle.copyTo} For copying to another circle
   * @see {@link Circle.clone} For creating new circle copy
   */
  copyFrom(t) {
    return this.x = t.x, this.y = t.y, this.radius = t.radius, this;
  }
  /**
   * Copies this circle to another one.
   * @example
   * ```ts
   * // Basic copying
   * const source = new Circle(100, 100, 50);
   * const target = new Circle();
   * source.copyTo(target);
   * ```
   * @param circle - The circle to copy to
   * @returns Returns given parameter
   * @see {@link Circle.copyFrom} For copying from another circle
   * @see {@link Circle.clone} For creating new circle copy
   */
  copyTo(t) {
    return t.copyFrom(this), t;
  }
  toString() {
    return `[pixi.js/math:Circle x=${this.x} y=${this.y} radius=${this.radius}]`;
  }
}
class Qt {
  /**
   * @param x - The X coordinate of the center of this ellipse
   * @param y - The Y coordinate of the center of this ellipse
   * @param halfWidth - The half width of this ellipse
   * @param halfHeight - The half height of this ellipse
   */
  constructor(t = 0, e = 0, n = 0, r = 0) {
    this.type = "ellipse", this.x = t, this.y = e, this.halfWidth = n, this.halfHeight = r;
  }
  /**
   * Creates a clone of this Ellipse instance.
   * @example
   * ```ts
   * // Basic cloning
   * const original = new Ellipse(100, 100, 50, 25);
   * const copy = original.clone();
   *
   * // Clone and modify
   * const modified = original.clone();
   * modified.halfWidth *= 2;
   * modified.halfHeight *= 2;
   *
   * // Verify independence
   * console.log(original.halfWidth);  // 50
   * console.log(modified.halfWidth);  // 100
   * ```
   * @returns A copy of the ellipse
   * @see {@link Ellipse.copyFrom} For copying into existing ellipse
   * @see {@link Ellipse.copyTo} For copying to another ellipse
   */
  clone() {
    return new Qt(this.x, this.y, this.halfWidth, this.halfHeight);
  }
  /**
   * Checks whether the x and y coordinates given are contained within this ellipse.
   * Uses normalized coordinates and the ellipse equation to determine containment.
   * @example
   * ```ts
   * // Basic containment check
   * const ellipse = new Ellipse(100, 100, 50, 25);
   * const isInside = ellipse.contains(120, 110);
   * ```
   * @remarks
   * - Uses ellipse equation (x²/a² + y²/b² ≤ 1)
   * - Returns false if dimensions are 0 or negative
   * - Normalized to center (0,0) for calculation
   * @param x - The X coordinate of the point to test
   * @param y - The Y coordinate of the point to test
   * @returns Whether the x/y coords are within this ellipse
   * @see {@link Ellipse.strokeContains} For checking stroke intersection
   * @see {@link Ellipse.getBounds} For getting containing rectangle
   */
  contains(t, e) {
    if (this.halfWidth <= 0 || this.halfHeight <= 0)
      return !1;
    let n = (t - this.x) / this.halfWidth, r = (e - this.y) / this.halfHeight;
    return n *= n, r *= r, n + r <= 1;
  }
  /**
   * Checks whether the x and y coordinates given are contained within this ellipse including stroke.
   * @example
   * ```ts
   * // Basic stroke check
   * const ellipse = new Ellipse(100, 100, 50, 25);
   * const isOnStroke = ellipse.strokeContains(150, 100, 4); // 4px line width
   *
   * // Check with different alignments
   * const innerStroke = ellipse.strokeContains(150, 100, 4, 1);   // Inside
   * const centerStroke = ellipse.strokeContains(150, 100, 4, 0.5); // Centered
   * const outerStroke = ellipse.strokeContains(150, 100, 4, 0);   // Outside
   * ```
   * @remarks
   * - Uses normalized ellipse equations
   * - Considers stroke alignment
   * - Returns false if dimensions are 0
   * - A stroke wider than the shape covers it entirely, leaving no unstroked interior
   * @param x - The X coordinate of the point to test
   * @param y - The Y coordinate of the point to test
   * @param strokeWidth - The width of the line to check
   * @param alignment - The alignment of the stroke (1 = inner, 0.5 = centered, 0 = outer)
   * @returns Whether the x/y coords are within this ellipse's stroke
   * @see {@link Ellipse.contains} For checking fill containment
   * @see {@link Ellipse.getBounds} For getting stroke bounds
   */
  strokeContains(t, e, n, r = 0.5) {
    const { halfWidth: i, halfHeight: o } = this;
    if (i <= 0 || o <= 0)
      return !1;
    const a = n * (1 - r), c = n - a, l = i - c, h = o - c, d = i + a, f = o + a, u = t - this.x, x = e - this.y;
    return u * u / (d * d) + x * x / (f * f) > 1 ? !1 : l <= 0 || h <= 0 ? !0 : u * u / (l * l) + x * x / (h * h) > 1;
  }
  /**
   * Returns the framing rectangle of the ellipse as a Rectangle object.
   * @example
   * ```ts
   * // Basic bounds calculation
   * const ellipse = new Ellipse(100, 100, 50, 25);
   * const bounds = ellipse.getBounds();
   * // bounds: x=50, y=75, width=100, height=50
   *
   * // Reuse existing rectangle
   * const rect = new Rectangle();
   * ellipse.getBounds(rect);
   * ```
   * @remarks
   * - Creates Rectangle if none provided
   * - Top-left is (x-halfWidth, y-halfHeight)
   * - Width is halfWidth * 2
   * - Height is halfHeight * 2
   * @param out - Optional Rectangle object to store the result
   * @returns The framing rectangle
   * @see {@link Rectangle} For rectangle properties
   * @see {@link Ellipse.contains} For checking if a point is inside
   */
  getBounds(t) {
    return t || (t = new $()), t.x = this.x - this.halfWidth, t.y = this.y - this.halfHeight, t.width = this.halfWidth * 2, t.height = this.halfHeight * 2, t;
  }
  /**
   * Copies another ellipse to this one.
   * @example
   * ```ts
   * // Basic copying
   * const source = new Ellipse(100, 100, 50, 25);
   * const target = new Ellipse();
   * target.copyFrom(source);
   * ```
   * @param ellipse - The ellipse to copy from
   * @returns Returns itself
   * @see {@link Ellipse.copyTo} For copying to another ellipse
   * @see {@link Ellipse.clone} For creating new ellipse copy
   */
  copyFrom(t) {
    return this.x = t.x, this.y = t.y, this.halfWidth = t.halfWidth, this.halfHeight = t.halfHeight, this;
  }
  /**
   * Copies this ellipse to another one.
   * @example
   * ```ts
   * // Basic copying
   * const source = new Ellipse(100, 100, 50, 25);
   * const target = new Ellipse();
   * source.copyTo(target);
   * ```
   * @param ellipse - The ellipse to copy to
   * @returns Returns given parameter
   * @see {@link Ellipse.copyFrom} For copying from another ellipse
   * @see {@link Ellipse.clone} For creating new ellipse copy
   */
  copyTo(t) {
    return t.copyFrom(this), t;
  }
  toString() {
    return `[pixi.js/math:Ellipse x=${this.x} y=${this.y} halfWidth=${this.halfWidth} halfHeight=${this.halfHeight}]`;
  }
}
function Le(s) {
  const t = s.length;
  if (t < 6)
    return 1;
  let e = 0;
  for (let n = 0, r = s[t - 2], i = s[t - 1]; n < t; n += 2) {
    const o = s[n], a = s[n + 1];
    e += (o - r) * (a + i), r = o, i = a;
  }
  return e < 0 ? -1 : 1;
}
function Rn(s, t, e, n, r, i) {
  const o = s - e, a = t - n, c = r - e, l = i - n, h = o * c + a * l, d = c * c + l * l;
  let f = -1;
  d !== 0 && (f = h / d);
  let u, x;
  f < 0 ? (u = e, x = n) : f > 1 ? (u = r, x = i) : (u = e + f * c, x = n + f * l);
  const y = s - u, g = t - x;
  return y * y + g * g;
}
let In, zn;
class dt {
  /**
   * @param points - This can be an array of Points
   *  that form the polygon, a flat array of numbers that will be interpreted as [x,y, x,y, ...], or
   *  the arguments passed can be all the points of the polygon e.g.
   *  `new Polygon(new Point(), new Point(), ...)`, or the arguments passed can be flat
   *  x,y values e.g. `new Polygon(x,y, x,y, x,y, ...)` where `x` and `y` are Numbers.
   */
  constructor(...t) {
    this.type = "polygon";
    let e = Array.isArray(t[0]) ? t[0] : t;
    if (typeof e[0] != "number") {
      const n = [];
      for (let r = 0, i = e.length; r < i; r++)
        n.push(e[r].x, e[r].y);
      e = n;
    }
    this.points = e, this.closePath = !0;
  }
  /**
   * Determines whether the polygon's points are arranged in a clockwise direction.
   * Uses the shoelace formula (surveyor's formula) to calculate the signed area.
   *
   * A positive area indicates clockwise winding, while negative indicates counter-clockwise.
   *
   * The formula sums up the cross products of adjacent vertices:
   * For each pair of adjacent points (x1,y1) and (x2,y2), we calculate (x1*y2 - x2*y1)
   * The final sum divided by 2 gives the signed area - positive for clockwise.
   * @example
   * ```ts
   * // Check polygon winding
   * const polygon = new Polygon([0, 0, 100, 0, 50, 100]);
   * console.log(polygon.isClockwise()); // Check direction
   *
   * // Use in path construction
   * const hole = new Polygon([25, 25, 75, 25, 75, 75, 25, 75]);
   * if (hole.isClockwise() === shape.isClockwise()) {
   *     hole.points.reverse(); // Reverse for proper hole winding
   * }
   * ```
   * @returns `true` if the polygon's points are arranged clockwise, `false` if counter-clockwise
   */
  isClockwise() {
    let t = 0;
    const e = this.points, n = e.length;
    for (let r = 0; r < n; r += 2) {
      const i = e[r], o = e[r + 1], a = e[(r + 2) % n], c = e[(r + 3) % n];
      t += (a - i) * (c + o);
    }
    return t < 0;
  }
  /**
   * Checks if this polygon completely contains another polygon.
   * Used for detecting holes in shapes, like when parsing SVG paths.
   * @example
   * ```ts
   * // Basic containment check
   * const outerSquare = new Polygon([0,0, 100,0, 100,100, 0,100]); // A square
   * const innerSquare = new Polygon([25,25, 75,25, 75,75, 25,75]); // A smaller square inside
   *
   * outerSquare.containsPolygon(innerSquare); // Returns true
   * innerSquare.containsPolygon(outerSquare); // Returns false
   * ```
   * @remarks
   * - Uses bounds check for quick rejection
   * - Tests all points for containment
   * @param polygon - The polygon to test for containment
   * @returns True if this polygon completely contains the other polygon
   * @see {@link Polygon.contains} For single point testing
   * @see {@link Polygon.getBounds} For bounds calculation
   */
  containsPolygon(t) {
    const e = this.getBounds(In), n = t.getBounds(zn);
    if (!e.containsRect(n))
      return !1;
    const r = t.points;
    for (let i = 0; i < r.length; i += 2) {
      const o = r[i], a = r[i + 1];
      if (!this.contains(o, a))
        return !1;
    }
    return !0;
  }
  /**
   * Creates a clone of this polygon.
   * @example
   * ```ts
   * // Basic cloning
   * const original = new Polygon([0, 0, 100, 0, 50, 100]);
   * const copy = original.clone();
   *
   * // Clone and modify
   * const modified = original.clone();
   * modified.points[0] = 10; // Modify first x coordinate
   * ```
   * @returns A copy of the polygon
   * @see {@link Polygon.copyFrom} For copying into existing polygon
   * @see {@link Polygon.copyTo} For copying to another polygon
   */
  clone() {
    const t = this.points.slice(), e = new dt(t);
    return e.closePath = this.closePath, e;
  }
  /**
   * Checks whether the x and y coordinates passed to this function are contained within this polygon.
   * Uses raycasting algorithm for point-in-polygon testing.
   * @example
   * ```ts
   * // Basic containment check
   * const polygon = new Polygon([0, 0, 100, 0, 50, 100]);
   * const isInside = polygon.contains(25, 25); // true
   * ```
   * @param x - The X coordinate of the point to test
   * @param y - The Y coordinate of the point to test
   * @returns Whether the x/y coordinates are within this polygon
   * @see {@link Polygon.strokeContains} For checking stroke intersection
   * @see {@link Polygon.containsPolygon} For polygon-in-polygon testing
   */
  contains(t, e) {
    let n = !1;
    const r = this.points.length / 2;
    for (let i = 0, o = r - 1; i < r; o = i++) {
      const a = this.points[i * 2], c = this.points[i * 2 + 1], l = this.points[o * 2], h = this.points[o * 2 + 1];
      c > e != h > e && t < (l - a) * ((e - c) / (h - c)) + a && (n = !n);
    }
    return n;
  }
  /**
   * Checks whether the x and y coordinates given are contained within this polygon including the stroke.
   * @example
   * ```ts
   * // Basic stroke check
   * const polygon = new Polygon([0, 0, 100, 0, 50, 100]);
   * const isOnStroke = polygon.strokeContains(25, 25, 4); // 4px line width
   *
   * // Check with different alignments
   * const innerStroke = polygon.strokeContains(25, 25, 4, 1);   // Inside
   * const centerStroke = polygon.strokeContains(25, 25, 4, 0.5); // Centered
   * const outerStroke = polygon.strokeContains(25, 25, 4, 0);   // Outside
   * ```
   * @param x - The X coordinate of the point to test
   * @param y - The Y coordinate of the point to test
   * @param strokeWidth - The width of the line to check
   * @param alignment - The alignment of the stroke (1 = inner, 0.5 = centered, 0 = outer)
   * @returns Whether the x/y coordinates are within this polygon's stroke
   * @see {@link Polygon.contains} For checking fill containment
   * @see {@link Polygon.getBounds} For getting stroke bounds
   */
  strokeContains(t, e, n, r = 0.5) {
    const { points: i } = this, o = r === 0.5 ? r : (r - 0.5) * Le(i) + 0.5, a = n * o, c = n - a, l = a * a, h = c * c, d = i.length - (this.closePath ? 0 : 2);
    for (let f = 0; f < d; f += 2) {
      const u = i[f], x = i[f + 1], y = i[(f + 2) % i.length], g = i[(f + 3) % i.length], b = Rn(t, e, u, x, y, g), p = Math.sign((y - u) * (e - x) - (g - x) * (t - u));
      if (b <= (p < 0 ? l : h))
        return !0;
    }
    return !1;
  }
  /**
   * Returns the framing rectangle of the polygon as a Rectangle object.
   * @example
   * ```ts
   * // Basic bounds calculation
   * const polygon = new Polygon([0, 0, 100, 0, 50, 100]);
   * const bounds = polygon.getBounds();
   * // bounds: x=0, y=0, width=100, height=100
   *
   * // Reuse existing rectangle
   * const rect = new Rectangle();
   * polygon.getBounds(rect);
   * ```
   * @param out - Optional rectangle to store the result
   * @returns The framing rectangle
   * @see {@link Rectangle} For rectangle properties
   * @see {@link Polygon.contains} For checking if a point is inside
   */
  getBounds(t) {
    t || (t = new $());
    const e = this.points;
    let n = 1 / 0, r = -1 / 0, i = 1 / 0, o = -1 / 0;
    for (let a = 0, c = e.length; a < c; a += 2) {
      const l = e[a], h = e[a + 1];
      n = l < n ? l : n, r = l > r ? l : r, i = h < i ? h : i, o = h > o ? h : o;
    }
    return t.x = n, t.width = r - n, t.y = i, t.height = o - i, t;
  }
  /**
   * Copies another polygon to this one.
   * @example
   * ```ts
   * // Basic copying
   * const source = new Polygon([0, 0, 100, 0, 50, 100]);
   * const target = new Polygon();
   * target.copyFrom(source);
   * ```
   * @param polygon - The polygon to copy from
   * @returns Returns itself
   * @see {@link Polygon.copyTo} For copying to another polygon
   * @see {@link Polygon.clone} For creating new polygon copy
   */
  copyFrom(t) {
    return this.points = t.points.slice(), this.closePath = t.closePath, this;
  }
  /**
   * Copies this polygon to another one.
   * @example
   * ```ts
   * // Basic copying
   * const source = new Polygon([0, 0, 100, 0, 50, 100]);
   * const target = new Polygon();
   * source.copyTo(target);
   * ```
   * @param polygon - The polygon to copy to
   * @returns Returns given parameter
   * @see {@link Polygon.copyFrom} For copying from another polygon
   * @see {@link Polygon.clone} For creating new polygon copy
   */
  copyTo(t) {
    return t.copyFrom(this), t;
  }
  toString() {
    return `[pixi.js/math:PolygoncloseStroke=${this.closePath}points=${this.points.reduce((t, e) => `${t}, ${e}`, "")}]`;
  }
  /**
   * Get the last X coordinate of the polygon.
   * @example
   * ```ts
   * // Basic coordinate access
   * const polygon = new Polygon([0, 0, 100, 200, 300, 400]);
   * console.log(polygon.lastX); // 300
   * ```
   * @readonly
   * @returns The x-coordinate of the last vertex
   * @see {@link Polygon.lastY} For last Y coordinate
   * @see {@link Polygon.points} For raw points array
   */
  get lastX() {
    return this.points[this.points.length - 2];
  }
  /**
   * Get the last Y coordinate of the polygon.
   * @example
   * ```ts
   * // Basic coordinate access
   * const polygon = new Polygon([0, 0, 100, 200, 300, 400]);
   * console.log(polygon.lastY); // 400
   * ```
   * @readonly
   * @returns The y-coordinate of the last vertex
   * @see {@link Polygon.lastX} For last X coordinate
   * @see {@link Polygon.points} For raw points array
   */
  get lastY() {
    return this.points[this.points.length - 1];
  }
  /**
   * Get the last X coordinate of the polygon.
   * @readonly
   * @deprecated since 8.11.0, use {@link Polygon.lastX} instead.
   */
  get x() {
    return xt("8.11.0", "Polygon.lastX is deprecated, please use Polygon.lastX instead."), this.points[this.points.length - 2];
  }
  /**
   * Get the last Y coordinate of the polygon.
   * @readonly
   * @deprecated since 8.11.0, use {@link Polygon.lastY} instead.
   */
  get y() {
    return xt("8.11.0", "Polygon.y is deprecated, please use Polygon.lastY instead."), this.points[this.points.length - 1];
  }
  /**
   * Get the first X coordinate of the polygon.
   * @example
   * ```ts
   * // Basic coordinate access
   * const polygon = new Polygon([0, 0, 100, 200, 300, 400]);
   * console.log(polygon.x); // 0
   * ```
   * @readonly
   * @returns The x-coordinate of the first vertex
   * @see {@link Polygon.startY} For first Y coordinate
   * @see {@link Polygon.points} For raw points array
   */
  get startX() {
    return this.points[0];
  }
  /**
   * Get the first Y coordinate of the polygon.
   * @example
   * ```ts
   * // Basic coordinate access
   * const polygon = new Polygon([0, 0, 100, 200, 300, 400]);
   * console.log(polygon.y); // 0
   * ```
   * @readonly
   * @returns The y-coordinate of the first vertex
   * @see {@link Polygon.startX} For first X coordinate
   * @see {@link Polygon.points} For raw points array
   */
  get startY() {
    return this.points[1];
  }
}
const Ct = (s, t, e, n, r, i, o) => {
  const a = s - e, c = t - n, l = Math.sqrt(a * a + c * c);
  return l >= r - i && l <= r + o;
};
class Kt {
  /**
   * @param x - The X coordinate of the upper-left corner of the rounded rectangle
   * @param y - The Y coordinate of the upper-left corner of the rounded rectangle
   * @param width - The overall width of this rounded rectangle
   * @param height - The overall height of this rounded rectangle
   * @param radius - Controls the radius of the rounded corners
   */
  constructor(t = 0, e = 0, n = 0, r = 0, i = 20) {
    this.type = "roundedRectangle", this.x = t, this.y = e, this.width = n, this.height = r, this.radius = i;
  }
  /**
   * Returns the framing rectangle of the rounded rectangle as a Rectangle object
   * @example
   * ```ts
   * // Basic bounds calculation
   * const rect = new RoundedRectangle(100, 100, 200, 150, 20);
   * const bounds = rect.getBounds();
   * // bounds: x=100, y=100, width=200, height=150
   *
   * // Reuse existing rectangle
   * const out = new Rectangle();
   * rect.getBounds(out);
   * ```
   * @remarks
   * - Rectangle matches outer dimensions
   * - Ignores corner radius
   * @param out - Optional rectangle to store the result
   * @returns The framing rectangle
   * @see {@link Rectangle} For rectangle properties
   * @see {@link RoundedRectangle.contains} For checking if a point is inside
   */
  getBounds(t) {
    return t || (t = new $()), t.x = this.x, t.y = this.y, t.width = this.width, t.height = this.height, t;
  }
  /**
   * Creates a clone of this Rounded Rectangle.
   * @example
   * ```ts
   * // Basic cloning
   * const original = new RoundedRectangle(100, 100, 200, 150, 20);
   * const copy = original.clone();
   *
   * // Clone and modify
   * const modified = original.clone();
   * modified.radius = 30;
   * modified.width *= 2;
   *
   * // Verify independence
   * console.log(original.radius);  // 20
   * console.log(modified.radius);  // 30
   * ```
   * @returns A copy of the rounded rectangle
   * @see {@link RoundedRectangle.copyFrom} For copying into existing rectangle
   * @see {@link RoundedRectangle.copyTo} For copying to another rectangle
   */
  clone() {
    return new Kt(this.x, this.y, this.width, this.height, this.radius);
  }
  /**
   * Copies another rectangle to this one.
   * @example
   * ```ts
   * // Basic copying
   * const source = new RoundedRectangle(100, 100, 200, 150, 20);
   * const target = new RoundedRectangle();
   * target.copyFrom(source);
   *
   * // Chain with other operations
   * const rect = new RoundedRectangle()
   *     .copyFrom(source)
   *     .getBounds(rect);
   * ```
   * @param rectangle - The rectangle to copy from
   * @returns Returns itself
   * @see {@link RoundedRectangle.copyTo} For copying to another rectangle
   * @see {@link RoundedRectangle.clone} For creating new rectangle copy
   */
  copyFrom(t) {
    return this.x = t.x, this.y = t.y, this.width = t.width, this.height = t.height, this.radius = t.radius, this;
  }
  /**
   * Copies this rectangle to another one.
   * @example
   * ```ts
   * // Basic copying
   * const source = new RoundedRectangle(100, 100, 200, 150, 20);
   * const target = new RoundedRectangle();
   * source.copyTo(target);
   *
   * // Chain with other operations
   * const result = source
   *     .copyTo(new RoundedRectangle())
   *     .getBounds();
   * ```
   * @param rectangle - The rectangle to copy to
   * @returns Returns given parameter
   * @see {@link RoundedRectangle.copyFrom} For copying from another rectangle
   * @see {@link RoundedRectangle.clone} For creating new rectangle copy
   */
  copyTo(t) {
    return t.copyFrom(this), t;
  }
  /**
   * Checks whether the x and y coordinates given are contained within this Rounded Rectangle
   * @example
   * ```ts
   * // Basic containment check
   * const rect = new RoundedRectangle(100, 100, 200, 150, 20);
   * const isInside = rect.contains(150, 125); // true
   * // Check corner radius
   * const corner = rect.contains(100, 100); // false if within corner curve
   * ```
   * @remarks
   * - Returns false if width/height is 0 or negative
   * - Handles rounded corners with radius check
   * @param x - The X coordinate of the point to test
   * @param y - The Y coordinate of the point to test
   * @returns Whether the x/y coordinates are within this Rounded Rectangle
   * @see {@link RoundedRectangle.strokeContains} For checking stroke intersection
   * @see {@link RoundedRectangle.getBounds} For getting containing rectangle
   */
  contains(t, e) {
    if (this.width <= 0 || this.height <= 0)
      return !1;
    if (t >= this.x && t <= this.x + this.width && e >= this.y && e <= this.y + this.height) {
      const n = Math.max(0, Math.min(this.radius, Math.min(this.width, this.height) / 2));
      if (e >= this.y + n && e <= this.y + this.height - n || t >= this.x + n && t <= this.x + this.width - n)
        return !0;
      let r = t - (this.x + n), i = e - (this.y + n);
      const o = n * n;
      if (r * r + i * i <= o || (r = t - (this.x + this.width - n), r * r + i * i <= o) || (i = e - (this.y + this.height - n), r * r + i * i <= o) || (r = t - (this.x + n), r * r + i * i <= o))
        return !0;
    }
    return !1;
  }
  /**
   * Checks whether the x and y coordinates given are contained within this rectangle including the stroke.
   * @example
   * ```ts
   * // Basic stroke check
   * const rect = new RoundedRectangle(100, 100, 200, 150, 20);
   * const isOnStroke = rect.strokeContains(150, 100, 4); // 4px line width
   *
   * // Check with different alignments
   * const innerStroke = rect.strokeContains(150, 100, 4, 1);   // Inside
   * const centerStroke = rect.strokeContains(150, 100, 4, 0.5); // Centered
   * const outerStroke = rect.strokeContains(150, 100, 4, 0);   // Outside
   * ```
   * @param pX - The X coordinate of the point to test
   * @param pY - The Y coordinate of the point to test
   * @param strokeWidth - The width of the line to check
   * @param alignment - The alignment of the stroke (1 = inner, 0.5 = centered, 0 = outer)
   * @returns Whether the x/y coordinates are within this rectangle's stroke
   * @see {@link RoundedRectangle.contains} For checking fill containment
   * @see {@link RoundedRectangle.getBounds} For getting stroke bounds
   */
  strokeContains(t, e, n, r = 0.5) {
    const { x: i, y: o, width: a, height: c, radius: l } = this, h = n * (1 - r), d = n - h, f = i + l, u = o + l, x = a - l * 2, y = c - l * 2, g = i + a, b = o + c;
    return (t >= i - h && t <= i + d || t >= g - d && t <= g + h) && e >= u && e <= u + y || (e >= o - h && e <= o + d || e >= b - d && e <= b + h) && t >= f && t <= f + x ? !0 : (
      // Top-left
      t < f && e < u && Ct(
        t,
        e,
        f,
        u,
        l,
        d,
        h
      ) || t > g - l && e < u && Ct(
        t,
        e,
        g - l,
        u,
        l,
        d,
        h
      ) || t > g - l && e > b - l && Ct(
        t,
        e,
        g - l,
        b - l,
        l,
        d,
        h
      ) || t < f && e > b - l && Ct(
        t,
        e,
        f,
        b - l,
        l,
        d,
        h
      )
    );
  }
  toString() {
    return `[pixi.js/math:RoundedRectangle x=${this.x} y=${this.y}width=${this.width} height=${this.height} radius=${this.radius}]`;
  }
}
function Dn(s, t, e, n, r, i, o, a = null) {
  let c = 0;
  e *= t, r *= i;
  const l = a.a, h = a.b, d = a.c, f = a.d, u = a.tx, x = a.ty;
  for (; c < o; ) {
    const y = s[e], g = s[e + 1];
    n[r] = l * y + d * g + u, n[r + 1] = h * y + f * g + x, r += i, e += t, c++;
  }
}
function Fn(s, t, e, n) {
  let r = 0;
  for (t *= e; r < n; )
    s[t] = 0, s[t + 1] = 0, t += e, r++;
}
function Ge(s, t, e, n, r) {
  const i = t.a, o = t.b, a = t.c, c = t.d, l = t.tx, h = t.ty;
  e || (e = 0), n || (n = 2), r || (r = s.length / n - e);
  let d = e * n;
  for (let f = 0; f < r; f++) {
    const u = s[d], x = s[d + 1];
    s[d] = i * u + a * x + l, s[d + 1] = o * u + c * x + h, d += n;
  }
}
const Ln = new H();
class Be {
  constructor() {
    this.packAsQuad = !1, this.batcherName = "default", this.topology = "triangle-list", this.applyTransform = !0, this.roundPixels = 0, this._batcher = null, this._batch = null;
  }
  get uvs() {
    return this.geometryData.uvs;
  }
  get positions() {
    return this.geometryData.vertices;
  }
  get indices() {
    return this.geometryData.indices;
  }
  get blendMode() {
    return this.renderable && this.applyTransform ? this.renderable.groupBlendMode : "normal";
  }
  get color() {
    const t = this.baseColor, e = t >> 16 | t & 65280 | (t & 255) << 16, n = this.renderable;
    return n ? Ze(e, n.groupColor) + (this.alpha * n.groupAlpha * 255 << 24) : e + (this.alpha * 255 << 24);
  }
  get transform() {
    return this.renderable?.groupTransform || Ln;
  }
  copyTo(t) {
    t.indexOffset = this.indexOffset, t.indexSize = this.indexSize, t.attributeOffset = this.attributeOffset, t.attributeSize = this.attributeSize, t.baseColor = this.baseColor, t.alpha = this.alpha, t.texture = this.texture, t.geometryData = this.geometryData, t.topology = this.topology;
  }
  reset() {
    this.applyTransform = !0, this.renderable = null, this.topology = "triangle-list";
  }
  destroy() {
    this.renderable = null, this.texture = null, this.geometryData = null, this._batcher = null, this._batch = null;
  }
}
const _t = {
  extension: {
    type: K.ShapeBuilder,
    name: "circle"
  },
  build(s, t) {
    let e, n, r, i, o, a;
    if (s.type === "circle") {
      const m = s;
      if (o = a = m.radius, o <= 0)
        return !1;
      e = m.x, n = m.y, r = i = 0;
    } else if (s.type === "ellipse") {
      const m = s;
      if (o = m.halfWidth, a = m.halfHeight, o <= 0 || a <= 0)
        return !1;
      e = m.x, n = m.y, r = i = 0;
    } else {
      const m = s, T = m.width / 2, P = m.height / 2;
      e = m.x + T, n = m.y + P, o = a = Math.max(0, Math.min(m.radius, Math.min(T, P))), r = T - o, i = P - a;
    }
    if (r < 0 || i < 0)
      return !1;
    const c = Math.ceil(2.3 * Math.sqrt(o + a)), l = c * 8 + (r ? 4 : 0) + (i ? 4 : 0);
    if (l === 0)
      return !1;
    if (c === 0)
      return t[0] = t[6] = e + r, t[1] = t[3] = n + i, t[2] = t[4] = e - r, t[5] = t[7] = n - i, !0;
    let h = 0, d = c * 4 + (r ? 2 : 0) + 2, f = d, u = l, x = r + o, y = i, g = e + x, b = e - x, p = n + y;
    if (t[h++] = g, t[h++] = p, t[--d] = p, t[--d] = b, i) {
      const m = n - y;
      t[f++] = b, t[f++] = m, t[--u] = m, t[--u] = g;
    }
    for (let m = 1; m < c; m++) {
      const T = Math.PI / 2 * (m / c), P = r + Math.cos(T) * o, _ = i + Math.sin(T) * a, A = e + P, v = e - P, S = n + _, w = n - _;
      t[h++] = A, t[h++] = S, t[--d] = S, t[--d] = v, t[f++] = v, t[f++] = w, t[--u] = w, t[--u] = A;
    }
    x = r, y = i + a, g = e + x, b = e - x, p = n + y;
    const M = n - y;
    return t[h++] = g, t[h++] = p, t[--u] = M, t[--u] = g, r && (t[h++] = b, t[h++] = p, t[--u] = M, t[--u] = b), !0;
  },
  triangulate(s, t, e, n, r, i) {
    if (s.length === 0)
      return;
    let o = 0, a = 0;
    for (let h = 0; h < s.length; h += 2)
      o += s[h], a += s[h + 1];
    o /= s.length / 2, a /= s.length / 2;
    let c = n;
    t[c * e] = o, t[c * e + 1] = a;
    const l = c++;
    for (let h = 0; h < s.length; h += 2)
      t[c * e] = s[h], t[c * e + 1] = s[h + 1], h > 0 && (r[i++] = c, r[i++] = l, r[i++] = c - 1), c++;
    r[i++] = l + 1, r[i++] = l, r[i++] = c - 1;
  }
}, Gn = { ..._t, extension: { ..._t.extension, name: "ellipse" } }, Bn = { ..._t, extension: { ..._t.extension, name: "roundedRectangle" } }, qe = 1e-4, le = 1e-4;
function ue(s, t, e, n, r, i, o, a) {
  const c = s - e * r, l = t - n * r, h = s + e * i, d = t + n * i;
  let f, u;
  o ? (f = n, u = -e) : (f = -n, u = e);
  const x = c + f, y = l + u, g = h + f, b = d + u;
  return a.push(x, y), a.push(g, b), 2;
}
function Q(s, t, e, n, r, i, o, a) {
  const c = e - s, l = n - t;
  let h = Math.atan2(c, l), d = Math.atan2(r - s, i - t);
  a && h < d ? h += Math.PI * 2 : !a && h > d && (d += Math.PI * 2);
  let f = h;
  const u = d - h, x = Math.abs(u), y = Math.sqrt(c * c + l * l), g = (15 * x * Math.sqrt(y) / Math.PI >> 0) + 1, b = u / g;
  if (f += b, a) {
    o.push(s, t), o.push(e, n);
    for (let p = 1, M = f; p < g; p++, M += b)
      o.push(s, t), o.push(
        s + Math.sin(M) * y,
        t + Math.cos(M) * y
      );
    o.push(s, t), o.push(r, i);
  } else {
    o.push(e, n), o.push(s, t);
    for (let p = 1, M = f; p < g; p++, M += b)
      o.push(
        s + Math.sin(M) * y,
        t + Math.cos(M) * y
      ), o.push(s, t);
    o.push(r, i), o.push(s, t);
  }
  return g * 2;
}
function qn(s, t, e, n, r, i) {
  const o = qe;
  if (s.length === 0)
    return;
  const a = t;
  let c = a.alignment;
  if (t.alignment !== 0.5) {
    let R = Le(s);
    c = (c - 0.5) * R + 0.5;
  }
  const l = new st(s[0], s[1]), h = new st(s[s.length - 2], s[s.length - 1]), d = n, f = Math.abs(l.x - h.x) < o && Math.abs(l.y - h.y) < o;
  if (d) {
    s = s.slice(), f && (s.pop(), s.pop(), h.set(s[s.length - 2], s[s.length - 1]));
    const R = (l.x + h.x) * 0.5, W = (h.y + l.y) * 0.5;
    s.unshift(R, W), s.push(R, W);
  }
  const u = r, x = s.length / 2;
  let y = s.length;
  const g = u.length / 2, b = a.width / 2, p = b * b, M = a.miterLimit * a.miterLimit;
  let m = s[0], T = s[1], P = s[2], _ = s[3], A = 0, v = 0, S = -(T - _), w = m - P, I = 0, z = 0, D = Math.sqrt(S * S + w * w);
  S /= D, w /= D, S *= b, w *= b;
  const tt = c, k = (1 - tt) * 2, C = tt * 2;
  d || (a.cap === "round" ? y += Q(
    m - S * (k - C) * 0.5,
    T - w * (k - C) * 0.5,
    m - S * k,
    T - w * k,
    m + S * C,
    T + w * C,
    u,
    !0
  ) + 2 : a.cap === "square" && (y += ue(m, T, S, w, k, C, !0, u))), u.push(
    m - S * k,
    T - w * k
  ), u.push(
    m + S * C,
    T + w * C
  );
  for (let R = 1; R < x - 1; ++R) {
    m = s[(R - 1) * 2], T = s[(R - 1) * 2 + 1], P = s[R * 2], _ = s[R * 2 + 1], A = s[(R + 1) * 2], v = s[(R + 1) * 2 + 1], S = -(T - _), w = m - P, D = Math.sqrt(S * S + w * w), S /= D, w /= D, S *= b, w *= b, I = -(_ - v), z = P - A, D = Math.sqrt(I * I + z * z), I /= D, z /= D, I *= b, z *= b;
    const W = P - m, rt = T - _, ot = P - A, at = v - _, ee = W * ot + rt * at, Mt = rt * ot - at * W, ct = Mt < 0;
    if (Math.abs(Mt) < 1e-3 * Math.abs(ee)) {
      u.push(
        P - S * k,
        _ - w * k
      ), u.push(
        P + S * C,
        _ + w * C
      ), ee >= 0 && (a.join === "round" ? y += Q(
        P,
        _,
        P - S * k,
        _ - w * k,
        P - I * k,
        _ - z * k,
        u,
        !1
      ) + 4 : y += 2, u.push(
        P - I * C,
        _ - z * C
      ), u.push(
        P + I * k,
        _ + z * k
      ));
      continue;
    }
    const ne = (-S + m) * (-w + _) - (-S + P) * (-w + T), se = (-I + A) * (-z + _) - (-I + P) * (-z + v), St = (W * se - ot * ne) / Mt, kt = (at * ne - rt * se) / Mt, Dt = (St - P) * (St - P) + (kt - _) * (kt - _), U = P + (St - P) * k, V = _ + (kt - _) * k, Y = P - (St - P) * C, X = _ - (kt - _) * C, Ye = Math.min(W * W + rt * rt, ot * ot + at * at), ie = ct ? k : C, Xe = Ye + ie * ie * p;
    Dt <= Xe ? a.join === "bevel" || Dt / p > M ? (ct ? (u.push(U, V), u.push(P + S * C, _ + w * C), u.push(U, V), u.push(P + I * C, _ + z * C)) : (u.push(P - S * k, _ - w * k), u.push(Y, X), u.push(P - I * k, _ - z * k), u.push(Y, X)), y += 2) : a.join === "round" ? ct ? (u.push(U, V), u.push(P + S * C, _ + w * C), y += Q(
      P,
      _,
      P + S * C,
      _ + w * C,
      P + I * C,
      _ + z * C,
      u,
      !0
    ) + 4, u.push(U, V), u.push(P + I * C, _ + z * C)) : (u.push(P - S * k, _ - w * k), u.push(Y, X), y += Q(
      P,
      _,
      P - S * k,
      _ - w * k,
      P - I * k,
      _ - z * k,
      u,
      !1
    ) + 4, u.push(P - I * k, _ - z * k), u.push(Y, X)) : (u.push(U, V), u.push(Y, X)) : (u.push(P - S * k, _ - w * k), u.push(P + S * C, _ + w * C), a.join === "round" ? ct ? y += Q(
      P,
      _,
      P + S * C,
      _ + w * C,
      P + I * C,
      _ + z * C,
      u,
      !0
    ) + 2 : y += Q(
      P,
      _,
      P - S * k,
      _ - w * k,
      P - I * k,
      _ - z * k,
      u,
      !1
    ) + 2 : a.join === "miter" && Dt / p <= M && (ct ? (u.push(Y, X), u.push(Y, X)) : (u.push(U, V), u.push(U, V)), y += 2), u.push(P - I * k, _ - z * k), u.push(P + I * C, _ + z * C), y += 2);
  }
  m = s[(x - 2) * 2], T = s[(x - 2) * 2 + 1], P = s[(x - 1) * 2], _ = s[(x - 1) * 2 + 1], S = -(T - _), w = m - P, D = Math.sqrt(S * S + w * w), S /= D, w /= D, S *= b, w *= b, u.push(P - S * k, _ - w * k), u.push(P + S * C, _ + w * C), d || (a.cap === "round" ? y += Q(
    P - S * (k - C) * 0.5,
    _ - w * (k - C) * 0.5,
    P - S * k,
    _ - w * k,
    P + S * C,
    _ + w * C,
    u,
    !1
  ) + 2 : a.cap === "square" && (y += ue(P, _, S, w, k, C, !1, u)));
  const it = le * le;
  for (let R = g; R < y + g - 2; ++R)
    m = u[R * 2], T = u[R * 2 + 1], P = u[(R + 1) * 2], _ = u[(R + 1) * 2 + 1], A = u[(R + 2) * 2], v = u[(R + 2) * 2 + 1], !(Math.abs(m * (_ - v) + P * (v - T) + A * (T - _)) < it) && i.push(R, R + 1, R + 2);
}
function Hn(s, t, e, n) {
  const r = qe;
  if (s.length === 0)
    return;
  const i = s[0], o = s[1], a = s[s.length - 2], c = s[s.length - 1], l = t || Math.abs(i - a) < r && Math.abs(o - c) < r, h = e, d = s.length / 2, f = h.length / 2;
  for (let u = 0; u < d; u++)
    h.push(s[u * 2]), h.push(s[u * 2 + 1]);
  for (let u = 0; u < d - 1; u++)
    n.push(f + u, f + u + 1);
  l && n.push(f + d - 1, f);
}
function He(s, t, e, n, r, i, o) {
  const a = kn(s, t, 2);
  if (!a)
    return;
  for (let l = 0; l < a.length; l += 3)
    i[o++] = a[l] + r, i[o++] = a[l + 1] + r, i[o++] = a[l + 2] + r;
  let c = r * n;
  for (let l = 0; l < s.length; l += 2)
    e[c] = s[l], e[c + 1] = s[l + 1], c += n;
}
const En = [], Nn = {
  extension: {
    type: K.ShapeBuilder,
    name: "polygon"
  },
  build(s, t) {
    for (let e = 0; e < s.points.length; e++)
      t[e] = s.points[e];
    return !0;
  },
  triangulate(s, t, e, n, r, i) {
    He(s, En, t, e, n, r, i);
  }
}, Wn = {
  extension: {
    type: K.ShapeBuilder,
    name: "rectangle"
  },
  build(s, t) {
    const e = s, n = e.x, r = e.y, i = e.width, o = e.height;
    return i > 0 && o > 0 ? (t[0] = n, t[1] = r, t[2] = n + i, t[3] = r, t[4] = n + i, t[5] = r + o, t[6] = n, t[7] = r + o, !0) : !1;
  },
  triangulate(s, t, e, n, r, i) {
    let o = 0;
    n *= e, t[n + o] = s[0], t[n + o + 1] = s[1], o += e, t[n + o] = s[2], t[n + o + 1] = s[3], o += e, t[n + o] = s[6], t[n + o + 1] = s[7], o += e, t[n + o] = s[4], t[n + o + 1] = s[5], o += e;
    const a = n / e;
    r[i++] = a, r[i++] = a + 1, r[i++] = a + 2, r[i++] = a + 1, r[i++] = a + 3, r[i++] = a + 2;
  }
}, jn = {
  extension: {
    type: K.ShapeBuilder,
    name: "triangle"
  },
  build(s, t) {
    return t[0] = s.x, t[1] = s.y, t[2] = s.x2, t[3] = s.y2, t[4] = s.x3, t[5] = s.y3, !0;
  },
  triangulate(s, t, e, n, r, i) {
    let o = 0;
    n *= e, t[n + o] = s[0], t[n + o + 1] = s[1], o += e, t[n + o] = s[2], t[n + o + 1] = s[3], o += e, t[n + o] = s[4], t[n + o + 1] = s[5];
    const a = n / e;
    r[i++] = a, r[i++] = a + 1, r[i++] = a + 2;
  }
}, de = [{ offset: 0, color: "white" }, { offset: 1, color: "black" }], Jt = class $t {
  constructor(...t) {
    this.uid = It("fillGradient"), this._tick = 0, this.type = "linear", this.colorStops = [];
    let e = $n(t);
    e = { ...e.type === "radial" ? $t.defaultRadialOptions : $t.defaultLinearOptions, ...Qe(e) }, this._textureSize = e.textureSize, this._wrapMode = e.wrapMode, e.type === "radial" ? (this.center = e.center, this.outerCenter = e.outerCenter ?? this.center, this.innerRadius = e.innerRadius, this.outerRadius = e.outerRadius, this.scale = e.scale, this.rotation = e.rotation) : (this.start = e.start, this.end = e.end), this.textureSpace = e.textureSpace, this.type = e.type, e.colorStops.forEach((r) => {
      this.addColorStop(r.offset, r.color);
    });
  }
  /**
   * Adds a color stop to the gradient
   * @param offset - Position of the stop (0-1)
   * @param color - Color of the stop
   * @returns This gradient instance for chaining
   */
  addColorStop(t, e) {
    return this.colorStops.push({ offset: t, color: j.shared.setValue(e).toHexa() }), this;
  }
  /**
   * Builds the internal texture and transform for the gradient.
   * Called automatically when the gradient is first used.
   * @internal
   */
  buildLinearGradient() {
    if (this.texture) return;
    let { x: t, y: e } = this.start, { x: n, y: r } = this.end, i = n - t, o = r - e;
    const a = i < 0 || o < 0;
    if (this._wrapMode === "clamp-to-edge") {
      if (i < 0) {
        const g = t;
        t = n, n = g, i *= -1;
      }
      if (o < 0) {
        const g = e;
        e = r, r = g, o *= -1;
      }
    }
    const c = this.colorStops.length ? this.colorStops : de, l = this._textureSize, { canvas: h, context: d } = xe(l, 1), f = a ? d.createLinearGradient(this._textureSize, 0, 0, 0) : d.createLinearGradient(0, 0, this._textureSize, 0);
    fe(f, c), d.fillStyle = f, d.fillRect(0, 0, l, 1), this.texture = new J({
      source: new re({
        resource: h,
        addressMode: this._wrapMode
      })
    });
    const u = Math.sqrt(i * i + o * o), x = Math.atan2(o, i), y = new H();
    y.scale(u / l, 1), y.rotate(x), y.translate(t, e), this.textureSpace === "local" && y.scale(l, l), this.transform = y;
  }
  /**
   * Builds the internal texture and transform for the gradient.
   * Called automatically when the gradient is first used.
   * @internal
   */
  buildGradient() {
    this.texture || this._tick++, this.type === "linear" ? this.buildLinearGradient() : this.buildRadialGradient();
  }
  /**
   * Builds the internal texture and transform for the radial gradient.
   * Called automatically when the gradient is first used.
   * @internal
   */
  buildRadialGradient() {
    if (this.texture) return;
    const t = this.colorStops.length ? this.colorStops : de, e = this._textureSize, { canvas: n, context: r } = xe(e, e), { x: i, y: o } = this.center, { x: a, y: c } = this.outerCenter, l = this.innerRadius, h = this.outerRadius, d = a - h, f = c - h, u = e / (h * 2), x = (i - d) * u, y = (o - f) * u, g = r.createRadialGradient(
      x,
      y,
      l * u,
      (a - d) * u,
      (c - f) * u,
      h * u
    );
    fe(g, t), r.fillStyle = t[t.length - 1].color, r.fillRect(0, 0, e, e), r.fillStyle = g, r.translate(x, y), r.rotate(this.rotation), r.scale(1, this.scale), r.translate(-x, -y), r.fillRect(0, 0, e, e), this.texture = new J({
      source: new re({
        resource: n,
        addressMode: this._wrapMode
      })
    });
    const b = new H();
    this.textureSpace === "local" ? b.scale(2 * h, 2 * h) : b.scale(1 / u, 1 / u), b.translate(d, f), this.transform = b;
  }
  /** Destroys the gradient, releasing resources. This will also destroy the internal texture. */
  destroy() {
    this.texture?.destroy(!0), this.texture = null, this.transform = null, this.colorStops = [], this.start = null, this.end = null, this.center = null, this.outerCenter = null;
  }
  /**
   * Returns a unique key for this gradient instance.
   * This key is used for caching and texture management.
   * @returns {string} Unique key for the gradient
   */
  get styleKey() {
    return `fill-gradient-${this.uid}-${this._tick}`;
  }
};
Jt.defaultLinearOptions = {
  start: { x: 0, y: 0 },
  end: { x: 0, y: 1 },
  colorStops: [],
  textureSpace: "local",
  type: "linear",
  textureSize: 256,
  wrapMode: "clamp-to-edge"
};
Jt.defaultRadialOptions = {
  center: { x: 0.5, y: 0.5 },
  innerRadius: 0,
  outerRadius: 0.5,
  colorStops: [],
  scale: 1,
  rotation: 0,
  textureSpace: "local",
  type: "radial",
  textureSize: 256,
  wrapMode: "clamp-to-edge"
};
let Pt = Jt;
function fe(s, t) {
  for (let e = 0; e < t.length; e++) {
    const n = t[e];
    s.addColorStop(n.offset, n.color);
  }
}
function xe(s, t) {
  const e = Ke.get().createCanvas(s, t), n = e.getContext("2d");
  return { canvas: e, context: n };
}
function $n(s) {
  let t = s[0] ?? {};
  return (typeof t == "number" || s[1]) && (xt("8.5.2", "use options object instead"), t = {
    type: "linear",
    start: { x: s[0], y: s[1] },
    end: { x: s[2], y: s[3] },
    textureSpace: s[4],
    textureSize: s[5] ?? Pt.defaultLinearOptions.textureSize
  }), t;
}
const Un = new H(), Vn = new $(), Yn = new H();
function Xn(s, t, e, n) {
  const r = t.matrix ? s.copyFrom(t.matrix).invert() : s.identity();
  if (t.textureSpace === "local") {
    const o = e.getBounds(Vn);
    t.width && o.pad(t.width);
    const { x: a, y: c } = o, l = 1 / o.width, h = 1 / o.height, d = -a * l, f = -c * h, u = r.a, x = r.b, y = r.c, g = r.d;
    r.a *= l, r.b *= l, r.c *= h, r.d *= h, r.tx = d * u + f * y + r.tx, r.ty = d * x + f * g + r.ty;
  } else if (t.texture.rotate) {
    const { uvs: o, orig: a } = t.texture;
    r.scale(1 / a.width, 1 / a.height), r.prepend(Yn.set(
      o.x1 - o.x0,
      o.y1 - o.y0,
      o.x3 - o.x0,
      o.y3 - o.y0,
      o.x0,
      o.y0
    ));
  } else
    r.translate(t.texture.frame.x, t.texture.frame.y), r.scale(1 / t.texture.source.width, 1 / t.texture.source.height);
  const i = t.texture.source.style;
  return !(t.fill instanceof Pt) && i.addressMode === "clamp-to-edge" && (i.addressMode = "repeat", i.update()), n && r.append(Un.copyFrom(n).invert()), r;
}
const zt = {};
ve.handleByMap(K.ShapeBuilder, zt);
ve.add(Wn, Nn, jn, _t, Gn, Bn);
const Zn = new $(), Qn = new H();
function Kn(s, t) {
  const { geometryData: e, batches: n } = t;
  n.length = 0, e.indices.length = 0, e.vertices.length = 0, e.uvs.length = 0;
  for (let r = 0; r < s.instructions.length; r++) {
    const i = s.instructions[r];
    if (i.action === "texture")
      Jn(i.data, n, e);
    else if (i.action === "fill" || i.action === "stroke") {
      const o = i.action === "stroke", a = i.data.path.shapePath, c = i.data.style, l = i.data.hole;
      o && l && ye(l.shapePath, c, !0, n, e), l && (a.shapePrimitives[a.shapePrimitives.length - 1].holes = l.shapePath.shapePrimitives), ye(a, c, o, n, e);
    }
  }
}
function Jn(s, t, e) {
  const n = [], r = zt.rectangle, i = Zn;
  i.x = s.dx, i.y = s.dy, i.width = s.dw, i.height = s.dh;
  const o = s.transform;
  if (!r.build(i, n))
    return;
  const { vertices: a, uvs: c, indices: l } = e, h = l.length, d = a.length / 2;
  o && Ge(n, o), r.triangulate(n, a, 2, d, l, h);
  const f = s.image, u = f.uvs;
  c.push(
    u.x0,
    u.y0,
    u.x1,
    u.y1,
    u.x3,
    u.y3,
    u.x2,
    u.y2
  );
  const x = yt.get(Be);
  x.indexOffset = h, x.indexSize = l.length - h, x.attributeOffset = d, x.attributeSize = a.length / 2 - d, x.baseColor = s.style, x.alpha = s.alpha, x.texture = f, x.geometryData = e, t.push(x);
}
function ye(s, t, e, n, r) {
  const { vertices: i, uvs: o, indices: a } = r;
  s.shapePrimitives.forEach(({ shape: c, transform: l, holes: h }) => {
    const d = [], f = zt[c.type];
    if (!f.build(c, d))
      return;
    const u = a.length, x = i.length / 2;
    let y = "triangle-list";
    if (l && Ge(d, l), e) {
      const M = c.closePath ?? !0, m = t;
      m.pixelLine ? (Hn(d, M, i, a), y = "line-list") : qn(d, m, !1, M, i, a);
    } else if (h) {
      const M = [], m = d.slice();
      On(h).forEach((P) => {
        M.push(m.length / 2), m.push(...P);
      }), He(m, M, i, 2, x, a, u);
    } else
      f.triangulate(d, i, 2, x, a, u);
    const g = o.length / 2, b = t.texture;
    if (b !== J.WHITE) {
      const M = Xn(Qn, t, c, l);
      Dn(i, 2, x, o, g, 2, i.length / 2 - x, M);
    } else
      Fn(o, g, 2, i.length / 2 - x);
    const p = yt.get(Be);
    p.indexOffset = u, p.indexSize = a.length - u, p.attributeOffset = x, p.attributeSize = i.length / 2 - x, p.baseColor = t.color, p.alpha = t.alpha, p.texture = b, p.geometryData = r, p.topology = y, n.push(p);
  });
}
function On(s) {
  const t = [];
  for (let e = 0; e < s.length; e++) {
    const n = s[e].shape, r = [];
    zt[n.type].build(n, r) && t.push(r);
  }
  return t;
}
class ts {
  constructor() {
    this.batches = [], this.geometryData = {
      vertices: [],
      uvs: [],
      indices: []
    };
  }
  reset() {
    this.batches && this.batches.forEach((t) => {
      yt.return(t);
    }), this.graphicsData && yt.return(this.graphicsData), this.isBatchable = !1, this.context = null, this.batches.length = 0, this.geometryData.indices.length = 0, this.geometryData.vertices.length = 0, this.geometryData.uvs.length = 0, this.graphicsData = null;
  }
  destroy() {
    this.reset(), this.batches = null, this.geometryData = null;
  }
}
class es {
  constructor() {
    this.instructions = new Je();
  }
  init(t) {
    const e = t.maxTextures;
    this.batcher ? this.batcher._updateMaxTextures(e) : this.batcher = new rn({ maxTextures: e }), this.instructions.reset();
  }
  /**
   * @deprecated since version 8.0.0
   * Use `batcher.geometry` instead.
   * @see {Batcher#geometry}
   */
  get geometry() {
    return xt(Oe, "GraphicsContextRenderData#geometry is deprecated, please use batcher.geometry instead."), this.batcher.geometry;
  }
  destroy() {
    this.batcher.destroy(), this.instructions.destroy(), this.batcher = null, this.instructions = null;
  }
}
const Ot = class Ut {
  constructor(t) {
    this._renderer = t, this._managedContexts = new sn({ renderer: t, type: "resource", name: "graphicsContext" });
  }
  /**
   * Runner init called, update the default options
   * @ignore
   */
  init(t) {
    Ut.defaultOptions.bezierSmoothness = t?.bezierSmoothness ?? Ut.defaultOptions.bezierSmoothness;
  }
  /**
   * Returns the render data for a given GraphicsContext.
   * @param context - The GraphicsContext to get the render data for.
   * @internal
   */
  getContextRenderData(t) {
    return t._gpuData[this._renderer.uid].graphicsData || this._initContextRenderData(t);
  }
  /**
   * Updates the GPU context for a given GraphicsContext.
   * If the context is dirty, it will rebuild the batches and geometry data.
   * @param context - The GraphicsContext to update.
   * @returns The updated GpuGraphicsContext.
   * @internal
   */
  updateGpuContext(t) {
    const e = !!t._gpuData[this._renderer.uid], n = t._gpuData[this._renderer.uid] || this._initContext(t);
    if (t.dirty || !e) {
      e && n.reset(), Kn(t, n);
      const r = t.batchMode;
      t.customShader || r === "no-batch" ? n.isBatchable = !1 : r === "auto" ? n.isBatchable = n.geometryData.vertices.length < 400 : n.isBatchable = !0, t.dirty = !1;
    }
    return n;
  }
  /**
   * Returns the GpuGraphicsContext for a given GraphicsContext.
   * If it does not exist, it will initialize a new one.
   * @param context - The GraphicsContext to get the GpuGraphicsContext for.
   * @returns The GpuGraphicsContext for the given GraphicsContext.
   * @internal
   */
  getGpuContext(t) {
    return t._gpuData[this._renderer.uid] || this._initContext(t);
  }
  _initContextRenderData(t) {
    const e = yt.get(es, {
      maxTextures: this._renderer.limits.maxBatchableTextures
    }), n = t._gpuData[this._renderer.uid], { batches: r, geometryData: i } = n;
    n.graphicsData = e;
    const o = i.vertices.length, a = i.indices.length;
    for (let d = 0; d < r.length; d++)
      r[d].applyTransform = !1;
    const c = e.batcher;
    c.ensureAttributeBuffer(o), c.ensureIndexBuffer(a), c.begin();
    for (let d = 0; d < r.length; d++) {
      const f = r[d];
      c.add(f);
    }
    c.finish(e.instructions);
    const l = c.geometry;
    l.indexBuffer.setDataWithSize(c.indexBuffer, c.indexSize, !0), l.buffers[0].setDataWithSize(c.attributeBuffer.float32View, c.attributeSize, !0);
    const h = c.batches;
    for (let d = 0; d < c.batchIndex; d++) {
      const f = h[d];
      f.bindGroup = nn(
        f.textures.textures,
        f.textures.count,
        this._renderer.limits.maxBatchableTextures
      );
    }
    return e;
  }
  _initContext(t) {
    const e = new ts();
    return e.context = t, t._gpuData[this._renderer.uid] = e, this._managedContexts.add(t), e;
  }
  destroy() {
    this._managedContexts.destroy(), this._renderer = null;
  }
};
Ot.extension = {
  type: [
    K.WebGLSystem,
    K.WebGPUSystem
  ],
  name: "graphicsContext"
};
Ot.defaultOptions = {
  /**
   * A value from 0 to 1 that controls the smoothness of bezier curves (the higher the smoother)
   * @default 0.5
   */
  bezierSmoothness: 0.5
};
let Ee = Ot;
const ns = 8, vt = 11920929e-14, ss = 1;
function Ne(s, t, e, n, r, i, o, a, c, l) {
  const d = Math.min(
    0.99,
    // a value of 1.0 actually inverts smoothing, so we cap it at 0.99
    Math.max(0, l ?? Ee.defaultOptions.bezierSmoothness)
  );
  let f = (ss - d) / 1;
  return f *= f, is(t, e, n, r, i, o, a, c, s, f), s;
}
function is(s, t, e, n, r, i, o, a, c, l) {
  Vt(s, t, e, n, r, i, o, a, c, l, 0), c.push(o, a);
}
function Vt(s, t, e, n, r, i, o, a, c, l, h) {
  if (h > ns)
    return;
  const d = (s + e) / 2, f = (t + n) / 2, u = (e + r) / 2, x = (n + i) / 2, y = (r + o) / 2, g = (i + a) / 2, b = (d + u) / 2, p = (f + x) / 2, M = (u + y) / 2, m = (x + g) / 2, T = (b + M) / 2, P = (p + m) / 2;
  if (h > 0) {
    let _ = o - s, A = a - t;
    const v = Math.abs((e - o) * A - (n - a) * _), S = Math.abs((r - o) * A - (i - a) * _);
    if (v > vt && S > vt) {
      if ((v + S) * (v + S) <= l * (_ * _ + A * A)) {
        c.push(T, P);
        return;
      }
    } else if (v > vt) {
      if (v * v <= l * (_ * _ + A * A)) {
        c.push(T, P);
        return;
      }
    } else if (S > vt) {
      if (S * S <= l * (_ * _ + A * A)) {
        c.push(T, P);
        return;
      }
    } else if (_ = T - (s + o) / 2, A = P - (t + a) / 2, _ * _ + A * A <= l) {
      c.push(T, P);
      return;
    }
  }
  Vt(s, t, d, f, b, p, T, P, c, l, h + 1), Vt(T, P, M, m, y, g, o, a, c, l, h + 1);
}
const rs = 8, os = 11920929e-14, as = 1;
function cs(s, t, e, n, r, i, o, a) {
  const l = Math.min(
    0.99,
    // a value of 1.0 actually inverts smoothing, so we cap it at 0.99
    Math.max(0, a ?? Ee.defaultOptions.bezierSmoothness)
  );
  let h = (as - l) / 1;
  return h *= h, hs(t, e, n, r, i, o, s, h), s;
}
function hs(s, t, e, n, r, i, o, a) {
  Yt(o, s, t, e, n, r, i, a, 0), o.push(r, i);
}
function Yt(s, t, e, n, r, i, o, a, c) {
  if (c > rs)
    return;
  const l = (t + n) / 2, h = (e + r) / 2, d = (n + i) / 2, f = (r + o) / 2, u = (l + d) / 2, x = (h + f) / 2;
  let y = i - t, g = o - e;
  const b = Math.abs((n - i) * g - (r - o) * y);
  if (b > os) {
    if (b * b <= a * (y * y + g * g)) {
      s.push(u, x);
      return;
    }
  } else if (y = u - (t + i) / 2, g = x - (e + o) / 2, y * y + g * g <= a) {
    s.push(u, x);
    return;
  }
  Yt(s, t, e, l, h, u, x, a, c + 1), Yt(s, u, x, d, f, i, o, a, c + 1);
}
function We(s, t, e, n, r, i, o, a) {
  let c = Math.abs(r - i);
  (!o && r > i || o && i > r) && (c = 2 * Math.PI - c), a || (a = Math.max(6, Math.floor(6 * Math.pow(n, 1 / 3) * (c / Math.PI)))), a = Math.max(a, 3);
  let l = c / a, h = r;
  l *= o ? -1 : 1;
  for (let d = 0; d < a + 1; d++) {
    const f = Math.cos(h), u = Math.sin(h), x = t + f * n, y = e + u * n;
    s.push(x, y), h += l;
  }
}
function ls(s, t, e, n, r, i) {
  const o = s[s.length - 2], c = s[s.length - 1] - e, l = o - t, h = r - e, d = n - t, f = Math.abs(c * d - l * h);
  if (f < 1e-8 || i === 0) {
    (s[s.length - 2] !== t || s[s.length - 1] !== e) && s.push(t, e);
    return;
  }
  const u = c * c + l * l, x = h * h + d * d, y = c * h + l * d, g = i * Math.sqrt(u) / f, b = i * Math.sqrt(x) / f, p = g * y / u, M = b * y / x, m = g * d + b * l, T = g * h + b * c, P = l * (b + p), _ = c * (b + p), A = d * (g + M), v = h * (g + M), S = Math.atan2(_ - T, P - m), w = Math.atan2(v - T, A - m);
  We(
    s,
    m + t,
    T + e,
    i,
    S,
    w,
    l * h > d * c
  );
}
const ft = Math.PI * 2, Lt = {
  centerX: 0,
  centerY: 0,
  ang1: 0,
  ang2: 0
}, Gt = ({ x: s, y: t }, e, n, r, i, o, a, c) => {
  s *= e, t *= n;
  const l = r * s - i * t, h = i * s + r * t;
  return c.x = l + o, c.y = h + a, c;
};
function us(s, t) {
  const e = t === -1.5707963267948966 ? -0.551915024494 : 1.3333333333333333 * Math.tan(t / 4), n = t === 1.5707963267948966 ? 0.551915024494 : e, r = Math.cos(s), i = Math.sin(s), o = Math.cos(s + t), a = Math.sin(s + t);
  return [
    {
      x: r - i * n,
      y: i + r * n
    },
    {
      x: o + a * n,
      y: a - o * n
    },
    {
      x: o,
      y: a
    }
  ];
}
const pe = (s, t, e, n) => {
  const r = s * n - t * e < 0 ? -1 : 1;
  let i = s * e + t * n;
  return i > 1 && (i = 1), i < -1 && (i = -1), r * Math.acos(i);
}, ds = (s, t, e, n, r, i, o, a, c, l, h, d, f) => {
  const u = Math.pow(r, 2), x = Math.pow(i, 2), y = Math.pow(h, 2), g = Math.pow(d, 2);
  let b = u * x - u * g - x * y;
  b < 0 && (b = 0), b /= u * g + x * y, b = Math.sqrt(b) * (o === a ? -1 : 1);
  const p = b * r / i * d, M = b * -i / r * h, m = l * p - c * M + (s + e) / 2, T = c * p + l * M + (t + n) / 2, P = (h - p) / r, _ = (d - M) / i, A = (-h - p) / r, v = (-d - M) / i, S = pe(1, 0, P, _);
  let w = pe(P, _, A, v);
  a === 0 && w > 0 && (w -= ft), a === 1 && w < 0 && (w += ft), f.centerX = m, f.centerY = T, f.ang1 = S, f.ang2 = w;
};
function fs(s, t, e, n, r, i, o, a = 0, c = 0, l = 0) {
  if (i === 0 || o === 0)
    return;
  const h = Math.sin(a * ft / 360), d = Math.cos(a * ft / 360), f = d * (t - n) / 2 + h * (e - r) / 2, u = -h * (t - n) / 2 + d * (e - r) / 2;
  if (f === 0 && u === 0)
    return;
  i = Math.abs(i), o = Math.abs(o);
  const x = Math.pow(f, 2) / Math.pow(i, 2) + Math.pow(u, 2) / Math.pow(o, 2);
  x > 1 && (i *= Math.sqrt(x), o *= Math.sqrt(x)), ds(
    t,
    e,
    n,
    r,
    i,
    o,
    c,
    l,
    h,
    d,
    f,
    u,
    Lt
  );
  let { ang1: y, ang2: g } = Lt;
  const { centerX: b, centerY: p } = Lt;
  let M = Math.abs(g) / (ft / 4);
  Math.abs(1 - M) < 1e-7 && (M = 1);
  const m = Math.max(Math.ceil(M), 1);
  g /= m;
  let T = s[s.length - 2], P = s[s.length - 1];
  const _ = { x: 0, y: 0 };
  for (let A = 0; A < m; A++) {
    const v = us(y, g), { x: S, y: w } = Gt(v[0], i, o, d, h, b, p, _), { x: I, y: z } = Gt(v[1], i, o, d, h, b, p, _), { x: D, y: tt } = Gt(v[2], i, o, d, h, b, p, _);
    Ne(
      s,
      T,
      P,
      S,
      w,
      I,
      z,
      D,
      tt
    ), T = D, P = tt, y += g;
  }
}
function xs(s, t, e) {
  const n = (o, a) => {
    const c = a.x - o.x, l = a.y - o.y, h = Math.sqrt(c * c + l * l), d = c / h, f = l / h;
    return { len: h, nx: d, ny: f };
  }, r = (o, a) => {
    o === 0 ? s.moveTo(a.x, a.y) : s.lineTo(a.x, a.y);
  };
  let i = t[t.length - 1];
  for (let o = 0; o < t.length; o++) {
    const a = t[o % t.length], c = a.radius ?? e;
    if (c <= 0) {
      r(o, a), i = a;
      continue;
    }
    const l = t[(o + 1) % t.length], h = n(a, i), d = n(a, l);
    if (h.len < 1e-4 || d.len < 1e-4) {
      r(o, a), i = a;
      continue;
    }
    let f = Math.asin(h.nx * d.ny - h.ny * d.nx), u = 1, x = !1;
    h.nx * d.nx - h.ny * -d.ny < 0 ? f < 0 ? f = Math.PI + f : (f = Math.PI - f, u = -1, x = !0) : f > 0 && (u = -1, x = !0);
    const y = f / 2;
    let g, b = Math.abs(
      Math.cos(y) * c / Math.sin(y)
    );
    b > Math.min(h.len / 2, d.len / 2) ? (b = Math.min(h.len / 2, d.len / 2), g = Math.abs(b * Math.sin(y) / Math.cos(y))) : g = c;
    const p = a.x + d.nx * b + -d.ny * g * u, M = a.y + d.ny * b + d.nx * g * u, m = Math.atan2(h.ny, h.nx) + Math.PI / 2 * u, T = Math.atan2(d.ny, d.nx) - Math.PI / 2 * u;
    o === 0 && s.moveTo(
      p + Math.cos(m) * g,
      M + Math.sin(m) * g
    ), s.arc(p, M, g, m, T, x), i = a;
  }
}
function ys(s, t, e, n) {
  const r = (a, c) => Math.sqrt((a.x - c.x) ** 2 + (a.y - c.y) ** 2), i = (a, c, l) => ({
    x: a.x + (c.x - a.x) * l,
    y: a.y + (c.y - a.y) * l
  }), o = t.length;
  for (let a = 0; a < o; a++) {
    const c = t[(a + 1) % o], l = c.radius ?? e;
    if (l <= 0) {
      a === 0 ? s.moveTo(c.x, c.y) : s.lineTo(c.x, c.y);
      continue;
    }
    const h = t[a], d = t[(a + 2) % o], f = r(h, c);
    let u;
    if (f < 1e-4)
      u = c;
    else {
      const g = Math.min(f / 2, l);
      u = i(
        c,
        h,
        g / f
      );
    }
    const x = r(d, c);
    let y;
    if (x < 1e-4)
      y = c;
    else {
      const g = Math.min(x / 2, l);
      y = i(
        c,
        d,
        g / x
      );
    }
    a === 0 ? s.moveTo(u.x, u.y) : s.lineTo(u.x, u.y), s.quadraticCurveTo(c.x, c.y, y.x, y.y, n);
  }
}
const ps = new $();
class gs {
  constructor(t) {
    this.shapePrimitives = [], this._currentPoly = null, this._bounds = new Ae(), this._graphicsPath2D = t, this.signed = t.checkForHoles;
  }
  /**
   * Sets the starting point for a new sub-path. Any subsequent drawing commands are considered part of this path.
   * @param x - The x-coordinate for the starting point.
   * @param y - The y-coordinate for the starting point.
   * @returns The instance of the current object for chaining.
   */
  moveTo(t, e) {
    return this.startPoly(t, e), this;
  }
  /**
   * Connects the current point to a new point with a straight line. This method updates the current path.
   * @param x - The x-coordinate of the new point to connect to.
   * @param y - The y-coordinate of the new point to connect to.
   * @returns The instance of the current object for chaining.
   */
  lineTo(t, e) {
    this._ensurePoly();
    const n = this._currentPoly.points, r = n[n.length - 2], i = n[n.length - 1];
    return (r !== t || i !== e) && n.push(t, e), this;
  }
  /**
   * Adds an arc to the path. The arc is centered at (x, y)
   *  position with radius `radius` starting at `startAngle` and ending at `endAngle`.
   * @param x - The x-coordinate of the arc's center.
   * @param y - The y-coordinate of the arc's center.
   * @param radius - The radius of the arc.
   * @param startAngle - The starting angle of the arc, in radians.
   * @param endAngle - The ending angle of the arc, in radians.
   * @param counterclockwise - Specifies whether the arc should be drawn in the anticlockwise direction. False by default.
   * @returns The instance of the current object for chaining.
   */
  arc(t, e, n, r, i, o) {
    this._ensurePoly(!1);
    const a = this._currentPoly.points;
    return We(a, t, e, n, r, i, o), this;
  }
  /**
   * Adds an arc to the path with the arc tangent to the line joining two specified points.
   * The arc radius is specified by `radius`.
   * @param x1 - The x-coordinate of the first point.
   * @param y1 - The y-coordinate of the first point.
   * @param x2 - The x-coordinate of the second point.
   * @param y2 - The y-coordinate of the second point.
   * @param radius - The radius of the arc.
   * @returns The instance of the current object for chaining.
   */
  arcTo(t, e, n, r, i) {
    this._ensurePoly();
    const o = this._currentPoly.points;
    return ls(o, t, e, n, r, i), this;
  }
  /**
   * Adds an SVG-style arc to the path, allowing for elliptical arcs based on the SVG spec.
   * @param rx - The x-radius of the ellipse.
   * @param ry - The y-radius of the ellipse.
   * @param xAxisRotation - The rotation of the ellipse's x-axis relative
   * to the x-axis of the coordinate system, in degrees.
   * @param largeArcFlag - Determines if the arc should be greater than or less than 180 degrees.
   * @param sweepFlag - Determines if the arc should be swept in a positive angle direction.
   * @param x - The x-coordinate of the arc's end point.
   * @param y - The y-coordinate of the arc's end point.
   * @returns The instance of the current object for chaining.
   */
  arcToSvg(t, e, n, r, i, o, a) {
    const c = this._currentPoly.points;
    return fs(
      c,
      this._currentPoly.lastX,
      this._currentPoly.lastY,
      o,
      a,
      t,
      e,
      n,
      r,
      i
    ), this;
  }
  /**
   * Adds a cubic Bezier curve to the path.
   * It requires three points: the first two are control points and the third one is the end point.
   * The starting point is the last point in the current path.
   * @param cp1x - The x-coordinate of the first control point.
   * @param cp1y - The y-coordinate of the first control point.
   * @param cp2x - The x-coordinate of the second control point.
   * @param cp2y - The y-coordinate of the second control point.
   * @param x - The x-coordinate of the end point.
   * @param y - The y-coordinate of the end point.
   * @param smoothness - Optional parameter to adjust the smoothness of the curve.
   * @returns The instance of the current object for chaining.
   */
  bezierCurveTo(t, e, n, r, i, o, a) {
    this._ensurePoly();
    const c = this._currentPoly;
    return Ne(
      this._currentPoly.points,
      c.lastX,
      c.lastY,
      t,
      e,
      n,
      r,
      i,
      o,
      a
    ), this;
  }
  /**
   * Adds a quadratic curve to the path. It requires two points: the control point and the end point.
   * The starting point is the last point in the current path.
   * @param cp1x - The x-coordinate of the control point.
   * @param cp1y - The y-coordinate of the control point.
   * @param x - The x-coordinate of the end point.
   * @param y - The y-coordinate of the end point.
   * @param smoothing - Optional parameter to adjust the smoothness of the curve.
   * @returns The instance of the current object for chaining.
   */
  quadraticCurveTo(t, e, n, r, i) {
    this._ensurePoly();
    const o = this._currentPoly;
    return cs(
      this._currentPoly.points,
      o.lastX,
      o.lastY,
      t,
      e,
      n,
      r,
      i
    ), this;
  }
  /**
   * Closes the current path by drawing a straight line back to the start.
   * If the shape is already closed or there are no points in the path, this method does nothing.
   * @returns The instance of the current object for chaining.
   */
  closePath() {
    return this.endPoly(!0), this;
  }
  /**
   * Adds another path to the current path. This method allows for the combination of multiple paths into one.
   * @param path - The `GraphicsPath` object representing the path to add.
   * @param transform - An optional `Matrix` object to apply a transformation to the path before adding it.
   * @returns The instance of the current object for chaining.
   */
  addPath(t, e) {
    this.endPoly(), e && !e.isIdentity() && (t = t.clone(!0), t.transform(e));
    const n = this.shapePrimitives, r = n.length;
    for (let i = 0; i < t.instructions.length; i++) {
      const o = t.instructions[i];
      this[o.action](...o.data);
    }
    if (t.checkForHoles && n.length - r > 1) {
      let i = null;
      for (let o = r; o < n.length; o++) {
        const a = n[o];
        if (a.shape.type === "polygon") {
          const c = a.shape, l = i?.shape;
          l && l.containsPolygon(c) ? (i.holes || (i.holes = []), i.holes.push(a), n.copyWithin(o, o + 1), n.length--, o--) : i = a;
        }
      }
    }
    return this;
  }
  /**
   * Finalizes the drawing of the current path. Optionally, it can close the path.
   * @param closePath - A boolean indicating whether to close the path after finishing. False by default.
   */
  finish(t = !1) {
    this.endPoly(t);
  }
  /**
   * Draws a rectangle shape. This method adds a new rectangle path to the current drawing.
   * @param x - The x-coordinate of the top-left corner of the rectangle.
   * @param y - The y-coordinate of the top-left corner of the rectangle.
   * @param w - The width of the rectangle.
   * @param h - The height of the rectangle.
   * @param transform - An optional `Matrix` object to apply a transformation to the rectangle.
   * @returns The instance of the current object for chaining.
   */
  rect(t, e, n, r, i) {
    return this.drawShape(new $(t, e, n, r), i), this;
  }
  /**
   * Draws a circle shape. This method adds a new circle path to the current drawing.
   * @param x - The x-coordinate of the center of the circle.
   * @param y - The y-coordinate of the center of the circle.
   * @param radius - The radius of the circle.
   * @param transform - An optional `Matrix` object to apply a transformation to the circle.
   * @returns The instance of the current object for chaining.
   */
  circle(t, e, n, r) {
    return this.drawShape(new Zt(t, e, n), r), this;
  }
  /**
   * Draws a polygon shape. This method allows for the creation of complex polygons by specifying a sequence of points.
   * @param points - An array of numbers, or or an array of PointData objects eg [{x,y}, {x,y}, {x,y}]
   * representing the x and y coordinates of the polygon's vertices, in sequence.
   * @param close - A boolean indicating whether to close the polygon path. True by default.
   * @param transform - An optional `Matrix` object to apply a transformation to the polygon.
   * @returns The instance of the current object for chaining.
   */
  poly(t, e, n) {
    const r = new dt(t);
    return r.closePath = e, this.drawShape(r, n), this;
  }
  /**
   * Draws a regular polygon with a specified number of sides. All sides and angles are equal.
   * @param x - The x-coordinate of the center of the polygon.
   * @param y - The y-coordinate of the center of the polygon.
   * @param radius - The radius of the circumscribed circle of the polygon.
   * @param sides - The number of sides of the polygon. Must be 3 or more.
   * @param rotation - The rotation angle of the polygon, in radians. Zero by default.
   * @param transform - An optional `Matrix` object to apply a transformation to the polygon.
   * @returns The instance of the current object for chaining.
   */
  regularPoly(t, e, n, r, i = 0, o) {
    r = Math.max(r | 0, 3);
    const a = -1 * Math.PI / 2 + i, c = Math.PI * 2 / r, l = [];
    for (let h = 0; h < r; h++) {
      const d = a - h * c;
      l.push(
        t + n * Math.cos(d),
        e + n * Math.sin(d)
      );
    }
    return this.poly(l, !0, o), this;
  }
  /**
   * Draws a polygon with rounded corners.
   * Similar to `regularPoly` but with the ability to round the corners of the polygon.
   * @param x - The x-coordinate of the center of the polygon.
   * @param y - The y-coordinate of the center of the polygon.
   * @param radius - The radius of the circumscribed circle of the polygon.
   * @param sides - The number of sides of the polygon. Must be 3 or more.
   * @param corner - The radius of the rounding of the corners.
   * @param rotation - The rotation angle of the polygon, in radians. Zero by default.
   * @param smoothness - Optional parameter to adjust the smoothness of the rounding.
   * @returns The instance of the current object for chaining.
   */
  roundPoly(t, e, n, r, i, o = 0, a) {
    if (r = Math.max(r | 0, 3), i <= 0)
      return this.regularPoly(t, e, n, r, o);
    const c = n * Math.sin(Math.PI / r) - 1e-3;
    i = Math.min(i, c);
    const l = -1 * Math.PI / 2 + o, h = Math.PI * 2 / r, d = (r - 2) * Math.PI / r / 2;
    for (let f = 0; f < r; f++) {
      const u = f * h + l, x = t + n * Math.cos(u), y = e + n * Math.sin(u), g = u + Math.PI + d, b = u - Math.PI - d, p = x + i * Math.cos(g), M = y + i * Math.sin(g), m = x + i * Math.cos(b), T = y + i * Math.sin(b);
      f === 0 ? this.moveTo(p, M) : this.lineTo(p, M), this.quadraticCurveTo(x, y, m, T, a);
    }
    return this.closePath();
  }
  /**
   * Draws a shape with rounded corners. This function supports custom radius for each corner of the shape.
   * Optionally, corners can be rounded using a quadratic curve instead of an arc, providing a different aesthetic.
   * @param points - An array of `RoundedPoint` representing the corners of the shape to draw.
   * A minimum of 3 points is required.
   * @param radius - The default radius for the corners.
   * This radius is applied to all corners unless overridden in `points`.
   * @param useQuadratic - If set to true, rounded corners are drawn using a quadraticCurve
   *  method instead of an arc method. Defaults to false.
   * @param smoothness - Specifies the smoothness of the curve when `useQuadratic` is true.
   * Higher values make the curve smoother.
   * @returns The instance of the current object for chaining.
   */
  roundShape(t, e, n = !1, r) {
    return t.length < 3 ? this : (n ? ys(this, t, e, r) : xs(this, t, e), this.closePath());
  }
  /**
   * Draw Rectangle with fillet corners. This is much like rounded rectangle
   * however it support negative numbers as well for the corner radius.
   * @param x - Upper left corner of rect
   * @param y - Upper right corner of rect
   * @param width - Width of rect
   * @param height - Height of rect
   * @param fillet - accept negative or positive values
   */
  filletRect(t, e, n, r, i) {
    if (i === 0)
      return this.rect(t, e, n, r);
    const o = Math.min(n, r) / 2, a = Math.min(o, Math.max(-o, i)), c = t + n, l = e + r, h = a < 0 ? -a : 0, d = Math.abs(a);
    return this.moveTo(t, e + d).arcTo(t + h, e + h, t + d, e, d).lineTo(c - d, e).arcTo(c - h, e + h, c, e + d, d).lineTo(c, l - d).arcTo(c - h, l - h, t + n - d, l, d).lineTo(t + d, l).arcTo(t + h, l - h, t, l - d, d).closePath();
  }
  /**
   * Draw Rectangle with chamfer corners. These are angled corners.
   * @param x - Upper left corner of rect
   * @param y - Upper right corner of rect
   * @param width - Width of rect
   * @param height - Height of rect
   * @param chamfer - non-zero real number, size of corner cutout
   * @param transform
   */
  chamferRect(t, e, n, r, i, o) {
    if (i <= 0)
      return this.rect(t, e, n, r);
    const a = Math.min(i, Math.min(n, r) / 2), c = t + n, l = e + r, h = [
      t + a,
      e,
      c - a,
      e,
      c,
      e + a,
      c,
      l - a,
      c - a,
      l,
      t + a,
      l,
      t,
      l - a,
      t,
      e + a
    ];
    for (let d = h.length - 1; d >= 2; d -= 2)
      h[d] === h[d - 2] && h[d - 1] === h[d - 3] && h.splice(d - 1, 2);
    return this.poly(h, !0, o);
  }
  /**
   * Draws an ellipse at the specified location and with the given x and y radii.
   * An optional transformation can be applied, allowing for rotation, scaling, and translation.
   * @param x - The x-coordinate of the center of the ellipse.
   * @param y - The y-coordinate of the center of the ellipse.
   * @param radiusX - The horizontal radius of the ellipse.
   * @param radiusY - The vertical radius of the ellipse.
   * @param transform - An optional `Matrix` object to apply a transformation to the ellipse. This can include rotations.
   * @returns The instance of the current object for chaining.
   */
  ellipse(t, e, n, r, i) {
    return this.drawShape(new Qt(t, e, n, r), i), this;
  }
  /**
   * Draws a rectangle with rounded corners.
   * The corner radius can be specified to determine how rounded the corners should be.
   * An optional transformation can be applied, which allows for rotation, scaling, and translation of the rectangle.
   * @param x - The x-coordinate of the top-left corner of the rectangle.
   * @param y - The y-coordinate of the top-left corner of the rectangle.
   * @param w - The width of the rectangle.
   * @param h - The height of the rectangle.
   * @param radius - The radius of the rectangle's corners. If not specified, corners will be sharp.
   * @param transform - An optional `Matrix` object to apply a transformation to the rectangle.
   * @returns The instance of the current object for chaining.
   */
  roundRect(t, e, n, r, i, o) {
    return this.drawShape(new Kt(t, e, n, r, i), o), this;
  }
  /**
   * Draws a given shape on the canvas.
   * This is a generic method that can draw any type of shape specified by the `ShapePrimitive` parameter.
   * An optional transformation matrix can be applied to the shape, allowing for complex transformations.
   * @param shape - The shape to draw, defined as a `ShapePrimitive` object.
   * @param matrix - An optional `Matrix` for transforming the shape. This can include rotations,
   * scaling, and translations.
   * @returns The instance of the current object for chaining.
   */
  drawShape(t, e) {
    return this.endPoly(), this.shapePrimitives.push({ shape: t, transform: e }), this;
  }
  /**
   * Starts a new polygon path from the specified starting point.
   * This method initializes a new polygon or ends the current one if it exists.
   * @param x - The x-coordinate of the starting point of the new polygon.
   * @param y - The y-coordinate of the starting point of the new polygon.
   * @returns The instance of the current object for chaining.
   */
  startPoly(t, e) {
    let n = this._currentPoly;
    return n && this.endPoly(), n = new dt(), n.points.push(t, e), this._currentPoly = n, this;
  }
  /**
   * Ends the current polygon path. If `closePath` is set to true,
   * the path is closed by connecting the last point to the first one.
   * This method finalizes the current polygon and prepares it for drawing or adding to the shape primitives.
   * @param closePath - A boolean indicating whether to close the polygon by connecting the last point
   *  back to the starting point. False by default.
   * @returns The instance of the current object for chaining.
   */
  endPoly(t = !1) {
    const e = this._currentPoly;
    return e && e.points.length > 2 && (e.closePath = t, this.shapePrimitives.push({ shape: e })), this._currentPoly = null, this;
  }
  _ensurePoly(t = !0) {
    if (!this._currentPoly && (this._currentPoly = new dt(), t)) {
      const e = this.shapePrimitives[this.shapePrimitives.length - 1];
      if (e) {
        let n = e.shape.x, r = e.shape.y;
        if (e.transform && !e.transform.isIdentity()) {
          const i = e.transform, o = n;
          n = i.a * n + i.c * r + i.tx, r = i.b * o + i.d * r + i.ty;
        }
        this._currentPoly.points.push(n, r);
      } else
        this._currentPoly.points.push(0, 0);
    }
  }
  /** Builds the path. */
  buildPath() {
    const t = this._graphicsPath2D;
    this.shapePrimitives.length = 0, this._currentPoly = null;
    for (let e = 0; e < t.instructions.length; e++) {
      const n = t.instructions[e];
      this[n.action](...n.data);
    }
    this.finish();
  }
  /** Gets the bounds of the path. */
  get bounds() {
    const t = this._bounds;
    t.clear();
    const e = this.shapePrimitives;
    for (let n = 0; n < e.length; n++) {
      const r = e[n], i = r.shape.getBounds(ps);
      r.transform ? t.addRect(i, r.transform) : t.addRect(i);
    }
    return t;
  }
}
class N {
  /**
   * Creates a `GraphicsPath` instance optionally from an SVG path string or an array of `PathInstruction`.
   * @param instructions - An SVG path string or an array of `PathInstruction` objects.
   * @param signed
   */
  constructor(t, e = !1) {
    this.instructions = [], this.uid = It("graphicsPath"), this._dirty = !0, this.checkForHoles = e, typeof t == "string" ? An(t, this) : this.instructions = t?.slice() ?? [];
  }
  /**
   * Provides access to the internal shape path, ensuring it is up-to-date with the current instructions.
   * @returns The `ShapePath` instance associated with this `GraphicsPath`.
   */
  get shapePath() {
    return this._shapePath || (this._shapePath = new gs(this)), this._dirty && (this._dirty = !1, this._shapePath.buildPath()), this._shapePath;
  }
  /**
   * Adds another `GraphicsPath` to this path, optionally applying a transformation.
   * @param path - The `GraphicsPath` to add.
   * @param transform - An optional transformation to apply to the added path.
   * @returns The instance of the current object for chaining.
   */
  addPath(t, e) {
    return t = t.clone(), this.instructions.push({ action: "addPath", data: [t, e] }), this._dirty = !0, this;
  }
  arc(...t) {
    return this.instructions.push({ action: "arc", data: t }), this._dirty = !0, this;
  }
  arcTo(...t) {
    return this.instructions.push({ action: "arcTo", data: t }), this._dirty = !0, this;
  }
  arcToSvg(...t) {
    return this.instructions.push({ action: "arcToSvg", data: t }), this._dirty = !0, this;
  }
  bezierCurveTo(...t) {
    return this.instructions.push({ action: "bezierCurveTo", data: t }), this._dirty = !0, this;
  }
  /**
   * Adds a cubic Bezier curve to the path.
   * It requires two points: the second control point and the end point. The first control point is assumed to be
   * The starting point is the last point in the current path.
   * @param cp2x - The x-coordinate of the second control point.
   * @param cp2y - The y-coordinate of the second control point.
   * @param x - The x-coordinate of the end point.
   * @param y - The y-coordinate of the end point.
   * @param smoothness - Optional parameter to adjust the smoothness of the curve.
   * @returns The instance of the current object for chaining.
   */
  bezierCurveToShort(t, e, n, r, i) {
    const o = this.instructions[this.instructions.length - 1], a = this.getLastPoint(st.shared);
    let c = 0, l = 0;
    if (!o || o.action !== "bezierCurveTo")
      c = a.x, l = a.y;
    else {
      c = o.data[2], l = o.data[3];
      const h = a.x, d = a.y;
      c = h + (h - c), l = d + (d - l);
    }
    return this.instructions.push({ action: "bezierCurveTo", data: [c, l, t, e, n, r, i] }), this._dirty = !0, this;
  }
  /**
   * Closes the current path by drawing a straight line back to the start.
   * If the shape is already closed or there are no points in the path, this method does nothing.
   * @returns The instance of the current object for chaining.
   */
  closePath() {
    return this.instructions.push({ action: "closePath", data: [] }), this._dirty = !0, this;
  }
  ellipse(...t) {
    return this.instructions.push({ action: "ellipse", data: t }), this._dirty = !0, this;
  }
  lineTo(...t) {
    return this.instructions.push({ action: "lineTo", data: t }), this._dirty = !0, this;
  }
  moveTo(...t) {
    return this.instructions.push({ action: "moveTo", data: t }), this;
  }
  quadraticCurveTo(...t) {
    return this.instructions.push({ action: "quadraticCurveTo", data: t }), this._dirty = !0, this;
  }
  /**
   * Adds a quadratic curve to the path. It uses the previous point as the control point.
   * @param x - The x-coordinate of the end point.
   * @param y - The y-coordinate of the end point.
   * @param smoothness - Optional parameter to adjust the smoothness of the curve.
   * @returns The instance of the current object for chaining.
   */
  quadraticCurveToShort(t, e, n) {
    const r = this.instructions[this.instructions.length - 1], i = this.getLastPoint(st.shared);
    let o = 0, a = 0;
    if (!r || r.action !== "quadraticCurveTo")
      o = i.x, a = i.y;
    else {
      o = r.data[0], a = r.data[1];
      const c = i.x, l = i.y;
      o = c + (c - o), a = l + (l - a);
    }
    return this.instructions.push({ action: "quadraticCurveTo", data: [o, a, t, e, n] }), this._dirty = !0, this;
  }
  /**
   * Draws a rectangle shape. This method adds a new rectangle path to the current drawing.
   * @param x - The x-coordinate of the top-left corner of the rectangle.
   * @param y - The y-coordinate of the top-left corner of the rectangle.
   * @param w - The width of the rectangle.
   * @param h - The height of the rectangle.
   * @param transform - An optional `Matrix` object to apply a transformation to the rectangle.
   * @returns The instance of the current object for chaining.
   */
  rect(t, e, n, r, i) {
    return this.instructions.push({ action: "rect", data: [t, e, n, r, i] }), this._dirty = !0, this;
  }
  /**
   * Draws a circle shape. This method adds a new circle path to the current drawing.
   * @param x - The x-coordinate of the center of the circle.
   * @param y - The y-coordinate of the center of the circle.
   * @param radius - The radius of the circle.
   * @param transform - An optional `Matrix` object to apply a transformation to the circle.
   * @returns The instance of the current object for chaining.
   */
  circle(t, e, n, r) {
    return this.instructions.push({ action: "circle", data: [t, e, n, r] }), this._dirty = !0, this;
  }
  roundRect(...t) {
    return this.instructions.push({ action: "roundRect", data: t }), this._dirty = !0, this;
  }
  poly(...t) {
    return this.instructions.push({ action: "poly", data: t }), this._dirty = !0, this;
  }
  regularPoly(...t) {
    return this.instructions.push({ action: "regularPoly", data: t }), this._dirty = !0, this;
  }
  roundPoly(...t) {
    return this.instructions.push({ action: "roundPoly", data: t }), this._dirty = !0, this;
  }
  roundShape(...t) {
    return this.instructions.push({ action: "roundShape", data: t }), this._dirty = !0, this;
  }
  filletRect(...t) {
    return this.instructions.push({ action: "filletRect", data: t }), this._dirty = !0, this;
  }
  chamferRect(...t) {
    return this.instructions.push({ action: "chamferRect", data: t }), this._dirty = !0, this;
  }
  /**
   * Draws a star shape centered at a specified location. This method allows for the creation
   *  of stars with a variable number of points, outer radius, optional inner radius, and rotation.
   * The star is drawn as a closed polygon with alternating outer and inner vertices to create the star's points.
   * An optional transformation can be applied to scale, rotate, or translate the star as needed.
   * @param x - The x-coordinate of the center of the star.
   * @param y - The y-coordinate of the center of the star.
   * @param points - The number of points of the star.
   * @param radius - The outer radius of the star (distance from the center to the outer points).
   * @param innerRadius - Optional. The inner radius of the star
   * (distance from the center to the inner points between the outer points).
   * If not provided, defaults to half of the `radius`.
   * @param rotation - Optional. The rotation of the star in radians, where 0 is aligned with the y-axis.
   * Defaults to 0, meaning one point is directly upward.
   * @param transform - An optional `Matrix` object to apply a transformation to the star.
   * This can include rotations, scaling, and translations.
   * @returns The instance of the current object for chaining further drawing commands.
   */
  // eslint-disable-next-line max-len
  star(t, e, n, r, i, o, a) {
    i || (i = r / 2);
    const c = -1 * Math.PI / 2 + o, l = n * 2, h = Math.PI * 2 / l, d = [];
    for (let f = 0; f < l; f++) {
      const u = f % 2 ? i : r, x = f * h + c;
      d.push(
        t + u * Math.cos(x),
        e + u * Math.sin(x)
      );
    }
    return this.poly(d, !0, a), this;
  }
  /**
   * Creates a copy of the current `GraphicsPath` instance. This method supports both shallow and deep cloning.
   * A shallow clone copies the reference of the instructions array, while a deep clone creates a new array and
   * copies each instruction individually, ensuring that modifications to the instructions of the cloned `GraphicsPath`
   * do not affect the original `GraphicsPath` and vice versa.
   * @param deep - A boolean flag indicating whether the clone should be deep.
   * @returns A new `GraphicsPath` instance that is a clone of the current instance.
   */
  clone(t = !1) {
    const e = new N();
    if (e.checkForHoles = this.checkForHoles, !t)
      e.instructions = this.instructions.slice();
    else
      for (let n = 0; n < this.instructions.length; n++) {
        const r = this.instructions[n];
        e.instructions.push({ action: r.action, data: r.data.slice() });
      }
    return e;
  }
  clear() {
    return this.instructions.length = 0, this._dirty = !0, this;
  }
  /**
   * Applies a transformation matrix to all drawing instructions within the `GraphicsPath`.
   * This method enables the modification of the path's geometry according to the provided
   * transformation matrix, which can include translations, rotations, scaling, and skewing.
   *
   * Each drawing instruction in the path is updated to reflect the transformation,
   * ensuring the visual representation of the path is consistent with the applied matrix.
   *
   * Note: The transformation is applied directly to the coordinates and control points of the drawing instructions,
   * not to the path as a whole. This means the transformation's effects are baked into the individual instructions,
   * allowing for fine-grained control over the path's appearance.
   * @param matrix - A `Matrix` object representing the transformation to apply.
   * @returns The instance of the current object for chaining further operations.
   */
  transform(t) {
    if (t.isIdentity()) return this;
    const e = t.a, n = t.b, r = t.c, i = t.d, o = t.tx, a = t.ty;
    let c = 0, l = 0, h = 0, d = 0, f = 0, u = 0, x = 0, y = 0;
    for (let g = 0; g < this.instructions.length; g++) {
      const b = this.instructions[g], p = b.data;
      switch (b.action) {
        case "moveTo":
        case "lineTo":
          c = p[0], l = p[1], p[0] = e * c + r * l + o, p[1] = n * c + i * l + a;
          break;
        case "bezierCurveTo":
          h = p[0], d = p[1], f = p[2], u = p[3], c = p[4], l = p[5], p[0] = e * h + r * d + o, p[1] = n * h + i * d + a, p[2] = e * f + r * u + o, p[3] = n * f + i * u + a, p[4] = e * c + r * l + o, p[5] = n * c + i * l + a;
          break;
        case "quadraticCurveTo":
          h = p[0], d = p[1], c = p[2], l = p[3], p[0] = e * h + r * d + o, p[1] = n * h + i * d + a, p[2] = e * c + r * l + o, p[3] = n * c + i * l + a;
          break;
        case "arcToSvg":
          c = p[5], l = p[6], x = p[0], y = p[1], p[0] = e * x + r * y, p[1] = n * x + i * y, p[5] = e * c + r * l + o, p[6] = n * c + i * l + a;
          break;
        case "circle":
          p[4] = et(p[3], t);
          break;
        case "rect":
          p[4] = et(p[4], t);
          break;
        case "ellipse":
          p[8] = et(p[8], t);
          break;
        case "roundRect":
          p[5] = et(p[5], t);
          break;
        case "addPath":
          p[0].transform(t);
          break;
        case "poly":
          p[2] = et(p[2], t);
          break;
        case "regularPoly":
        case "chamferRect":
          p[5] = et(p[5], t);
          break;
        case "closePath":
          break;
        default:
          Xt("unknown transform action", b.action);
          break;
      }
    }
    return this._dirty = !0, this;
  }
  get bounds() {
    return this.shapePath.bounds;
  }
  /**
   * Retrieves the last point from the current drawing instructions in the `GraphicsPath`.
   * This method is useful for operations that depend on the path's current endpoint,
   * such as connecting subsequent shapes or paths. It supports various drawing instructions,
   * ensuring the last point's position is accurately determined regardless of the path's complexity.
   *
   * If the last instruction is a `closePath`, the method iterates backward through the instructions
   *  until it finds an actionable instruction that defines a point (e.g., `moveTo`, `lineTo`,
   * `quadraticCurveTo`, etc.). For compound paths added via `addPath`, it recursively retrieves
   * the last point from the nested path.
   * @param out - A `Point` object where the last point's coordinates will be stored.
   * This object is modified directly to contain the result.
   * @returns The `Point` object containing the last point's coordinates.
   */
  getLastPoint(t) {
    let e = this.instructions.length - 1, n = this.instructions[e];
    if (!n)
      return t.x = 0, t.y = 0, t;
    for (; n.action === "closePath"; ) {
      if (e--, e < 0)
        return t.x = 0, t.y = 0, t;
      n = this.instructions[e];
    }
    switch (n.action) {
      case "moveTo":
      case "lineTo":
        t.x = n.data[0], t.y = n.data[1];
        break;
      case "quadraticCurveTo":
        t.x = n.data[2], t.y = n.data[3];
        break;
      case "bezierCurveTo":
        t.x = n.data[4], t.y = n.data[5];
        break;
      case "arc":
      case "arcToSvg":
        t.x = n.data[5], t.y = n.data[6];
        break;
      case "addPath":
        n.data[0].getLastPoint(t);
        break;
    }
    return t;
  }
}
function et(s, t) {
  return s ? s.prepend(t) : t.clone();
}
function G(s, t, e) {
  const n = s.getAttribute(t);
  return n ? Number(n) : e;
}
function ms(s, t) {
  const e = s.querySelectorAll("defs");
  for (let n = 0; n < e.length; n++) {
    const r = e[n];
    for (let i = 0; i < r.children.length; i++) {
      const o = r.children[i];
      switch (o.nodeName.toLowerCase()) {
        case "lineargradient":
          t.defs[o.id] = bs(o);
          break;
        case "radialgradient":
          t.defs[o.id] = _s(o);
          break;
      }
    }
  }
}
function q(s, t, e) {
  const n = s.getAttribute(t);
  if (n?.trim().endsWith("%")) {
    const r = Number(n.trim().slice(0, -1));
    return Number.isNaN(r) ? e : r / 100;
  }
  return G(s, t, e);
}
function je(s) {
  return (s.getAttribute("gradientUnits") || "objectBoundingBox") === "objectBoundingBox" ? "local" : "global";
}
function $e(s) {
  const t = [];
  for (let e = 0; e < s.children.length; e++) {
    const n = s.children[e], r = q(n, "offset", 0), i = j.shared.setValue(n.getAttribute("stop-color")).toNumber();
    t.push({ offset: r, color: i });
  }
  return t;
}
function bs(s) {
  const t = q(s, "x1", 0), e = q(s, "y1", 0), n = q(s, "x2", 1), r = q(s, "y2", 0);
  return new Pt({
    type: "linear",
    start: { x: t, y: e },
    end: { x: n, y: r },
    textureSpace: je(s),
    colorStops: $e(s)
  });
}
function _s(s) {
  const t = q(s, "cx", 0.5), e = q(s, "cy", 0.5), n = q(s, "r", 0.5), r = q(s, "fx", t), i = q(s, "fy", e), o = q(s, "fr", 0);
  return new Pt({
    type: "radial",
    center: { x: r, y: i },
    innerRadius: o,
    outerCenter: { x: t, y: e },
    outerRadius: n,
    textureSpace: je(s),
    colorStops: $e(s)
  });
}
function ge(s) {
  const t = s.match(/url\s*\(\s*['"]?\s*#([^'"\s)]+)\s*['"]?\s*\)/i);
  return t ? t[1] : "";
}
const me = {
  // Fill properties
  fill: { type: "paint", default: 0 },
  // Fill color/gradient
  "fill-opacity": { type: "number", default: 1 },
  // Fill transparency
  // Stroke properties
  stroke: { type: "paint", default: 0 },
  // Stroke color/gradient
  "stroke-width": { type: "number", default: 1 },
  // Width of stroke
  "stroke-opacity": { type: "number", default: 1 },
  // Stroke transparency
  "stroke-linecap": { type: "string", default: "butt" },
  // End cap style: butt, round, square
  "stroke-linejoin": { type: "string", default: "miter" },
  // Join style: miter, round, bevel
  "stroke-miterlimit": { type: "number", default: 10 },
  // Limit on miter join sharpness
  "stroke-dasharray": { type: "string", default: "none" },
  // Dash pattern
  "stroke-dashoffset": { type: "number", default: 0 },
  // Offset for dash pattern
  // Global properties
  opacity: { type: "number", default: 1 }
  // Overall opacity
};
function Ue(s, t) {
  const e = s.getAttribute("style"), n = {}, r = {}, i = {
    strokeStyle: n,
    fillStyle: r,
    useFill: !1,
    useStroke: !1
  };
  for (const o in me) {
    const a = s.getAttribute(o);
    a && be(t, i, o, a.trim());
  }
  if (e) {
    const o = e.split(";");
    for (let a = 0; a < o.length; a++) {
      const c = o[a].trim(), [l, h] = c.split(":");
      me[l] && be(t, i, l, h.trim());
    }
  }
  return {
    strokeStyle: i.useStroke ? n : null,
    fillStyle: i.useFill ? r : null,
    useFill: i.useFill,
    useStroke: i.useStroke
  };
}
function be(s, t, e, n) {
  switch (e) {
    case "stroke":
      if (n !== "none") {
        if (n.startsWith("url(")) {
          const r = ge(n);
          t.strokeStyle.fill = s.defs[r];
        } else
          t.strokeStyle.color = j.shared.setValue(n).toNumber();
        t.useStroke = !0;
      }
      break;
    case "stroke-width":
      t.strokeStyle.width = Number(n);
      break;
    case "fill":
      if (n !== "none") {
        if (n.startsWith("url(")) {
          const r = ge(n);
          t.fillStyle.fill = s.defs[r];
        } else
          t.fillStyle.color = j.shared.setValue(n).toNumber();
        t.useFill = !0;
      }
      break;
    case "fill-opacity":
      t.fillStyle.alpha = Number(n);
      break;
    case "stroke-opacity":
      t.strokeStyle.alpha = Number(n);
      break;
    case "opacity":
      t.fillStyle.alpha = Number(n), t.strokeStyle.alpha = Number(n);
      break;
  }
}
function Ps(s) {
  if (s.length <= 2)
    return !0;
  const t = s.map((a) => a.area).sort((a, c) => c - a), [e, n] = t, r = t[t.length - 1], i = e / n, o = n / r;
  return !(i > 3 && o < 2);
}
function Ms(s) {
  return s.split(/(?=[Mm])/).filter((n) => n.trim().length > 0);
}
function Ss(s) {
  const t = s.match(/[-+]?[0-9]*\.?[0-9]+/g);
  if (!t || t.length < 4) return 0;
  const e = t.map(Number), n = [], r = [];
  for (let h = 0; h < e.length; h += 2)
    h + 1 < e.length && (n.push(e[h]), r.push(e[h + 1]));
  if (n.length === 0 || r.length === 0) return 0;
  const i = Math.min(...n), o = Math.max(...n), a = Math.min(...r), c = Math.max(...r);
  return (o - i) * (c - a);
}
function _e(s, t) {
  const e = new N(s, !1);
  for (const n of e.instructions)
    t.instructions.push(n);
}
function ks(s, t) {
  if (typeof s == "string") {
    const o = document.createElement("div");
    o.innerHTML = s.trim(), s = o.querySelector("svg");
  }
  const e = {
    context: t,
    defs: {},
    path: new N()
  };
  ms(s, e);
  const n = s.children, { fillStyle: r, strokeStyle: i } = Ue(s, e);
  for (let o = 0; o < n.length; o++) {
    const a = n[o];
    a.nodeName.toLowerCase() !== "defs" && Ve(a, e, r, i);
  }
  return t;
}
function Ve(s, t, e, n) {
  const r = s.children, { fillStyle: i, strokeStyle: o } = Ue(s, t);
  i && e ? e = { ...e, ...i } : i && (e = i), o && n ? n = { ...n, ...o } : o && (n = o);
  const a = !e && !n;
  a && (e = { color: 0 });
  let c, l, h, d, f, u, x, y, g, b, p, M, m, T, P, _, A;
  switch (s.nodeName.toLowerCase()) {
    case "path": {
      T = s.getAttribute("d");
      const v = s.getAttribute("fill-rule"), S = Ms(T), w = v === "evenodd", I = S.length > 1;
      if (w && I) {
        const D = S.map((k) => ({
          path: k,
          area: Ss(k)
        }));
        if (D.sort((k, C) => C.area - k.area), S.length > 3 || !Ps(D))
          for (let k = 0; k < D.length; k++) {
            const C = D[k], it = k === 0;
            t.context.beginPath();
            const R = new N(void 0, !0);
            _e(C.path, R), t.context.path(R), it ? (e && t.context.fill(e), n && t.context.stroke(n)) : t.context.cut();
          }
        else
          for (let k = 0; k < D.length; k++) {
            const C = D[k], it = k % 2 === 1;
            t.context.beginPath();
            const R = new N(void 0, !0);
            _e(C.path, R), t.context.path(R), it ? t.context.cut() : (e && t.context.fill(e), n && t.context.stroke(n));
          }
      } else {
        const D = v ? v === "evenodd" : !0;
        P = new N(T, D), t.context.path(P), e && t.context.fill(e), n && t.context.stroke(n);
      }
      break;
    }
    case "circle":
      x = G(s, "cx", 0), y = G(s, "cy", 0), g = G(s, "r", 0), t.context.ellipse(x, y, g, g), e && t.context.fill(e), n && t.context.stroke(n);
      break;
    case "rect":
      c = G(s, "x", 0), l = G(s, "y", 0), _ = G(s, "width", 0), A = G(s, "height", 0), b = G(s, "rx", 0), p = G(s, "ry", 0), b || p ? t.context.roundRect(c, l, _, A, b || p) : t.context.rect(c, l, _, A), e && t.context.fill(e), n && t.context.stroke(n);
      break;
    case "ellipse":
      x = G(s, "cx", 0), y = G(s, "cy", 0), b = G(s, "rx", 0), p = G(s, "ry", 0), t.context.beginPath(), t.context.ellipse(x, y, b, p), e && t.context.fill(e), n && t.context.stroke(n);
      break;
    case "line":
      h = G(s, "x1", 0), d = G(s, "y1", 0), f = G(s, "x2", 0), u = G(s, "y2", 0), t.context.beginPath(), t.context.moveTo(h, d), t.context.lineTo(f, u), n && t.context.stroke(n);
      break;
    case "polygon":
      m = s.getAttribute("points"), M = m.match(/-?\d+/g).map((v) => parseInt(v, 10)), t.context.poly(M, !0), e && t.context.fill(e), n && t.context.stroke(n);
      break;
    case "polyline":
      m = s.getAttribute("points"), M = m.match(/-?\d+/g).map((v) => parseInt(v, 10)), t.context.poly(M, !1), n && t.context.stroke(n);
      break;
    // Group elements - just process children
    case "g":
    case "svg":
      break;
    default: {
      Xt(`[SVG parser] <${s.nodeName}> elements unsupported`);
      break;
    }
  }
  a && (e = null);
  for (let v = 0; v < r.length; v++)
    Ve(r[v], t, e, n);
}
function ws(s) {
  return s.texture !== void 0;
}
const Pe = {
  repeat: {
    addressModeU: "repeat",
    addressModeV: "repeat"
  },
  "repeat-x": {
    addressModeU: "repeat",
    addressModeV: "clamp-to-edge"
  },
  "repeat-y": {
    addressModeU: "clamp-to-edge",
    addressModeV: "repeat"
  },
  "no-repeat": {
    addressModeU: "clamp-to-edge",
    addressModeV: "clamp-to-edge"
  }
};
class Ts {
  constructor(t, e) {
    this.uid = It("fillPattern"), this._tick = 0, this.transform = new H();
    const n = ws(t) ? t : { texture: t, repetition: e };
    this.texture = n.texture, this.textureSpace = n.textureSpace ?? "global";
    const r = n.repetition;
    r && (this.texture.source.style.addressModeU = Pe[r].addressModeU, this.texture.source.style.addressModeV = Pe[r].addressModeV);
  }
  /**
   * Sets the transform for the pattern
   * @param transform - The transform matrix to apply to the pattern.
   * If not provided, the pattern will use the default transform.
   */
  setTransform(t) {
    if (t) {
      if (this.transform.equals(t)) return;
      this.transform.copyFrom(t);
    } else {
      if (this.transform.isIdentity()) return;
      this.transform.identity();
    }
    this._tick++;
  }
  /** Internal texture used to render the gradient */
  get texture() {
    return this._texture;
  }
  set texture(t) {
    this._texture !== t && (this._texture = t, this._tick++);
  }
  /**
   * Returns a unique key for this instance.
   * This key is used for caching.
   * @returns {string} Unique key for the instance
   */
  get styleKey() {
    return `fill-pattern-${this.uid}-${this._tick}`;
  }
  /** Destroys the fill pattern, releasing resources. This will also destroy the internal texture. */
  destroy() {
    this.texture.destroy(!0), this.texture = null;
  }
}
function Cs(s) {
  return j.isColorLike(s);
}
function Me(s) {
  return s instanceof Ts;
}
function Se(s) {
  return s instanceof Pt;
}
function vs(s) {
  return s instanceof J;
}
function As(s, t, e) {
  const n = j.shared.setValue(t ?? 0);
  return s.color = n.toNumber(), s.alpha = n.alpha === 1 ? e.alpha : n.alpha, s.texture = J.WHITE, { ...e, ...s };
}
function Rs(s, t, e) {
  return s.texture = t, { ...e, ...s };
}
function ke(s, t, e) {
  return s.fill = t, s.color = 16777215, s.texture = t.texture, s.matrix = t.transform, s.textureSpace = t.textureSpace, { ...e, ...s };
}
function we(s, t, e) {
  return t.buildGradient(), s.fill = t, s.color = 16777215, s.texture = t.texture, s.matrix = t.transform, s.textureSpace = t.textureSpace, { ...e, ...s };
}
function Is(s, t) {
  const e = { ...t, ...s }, n = j.shared.setValue(e.color);
  return e.alpha *= n.alpha, e.color = n.toNumber(), e;
}
function ut(s, t) {
  if (s == null)
    return null;
  const e = {}, n = s;
  return Cs(s) ? As(e, s, t) : vs(s) ? Rs(e, s, t) : Me(s) ? ke(e, s, t) : Se(s) ? we(e, s, t) : n.fill && Me(n.fill) ? ke(n, n.fill, t) : n.fill && Se(n.fill) ? we(n, n.fill, t) : Is(n, t);
}
function Te(s, t) {
  const { width: e, alignment: n, miterLimit: r, cap: i, join: o, pixelLine: a, ...c } = t, l = ut(s, c);
  return l ? {
    width: e,
    alignment: n,
    miterLimit: r,
    cap: i,
    join: o,
    pixelLine: a,
    ...l
  } : null;
}
function zs(s, t) {
  let e = 1;
  const n = s.shapePath.shapePrimitives;
  for (let r = 0; r < n.length; r++) {
    const i = n[r].shape;
    if (i.type !== "polygon") continue;
    const o = i.points, a = o.length;
    if (a < 6) continue;
    const c = i.closePath;
    for (let l = 0; l < a; l += 2) {
      if (!c && (l === 0 || l === a - 2)) continue;
      const h = (l - 2 + a) % a, d = (l + 2) % a, f = o[h], u = o[h + 1], x = o[l], y = o[l + 1], g = o[d], b = o[d + 1], p = f - x, M = u - y, m = g - x, T = b - y, P = p * p + M * M, _ = m * m + T * T;
      if (P < 1e-12 || _ < 1e-12) continue;
      let S = (p * m + M * T) / Math.sqrt(P * _);
      S < -1 ? S = -1 : S > 1 && (S = 1);
      const w = Math.sqrt((1 - S) * 0.5);
      if (w < 1e-6) continue;
      const I = Math.min(1 / w, t);
      I > e && (e = I);
    }
  }
  return e;
}
const Ds = new st(), Ce = new H(), te = class E extends tn {
  constructor() {
    super(...arguments), this._gpuData = /* @__PURE__ */ Object.create(null), this.autoGarbageCollect = !0, this._gcLastUsed = -1, this.uid = It("graphicsContext"), this.dirty = !0, this.batchMode = "auto", this.instructions = [], this.destroyed = !1, this._activePath = new N(), this._transform = new H(), this._fillStyle = { ...E.defaultFillStyle }, this._strokeStyle = { ...E.defaultStrokeStyle }, this._stateStack = [], this._tick = 0, this._bounds = new Ae(), this._boundsDirty = !0;
  }
  /**
   * Creates a new GraphicsContext object that is a clone of this instance, copying all properties,
   * including the current drawing state, transformations, styles, and instructions.
   * @returns A new GraphicsContext instance with the same properties and state as this one.
   */
  clone() {
    const t = new E();
    return t.batchMode = this.batchMode, t.instructions = this.instructions.slice(), t._activePath = this._activePath.clone(), t._transform = this._transform.clone(), t._fillStyle = { ...this._fillStyle }, t._strokeStyle = { ...this._strokeStyle }, t._stateStack = this._stateStack.slice(), t._bounds = this._bounds.clone(), t._boundsDirty = !0, t;
  }
  /**
   * The current fill style of the graphics context. This can be a color, gradient, pattern, or a more complex style defined by a FillStyle object.
   */
  get fillStyle() {
    return this._fillStyle;
  }
  set fillStyle(t) {
    this._fillStyle = ut(t, E.defaultFillStyle);
  }
  /**
   * The current stroke style of the graphics context. Similar to fill styles, stroke styles can encompass colors, gradients, patterns, or more detailed configurations via a StrokeStyle object.
   */
  get strokeStyle() {
    return this._strokeStyle;
  }
  set strokeStyle(t) {
    this._strokeStyle = Te(t, E.defaultStrokeStyle);
  }
  /**
   * Sets the current fill style of the graphics context. The fill style can be a color, gradient,
   * pattern, or a more complex style defined by a FillStyle object.
   * @param style - The fill style to apply. This can be a simple color, a gradient or pattern object,
   *                or a FillStyle or ConvertedFillStyle object.
   * @returns The instance of the current GraphicsContext for method chaining.
   */
  setFillStyle(t) {
    return this._fillStyle = ut(t, E.defaultFillStyle), this;
  }
  /**
   * Sets the current stroke style of the graphics context. Similar to fill styles, stroke styles can
   * encompass colors, gradients, patterns, or more detailed configurations via a StrokeStyle object.
   * @param style - The stroke style to apply. Can be defined as a color, a gradient or pattern,
   *                or a StrokeStyle or ConvertedStrokeStyle object.
   * @returns The instance of the current GraphicsContext for method chaining.
   */
  setStrokeStyle(t) {
    return this._strokeStyle = ut(t, E.defaultStrokeStyle), this;
  }
  texture(t, e, n, r, i, o) {
    return this.instructions.push({
      action: "texture",
      data: {
        image: t,
        dx: n || 0,
        dy: r || 0,
        dw: i || t.frame.width,
        dh: o || t.frame.height,
        transform: this._transform.clone(),
        alpha: this._fillStyle.alpha,
        style: e || e === 0 ? j.shared.setValue(e).toNumber() : 16777215
      }
    }), this.onUpdate(), this;
  }
  /**
   * Resets the current path. Any previous path and its commands are discarded and a new path is
   * started. This is typically called before beginning a new shape or series of drawing commands.
   * @returns The instance of the current GraphicsContext for method chaining.
   */
  beginPath() {
    return this._activePath = new N(), this;
  }
  fill(t, e) {
    let n;
    const r = this.instructions[this.instructions.length - 1];
    return this._tick === 0 && r?.action === "stroke" ? n = r.data.path : n = this._activePath.clone(), n ? (t != null && (e !== void 0 && typeof t == "number" && (xt(en, "GraphicsContext.fill(color, alpha) is deprecated, use GraphicsContext.fill({ color, alpha }) instead"), t = { color: t, alpha: e }), this._fillStyle = ut(t, E.defaultFillStyle)), this.instructions.push({
      action: "fill",
      // TODO copy fill style!
      data: { style: this.fillStyle, path: n }
    }), this.onUpdate(), this._initNextPathLocation(), this._tick = 0, this) : this;
  }
  _initNextPathLocation() {
    const { x: t, y: e } = this._activePath.getLastPoint(st.shared);
    this._activePath.clear(), this._activePath.moveTo(t, e);
  }
  /**
   * Strokes the current path with the current stroke style. This method can take an optional
   * FillInput parameter to define the stroke's appearance, including its color, width, and other properties.
   * @param style - (Optional) The stroke style to apply. Can be defined as a simple color or a more complex style object. If omitted, uses the current stroke style.
   * @returns The instance of the current GraphicsContext for method chaining.
   */
  stroke(t) {
    let e;
    const n = this.instructions[this.instructions.length - 1];
    return this._tick === 0 && n?.action === "fill" ? e = n.data.path : e = this._activePath.clone(), e ? (t != null && (this._strokeStyle = Te(t, E.defaultStrokeStyle)), this.instructions.push({
      action: "stroke",
      // TODO copy fill style!
      data: { style: this.strokeStyle, path: e }
    }), this.onUpdate(), this._initNextPathLocation(), this._tick = 0, this) : this;
  }
  /**
   * Applies a cutout to the last drawn shape. This is used to create holes or complex shapes by
   * subtracting a path from the previously drawn path. If a hole is not completely in a shape, it will
   * fail to cut correctly!
   * @returns The instance of the current GraphicsContext for method chaining.
   */
  cut() {
    for (let t = 0; t < 2; t++) {
      const e = this.instructions[this.instructions.length - 1 - t], n = this._activePath.clone();
      if (e && (e.action === "stroke" || e.action === "fill"))
        if (e.data.hole)
          e.data.hole.addPath(n);
        else {
          e.data.hole = n;
          break;
        }
    }
    return this._initNextPathLocation(), this;
  }
  /**
   * Adds an arc to the current path, which is centered at (x, y) with the specified radius,
   * starting and ending angles, and direction.
   * @param x - The x-coordinate of the arc's center.
   * @param y - The y-coordinate of the arc's center.
   * @param radius - The arc's radius.
   * @param startAngle - The starting angle, in radians.
   * @param endAngle - The ending angle, in radians.
   * @param counterclockwise - (Optional) Specifies whether the arc is drawn counterclockwise (true) or clockwise (false). Defaults to false.
   * @returns The instance of the current GraphicsContext for method chaining.
   */
  arc(t, e, n, r, i, o) {
    this._tick++;
    const a = this._transform;
    return this._activePath.arc(
      a.a * t + a.c * e + a.tx,
      a.b * t + a.d * e + a.ty,
      n,
      r,
      i,
      o
    ), this;
  }
  /**
   * Adds an arc to the current path with the given control points and radius, connected to the previous point
   * by a straight line if necessary.
   * @param x1 - The x-coordinate of the first control point.
   * @param y1 - The y-coordinate of the first control point.
   * @param x2 - The x-coordinate of the second control point.
   * @param y2 - The y-coordinate of the second control point.
   * @param radius - The arc's radius.
   * @returns The instance of the current GraphicsContext for method chaining.
   */
  arcTo(t, e, n, r, i) {
    this._tick++;
    const o = this._transform;
    return this._activePath.arcTo(
      o.a * t + o.c * e + o.tx,
      o.b * t + o.d * e + o.ty,
      o.a * n + o.c * r + o.tx,
      o.b * n + o.d * r + o.ty,
      i
    ), this;
  }
  /**
   * Adds an SVG-style arc to the path, allowing for elliptical arcs based on the SVG spec.
   * @param rx - The x-radius of the ellipse.
   * @param ry - The y-radius of the ellipse.
   * @param xAxisRotation - The rotation of the ellipse's x-axis relative
   * to the x-axis of the coordinate system, in degrees.
   * @param largeArcFlag - Determines if the arc should be greater than or less than 180 degrees.
   * @param sweepFlag - Determines if the arc should be swept in a positive angle direction.
   * @param x - The x-coordinate of the arc's end point.
   * @param y - The y-coordinate of the arc's end point.
   * @returns The instance of the current object for chaining.
   */
  arcToSvg(t, e, n, r, i, o, a) {
    this._tick++;
    const c = this._transform;
    return this._activePath.arcToSvg(
      t,
      e,
      n,
      // should we rotate this with transform??
      r,
      i,
      c.a * o + c.c * a + c.tx,
      c.b * o + c.d * a + c.ty
    ), this;
  }
  /**
   * Adds a cubic Bezier curve to the path.
   * It requires three points: the first two are control points and the third one is the end point.
   * The starting point is the last point in the current path.
   * @param cp1x - The x-coordinate of the first control point.
   * @param cp1y - The y-coordinate of the first control point.
   * @param cp2x - The x-coordinate of the second control point.
   * @param cp2y - The y-coordinate of the second control point.
   * @param x - The x-coordinate of the end point.
   * @param y - The y-coordinate of the end point.
   * @param smoothness - Optional parameter to adjust the smoothness of the curve.
   * @returns The instance of the current object for chaining.
   */
  bezierCurveTo(t, e, n, r, i, o, a) {
    this._tick++;
    const c = this._transform;
    return this._activePath.bezierCurveTo(
      c.a * t + c.c * e + c.tx,
      c.b * t + c.d * e + c.ty,
      c.a * n + c.c * r + c.tx,
      c.b * n + c.d * r + c.ty,
      c.a * i + c.c * o + c.tx,
      c.b * i + c.d * o + c.ty,
      a
    ), this;
  }
  /**
   * Closes the current path by drawing a straight line back to the start.
   * If the shape is already closed or there are no points in the path, this method does nothing.
   * @returns The instance of the current object for chaining.
   */
  closePath() {
    return this._tick++, this._activePath?.closePath(), this;
  }
  /**
   * Draws an ellipse at the specified location and with the given x and y radii.
   * An optional transformation can be applied, allowing for rotation, scaling, and translation.
   * @param x - The x-coordinate of the center of the ellipse.
   * @param y - The y-coordinate of the center of the ellipse.
   * @param radiusX - The horizontal radius of the ellipse.
   * @param radiusY - The vertical radius of the ellipse.
   * @returns The instance of the current object for chaining.
   */
  ellipse(t, e, n, r) {
    return this._tick++, this._activePath.ellipse(t, e, n, r, this._transform.clone()), this;
  }
  /**
   * Draws a circle shape. This method adds a new circle path to the current drawing.
   * @param x - The x-coordinate of the center of the circle.
   * @param y - The y-coordinate of the center of the circle.
   * @param radius - The radius of the circle.
   * @returns The instance of the current object for chaining.
   */
  circle(t, e, n) {
    return this._tick++, this._activePath.circle(t, e, n, this._transform.clone()), this;
  }
  /**
   * Adds another `GraphicsPath` to this path, optionally applying a transformation.
   * @param path - The `GraphicsPath` to add.
   * @returns The instance of the current object for chaining.
   */
  path(t) {
    return this._tick++, this._activePath.addPath(t, this._transform.clone()), this;
  }
  /**
   * Connects the current point to a new point with a straight line. This method updates the current path.
   * @param x - The x-coordinate of the new point to connect to.
   * @param y - The y-coordinate of the new point to connect to.
   * @returns The instance of the current object for chaining.
   */
  lineTo(t, e) {
    this._tick++;
    const n = this._transform;
    return this._activePath.lineTo(
      n.a * t + n.c * e + n.tx,
      n.b * t + n.d * e + n.ty
    ), this;
  }
  /**
   * Sets the starting point for a new sub-path. Any subsequent drawing commands are considered part of this path.
   * @param x - The x-coordinate for the starting point.
   * @param y - The y-coordinate for the starting point.
   * @returns The instance of the current object for chaining.
   */
  moveTo(t, e) {
    this._tick++;
    const n = this._transform, r = this._activePath.instructions, i = n.a * t + n.c * e + n.tx, o = n.b * t + n.d * e + n.ty;
    return r.length === 1 && r[0].action === "moveTo" ? (r[0].data[0] = i, r[0].data[1] = o, this) : (this._activePath.moveTo(
      i,
      o
    ), this);
  }
  /**
   * Adds a quadratic curve to the path. It requires two points: the control point and the end point.
   * The starting point is the last point in the current path.
   * @param cpx - The x-coordinate of the control point.
   * @param cpy - The y-coordinate of the control point.
   * @param x - The x-coordinate of the end point.
   * @param y - The y-coordinate of the end point.
   * @param smoothness - Optional parameter to adjust the smoothness of the curve.
   * @returns The instance of the current object for chaining.
   */
  quadraticCurveTo(t, e, n, r, i) {
    this._tick++;
    const o = this._transform;
    return this._activePath.quadraticCurveTo(
      o.a * t + o.c * e + o.tx,
      o.b * t + o.d * e + o.ty,
      o.a * n + o.c * r + o.tx,
      o.b * n + o.d * r + o.ty,
      i
    ), this;
  }
  /**
   * Draws a rectangle shape. This method adds a new rectangle path to the current drawing.
   * @param x - The x-coordinate of the top-left corner of the rectangle.
   * @param y - The y-coordinate of the top-left corner of the rectangle.
   * @param w - The width of the rectangle.
   * @param h - The height of the rectangle.
   * @returns The instance of the current object for chaining.
   */
  rect(t, e, n, r) {
    return this._tick++, this._activePath.rect(t, e, n, r, this._transform.clone()), this;
  }
  /**
   * Draws a rectangle with rounded corners.
   * The corner radius can be specified to determine how rounded the corners should be.
   * An optional transformation can be applied, which allows for rotation, scaling, and translation of the rectangle.
   * @param x - The x-coordinate of the top-left corner of the rectangle.
   * @param y - The y-coordinate of the top-left corner of the rectangle.
   * @param w - The width of the rectangle.
   * @param h - The height of the rectangle.
   * @param radius - The radius of the rectangle's corners. If not specified, corners will be sharp.
   * @returns The instance of the current object for chaining.
   */
  roundRect(t, e, n, r, i) {
    return this._tick++, this._activePath.roundRect(t, e, n, r, i, this._transform.clone()), this;
  }
  /**
   * Draws a polygon shape by specifying a sequence of points. This method allows for the creation of complex polygons,
   * which can be both open and closed. An optional transformation can be applied, enabling the polygon to be scaled,
   * rotated, or translated as needed.
   * @param points - An array of numbers, or an array of PointData objects eg [{x,y}, {x,y}, {x,y}]
   * representing the x and y coordinates, of the polygon's vertices, in sequence.
   * @param close - A boolean indicating whether to close the polygon path. True by default.
   */
  poly(t, e) {
    return this._tick++, this._activePath.poly(t, e, this._transform.clone()), this;
  }
  /**
   * Draws a regular polygon with a specified number of sides. All sides and angles are equal.
   * @param x - The x-coordinate of the center of the polygon.
   * @param y - The y-coordinate of the center of the polygon.
   * @param radius - The radius of the circumscribed circle of the polygon.
   * @param sides - The number of sides of the polygon. Must be 3 or more.
   * @param rotation - The rotation angle of the polygon, in radians. Zero by default.
   * @param transform - An optional `Matrix` object to apply a transformation to the polygon.
   * @returns The instance of the current object for chaining.
   */
  regularPoly(t, e, n, r, i = 0, o) {
    return this._tick++, this._activePath.regularPoly(t, e, n, r, i, o), this;
  }
  /**
   * Draws a polygon with rounded corners.
   * Similar to `regularPoly` but with the ability to round the corners of the polygon.
   * @param x - The x-coordinate of the center of the polygon.
   * @param y - The y-coordinate of the center of the polygon.
   * @param radius - The radius of the circumscribed circle of the polygon.
   * @param sides - The number of sides of the polygon. Must be 3 or more.
   * @param corner - The radius of the rounding of the corners.
   * @param rotation - The rotation angle of the polygon, in radians. Zero by default.
   * @returns The instance of the current object for chaining.
   */
  roundPoly(t, e, n, r, i, o) {
    return this._tick++, this._activePath.roundPoly(t, e, n, r, i, o), this;
  }
  /**
   * Draws a shape with rounded corners. This function supports custom radius for each corner of the shape.
   * Optionally, corners can be rounded using a quadratic curve instead of an arc, providing a different aesthetic.
   * @param points - An array of `RoundedPoint` representing the corners of the shape to draw.
   * A minimum of 3 points is required.
   * @param radius - The default radius for the corners.
   * This radius is applied to all corners unless overridden in `points`.
   * @param useQuadratic - If set to true, rounded corners are drawn using a quadraticCurve
   *  method instead of an arc method. Defaults to false.
   * @param smoothness - Specifies the smoothness of the curve when `useQuadratic` is true.
   * Higher values make the curve smoother.
   * @returns The instance of the current object for chaining.
   */
  roundShape(t, e, n, r) {
    return this._tick++, this._activePath.roundShape(t, e, n, r), this;
  }
  /**
   * Draw Rectangle with fillet corners. This is much like rounded rectangle
   * however it support negative numbers as well for the corner radius.
   * @param x - Upper left corner of rect
   * @param y - Upper right corner of rect
   * @param width - Width of rect
   * @param height - Height of rect
   * @param fillet - accept negative or positive values
   */
  filletRect(t, e, n, r, i) {
    return this._tick++, this._activePath.filletRect(t, e, n, r, i), this;
  }
  /**
   * Draw Rectangle with chamfer corners. These are angled corners.
   * @param x - Upper left corner of rect
   * @param y - Upper right corner of rect
   * @param width - Width of rect
   * @param height - Height of rect
   * @param chamfer - non-zero real number, size of corner cutout
   * @param transform
   */
  chamferRect(t, e, n, r, i, o) {
    return this._tick++, this._activePath.chamferRect(t, e, n, r, i, o), this;
  }
  /**
   * Draws a star shape centered at a specified location. This method allows for the creation
   *  of stars with a variable number of points, outer radius, optional inner radius, and rotation.
   * The star is drawn as a closed polygon with alternating outer and inner vertices to create the star's points.
   * An optional transformation can be applied to scale, rotate, or translate the star as needed.
   * @param x - The x-coordinate of the center of the star.
   * @param y - The y-coordinate of the center of the star.
   * @param points - The number of points of the star.
   * @param radius - The outer radius of the star (distance from the center to the outer points).
   * @param innerRadius - Optional. The inner radius of the star
   * (distance from the center to the inner points between the outer points).
   * If not provided, defaults to half of the `radius`.
   * @param rotation - Optional. The rotation of the star in radians, where 0 is aligned with the y-axis.
   * Defaults to 0, meaning one point is directly upward.
   * @returns The instance of the current object for chaining further drawing commands.
   */
  star(t, e, n, r, i = 0, o = 0) {
    return this._tick++, this._activePath.star(t, e, n, r, i, o, this._transform.clone()), this;
  }
  /**
   * Parses and renders an SVG string into the graphics context. This allows for complex shapes and paths
   * defined in SVG format to be drawn within the graphics context.
   * @param svg - The SVG string to be parsed and rendered.
   */
  svg(t) {
    return this._tick++, ks(t, this), this;
  }
  /**
   * Restores the most recently saved graphics state by popping the top of the graphics state stack.
   * This includes transformations, fill styles, and stroke styles.
   */
  restore() {
    const t = this._stateStack.pop();
    return t && (this._transform = t.transform, this._fillStyle = t.fillStyle, this._strokeStyle = t.strokeStyle), this;
  }
  /** Saves the current graphics state, including transformations, fill styles, and stroke styles, onto a stack. */
  save() {
    return this._stateStack.push({
      transform: this._transform.clone(),
      fillStyle: { ...this._fillStyle },
      strokeStyle: { ...this._strokeStyle }
    }), this;
  }
  /**
   * Returns the current transformation matrix of the graphics context.
   * @returns The current transformation matrix.
   */
  getTransform() {
    return this._transform;
  }
  /**
   * Resets the current transformation matrix to the identity matrix, effectively removing any transformations (rotation, scaling, translation) previously applied.
   * @returns The instance of the current GraphicsContext for method chaining.
   */
  resetTransform() {
    return this._transform.identity(), this;
  }
  /**
   * Applies a rotation transformation to the graphics context around the current origin.
   * @param angle - The angle of rotation in radians.
   * @returns The instance of the current GraphicsContext for method chaining.
   */
  rotate(t) {
    return this._transform.rotate(t), this;
  }
  /**
   * Applies a scaling transformation to the graphics context, scaling drawings by x horizontally and by y vertically.
   * @param x - The scale factor in the horizontal direction.
   * @param y - (Optional) The scale factor in the vertical direction. If not specified, the x value is used for both directions.
   * @returns The instance of the current GraphicsContext for method chaining.
   */
  scale(t, e = t) {
    return this._transform.scale(t, e), this;
  }
  setTransform(t, e, n, r, i, o) {
    return t instanceof H ? (this._transform.set(t.a, t.b, t.c, t.d, t.tx, t.ty), this) : (this._transform.set(t, e, n, r, i, o), this);
  }
  transform(t, e, n, r, i, o) {
    return t instanceof H ? (this._transform.append(t), this) : (Ce.set(t, e, n, r, i, o), this._transform.append(Ce), this);
  }
  /**
   * Applies a translation transformation to the graphics context, moving the origin by the specified amounts.
   * @param x - The amount to translate in the horizontal direction.
   * @param y - (Optional) The amount to translate in the vertical direction. If not specified, the x value is used for both directions.
   * @returns The instance of the current GraphicsContext for method chaining.
   */
  translate(t, e = t) {
    return this._transform.translate(t, e), this;
  }
  /**
   * Clears all drawing commands from the graphics context, effectively resetting it. This includes clearing the path,
   * and optionally resetting transformations to the identity matrix.
   * @returns The instance of the current GraphicsContext for method chaining.
   */
  clear() {
    return this._activePath.clear(), this.instructions.length = 0, this.resetTransform(), this.onUpdate(), this;
  }
  onUpdate() {
    this._boundsDirty = !0, this.dirty = !0, this.emit("update", this, 16);
  }
  /** The bounds of the graphic shape. */
  get bounds() {
    if (!this._boundsDirty) return this._bounds;
    this._boundsDirty = !1;
    const t = this._bounds;
    t.clear();
    for (let e = 0; e < this.instructions.length; e++) {
      const n = this.instructions[e], r = n.action;
      if (r === "fill") {
        const i = n.data;
        t.addBounds(i.path.bounds);
      } else if (r === "texture") {
        const i = n.data;
        t.addFrame(i.dx, i.dy, i.dx + i.dw, i.dy + i.dh, i.transform);
      }
      if (r === "stroke") {
        const i = n.data, o = i.style.alignment;
        let a = i.style.width * (1 - o);
        i.style.join === "miter" && (a *= zs(i.path, i.style.miterLimit));
        const c = i.path.bounds;
        t.addFrame(
          c.minX - a,
          c.minY - a,
          c.maxX + a,
          c.maxY + a
        );
      }
    }
    return t.isValid || t.set(0, 0, 0, 0), t;
  }
  /**
   * Check to see if a point is contained within this geometry.
   * @param point - Point to check if it's contained.
   * @returns {boolean} `true` if the point is contained within geometry.
   */
  containsPoint(t) {
    if (!this.bounds.containsPoint(t.x, t.y)) return !1;
    const e = this.instructions;
    let n = !1;
    for (let r = 0; r < e.length; r++) {
      const i = e[r], o = i.data, a = o.path;
      if (!i.action || !a) continue;
      const c = o.style, l = a.shapePath.shapePrimitives;
      for (let h = 0; h < l.length; h++) {
        const d = l[h].shape;
        if (!c || !d) continue;
        const f = l[h].transform, u = f ? f.applyInverse(t, Ds) : t;
        if (i.action === "fill")
          n = d.contains(u.x, u.y);
        else {
          const y = c;
          n = d.strokeContains(u.x, u.y, y.width, y.alignment);
        }
        const x = o.hole;
        if (x) {
          const y = x.shapePath?.shapePrimitives;
          if (y)
            for (let g = 0; g < y.length; g++)
              y[g].shape.contains(u.x, u.y) && (n = !1);
        }
        if (n)
          return !0;
      }
    }
    return n;
  }
  /** Unloads the GPU data from the graphics context. */
  unload() {
    this.emit("unload", this);
    for (const t in this._gpuData)
      this._gpuData[t]?.destroy();
    this._gpuData = /* @__PURE__ */ Object.create(null);
  }
  /**
   * Destroys the GraphicsData object.
   * @param options - Options parameter. A boolean will act as if all options
   *  have been set to that value
   * @example
   * context.destroy();
   * context.destroy(true);
   * context.destroy({ texture: true, textureSource: true });
   */
  destroy(t = !1) {
    if (this.destroyed) return;
    if (this.destroyed = !0, this._stateStack.length = 0, this._transform = null, this.unload(), this.emit("destroy", this), this.removeAllListeners(), typeof t == "boolean" ? t : t?.texture) {
      const n = typeof t == "boolean" ? t : t?.textureSource;
      this._fillStyle.texture && (this._fillStyle.fill && "uid" in this._fillStyle.fill ? this._fillStyle.fill.destroy() : this._fillStyle.texture.destroy(n)), this._strokeStyle.texture && (this._strokeStyle.fill && "uid" in this._strokeStyle.fill ? this._strokeStyle.fill.destroy() : this._strokeStyle.texture.destroy(n));
    }
    this._fillStyle = null, this._strokeStyle = null, this.instructions = null, this._activePath = null, this._bounds = null, this._stateStack = null, this.customShader = null, this._transform = null;
  }
};
te.defaultFillStyle = {
  /** The color to use for the fill. */
  color: 16777215,
  /** The alpha value to use for the fill. */
  alpha: 1,
  /** The texture to use for the fill. */
  texture: J.WHITE,
  /** The matrix to apply. */
  matrix: null,
  /** The fill pattern to use. */
  fill: null,
  /** Whether coordinates are 'global' or 'local' */
  textureSpace: "local"
};
te.defaultStrokeStyle = {
  /** The width of the stroke. */
  width: 1,
  /** The color to use for the stroke. */
  color: 16777215,
  /** The alpha value to use for the stroke. */
  alpha: 1,
  /** The alignment of the stroke. */
  alignment: 0.5,
  /** The miter limit to use. */
  miterLimit: 10,
  /** The line cap style to use. */
  cap: "butt",
  /** The line join style to use. */
  join: "miter",
  /** The texture to use for the fill. */
  texture: J.WHITE,
  /** The matrix to apply. */
  matrix: null,
  /** The fill pattern to use. */
  fill: null,
  /** Whether coordinates are 'global' or 'local' */
  textureSpace: "local",
  /** If the stroke is a pixel line. */
  pixelLine: !1
};
let qs = te;
export {
  Be as B,
  Ts as F,
  qs as G,
  Pt as a,
  Te as b,
  Ee as c,
  qn as d,
  Xn as g,
  zt as s,
  ut as t
};
