import { D as st, T as q, C as Y, M as Lt, w as ot, E as yt, a as Et, d as N, v as $, b as dt, R as nt, I as vt, c as O, g as Pt } from "./widget-BbLQYH9_.js";
import { F as at, a as tt, G as V, t as ut, b as ft } from "./GraphicsContext-BwmRYatG.js";
import { C as pt } from "./CanvasPool-Cchv8oVd.js";
import { c as It } from "./canvasUtils-CG9IR1sJ.js";
class Mt {
  /**
   * Creates a new LRU cache instance.
   * Note: Constructor does not validate parameters. Use lru() factory function for parameter validation.
   *
   * @constructor
   * @param {number} [max=0] - Maximum number of items to store. 0 means unlimited.
   * @param {number} [ttl=0] - Time to live in milliseconds. 0 means no expiration.
   * @param {boolean} [resetTtl=false] - Whether to reset TTL when accessing existing items via get().
   * @example
   * const cache = new LRU(1000, 60000, true); // 1000 items, 1 minute TTL, reset on access
   * @see {@link lru} For parameter validation
   * @since 1.0.0
   */
  constructor(t = 0, e = 0, i = !1) {
    this.first = null, this.items = /* @__PURE__ */ Object.create(null), this.last = null, this.max = t, this.resetTtl = i, this.size = 0, this.ttl = e;
  }
  /**
   * Removes all items from the cache.
   *
   * @method clear
   * @memberof LRU
   * @returns {LRU} The LRU instance for method chaining.
   * @example
   * cache.clear();
   * console.log(cache.size); // 0
   * @since 1.0.0
   */
  clear() {
    return this.first = null, this.items = /* @__PURE__ */ Object.create(null), this.last = null, this.size = 0, this;
  }
  /**
   * Removes an item from the cache by key.
   *
   * @method delete
   * @memberof LRU
   * @param {string} key - The key of the item to delete.
   * @returns {LRU} The LRU instance for method chaining.
   * @example
   * cache.set('key1', 'value1');
   * cache.delete('key1');
   * console.log(cache.has('key1')); // false
   * @see {@link LRU#has}
   * @see {@link LRU#clear}
   * @since 1.0.0
   */
  delete(t) {
    if (this.has(t)) {
      const e = this.items[t];
      delete this.items[t], this.size--, e.prev !== null && (e.prev.next = e.next), e.next !== null && (e.next.prev = e.prev), this.first === e && (this.first = e.next), this.last === e && (this.last = e.prev);
    }
    return this;
  }
  /**
   * Returns an array of [key, value] pairs for the specified keys.
   * Order follows LRU order (least to most recently used).
   *
   * @method entries
   * @memberof LRU
   * @param {string[]} [keys=this.keys()] - Array of keys to get entries for. Defaults to all keys.
   * @returns {Array<Array<*>>} Array of [key, value] pairs in LRU order.
   * @example
   * cache.set('a', 1).set('b', 2);
   * console.log(cache.entries()); // [['a', 1], ['b', 2]]
   * console.log(cache.entries(['a'])); // [['a', 1]]
   * @see {@link LRU#keys}
   * @see {@link LRU#values}
   * @since 11.1.0
   */
  entries(t = this.keys()) {
    const e = new Array(t.length);
    for (let i = 0; i < t.length; i++) {
      const s = t[i];
      e[i] = [s, this.get(s)];
    }
    return e;
  }
  /**
   * Removes the least recently used item from the cache.
   *
   * @method evict
   * @memberof LRU
   * @param {boolean} [bypass=false] - Whether to force eviction even when cache is empty.
   * @returns {LRU} The LRU instance for method chaining.
   * @example
   * cache.set('old', 'value').set('new', 'value');
   * cache.evict(); // Removes 'old' item
   * @see {@link LRU#setWithEvicted}
   * @since 1.0.0
   */
  evict(t = !1) {
    if (t || this.size > 0) {
      const e = this.first;
      delete this.items[e.key], --this.size === 0 ? (this.first = null, this.last = null) : (this.first = e.next, this.first.prev = null);
    }
    return this;
  }
  /**
   * Returns the expiration timestamp for a given key.
   *
   * @method expiresAt
   * @memberof LRU
   * @param {string} key - The key to check expiration for.
   * @returns {number|undefined} The expiration timestamp in milliseconds, or undefined if key doesn't exist.
   * @example
   * const cache = new LRU(100, 5000); // 5 second TTL
   * cache.set('key1', 'value1');
   * console.log(cache.expiresAt('key1')); // timestamp 5 seconds from now
   * @see {@link LRU#get}
   * @see {@link LRU#has}
   * @since 1.0.0
   */
  expiresAt(t) {
    let e;
    return this.has(t) && (e = this.items[t].expiry), e;
  }
  /**
   * Retrieves a value from the cache by key. Updates the item's position to most recently used.
   *
   * @method get
   * @memberof LRU
   * @param {string} key - The key to retrieve.
   * @returns {*} The value associated with the key, or undefined if not found or expired.
   * @example
   * cache.set('key1', 'value1');
   * console.log(cache.get('key1')); // 'value1'
   * console.log(cache.get('nonexistent')); // undefined
   * @see {@link LRU#set}
   * @see {@link LRU#has}
   * @since 1.0.0
   */
  get(t) {
    const e = this.items[t];
    if (e !== void 0) {
      if (this.ttl > 0 && e.expiry <= Date.now()) {
        this.delete(t);
        return;
      }
      return this.moveToEnd(e), e.value;
    }
  }
  /**
   * Checks if a key exists in the cache.
   *
   * @method has
   * @memberof LRU
   * @param {string} key - The key to check for.
   * @returns {boolean} True if the key exists, false otherwise.
   * @example
   * cache.set('key1', 'value1');
   * console.log(cache.has('key1')); // true
   * console.log(cache.has('nonexistent')); // false
   * @see {@link LRU#get}
   * @see {@link LRU#delete}
   * @since 9.0.0
   */
  has(t) {
    return t in this.items;
  }
  /**
   * Efficiently moves an item to the end of the LRU list (most recently used position).
   * This is an internal optimization method that avoids the overhead of the full set() operation
   * when only LRU position needs to be updated.
   *
   * @method moveToEnd
   * @memberof LRU
   * @param {Object} item - The cache item with prev/next pointers to reposition.
   * @private
   * @since 11.3.5
   */
  moveToEnd(t) {
    this.last !== t && (t.prev !== null && (t.prev.next = t.next), t.next !== null && (t.next.prev = t.prev), this.first === t && (this.first = t.next), t.prev = this.last, t.next = null, this.last !== null && (this.last.next = t), this.last = t, this.first === null && (this.first = t));
  }
  /**
   * Returns an array of all keys in the cache, ordered from least to most recently used.
   *
   * @method keys
   * @memberof LRU
   * @returns {string[]} Array of keys in LRU order.
   * @example
   * cache.set('a', 1).set('b', 2);
   * cache.get('a'); // Move 'a' to most recent
   * console.log(cache.keys()); // ['b', 'a']
   * @see {@link LRU#values}
   * @see {@link LRU#entries}
   * @since 9.0.0
   */
  keys() {
    const t = new Array(this.size);
    let e = this.first, i = 0;
    for (; e !== null; )
      t[i++] = e.key, e = e.next;
    return t;
  }
  /**
   * Sets a value in the cache and returns any evicted item.
   *
   * @method setWithEvicted
   * @memberof LRU
   * @param {string} key - The key to set.
   * @param {*} value - The value to store.
   * @param {boolean} [resetTtl=this.resetTtl] - Whether to reset the TTL for this operation.
   * @returns {Object|null} The evicted item (if any) with shape {key, value, expiry, prev, next}, or null.
   * @example
   * const cache = new LRU(2);
   * cache.set('a', 1).set('b', 2);
   * const evicted = cache.setWithEvicted('c', 3); // evicted = {key: 'a', value: 1, ...}
   * @see {@link LRU#set}
   * @see {@link LRU#evict}
   * @since 11.3.0
   */
  setWithEvicted(t, e, i = this.resetTtl) {
    let s = null;
    if (this.has(t))
      this.set(t, e, !0, i);
    else {
      this.max > 0 && this.size === this.max && (s = { ...this.first }, this.evict(!0));
      let n = this.items[t] = {
        expiry: this.ttl > 0 ? Date.now() + this.ttl : this.ttl,
        key: t,
        prev: this.last,
        next: null,
        value: e
      };
      ++this.size === 1 ? this.first = n : this.last.next = n, this.last = n;
    }
    return s;
  }
  /**
   * Sets a value in the cache. Updates the item's position to most recently used.
   *
   * @method set
   * @memberof LRU
   * @param {string} key - The key to set.
   * @param {*} value - The value to store.
   * @param {boolean} [bypass=false] - Internal parameter for setWithEvicted method.
   * @param {boolean} [resetTtl=this.resetTtl] - Whether to reset the TTL for this operation.
   * @returns {LRU} The LRU instance for method chaining.
   * @example
   * cache.set('key1', 'value1')
   *      .set('key2', 'value2')
   *      .set('key3', 'value3');
   * @see {@link LRU#get}
   * @see {@link LRU#setWithEvicted}
   * @since 1.0.0
   */
  set(t, e, i = !1, s = this.resetTtl) {
    let n = this.items[t];
    return i || n !== void 0 ? (n.value = e, i === !1 && s && (n.expiry = this.ttl > 0 ? Date.now() + this.ttl : this.ttl), this.moveToEnd(n)) : (this.max > 0 && this.size === this.max && this.evict(!0), n = this.items[t] = {
      expiry: this.ttl > 0 ? Date.now() + this.ttl : this.ttl,
      key: t,
      prev: this.last,
      next: null,
      value: e
    }, ++this.size === 1 ? this.first = n : this.last.next = n, this.last = n), this;
  }
  /**
   * Returns an array of all values in the cache for the specified keys.
   * Order follows LRU order (least to most recently used).
   *
   * @method values
   * @memberof LRU
   * @param {string[]} [keys=this.keys()] - Array of keys to get values for. Defaults to all keys.
   * @returns {Array<*>} Array of values corresponding to the keys in LRU order.
   * @example
   * cache.set('a', 1).set('b', 2);
   * console.log(cache.values()); // [1, 2]
   * console.log(cache.values(['a'])); // [1]
   * @see {@link LRU#keys}
   * @see {@link LRU#entries}
   * @since 11.1.0
   */
  values(t = this.keys()) {
    const e = new Array(t.length);
    for (let i = 0; i < t.length; i++)
      e[i] = this.get(t[i]);
    return e;
  }
}
function Wt(r = 1e3, t = 0, e = !1) {
  if (isNaN(r) || r < 0)
    throw new TypeError("Invalid max value");
  if (isNaN(t) || t < 0)
    throw new TypeError("Invalid ttl value");
  if (typeof e != "boolean")
    throw new TypeError("Invalid resetTtl value");
  return new Mt(r, t, e);
}
function kt(r) {
  return !!r.tagStyles && Object.keys(r.tagStyles).length > 0;
}
function Ft(r) {
  return r.includes("<");
}
function Rt(r, t) {
  return r.clone().assign(t);
}
function Ht(r, t) {
  const e = [], i = t.tagStyles;
  if (!kt(t) || !Ft(r))
    return e.push({ text: r, style: t }), e;
  const s = [t], n = [];
  let o = "", a = 0;
  for (; a < r.length; ) {
    const h = r[a];
    if (h === "<") {
      const l = r.indexOf(">", a);
      if (l === -1) {
        o += h, a++;
        continue;
      }
      const c = r.indexOf("<", a + 1);
      if (c !== -1 && c < l) {
        o += h, a++;
        continue;
      }
      const f = r.slice(a + 1, l);
      if (f.startsWith("/")) {
        const x = f.slice(1).trim();
        if (n.length > 0 && n[n.length - 1] === x) {
          o.length > 0 && (e.push({
            text: o,
            style: s[s.length - 1]
          }), o = ""), s.pop(), n.pop(), a = l + 1;
          continue;
        } else {
          o += r.slice(a, l + 1), a = l + 1;
          continue;
        }
      } else {
        const x = f.trim();
        if (i[x]) {
          o.length > 0 && (e.push({
            text: o,
            style: s[s.length - 1]
          }), o = "");
          const _ = s[s.length - 1], W = Rt(_, i[x]);
          s.push(W), n.push(x), a = l + 1;
          continue;
        } else {
          o += r.slice(a, l + 1), a = l + 1;
          continue;
        }
      }
    } else
      o += h, a++;
  }
  return o.length > 0 && e.push({
    text: o,
    style: s[s.length - 1]
  }), e;
}
const Ot = [
  10,
  // line feed
  13
  // carriage return
], jt = new Set(Ot), Nt = [
  9,
  // character tabulation
  32,
  // space
  8192,
  // en quad
  8193,
  // em quad
  8194,
  // en space
  8195,
  // em space
  8196,
  // three-per-em space
  8197,
  // four-per-em space
  8198,
  // six-per-em space
  8200,
  // punctuation space
  8201,
  // thin space
  8202,
  // hair space
  8287,
  // medium mathematical space
  12288
  // ideographic space
], $t = new Set(Nt), Gt = [
  9,
  // character tabulation (tab)
  32
  // space
], Kt = new Set(Gt), Dt = [
  45,
  // hyphen-minus
  8208,
  // unicode hyphen
  8211,
  // en-dash
  8212,
  // em-dash
  173
  // soft hyphen
], Vt = new Set(Dt), Yt = /(\r\n|\r|\n)/, Ut = /(?:\r\n|\r|\n)/;
function et(r) {
  return typeof r != "string" ? !1 : jt.has(r.charCodeAt(0));
}
function M(r, t) {
  return typeof r != "string" ? !1 : $t.has(r.charCodeAt(0));
}
function gt(r) {
  return typeof r != "string" ? !1 : Kt.has(r.charCodeAt(0));
}
function Ct(r) {
  return typeof r != "string" ? !1 : Vt.has(r.charCodeAt(0));
}
function ht(r) {
  return r === "normal" || r === "pre-line";
}
function lt(r) {
  return r === "normal";
}
function j(r) {
  if (typeof r != "string")
    return "";
  let t = r.length - 1;
  for (; t >= 0 && M(r[t]); )
    t--;
  return t < r.length - 1 ? r.slice(0, t + 1) : r;
}
function Tt(r) {
  const t = [], e = [];
  if (typeof r != "string")
    return t;
  for (let i = 0; i < r.length; i++) {
    const s = r[i], n = r[i + 1];
    if (M(s) || et(s)) {
      e.length > 0 && (t.push(e.join("")), e.length = 0), s === "\r" && n === `
` ? (t.push(`\r
`), i++) : t.push(s);
      continue;
    }
    e.push(s), Ct(s) && n && !M(n) && !et(n) && (t.push(e.join("")), e.length = 0);
  }
  return e.length > 0 && t.push(e.join("")), t;
}
function bt(r, t, e, i) {
  const s = e(r), n = [];
  for (let o = 0; o < s.length; o++) {
    let a = s[o], h = a, l = 1;
    for (; s[o + l]; ) {
      const c = s[o + l];
      if (!i(h, c, r, o, t))
        a += c, h = c, l++;
      else
        break;
    }
    o += l - 1, n.push(a);
  }
  return n;
}
const Xt = /\r\n|\r|\n/g;
function qt(r, t, e, i, s, n, o, a, h) {
  const l = Ht(r, t);
  if (lt(t.whiteSpace))
    for (let B = 0; B < l.length; B++) {
      const E = l[B];
      l[B] = { text: E.text.replace(Xt, " "), style: E.style };
    }
  const f = [];
  let x = [];
  for (const B of l) {
    const E = B.text.split(Yt);
    for (let I = 0; I < E.length; I++) {
      const v = E[I];
      v === `\r
` || v === "\r" || v === `
` ? (f.push(x), x = []) : v.length > 0 && x.push({ text: v, style: B.style });
    }
  }
  (x.length > 0 || f.length === 0) && f.push(x);
  const _ = e ? Jt(
    f,
    t,
    i,
    n,
    a,
    h
  ) : f, W = [], F = [], C = [], S = [], y = [];
  let g = 0;
  const u = t._fontString, d = o(u);
  d.fontSize === 0 && (d.fontSize = t.fontSize, d.ascent = t.fontSize);
  let m = "", L = !!t.dropShadow, w = t._stroke?.width || 0;
  for (const B of _) {
    let E = 0, I = d.ascent, v = d.descent, P = "";
    for (const H of B) {
      const K = H.style._fontString, J = o(K);
      K !== m && (i.font = K, m = K);
      const U = s(H.text, H.style.letterSpacing, i);
      E += U, I = Math.max(I, J.ascent), v = Math.max(v, J.descent), P += H.text;
      const X = H.style._stroke?.width || 0;
      X > w && (w = X), !L && H.style.dropShadow && (L = !0);
    }
    B.length === 0 && (I = d.ascent, v = d.descent), W.push(E), F.push(I), C.push(v), y.push(P);
    const R = t.lineHeight || I + v;
    S.push(R + t.leading), g = Math.max(g, E);
  }
  const A = w, z = g + A + (t.dropShadow ? t.dropShadow.distance : 0);
  let k = 0;
  for (let B = 0; B < S.length; B++)
    k += S[B];
  k = Math.max(k, S[0] + A);
  const T = k + (t.dropShadow ? t.dropShadow.distance : 0), b = t.lineHeight || d.fontSize;
  return {
    width: z,
    height: T,
    lines: y,
    lineWidths: W,
    lineHeight: b + t.leading,
    maxLineWidth: g,
    fontProperties: d,
    runsByLine: _,
    lineAscents: F,
    lineDescents: C,
    lineHeights: S,
    hasDropShadow: L
  };
}
function Jt(r, t, e, i, s, n) {
  const { letterSpacing: o, whiteSpace: a, wordWrapWidth: h, breakWords: l } = t, c = ht(a), f = h + o, x = {};
  let _ = "";
  const W = (C, S) => {
    const y = `${C}|${S.styleKey}`;
    let g = x[y];
    if (g === void 0) {
      const u = S._fontString;
      u !== _ && (e.font = u, _ = u), g = i(C, S.letterSpacing, e) + S.letterSpacing, x[y] = g;
    }
    return g;
  }, F = [];
  for (const C of r) {
    const S = Zt(C), y = F.length, g = (k) => {
      let T = 0, b = k;
      do {
        const { token: B, style: E } = S[b];
        T += W(B, E), b++;
      } while (b < S.length && S[b].continuesFromPrevious);
      return T;
    }, u = (k) => {
      const T = [];
      let b = k;
      do
        T.push({ token: S[b].token, style: S[b].style }), b++;
      while (b < S.length && S[b].continuesFromPrevious);
      return T;
    };
    let d = [], m = 0, L = !c, w = null;
    const A = () => {
      w && w.text.length > 0 && d.push(w), w = null;
    }, z = () => {
      if (A(), d.length > 0) {
        const k = d[d.length - 1];
        k.text = j(k.text), k.text.length === 0 && d.pop();
      }
      F.push(d), d = [], m = 0, L = !1;
    };
    for (let k = 0; k < S.length; k++) {
      const { token: T, style: b, continuesFromPrevious: B } = S[k], E = W(T, b);
      if (c) {
        const P = M(T), R = w?.text[w.text.length - 1] ?? d[d.length - 1]?.text.slice(-1) ?? "", H = R ? M(R) : !1;
        if (P && H)
          continue;
      }
      const I = !B, v = I ? g(k) : E;
      if (v > f && I)
        if (m > 0 && z(), l) {
          const P = u(k);
          for (let R = 0; R < P.length; R++) {
            const H = P[R].token, K = P[R].style, J = bt(
              H,
              l,
              n,
              s
            );
            for (const U of J) {
              const X = W(U, K);
              X + m > f && z(), !w || w.style !== K ? (A(), w = { text: U, style: K }) : w.text += U, m += X;
            }
          }
          k += P.length - 1;
        } else {
          const P = u(k);
          A(), F.push(P.map((R) => ({ text: R.token, style: R.style }))), L = !1, k += P.length - 1;
        }
      else if (v + m > f && I) {
        if (M(T)) {
          L = !1;
          continue;
        }
        z(), w = { text: T, style: b }, m = E;
      } else if (B && !l)
        !w || w.style !== b ? (A(), w = { text: T, style: b }) : w.text += T, m += E;
      else {
        const P = M(T);
        if (m === 0 && P && !L)
          continue;
        !w || w.style !== b ? (A(), w = { text: T, style: b }) : w.text += T, m += E;
      }
    }
    if (A(), d.length > 0) {
      const k = d[d.length - 1];
      k.text = j(k.text), k.text.length === 0 && d.pop();
    }
    (d.length > 0 || F.length === y) && F.push(d);
  }
  return F;
}
function Zt(r) {
  const t = [];
  let e = !1;
  for (const i of r) {
    const s = Tt(i.text);
    let n = !0;
    for (const o of s) {
      const a = M(o) || et(o), h = n && e && !a;
      t.push({ token: o, style: i.style, continuesFromPrevious: h }), e = !a, n = !1;
    }
  }
  return t;
}
const Qt = {
  // TextMetrics requires getImageData readback for measuring fonts.
  willReadFrequently: !0
};
function St(r, t, e, i, s) {
  let n = e[r];
  return typeof n != "number" && (n = s(r, t, i) + t, e[r] = n), n;
}
function te(r, t, e, i, s, n, o) {
  const a = e.getContext("2d", Qt);
  a.font = t._fontString;
  let h = 0, l = "";
  const c = [], f = /* @__PURE__ */ Object.create(null), { letterSpacing: x, whiteSpace: _ } = t, W = ht(_), F = lt(_);
  let C = !W;
  const S = t.wordWrapWidth + x, y = Tt(r);
  for (let u = 0; u < y.length; u++) {
    let d = y[u];
    if (et(d)) {
      if (!F) {
        c.push(j(l)), C = !W, l = "", h = 0;
        continue;
      }
      d = " ";
    }
    if (W) {
      const L = M(d), w = M(l[l.length - 1]);
      if (L && w)
        continue;
    }
    const m = St(d, x, f, a, i);
    if (m > S)
      if (l !== "" && (c.push(j(l)), l = "", h = 0), s(d, t.breakWords)) {
        const L = bt(d, t.breakWords, o, n);
        for (const w of L) {
          const A = St(w, x, f, a, i);
          A + h > S && (c.push(j(l)), C = !1, l = "", h = 0), l += w, h += A;
        }
      } else
        l.length > 0 && (c.push(j(l)), l = "", h = 0), c.push(j(d)), C = !1, l = "", h = 0;
    else
      m + h > S && (C = !1, c.push(j(l)), l = "", h = 0), (l.length > 0 || !M(d) || C) && (l += d, h += m);
  }
  const g = j(l);
  return g.length > 0 && c.push(g), c.join(`
`);
}
const xt = {
  // TextMetrics requires getImageData readback for measuring fonts.
  willReadFrequently: !0
}, G = class p {
  /**
   * Checking that we can use modern canvas 2D API.
   *
   * Note: This is an unstable API, Chrome < 94 use `textLetterSpacing`, later versions use `letterSpacing`.
   * @see CanvasTextMetrics.experimentalLetterSpacing
   * @see https://developer.mozilla.org/en-US/docs/Web/API/ICanvasRenderingContext2D/letterSpacing
   * @see https://developer.chrome.com/origintrials/#/view_trial/3585991203293757441
   */
  static get experimentalLetterSpacingSupported() {
    let t = p._experimentalLetterSpacingSupported;
    if (t === void 0) {
      const e = st.get().getCanvasRenderingContext2D().prototype;
      t = p._experimentalLetterSpacingSupported = "letterSpacing" in e || "textLetterSpacing" in e;
    }
    return t;
  }
  /**
   * @param text - the text that was measured
   * @param style - the style that was measured
   * @param width - the measured width of the text
   * @param height - the measured height of the text
   * @param lines - an array of the lines of text broken by new lines and wrapping if specified in style
   * @param lineWidths - an array of the line widths for each line matched to `lines`
   * @param lineHeight - the measured line height for this style
   * @param maxLineWidth - the maximum line width for all measured lines
   * @param fontProperties - the font properties object from TextMetrics.measureFont
   * @param taggedData - optional object containing tagged text specific data
   * @param taggedData.runsByLine - per-line style runs for tagged text
   * @param taggedData.lineAscents - per-line ascent values for tagged text
   * @param taggedData.lineDescents - per-line descent values for tagged text
   * @param taggedData.lineHeights - per-line height values for tagged text
   * @param taggedData.hasDropShadow - whether any run has a drop shadow
   */
  constructor(t, e, i, s, n, o, a, h, l, c) {
    this.text = t, this.style = e, this.width = i, this.height = s, this.lines = n, this.lineWidths = o, this.lineHeight = a, this.maxLineWidth = h, this.fontProperties = l, c && (this.runsByLine = c.runsByLine, this.lineAscents = c.lineAscents, this.lineDescents = c.lineDescents, this.lineHeights = c.lineHeights, this.hasDropShadow = c.hasDropShadow);
  }
  /**
   * Measures the supplied string of text and returns a Rectangle.
   * @param text - The text to measure.
   * @param style - The text style to use for measuring
   * @param canvas - optional specification of the canvas to use for measuring.
   * @param wordWrap
   * @returns Measured width and height of the text.
   */
  static measureText(t = " ", e, i = p._canvas, s = e.wordWrap) {
    const n = `${t}-${e.styleKey}-wordWrap-${s}`;
    if (p._measurementCache.has(n))
      return p._measurementCache.get(n);
    if (kt(e) && Ft(t)) {
      const u = qt(
        t,
        e,
        s,
        p._context,
        p._measureText,
        p._measureTextAdvance,
        p.measureFont,
        p.canBreakChars,
        p.wordWrapSplit
      ), d = new p(
        t,
        e,
        u.width,
        u.height,
        u.lines,
        u.lineWidths,
        u.lineHeight,
        u.maxLineWidth,
        u.fontProperties,
        {
          runsByLine: u.runsByLine,
          lineAscents: u.lineAscents,
          lineDescents: u.lineDescents,
          lineHeights: u.lineHeights,
          hasDropShadow: u.hasDropShadow
        }
      );
      return p._measurementCache.set(n, d), d;
    }
    const a = e._fontString, h = p.measureFont(a);
    h.fontSize === 0 && (h.fontSize = e.fontSize, h.ascent = e.fontSize, h.descent = 0);
    const l = p._context;
    l.font = a;
    const f = (s ? p._wordWrap(t, e, i) : t).split(Ut), x = new Array(f.length);
    let _ = 0;
    for (let u = 0; u < f.length; u++) {
      const d = p._measureText(f[u], e.letterSpacing, l);
      x[u] = d, _ = Math.max(_, d);
    }
    const W = e._stroke?.width ?? 0, F = e.lineHeight || h.fontSize, C = p._adjustWidthForStyle(_, e), S = Math.max(F, h.fontSize + W) + (f.length - 1) * (F + e.leading), y = p._adjustHeightForStyle(S, e), g = new p(
      t,
      e,
      C,
      y,
      f,
      x,
      F + e.leading,
      _,
      h
    );
    return p._measurementCache.set(n, g), g;
  }
  /**
   * Adjusts the measured width to account for stroke and drop shadow.
   * @param baseWidth - The base content width
   * @param style - The text style
   * @returns The adjusted width
   */
  static _adjustWidthForStyle(t, e) {
    const i = e._stroke?.width || 0;
    let s = t + i;
    return e.dropShadow && (s += e.dropShadow.distance), s;
  }
  /**
   * Adjusts the measured height to account for drop shadow.
   * @param baseHeight - The base content height
   * @param style - The text style
   * @returns The adjusted height
   */
  static _adjustHeightForStyle(t, e) {
    let i = t;
    return e.dropShadow && (i += e.dropShadow.distance), i;
  }
  /**
   * Measures the rendered width of a string, accounting for letter spacing and using the provided context.
   * Returns the larger of the advance width and the bounding box width.
   * @param text - The text to measure
   * @param letterSpacing - Letter spacing in pixels
   * @param context - Canvas 2D context
   * @returns The measured width of the text with spacing
   * @internal
   */
  static _measureText(t, e, i) {
    const { metricWidth: s, metrics: n, letterSpacingVal: o } = p._measureTextCore(t, e, i), a = -(n.actualBoundingBoxLeft ?? 0);
    let l = (n.actualBoundingBoxRight ?? 0) - a;
    return n.width > 0 && (l += o), Math.max(s, l);
  }
  /**
   * Measures advance width only (no bounding box). Advance widths are additive,
   * making this suitable for word wrap line-fitting where per-token widths must sum correctly.
   * @param text - The text to measure
   * @param letterSpacing - Letter spacing in pixels
   * @param context - Canvas 2D context
   * @returns The advance width of the text
   * @internal
   */
  static _measureTextAdvance(t, e, i) {
    return p._measureTextCore(t, e, i).metricWidth;
  }
  /**
   * Shared measurement core: sets up letter spacing on the context, calls
   * context.measureText, and adjusts the advance width for letter spacing.
   * @param text
   * @param letterSpacing
   * @param context
   * @internal
   */
  static _measureTextCore(t, e, i) {
    let s = !1;
    p.experimentalLetterSpacingSupported && (p.experimentalLetterSpacing ? (i.letterSpacing = `${e}px`, i.textLetterSpacing = `${e}px`, s = !0) : (i.letterSpacing = "0px", i.textLetterSpacing = "0px"));
    const n = i.measureText(t);
    let o = n.width, a = 0;
    return o > 0 && (s ? a = -e : a = (p.graphemeSegmenter(t).length - 1) * e, o += a), { metricWidth: o, metrics: n, letterSpacingVal: a };
  }
  /**
   * Applies newlines to a string to have it optimally fit into the horizontal
   * bounds set by the Text object's wordWrapWidth property.
   * @param text - String to apply word wrapping to
   * @param style - the style to use when wrapping
   * @param canvas - optional specification of the canvas to use for measuring.
   * @returns New string with new lines applied where required
   */
  static _wordWrap(t, e, i = p._canvas) {
    return te(
      t,
      e,
      i,
      p._measureTextAdvance,
      p.canBreakWords,
      p.canBreakChars,
      p.wordWrapSplit
    );
  }
  /**
   * Determines if char is a breaking whitespace.
   *
   * It allows one to determine whether char should be a breaking whitespace
   * For example certain characters in CJK langs or numbers.
   * It must return a boolean.
   * @param char - The character
   * @param [_nextChar] - The next character
   * @returns True if whitespace, False otherwise.
   */
  static isBreakingSpace(t, e) {
    return M(t);
  }
  /**
   * Overridable helper method used internally by TextMetrics, exposed to allow customizing the class's behavior.
   *
   * It allows one to customise which words should break
   * Examples are if the token is CJK or numbers.
   * It must return a boolean.
   * @param _token - The token
   * @param breakWords - The style attr break words
   * @returns Whether to break word or not
   */
  static canBreakWords(t, e) {
    return e;
  }
  /**
   * Overridable helper method used internally by TextMetrics, exposed to allow customizing the class's behavior.
   *
   * It allows one to determine whether a pair of characters
   * should be broken by newlines
   * For example certain characters in CJK langs or numbers.
   * It must return a boolean.
   * @param _char - The character
   * @param _nextChar - The next character
   * @param _token - The token/word the characters are from
   * @param _index - The index in the token of the char
   * @param _breakWords - The style attr break words
   * @returns whether to break word or not
   */
  static canBreakChars(t, e, i, s, n) {
    return !0;
  }
  /**
   * Overridable helper method used internally by TextMetrics, exposed to allow customizing the class's behavior.
   *
   * It is called when a token (usually a word) has to be split into separate pieces
   * in order to determine the point to break a word.
   * It must return an array of characters.
   * @param token - The token to split
   * @returns The characters of the token
   * @see CanvasTextMetrics.graphemeSegmenter
   */
  static wordWrapSplit(t) {
    return p.graphemeSegmenter(t);
  }
  /**
   * Calculates the ascent, descent and fontSize of a given font-style
   * @param font - String representing the style of the font
   * @returns Font properties object
   */
  static measureFont(t) {
    if (p._fonts[t])
      return p._fonts[t];
    const e = p._context;
    e.font = t;
    const i = e.measureText(p.METRICS_STRING + p.BASELINE_SYMBOL), s = i.actualBoundingBoxAscent ?? 0, n = i.actualBoundingBoxDescent ?? 0, o = {
      ascent: s,
      descent: n,
      fontSize: s + n
    };
    return p._fonts[t] = o, o;
  }
  /**
   * Clear font metrics in metrics cache.
   * @param {string} [font] - font name. If font name not set then clear cache for all fonts.
   */
  static clearMetrics(t = "") {
    t ? delete p._fonts[t] : p._fonts = {};
  }
  /**
   * Cached canvas element for measuring text
   * TODO: this should be private, but isn't because of backward compat, will fix later.
   * @ignore
   */
  static get _canvas() {
    if (!p.__canvas) {
      let t;
      try {
        const e = new OffscreenCanvas(0, 0);
        if (e.getContext("2d", xt)?.measureText)
          return p.__canvas = e, e;
        t = st.get().createCanvas();
      } catch {
        t = st.get().createCanvas();
      }
      t.width = t.height = 10, p.__canvas = t;
    }
    return p.__canvas;
  }
  /**
   * TODO: this should be private, but isn't because of backward compat, will fix later.
   * @ignore
   */
  static get _context() {
    return p.__context || (p.__context = p._canvas.getContext("2d", xt)), p.__context;
  }
};
G.METRICS_STRING = "|ÉqÅ";
G.BASELINE_SYMBOL = "M";
G.BASELINE_MULTIPLIER = 1.4;
G.HEIGHT_MULTIPLIER = 2;
G.graphemeSegmenter = (() => {
  if (typeof Intl?.Segmenter == "function") {
    const r = new Intl.Segmenter();
    return (t) => {
      const e = r.segment(t), i = [];
      let s = 0;
      for (const n of e)
        i[s++] = n.segment;
      return i;
    };
  }
  return (r) => [...r];
})();
G.experimentalLetterSpacing = !1;
G._fonts = {};
G._measurementCache = Wt(1e3);
let Q = G;
const ee = [
  "serif",
  "sans-serif",
  "monospace",
  "cursive",
  "fantasy",
  "system-ui"
];
function rt(r) {
  const t = typeof r.fontSize == "number" ? `${r.fontSize}px` : r.fontSize;
  let e = r.fontFamily;
  Array.isArray(r.fontFamily) || (e = r.fontFamily.split(","));
  for (let i = e.length - 1; i >= 0; i--) {
    let s = e[i].trim();
    !/([\"\'])[^\'\"]+\1/.test(s) && !ee.includes(s) && (s = `"${s}"`), e[i] = s;
  }
  return `${r.fontStyle} ${r.fontVariant} ${r.fontWeight} ${t} ${e.join(",")}`;
}
function mt(r, t, e, i = 0, s = 0, n = 0) {
  if (r.texture === q.WHITE && !r.fill)
    return Y.shared.setValue(r.color).setAlpha(r.alpha ?? 1).toHexa();
  if (r.fill) {
    if (r.fill instanceof at) {
      const o = r.fill, a = t.createPattern(o.texture.source.resource, "repeat");
      return It.applyPatternTransform(a, o.transform, !1), a;
    } else if (r.fill instanceof tt) {
      const o = r.fill, a = o.type === "linear";
      o.textureSpace;
      let h = 1, l = 1, c;
      if (a) {
        const { start: f, end: x } = o;
        c = t.createLinearGradient(
          f.x * h + s,
          f.y * l + n,
          x.x * h + s,
          x.y * l + n
        ), Math.abs(x.x - f.x) < Math.abs((x.y - f.y) * 0.1);
      } else {
        const { center: f, innerRadius: x, outerCenter: _, outerRadius: W } = o;
        c = t.createRadialGradient(
          f.x * h + s,
          f.y * l + n,
          x * h,
          _.x * h + s,
          _.y * l + n,
          W * h
        );
      }
      return o.colorStops.forEach((f) => {
        c.addColorStop(f.offset, Y.shared.setValue(f.color).toHex());
      }), c;
    }
  } else {
    const o = t.createPattern(r.texture.source.resource, "repeat"), a = r.matrix.copyTo(Lt.shared);
    return a.scale(r.texture.source.pixelWidth, r.texture.source.pixelHeight), o.setTransform(a), o;
  }
  return ot("FillStyle not recognised", r), "red";
}
const ct = class D extends yt {
  constructor(t = {}) {
    super(), this.uid = Et("textStyle"), this._tick = 0, this._cachedFontString = null, ie(t), t instanceof D && (t = t._toObject());
    const s = { ...D.defaultTextStyle, ...t };
    for (const n in s) {
      const o = n;
      this[o] = s[n];
    }
    this._tagStyles = t.tagStyles ?? void 0, this.update(), this._tick = 0;
  }
  /**
   * Alignment for multiline text, does not affect single line text.
   * @type {'left'|'center'|'right'|'justify'}
   */
  get align() {
    return this._align;
  }
  set align(t) {
    this._align !== t && (this._align = t, this.update());
  }
  /** Indicates if lines can be wrapped within words, it needs wordWrap to be set to true. */
  get breakWords() {
    return this._breakWords;
  }
  set breakWords(t) {
    this._breakWords !== t && (this._breakWords = t, this.update());
  }
  /** Set a drop shadow for the text. */
  get dropShadow() {
    return this._dropShadow;
  }
  set dropShadow(t) {
    this._dropShadow !== t && (t !== null && typeof t == "object" ? this._dropShadow = this._createProxy({ ...D.defaultDropShadow, ...t }) : this._dropShadow = t ? this._createProxy({ ...D.defaultDropShadow }) : null, this.update());
  }
  /** The font family, can be a single font name, or a list of names where the first is the preferred font. */
  get fontFamily() {
    return this._fontFamily;
  }
  set fontFamily(t) {
    this._fontFamily !== t && (this._fontFamily = t, this.update());
  }
  /** The font size (as a number it converts to px, but as a string, equivalents are '26px','20pt','160%' or '1.6em') */
  get fontSize() {
    return this._fontSize;
  }
  set fontSize(t) {
    this._fontSize !== t && (typeof t == "string" ? this._fontSize = parseInt(t, 10) : this._fontSize = t, this.update());
  }
  /**
   * The font style.
   * @type {'normal'|'italic'|'oblique'}
   */
  get fontStyle() {
    return this._fontStyle;
  }
  set fontStyle(t) {
    this._fontStyle !== t && (this._fontStyle = t.toLowerCase(), this.update());
  }
  /**
   * The font variant.
   * @type {'normal'|'small-caps'}
   */
  get fontVariant() {
    return this._fontVariant;
  }
  set fontVariant(t) {
    this._fontVariant !== t && (this._fontVariant = t, this.update());
  }
  /**
   * The font weight.
   * @type {'normal'|'bold'|'bolder'|'lighter'|'100'|'200'|'300'|'400'|'500'|'600'|'700'|'800'|'900'}
   */
  get fontWeight() {
    return this._fontWeight;
  }
  set fontWeight(t) {
    this._fontWeight !== t && (this._fontWeight = t, this.update());
  }
  /** The space between lines. */
  get leading() {
    return this._leading;
  }
  set leading(t) {
    this._leading !== t && (this._leading = t, this.update());
  }
  /** The amount of spacing between letters, default is 0. */
  get letterSpacing() {
    return this._letterSpacing;
  }
  set letterSpacing(t) {
    this._letterSpacing !== t && (this._letterSpacing = t, this.update());
  }
  /** The line height, a number that represents the vertical space that a letter uses. */
  get lineHeight() {
    return this._lineHeight;
  }
  set lineHeight(t) {
    this._lineHeight !== t && (this._lineHeight = t, this.update());
  }
  /**
   * Occasionally some fonts are cropped. Adding some padding will prevent this from happening
   * by adding padding to all sides of the text.
   * > [!NOTE] This will NOT affect the positioning or bounds of the text.
   */
  get padding() {
    return this._padding;
  }
  set padding(t) {
    this._padding !== t && (this._padding = t, this.update());
  }
  /**
   * An optional filter or array of filters to apply to the text, allowing for advanced visual effects.
   * These filters will be applied to the text as it is created, resulting in faster rendering for static text
   * compared to applying the filter directly to the text object (which would be applied at run time).
   * @default null
   */
  get filters() {
    return this._filters;
  }
  set filters(t) {
    this._filters !== t && (this._filters = Object.freeze(t), this.update());
  }
  /**
   * Trim transparent borders from the text texture.
   * > [!IMPORTANT] PERFORMANCE WARNING:
   * > This is a costly operation as it requires scanning pixel alpha values.
   * > Avoid using `trim: true` for dynamic text, as it could significantly impact performance.
   */
  get trim() {
    return this._trim;
  }
  set trim(t) {
    this._trim !== t && (this._trim = t, this.update());
  }
  /**
   * The baseline of the text that is rendered.
   * @type {'alphabetic'|'top'|'hanging'|'middle'|'ideographic'|'bottom'}
   */
  get textBaseline() {
    return this._textBaseline;
  }
  set textBaseline(t) {
    this._textBaseline !== t && (this._textBaseline = t, this.update());
  }
  /**
   * How newlines and spaces should be handled.
   * Default is 'pre' (preserve, preserve).
   *
   *  value       | New lines     |   Spaces
   *  ---         | ---           |   ---
   * 'normal'     | Collapse      |   Collapse
   * 'pre'        | Preserve      |   Preserve
   * 'pre-line'   | Preserve      |   Collapse
   * @type {'normal'|'pre'|'pre-line'}
   */
  get whiteSpace() {
    return this._whiteSpace;
  }
  set whiteSpace(t) {
    this._whiteSpace !== t && (this._whiteSpace = t, this.update());
  }
  /** Indicates if word wrap should be used. */
  get wordWrap() {
    return this._wordWrap;
  }
  set wordWrap(t) {
    this._wordWrap !== t && (this._wordWrap = t, this.update());
  }
  /** The width at which text will wrap, it needs wordWrap to be set to true. */
  get wordWrapWidth() {
    return this._wordWrapWidth;
  }
  set wordWrapWidth(t) {
    this._wordWrapWidth !== t && (this._wordWrapWidth = t, this.update());
  }
  /**
   * The fill style that will be used to color the text.
   * This can be:
   * - A color string like 'red', '#00FF00', or 'rgba(255,0,0,0.5)'
   * - A hex number like 0xff0000 for red
   * - A FillStyle object with properties like { color: 0xff0000, alpha: 0.5 }
   * - A FillGradient for gradient fills
   * - A FillPattern for pattern/texture fills
   *
   * When using a FillGradient, vertical gradients (angle of 90 degrees) are applied per line of text,
   * while gradients at any other angle are spread across the entire text body as a whole.
   * @example
   * // Vertical gradient applied per line
   * const verticalGradient = new FillGradient(0, 0, 0, 1)
   *     .addColorStop(0, 0xff0000)
   *     .addColorStop(1, 0x0000ff);
   *
   * const text = new Text({
   *     text: 'Line 1\nLine 2',
   *     style: { fill: verticalGradient }
   * });
   *
   * To manage the gradient in a global scope, set the textureSpace property of the FillGradient to 'global'.
   * @type {string|number|FillStyle|FillGradient|FillPattern}
   */
  get fill() {
    return this._originalFill;
  }
  set fill(t) {
    t !== this._originalFill && (this._originalFill = t, this._isFillStyle(t) && (this._originalFill = this._createProxy({ ...V.defaultFillStyle, ...t }, () => {
      this._fill = ut(
        { ...this._originalFill },
        V.defaultFillStyle
      );
    })), this._fill = ut(
      t === 0 ? "black" : t,
      V.defaultFillStyle
    ), this.update());
  }
  /** A fillstyle that will be used on the text stroke, e.g., 'blue', '#FCFF00'. */
  get stroke() {
    return this._originalStroke;
  }
  set stroke(t) {
    t !== this._originalStroke && (this._originalStroke = t, this._isFillStyle(t) && (this._originalStroke = this._createProxy({ ...V.defaultStrokeStyle, ...t }, () => {
      this._stroke = ft(
        { ...this._originalStroke },
        V.defaultStrokeStyle
      );
    })), this._stroke = ft(t, V.defaultStrokeStyle), this.update());
  }
  /**
   * Custom styles to apply to specific tags within the text.
   * Allows for rich text formatting using simple tag markup like `<red>text</red>`.
   *
   * Tags are only parsed when this property has entries. If `tagStyles` is undefined,
   * `<` characters in text are treated as literal.
   * @example
   * ```ts
   * const text = new Text({
   *     text: '<red>Red</red>, <blue>Blue</blue>',
   *     style: {
   *         fill: 'white',
   *         tagStyles: {
   *             red: { fill: 'red' },
   *             blue: { fill: 'blue' }
   *         }
   *     }
   * });
   * ```
   */
  get tagStyles() {
    return this._tagStyles;
  }
  set tagStyles(t) {
    this._tagStyles !== t && (this._tagStyles = t ?? void 0, this.update());
  }
  update() {
    this._tick++, this._cachedFontString = null, this.emit("update", this);
  }
  /** Resets all properties to the default values */
  reset() {
    const t = D.defaultTextStyle;
    for (const e in t)
      this[e] = t[e];
  }
  /**
   * Assigns partial style options to this TextStyle instance.
   * Uses public setters to ensure proper value transformation.
   * @param values - Partial style options to assign
   * @returns This TextStyle instance for chaining
   */
  assign(t) {
    for (const e in t) {
      const i = e;
      this[i] = t[e];
    }
    return this;
  }
  /**
   * Returns a unique key for this instance.
   * This key is used for caching.
   * @returns {string} Unique key for the instance
   */
  get styleKey() {
    return `${this.uid}-${this._tick}`;
  }
  /**
   * Returns the CSS font string for this style, cached for performance.
   * @internal
   * @returns CSS font string
   */
  get _fontString() {
    return this._cachedFontString === null && (this._cachedFontString = rt(this)), this._cachedFontString;
  }
  /**
   * Returns an object with the same values as this TextStyle instance.
   * @returns Object with the same values as this TextStyle instance
   * @example
   * ```ts
   * const style = new TextStyle({
   *     fontSize: 24,
   *     fill: 0xff0000,
   *     stroke: { color: 0x0000ff, width: 2 }
   * });
   * const object = style.toObject();
   * console.log(object);
   * // { fontSize: 24, fill: 0xff0000, stroke: { color: 0x0000ff, width: 2 } }
   * ```
   */
  _toObject() {
    return {
      align: this.align,
      breakWords: this.breakWords,
      dropShadow: this._dropShadow ? { ...this._dropShadow } : null,
      fill: this._fill ? { ...this._fill } : void 0,
      fontFamily: this.fontFamily,
      fontSize: this.fontSize,
      fontStyle: this.fontStyle,
      fontVariant: this.fontVariant,
      fontWeight: this.fontWeight,
      leading: this.leading,
      letterSpacing: this.letterSpacing,
      lineHeight: this.lineHeight,
      padding: this.padding,
      stroke: this._stroke ? { ...this._stroke } : void 0,
      textBaseline: this.textBaseline,
      trim: this.trim,
      whiteSpace: this.whiteSpace,
      wordWrap: this.wordWrap,
      wordWrapWidth: this.wordWrapWidth,
      filters: this._filters ? [...this._filters] : void 0,
      tagStyles: this._tagStyles ? { ...this._tagStyles } : void 0
    };
  }
  /**
   * Creates a new TextStyle object with the same values as this one.
   * @returns New cloned TextStyle object
   */
  clone() {
    return new D(this._toObject());
  }
  /**
   * Returns the final padding for the text style, taking into account any filters applied.
   * Used internally for correct measurements
   * @internal
   * @returns {number} The final padding for the text style.
   */
  _getFinalPadding() {
    let t = 0;
    if (this._filters)
      for (let e = 0; e < this._filters.length; e++)
        t += this._filters[e].padding;
    return Math.max(this._padding, t);
  }
  /**
   * Destroys this text style.
   * @param options - Options parameter. A boolean will act as if all options
   *  have been set to that value
   * @example
   * // Destroy the text style and its textures
   * textStyle.destroy({ texture: true, textureSource: true });
   * textStyle.destroy(true);
   */
  destroy(t = !1) {
    if (this.removeAllListeners(), typeof t == "boolean" ? t : t?.texture) {
      const i = typeof t == "boolean" ? t : t?.textureSource;
      this._fill?.texture && this._fill.texture.destroy(i), this._originalFill?.texture && this._originalFill.texture.destroy(i), this._stroke?.texture && this._stroke.texture.destroy(i), this._originalStroke?.texture && this._originalStroke.texture.destroy(i);
    }
    this._fill = null, this._stroke = null, this.dropShadow = null, this._originalStroke = null, this._originalFill = null;
  }
  _createProxy(t, e) {
    return new Proxy(t, {
      set: (i, s, n) => (i[s] === n || (i[s] = n, e?.(s, n), this.update()), !0)
    });
  }
  _isFillStyle(t) {
    return (t ?? null) !== null && !(Y.isColorLike(t) || t instanceof tt || t instanceof at);
  }
};
ct.defaultDropShadow = {
  alpha: 1,
  angle: Math.PI / 6,
  blur: 0,
  color: "black",
  distance: 5
};
ct.defaultTextStyle = {
  align: "left",
  breakWords: !1,
  dropShadow: null,
  fill: "black",
  fontFamily: "Arial",
  fontSize: 26,
  fontStyle: "normal",
  fontVariant: "normal",
  fontWeight: "normal",
  leading: 0,
  letterSpacing: 0,
  lineHeight: 0,
  padding: 0,
  stroke: null,
  textBaseline: "alphabetic",
  trim: !1,
  whiteSpace: "pre",
  wordWrap: !1,
  wordWrapWidth: 100
};
let it = ct;
function ie(r) {
  const t = r;
  if (typeof t.dropShadow == "boolean" && t.dropShadow) {
    const e = it.defaultDropShadow;
    r.dropShadow = {
      alpha: t.dropShadowAlpha ?? e.alpha,
      angle: t.dropShadowAngle ?? e.angle,
      blur: t.dropShadowBlur ?? e.blur,
      color: t.dropShadowColor ?? e.color,
      distance: t.dropShadowDistance ?? e.distance
    };
  }
  if (t.strokeThickness !== void 0) {
    N($, "strokeThickness is now a part of stroke");
    const e = t.stroke;
    let i = {};
    if (Y.isColorLike(e))
      i.color = e;
    else if (e instanceof tt || e instanceof at)
      i.fill = e;
    else if (Object.hasOwnProperty.call(e, "color") || Object.hasOwnProperty.call(e, "fill"))
      i = e;
    else
      throw new Error("Invalid stroke value.");
    r.stroke = {
      ...i,
      width: t.strokeThickness
    };
  }
  if (Array.isArray(t.fillGradientStops)) {
    if (N($, "gradient fill is now a fill pattern: `new FillGradient(...)`"), !Array.isArray(t.fill) || t.fill.length === 0)
      throw new Error("Invalid fill value. Expected an array of colors for gradient fill.");
    t.fill.length !== t.fillGradientStops.length && ot("The number of fill colors must match the number of fill gradient stops.");
    const e = new tt({
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
      textureSpace: "local"
    }), i = t.fillGradientStops.slice(), s = t.fill.map((n) => Y.shared.setValue(n).toNumber());
    i.forEach((n, o) => {
      e.addColorStop(n, s[o]);
    }), r.fill = {
      fill: e
    };
  }
}
class Bt extends yt {
  constructor() {
    super(...arguments), this.chars = /* @__PURE__ */ Object.create(null), this.lineHeight = 0, this.fontFamily = "", this.fontMetrics = { fontSize: 0, ascent: 0, descent: 0 }, this.baseLineOffset = 0, this.distanceField = { type: "none", range: 0 }, this.pages = [], this.applyFillAsTint = !0, this.baseMeasurementFontSize = 100, this.baseRenderedFontSize = 100;
  }
  /**
   * The name of the font face.
   * @deprecated since 8.0.0 Use `fontFamily` instead.
   */
  get font() {
    return N($, "BitmapFont.font is deprecated, please use BitmapFont.fontFamily instead."), this.fontFamily;
  }
  /**
   * The map of base page textures (i.e., sheets of glyphs).
   * @deprecated since 8.0.0 Use `pages` instead.
   */
  get pageTextures() {
    return N($, "BitmapFont.pageTextures is deprecated, please use BitmapFont.pages instead."), this.pages;
  }
  /**
   * The size of the font face in pixels.
   * @deprecated since 8.0.0 Use `fontMetrics.fontSize` instead.
   */
  get size() {
    return N($, "BitmapFont.size is deprecated, please use BitmapFont.fontMetrics.fontSize instead."), this.fontMetrics.fontSize;
  }
  /**
   * The kind of distance field for this font or "none".
   * @deprecated since 8.0.0 Use `distanceField.type` instead.
   */
  get distanceFieldRange() {
    return N($, "BitmapFont.distanceFieldRange is deprecated, please use BitmapFont.distanceField.range instead."), this.distanceField.range;
  }
  /**
   * The range of the distance field in pixels.
   * @deprecated since 8.0.0 Use `distanceField.range` instead.
   */
  get distanceFieldType() {
    return N($, "BitmapFont.distanceFieldType is deprecated, please use BitmapFont.distanceField.type instead."), this.distanceField.type;
  }
  destroy(t = !1) {
    this.emit("destroy", this), this.removeAllListeners();
    for (const e in this.chars)
      this.chars[e].texture?.destroy();
    this.chars = null, t && (this.pages.forEach((e) => e.texture.destroy(!0)), this.pages = null);
  }
}
const At = class zt extends Bt {
  /**
   * @param options - The options for the dynamic bitmap font.
   */
  constructor(t) {
    super(), this.resolution = 1, this.pages = [], this._padding = 0, this._measureCache = /* @__PURE__ */ Object.create(null), this._currentChars = [], this._currentX = 0, this._currentY = 0, this._currentMaxCharHeight = 0, this._currentPageIndex = -1, this._skipKerning = !1;
    const e = { ...zt.defaultOptions, ...t };
    this._textureSize = e.textureSize, this._mipmap = e.mipmap;
    const i = e.style.clone();
    e.overrideFill && (i._fill.color = 16777215, i._fill.alpha = 1, i._fill.texture = q.WHITE, i._fill.fill = null), this.applyFillAsTint = e.overrideFill;
    const s = i.fontSize;
    i.fontSize = this.baseMeasurementFontSize;
    const n = rt(i);
    e.overrideSize ? (i._stroke && (i._stroke.width *= this.baseRenderedFontSize / s), i.dropShadow && (i.dropShadow.blur *= this.baseRenderedFontSize / s, i.dropShadow.distance *= this.baseRenderedFontSize / s)) : i.fontSize = this.baseRenderedFontSize = s, this._style = i, this._skipKerning = e.skipKerning ?? !1, this.resolution = e.resolution ?? 1, this._padding = e.padding ?? 4, e.textureStyle && (this._textureStyle = e.textureStyle instanceof dt ? e.textureStyle : new dt(e.textureStyle)), this.fontMetrics = Q.measureFont(n), this.lineHeight = i.lineHeight || this.fontMetrics.fontSize || i.fontSize;
  }
  ensureCharacters(t) {
    const e = Q.graphemeSegmenter(t).filter((S) => !this._currentChars.includes(S)).filter((S, y, g) => g.indexOf(S) === y);
    if (!e.length) return;
    this._currentChars = [...this._currentChars, ...e];
    let i;
    this._currentPageIndex === -1 ? i = this._nextPage() : i = this.pages[this._currentPageIndex];
    let { canvas: s, context: n } = i.canvasAndContext, o = i.texture.source;
    const a = this._style;
    let h = this._currentX, l = this._currentY, c = this._currentMaxCharHeight;
    const f = this.baseRenderedFontSize / this.baseMeasurementFontSize, x = (a.dropShadow?.distance ?? 0) + (a._stroke?.width ?? 0), _ = this._padding + x;
    let W = !1;
    const F = s.width / this.resolution, C = s.height / this.resolution;
    for (let S = 0; S < e.length; S++) {
      const y = e[S], g = Q.measureText(y, a, s, !1);
      g.lineHeight = g.height;
      const u = g.width * f, d = Math.ceil((a.fontStyle === "italic" ? 2 : 1) * u), m = g.height * f, L = d + _ * 2, w = m + _ * 2;
      if (W = !1, y !== `
` && y !== "\r" && y !== "	" && y !== " " && (W = !0, c = Math.ceil(Math.max(w, c))), h + L > F && (l += c, c = w, h = 0, l + c > C)) {
        o.update();
        const z = this._nextPage();
        s = z.canvasAndContext.canvas, n = z.canvasAndContext.context, o = z.texture.source, h = 0, l = 0, c = 0;
      }
      const A = n.measureText(y).width / f;
      if (this.chars[y] = {
        id: y.codePointAt(0),
        xOffset: -(_ / f),
        yOffset: -(_ / f),
        xAdvance: A,
        kerning: {}
      }, W) {
        this._drawGlyph(
          n,
          g,
          h + _,
          l + _,
          f,
          a
        );
        const z = o.width * f, k = o.height * f, T = new nt(
          h / z * o.width,
          l / k * o.height,
          L / z * o.width,
          w / k * o.height
        );
        this.chars[y].texture = new q({
          source: o,
          frame: T
        }), h += Math.ceil(L);
      }
    }
    o.update(), this._currentX = h, this._currentY = l, this._currentMaxCharHeight = c, this._skipKerning || this._applyKerning(e, n, f);
  }
  /**
   * @deprecated since 8.0.0
   * The map of base page textures (i.e., sheets of glyphs).
   */
  get pageTextures() {
    return N($, "BitmapFont.pageTextures is deprecated, please use BitmapFont.pages instead."), this.pages;
  }
  _applyKerning(t, e, i) {
    const s = this._measureCache;
    for (let n = 0; n < t.length; n++) {
      const o = t[n];
      for (let a = 0; a < this._currentChars.length; a++) {
        const h = this._currentChars[a];
        let l = s[o];
        l || (l = s[o] = e.measureText(o).width);
        let c = s[h];
        c || (c = s[h] = e.measureText(h).width);
        let f = e.measureText(o + h).width, x = f - (l + c);
        x && this.chars[o] && (this.chars[o].kerning[h] = x / i), f = e.measureText(o + h).width, x = f - (l + c), x && this.chars[h] && (this.chars[h].kerning[o] = x / i);
      }
    }
  }
  _nextPage() {
    this._currentPageIndex++;
    const t = this.resolution, e = pt.getOptimalCanvasAndContext(
      this._textureSize,
      this._textureSize,
      t
    );
    this._setupContext(e.context, this._style, t);
    const i = t * (this.baseRenderedFontSize / this.baseMeasurementFontSize), s = new q({
      source: new vt({
        resource: e.canvas,
        resolution: i,
        alphaMode: "premultiply-alpha-on-upload",
        autoGenerateMipmaps: this._mipmap
      })
    });
    this._textureStyle && (s.source.style = this._textureStyle);
    const n = {
      canvasAndContext: e,
      texture: s
    };
    return this.pages[this._currentPageIndex] = n, n;
  }
  // canvas style!
  _setupContext(t, e, i) {
    e.fontSize = this.baseRenderedFontSize, t.scale(i, i), t.font = rt(e), e.fontSize = this.baseMeasurementFontSize, t.textBaseline = e.textBaseline;
    const s = e._stroke, n = s?.width ?? 0;
    if (s && (t.lineWidth = n, t.lineJoin = s.join, t.miterLimit = s.miterLimit, t.strokeStyle = mt(s, t)), e._fill && (t.fillStyle = mt(e._fill, t)), e.dropShadow) {
      const o = e.dropShadow, a = Y.shared.setValue(o.color).toArray(), h = o.blur * i, l = o.distance * i;
      t.shadowColor = `rgba(${a[0] * 255},${a[1] * 255},${a[2] * 255},${o.alpha})`, t.shadowBlur = h, t.shadowOffsetX = Math.cos(o.angle) * l, t.shadowOffsetY = Math.sin(o.angle) * l;
    } else
      t.shadowColor = "black", t.shadowBlur = 0, t.shadowOffsetX = 0, t.shadowOffsetY = 0;
  }
  _drawGlyph(t, e, i, s, n, o) {
    const a = e.text, h = e.fontProperties, c = (o._stroke?.width ?? 0) * n, f = i + c / 2, x = s - c / 2, _ = h.descent * n, W = e.lineHeight * n;
    let F = !1;
    o.stroke && c && (F = !0, t.strokeText(a, f, x + W - _));
    const { shadowBlur: C, shadowOffsetX: S, shadowOffsetY: y } = t;
    o._fill && (F && (t.shadowBlur = 0, t.shadowOffsetX = 0, t.shadowOffsetY = 0), t.fillText(a, f, x + W - _)), F && (t.shadowBlur = C, t.shadowOffsetX = S, t.shadowOffsetY = y);
  }
  destroy() {
    super.destroy();
    for (let t = 0; t < this.pages.length; t++) {
      const { canvasAndContext: e, texture: i } = this.pages[t];
      pt.returnCanvasAndContext(e), i.destroy(!0);
    }
    this.pages = null;
  }
};
At.defaultOptions = {
  textureSize: 512,
  style: new it(),
  mipmap: !0
};
let wt = At;
function se(r, t, e, i) {
  const s = {
    width: 0,
    height: 0,
    offsetY: 0,
    scale: t.fontSize / e.baseMeasurementFontSize,
    lines: [{
      width: 0,
      charPositions: [],
      spaceWidth: 0,
      spacesIndex: [],
      chars: []
    }]
  };
  s.offsetY = e.baseLineOffset;
  let n = s.lines[0], o = null, a = !0;
  const h = {
    width: 0,
    start: 0,
    index: 0,
    // use index to not modify the array as we use it a lot!
    positions: [],
    chars: []
  }, l = e.baseMeasurementFontSize / t.fontSize, c = t.letterSpacing * l, f = t.wordWrapWidth * l, x = t.lineHeight ? t.lineHeight * l : e.lineHeight, _ = t.wordWrap && t.breakWords, W = ht(t.whiteSpace), F = lt(t.whiteSpace);
  if (W || F) {
    const g = [];
    let u = W;
    for (let d = 0; d < r.length; d++) {
      let m = r[d];
      if (m === "\r" || m === `
`)
        if (F)
          m === "\r" && r[d + 1] === `
` && d++, m = " ";
        else {
          W && (u = !0), g.push(m);
          continue;
        }
      if (M(m))
        if (W && gt(m)) {
          if (u) continue;
          u = !0, g.push(" ");
        } else
          u = !1, g.push(m);
      else
        u = !1, g.push(m);
    }
    r = g;
  }
  const C = (g) => {
    const u = n.width;
    for (let d = 0; d < h.index; d++) {
      const m = g.positions[d];
      n.chars.push(g.chars[d]), n.charPositions.push(m + u);
    }
    n.width += g.width, (h.index > 0 || !W) && (a = !1), h.width = 0, h.index = 0, h.chars.length = 0;
  }, S = () => {
    let g = n.chars.length - 1;
    if (i) {
      let u = n.chars[g];
      for (; gt(u); )
        n.width -= e.chars[u].xAdvance, n.spacesIndex.pop(), u = n.chars[--g];
    }
    s.width = Math.max(s.width, n.width), n = {
      width: 0,
      charPositions: [],
      chars: [],
      spaceWidth: 0,
      spacesIndex: []
    }, a = !0, s.lines.push(n), s.height += x;
  }, y = (g) => g - c > f;
  for (let g = 0; g < r.length + 1; g++) {
    let u;
    const d = g === r.length;
    d || (u = r[g]);
    const m = e.chars[u];
    if (/(?:\s)/.test(u) || u === "\r" || u === `
` || d) {
      if (!a && t.wordWrap && y(n.width + h.width) ? (S(), C(h), !d && m && n.charPositions.push(0)) : (h.start = n.width, C(h), !d && m && n.charPositions.push(0)), u === "\r" || u === `
`)
        S();
      else if (!d && m) {
        const z = m.xAdvance + (m.kerning?.[o] || 0) + c;
        n.width += z, n.spaceWidth = z, n.spacesIndex.push(n.charPositions.length), n.chars.push(u);
      }
    } else if (m) {
      const A = m.kerning?.[o] || 0, z = m.xAdvance + A + c;
      _ && y(h.width + z) && (a || S(), C(h), S()), h.positions[h.index++] = h.width + A, h.chars.push(u), h.width += z, Ct(u) && (!a && t.wordWrap && y(n.width + h.width) && S(), C(h));
    }
    o = u;
  }
  return S(), t.align === "center" ? ne(s) : t.align === "right" ? re(s) : t.align === "justify" && oe(s), s;
}
function ne(r) {
  for (let t = 0; t < r.lines.length; t++) {
    const e = r.lines[t], i = r.width / 2 - e.width / 2;
    for (let s = 0; s < e.charPositions.length; s++)
      e.charPositions[s] += i;
  }
}
function re(r) {
  for (let t = 0; t < r.lines.length; t++) {
    const e = r.lines[t], i = r.width - e.width;
    for (let s = 0; s < e.charPositions.length; s++)
      e.charPositions[s] += i;
  }
}
function oe(r) {
  const t = r.width;
  for (let e = 0; e < r.lines.length - 2; e++) {
    const i = r.lines[e];
    let s = 0, n = i.spacesIndex[s++], o = 0;
    const a = i.spacesIndex.length, l = (t - i.width) / a;
    for (let c = 0; c < i.charPositions.length; c++)
      c === n && (n = i.spacesIndex[s++], o += l), i.charPositions[c] += o;
  }
}
function ae(r) {
  if (r === "")
    return [];
  typeof r == "string" && (r = [r]);
  const t = [];
  for (let e = 0, i = r.length; e < i; e++) {
    const s = r[e];
    if (Array.isArray(s)) {
      if (s.length !== 2)
        throw new Error(`[BitmapFont]: Invalid character range length, expecting 2 got ${s.length}.`);
      if (s[0].length === 0 || s[1].length === 0)
        throw new Error("[BitmapFont]: Invalid character delimiter.");
      const n = s[0].charCodeAt(0), o = s[1].charCodeAt(0);
      if (o < n)
        throw new Error("[BitmapFont]: Invalid character range.");
      for (let a = n, h = o; a <= h; a++)
        t.push(String.fromCharCode(a));
    } else
      t.push(...Array.from(s));
  }
  if (t.length === 0)
    throw new Error("[BitmapFont]: Empty set when resolving characters.");
  return t;
}
let Z = 0;
class he {
  constructor() {
    this.ALPHA = [["a", "z"], ["A", "Z"], " "], this.NUMERIC = [["0", "9"]], this.ALPHANUMERIC = [["a", "z"], ["A", "Z"], ["0", "9"], " "], this.ASCII = [[" ", "~"]], this.defaultOptions = {
      chars: this.ALPHANUMERIC,
      resolution: 1,
      padding: 4,
      skipKerning: !1,
      textureStyle: null
    }, this.measureCache = Wt(1e3);
  }
  /**
   * Get a font for the specified text and style.
   * @param text - The text to get the font for
   * @param style - The style to use
   */
  getFont(t, e) {
    let i = `${e.fontFamily}-bitmap`, s = !0;
    if (O.has(i)) {
      const o = O.get(i);
      return o.ensureCharacters?.(t), o;
    }
    if (e._fill.fill && !e._stroke ? (i += e._fill.fill.styleKey, s = !1) : (e._stroke || e.dropShadow) && (i = `${e.styleKey}-bitmap`, s = !1), i += `-${e.fontStyle}`, i += `-${e.fontVariant}`, i += `-${e.fontWeight}`, !O.has(i)) {
      const o = Object.create(e);
      o._lineHeight = 0;
      const a = new wt({
        style: o,
        overrideFill: s,
        overrideSize: !0,
        ...this.defaultOptions
      });
      Z++, Z > 50 && ot("BitmapText", `You have dynamically created ${Z} bitmap fonts, this can be inefficient. Try pre installing your font styles using \`BitmapFont.install({name:"style1", style})\``), a.once("destroy", () => {
        Z--, O.remove(i);
      }), O.set(
        i,
        a
      );
    }
    const n = O.get(i);
    return n.ensureCharacters?.(t), n;
  }
  /**
   * Get the layout of a text for the specified style.
   * @param text - The text to get the layout for
   * @param style - The style to use
   * @param trimEnd - Whether to ignore whitespaces at the end of each line
   */
  getLayout(t, e, i = !0) {
    const s = this.getFont(t, e), n = `${t}-${e.styleKey}-${i}`;
    if (this.measureCache.has(n))
      return this.measureCache.get(n);
    const o = Q.graphemeSegmenter(t), a = se(o, e, s, i);
    return this.measureCache.set(n, a), a;
  }
  /**
   * Measure the text using the specified style.
   * @param text - The text to measure
   * @param style - The style to use
   * @param trimEnd - Whether to ignore whitespaces at the end of each line
   */
  measureText(t, e, i = !0) {
    return this.getLayout(t, e, i);
  }
  // eslint-disable-next-line max-len
  install(...t) {
    let e = t[0];
    typeof e == "string" && (e = {
      name: e,
      style: t[1],
      chars: t[2]?.chars,
      resolution: t[2]?.resolution,
      padding: t[2]?.padding,
      skipKerning: t[2]?.skipKerning
    }, N($, "BitmapFontManager.install(name, style, options) is deprecated, use BitmapFontManager.install({name, style, ...options})"));
    const i = e?.name;
    if (!i)
      throw new Error("[BitmapFontManager] Property `name` is required.");
    e = { ...this.defaultOptions, ...e };
    const s = e.style, n = s instanceof it ? s : new it(s), o = e.dynamicFill ?? this._canUseTintForStyle(n), a = new wt({
      style: n,
      overrideFill: o,
      skipKerning: e.skipKerning,
      padding: e.padding,
      resolution: e.resolution,
      overrideSize: !1,
      textureStyle: e.textureStyle
    }), h = ae(e.chars);
    return a.ensureCharacters(h.join("")), O.set(`${i}-bitmap`, a), a.once("destroy", () => O.remove(`${i}-bitmap`)), a;
  }
  /**
   * Uninstalls a bitmap font from the cache.
   * @param {string} name - The name of the bitmap font to uninstall.
   */
  uninstall(t) {
    const e = `${t}-bitmap`, i = O.get(e);
    i && i.destroy();
  }
  /**
   * Determines if a style can use tinting instead of baking colors into the bitmap.
   * Tinting is more efficient as it allows reusing the same bitmap with different colors.
   * @param style - The text style to evaluate
   * @returns true if the style can use tinting, false if colors must be baked in
   * @private
   */
  _canUseTintForStyle(t) {
    return !t._stroke && (!t.dropShadow || t.dropShadow.color === 0) && !t._fill.fill && t._fill.color === 16777215;
  }
}
const _t = new he();
class fe extends Bt {
  constructor(t, e) {
    super();
    const { textures: i, data: s } = t;
    Object.keys(s.pages).forEach((n) => {
      const o = s.pages[parseInt(n, 10)], a = i[o.id];
      this.pages.push({ texture: a });
    }), Object.keys(s.chars).forEach((n) => {
      const o = s.chars[n], {
        frame: a,
        source: h,
        rotate: l
      } = i[o.page], c = Pt.transformRectCoords(
        o,
        a,
        l,
        new nt()
      ), f = new q({
        frame: c,
        orig: new nt(0, 0, o.width, o.height),
        source: h,
        rotate: l
      });
      this.chars[n] = {
        id: n.codePointAt(0),
        xOffset: o.xOffset,
        yOffset: o.yOffset,
        xAdvance: o.xAdvance,
        kerning: o.kerning ?? {},
        texture: f
      };
    }), this.baseRenderedFontSize = s.fontSize, this.baseMeasurementFontSize = s.fontSize, this.fontMetrics = {
      ascent: 0,
      descent: 0,
      fontSize: s.fontSize
    }, this.baseLineOffset = s.baseLineOffset, this.lineHeight = s.lineHeight, this.fontFamily = s.fontFamily, this.distanceField = s.distanceField ?? {
      type: "none",
      range: 0
    }, this.url = e;
  }
  /** Destroys the BitmapFont object. */
  destroy() {
    super.destroy();
    for (let t = 0; t < this.pages.length; t++) {
      const { texture: e } = this.pages[t];
      e.destroy(!0);
    }
    this.pages = null;
  }
  /**
   * Generates and installs a bitmap font with the specified options.
   * The font will be cached and available for use in BitmapText objects.
   * @param options - Setup options for font generation
   * @returns Installed font instance
   * @example
   * ```ts
   * // Install a basic font
   * BitmapFont.install({
   *     name: 'Title',
   *     style: {
   *         fontFamily: 'Arial',
   *         fontSize: 32,
   *         fill: '#ffffff'
   *     }
   * });
   *
   * // Install with advanced options
   * BitmapFont.install({
   *     name: 'Custom',
   *     style: {
   *         fontFamily: 'Arial',
   *         fontSize: 24,
   *         fill: '#00ff00',
   *         stroke: { color: '#000000', width: 2 }
   *     },
   *     chars: [['a', 'z'], ['A', 'Z'], ['0', '9']],
   *     resolution: 2,
   *     padding: 4,
   *     textureStyle: {
   *         scaleMode: 'nearest'
   *     }
   * });
   * ```
   */
  static install(t) {
    _t.install(t);
  }
  /**
   * Uninstalls a bitmap font from the cache.
   * This frees up memory and resources associated with the font.
   * @param name - The name of the bitmap font to uninstall
   * @example
   * ```ts
   * // Remove a font when it's no longer needed
   * BitmapFont.uninstall('MyCustomFont');
   *
   * // Clear multiple fonts
   * ['Title', 'Heading', 'Body'].forEach(BitmapFont.uninstall);
   * ```
   */
  static uninstall(t) {
    _t.uninstall(t);
  }
}
export {
  fe as BitmapFont
};
