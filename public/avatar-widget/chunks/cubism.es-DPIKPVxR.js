import { D as W, L as Xt, f as L, p as Mt, t as fa, T as xi, w as gt, x as se, y as ar, c as tt, z as Le, I as nr, F as _a, H as Ce, h as re, M as Ft, O as ee, E as Te, l as ya, n as or, P as xa, k as Ca, j as va } from "./widget-DMT5CwCS.js";
import { WebGLRenderer as Ma } from "./WebGLRenderer-Bp_GRQ8z.js";
import { G as Sa } from "./GraphicsContext-kl3YfrcV.js";
const qe = {
  test(s) {
    return typeof s == "string" && s.startsWith("info face=");
  },
  parse(s) {
    const t = s.match(/^[a-z]+\s+.+$/gm), e = {
      info: [],
      common: [],
      page: [],
      char: [],
      chars: [],
      kerning: [],
      kernings: [],
      distanceField: []
    };
    for (const c in t) {
      const g = t[c].match(/^[a-z]+/gm)[0], d = t[c].match(/[a-zA-Z]+=([^\s"']+|"([^"]*)")/gm), m = {};
      for (const f in d) {
        const _ = d[f].split("="), C = _[0], A = _[1].replace(/"/gm, ""), x = parseFloat(A), y = isNaN(x) ? A : x;
        m[C] = y;
      }
      e[g].push(m);
    }
    const i = {
      chars: {},
      pages: [],
      lineHeight: 0,
      fontSize: 0,
      fontFamily: "",
      distanceField: null,
      baseLineOffset: 0
    }, [r] = e.info, [a] = e.common, [n] = e.distanceField ?? [];
    n && (i.distanceField = {
      range: parseInt(n.distanceRange, 10),
      type: n.fieldType
    }), i.fontSize = parseInt(r.size, 10), i.fontFamily = r.face, i.lineHeight = parseInt(a.lineHeight, 10);
    const o = e.page;
    for (let c = 0; c < o.length; c++)
      i.pages.push({
        id: parseInt(o[c].id, 10) || 0,
        file: o[c].file
      });
    const l = {};
    i.baseLineOffset = a.base === void 0 ? 0 : i.lineHeight - parseInt(a.base, 10);
    const h = e.char;
    for (let c = 0; c < h.length; c++) {
      const g = h[c], d = parseInt(g.id, 10);
      let m = g.letter ?? g.char ?? String.fromCharCode(d);
      m === "space" && (m = " "), l[d] = m, i.chars[m] = {
        id: d,
        // texture deets..
        page: parseInt(g.page, 10) || 0,
        x: parseInt(g.x, 10),
        y: parseInt(g.y, 10),
        width: parseInt(g.width, 10),
        height: parseInt(g.height, 10),
        xOffset: parseInt(g.xoffset, 10),
        yOffset: parseInt(g.yoffset, 10),
        xAdvance: parseInt(g.xadvance, 10),
        kerning: {}
      };
    }
    const u = e.kerning || [];
    for (let c = 0; c < u.length; c++) {
      const g = parseInt(u[c].first, 10), d = parseInt(u[c].second, 10), m = parseInt(u[c].amount, 10);
      i.chars[l[d]] && (i.chars[l[d]].kerning[l[g]] = m);
    }
    return i;
  }
}, Vi = {
  test(s) {
    const t = s;
    return typeof t != "string" && "getElementsByTagName" in t && t.getElementsByTagName("page").length && t.getElementsByTagName("info")[0].getAttribute("face") !== null;
  },
  parse(s) {
    const t = {
      chars: {},
      pages: [],
      lineHeight: 0,
      fontSize: 0,
      fontFamily: "",
      distanceField: null,
      baseLineOffset: 0
    }, e = s.getElementsByTagName("info")[0], i = s.getElementsByTagName("common")[0], r = s.getElementsByTagName("distanceField")[0];
    r && (t.distanceField = {
      type: r.getAttribute("fieldType"),
      range: parseInt(r.getAttribute("distanceRange"), 10)
    });
    const a = s.getElementsByTagName("page"), n = s.getElementsByTagName("char"), o = s.getElementsByTagName("kerning");
    t.fontSize = parseInt(e.getAttribute("size"), 10), t.fontFamily = e.getAttribute("face"), t.lineHeight = parseInt(i.getAttribute("lineHeight"), 10);
    for (let u = 0; u < a.length; u++)
      t.pages.push({
        id: parseInt(a[u].getAttribute("id"), 10) || 0,
        file: a[u].getAttribute("file")
      });
    const l = {}, h = i.getAttribute("base");
    t.baseLineOffset = h === null ? 0 : t.lineHeight - parseInt(h, 10);
    for (let u = 0; u < n.length; u++) {
      const c = n[u], g = parseInt(c.getAttribute("id"), 10);
      let d = c.getAttribute("letter") ?? c.getAttribute("char") ?? String.fromCharCode(g);
      d === "space" && (d = " "), l[g] = d, t.chars[d] = {
        id: g,
        // texture deets..
        page: parseInt(c.getAttribute("page"), 10) || 0,
        x: parseInt(c.getAttribute("x"), 10),
        y: parseInt(c.getAttribute("y"), 10),
        width: parseInt(c.getAttribute("width"), 10),
        height: parseInt(c.getAttribute("height"), 10),
        // render deets..
        xOffset: parseInt(c.getAttribute("xoffset"), 10),
        yOffset: parseInt(c.getAttribute("yoffset"), 10),
        // + baseLineOffset,
        xAdvance: parseInt(c.getAttribute("xadvance"), 10),
        kerning: {}
      };
    }
    for (let u = 0; u < o.length; u++) {
      const c = parseInt(o[u].getAttribute("first"), 10), g = parseInt(o[u].getAttribute("second"), 10), d = parseInt(o[u].getAttribute("amount"), 10);
      t.chars[l[g]] && (t.chars[l[g]].kerning[l[c]] = d);
    }
    return t;
  }
}, Li = {
  test(s) {
    return typeof s == "string" && s.match(/<font(\s|>)/) ? Vi.test(W.get().parseXML(s)) : !1;
  },
  parse(s) {
    return Vi.parse(W.get().parseXML(s));
  }
}, ba = [".xml", ".fnt"], Pa = {
  extension: {
    type: L.CacheParser,
    name: "cacheBitmapFont"
  },
  test: (s) => !!s?.pages && !!s?.chars && typeof s?.fontFamily == "string" && s.fontFamily !== "",
  getCacheableAssets(s, t) {
    const e = {};
    return s.forEach((i) => {
      e[i] = t, e[`${i}-bitmap`] = t;
    }), e[`${t.fontFamily}-bitmap`] = t, e;
  }
}, Ba = {
  extension: {
    type: L.LoadParser,
    priority: Xt.Normal
  },
  /** used for deprecation purposes */
  name: "loadBitmapFont",
  id: "bitmap-font",
  test(s) {
    return ba.includes(Mt.extname(s).toLowerCase());
  },
  async testParse(s) {
    return qe.test(s) || Li.test(s);
  },
  async parse(s, t, e) {
    const i = qe.test(s) ? qe.parse(s) : Li.parse(s), { src: r } = t, { pages: a } = i, n = [], o = i.distanceField ? {
      scaleMode: "linear",
      alphaMode: "premultiply-alpha-on-upload",
      autoGenerateMipmaps: !1,
      resolution: 1
    } : {};
    for (let g = 0; g < a.length; ++g) {
      const d = a[g].file;
      let m = Mt.join(Mt.dirname(r), d);
      m = fa(m, r), n.push({
        src: m,
        data: o
      });
    }
    const [l, { BitmapFont: h }] = await Promise.all([
      e.load(n),
      import("./BitmapFont-DnIomBHn.js")
    ]), u = n.map((g) => l[g.src]);
    return new h({
      data: i,
      textures: u
    }, r);
  },
  async load(s, t) {
    return await (await W.get().fetch(s)).text();
  },
  async unload(s, t, e) {
    await Promise.all(s.pages.map((i) => e.unload(i.texture.source._sourceOrigin))), s.destroy();
  }
};
class wa {
  /**
   * @param loader
   * @param verbose - should the loader log to the console
   */
  constructor(t, e = !1) {
    this._loader = t, this._assetList = [], this._isLoading = !1, this._maxConcurrent = 1, this.verbose = e;
  }
  /**
   * Adds assets to the background loading queue. Assets are loaded one at a time to minimize
   * performance impact.
   * @param assetUrls - Array of resolved assets to load in the background
   * @example
   * ```ts
   * // Add assets to background load queue
   * backgroundLoader.add([
   *     { src: 'images/level1/bg.png' },
   *     { src: 'images/level1/characters.json' }
   * ]);
   *
   * // Assets will load sequentially in the background
   * // The loader automatically pauses when high-priority loads occur
   * // e.g. Assets.load() is called
   * ```
   * @remarks
   * - Assets are loaded one at a time to minimize performance impact
   * - Loading automatically pauses when Assets.load() is called
   * - No progress tracking is available for background loading
   * - Assets are cached as they complete loading
   * @internal
   */
  add(t) {
    t.forEach((e) => {
      this._assetList.push(e);
    }), this.verbose && console.log("[BackgroundLoader] assets: ", this._assetList), this._isActive && !this._isLoading && this._next();
  }
  /**
   * Loads the next set of assets. Will try to load as many assets as it can at the same time.
   *
   * The max assets it will try to load at one time will be 4.
   */
  async _next() {
    if (this._assetList.length && this._isActive) {
      this._isLoading = !0;
      const t = [], e = Math.min(this._assetList.length, this._maxConcurrent);
      for (let i = 0; i < e; i++)
        t.push(this._assetList.pop());
      await this._loader.load(t), this._isLoading = !1, this._next();
    }
  }
  /**
   * Controls the active state of the background loader. When active, the loader will
   * continue processing its queue. When inactive, loading is paused.
   * @returns Whether the background loader is currently active
   * @example
   * ```ts
   * // Pause background loading
   * backgroundLoader.active = false;
   *
   * // Resume background loading
   * backgroundLoader.active = true;
   *
   * // Check current state
   * console.log(backgroundLoader.active); // true/false
   *
   * // Common use case: Pause during intensive operations
   * backgroundLoader.active = false;  // Pause background loading
   * ... // Perform high-priority tasks
   * backgroundLoader.active = true;   // Resume background loading
   * ```
   * @remarks
   * - Setting to true resumes loading immediately
   * - Setting to false pauses after current asset completes
   * - Background loading is automatically paused during `Assets.load()`
   * - Assets already being loaded will complete even when set to false
   */
  get active() {
    return this._isActive;
  }
  set active(t) {
    this._isActive !== t && (this._isActive = t, t && !this._isLoading && this._next());
  }
}
const Ia = {
  extension: {
    type: L.CacheParser,
    name: "cacheTextureArray"
  },
  test: (s) => Array.isArray(s) && s.every((t) => t instanceof xi),
  getCacheableAssets: (s, t) => {
    const e = {};
    return s.forEach((i) => {
      t.forEach((r, a) => {
        e[i + (a === 0 ? "" : a + 1)] = r;
      });
    }), e;
  }
};
async function lr(s) {
  if ("Image" in globalThis)
    return new Promise((t) => {
      const e = new Image();
      e.onload = () => {
        t(!0);
      }, e.onerror = () => {
        t(!1);
      }, e.src = s;
    });
  if ("createImageBitmap" in globalThis && "fetch" in globalThis) {
    try {
      const t = await (await fetch(s)).blob();
      await createImageBitmap(t);
    } catch {
      return !1;
    }
    return !0;
  }
  return !1;
}
const Aa = {
  extension: {
    type: L.DetectionParser,
    priority: 1
  },
  test: async () => lr(
    // eslint-disable-next-line max-len
    "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A="
  ),
  add: async (s) => [...s, "avif"],
  remove: async (s) => s.filter((t) => t !== "avif")
}, Ti = ["png", "jpg", "jpeg"], Fa = {
  extension: {
    type: L.DetectionParser,
    priority: -1
  },
  test: () => Promise.resolve(!0),
  add: async (s) => [...s, ...Ti],
  remove: async (s) => s.filter((t) => !Ti.includes(t))
}, Ea = "WorkerGlobalScope" in globalThis && globalThis instanceof globalThis.WorkerGlobalScope;
function Oe(s) {
  return Ea ? !1 : document.createElement("video").canPlayType(s) !== "";
}
const Ra = {
  extension: {
    type: L.DetectionParser,
    priority: 0
  },
  test: async () => Oe("video/mp4"),
  add: async (s) => [...s, "mp4", "m4v"],
  remove: async (s) => s.filter((t) => t !== "mp4" && t !== "m4v")
}, Va = {
  extension: {
    type: L.DetectionParser,
    priority: 0
  },
  test: async () => Oe("video/ogg"),
  add: async (s) => [...s, "ogv"],
  remove: async (s) => s.filter((t) => t !== "ogv")
}, La = {
  extension: {
    type: L.DetectionParser,
    priority: 0
  },
  test: async () => Oe("video/webm"),
  add: async (s) => [...s, "webm"],
  remove: async (s) => s.filter((t) => t !== "webm")
}, Ta = {
  extension: {
    type: L.DetectionParser,
    priority: 0
  },
  test: async () => lr(
    "data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA="
  ),
  add: async (s) => [...s, "webp"],
  remove: async (s) => s.filter((t) => t !== "webp")
}, ur = class ve {
  constructor() {
    this.loadOptions = { ...ve.defaultOptions }, this._parsers = [], this._parsersValidated = !1, this.parsers = new Proxy(this._parsers, {
      set: (t, e, i) => (this._parsersValidated = !1, t[e] = i, !0)
    }), this.promiseCache = {};
  }
  /** function used for testing */
  reset() {
    this._parsersValidated = !1, this.promiseCache = {};
  }
  /**
   * Used internally to generate a promise for the asset to be loaded.
   * @param url - The URL to be loaded
   * @param data - any custom additional information relevant to the asset being loaded
   * @returns - a promise that will resolve to an Asset for example a Texture of a JSON object
   */
  _getLoadPromiseAndParser(t, e) {
    const i = {
      promise: null,
      parser: null
    };
    return i.promise = (async () => {
      let r = null, a = null;
      if ((e.parser || e.loadParser) && (a = this._parserHash[e.parser || e.loadParser], e.loadParser && gt(
        `[Assets] "loadParser" is deprecated, use "parser" instead for ${t}`
      ), a || gt(
        `[Assets] specified load parser "${e.parser || e.loadParser}" not found while loading ${t}`
      )), !a) {
        for (let n = 0; n < this.parsers.length; n++) {
          const o = this.parsers[n];
          if (o.load && o.test?.(t, e, this)) {
            a = o;
            break;
          }
        }
        if (!a)
          return gt(`[Assets] ${t} could not be loaded as we don't know how to parse it, ensure the correct parser has been added`), null;
      }
      r = await a.load(t, e, this), i.parser = a;
      for (let n = 0; n < this.parsers.length; n++) {
        const o = this.parsers[n];
        o.parse && o.parse && await o.testParse?.(r, e, this) && (r = await o.parse(r, e, this) || r, i.parser = o);
      }
      return r;
    })(), i;
  }
  async load(t, e) {
    this._parsersValidated || this._validateParsers();
    const i = typeof e == "function" ? { ...ve.defaultOptions, ...this.loadOptions, onProgress: e } : { ...ve.defaultOptions, ...this.loadOptions, ...e || {} }, { onProgress: r, onError: a, strategy: n, retryCount: o, retryDelay: l } = i;
    let h = 0;
    const u = {}, c = ar(t), g = se(t, (f) => ({
      alias: [f],
      src: f,
      data: {}
    })), d = g.reduce((f, _) => f + (_.progressSize || 1), 0), m = g.map(async (f) => {
      const _ = Mt.toAbsolute(f.src);
      u[f.src] || (await this._loadAssetWithRetry(_, f, { onProgress: r, onError: a, strategy: n, retryCount: o, retryDelay: l }, u), h += f.progressSize || 1, r && r(h / d));
    });
    return await Promise.all(m), c ? u[g[0].src] : u;
  }
  /**
   * Unloads one or more assets. Any unloaded assets will be destroyed, freeing up memory for your app.
   * The parser that created the asset, will be the one that unloads it.
   * @example
   * // Single asset:
   * const asset = await Loader.load('cool.png');
   *
   * await Loader.unload('cool.png');
   *
   * console.log(asset.destroyed); // true
   * @param assetsToUnloadIn - urls that you want to unload, or a single one!
   */
  async unload(t) {
    const i = se(t, (r) => ({
      alias: [r],
      src: r
    })).map(async (r) => {
      const a = Mt.toAbsolute(r.src), n = this.promiseCache[a];
      if (n) {
        const o = await n.promise;
        delete this.promiseCache[a], await n.parser?.unload?.(o, r, this);
      }
    });
    await Promise.all(i);
  }
  /** validates our parsers, right now it only checks for name conflicts but we can add more here as required! */
  _validateParsers() {
    this._parsersValidated = !0, this._parserHash = this._parsers.filter((t) => t.name || t.id).reduce((t, e) => (!e.name && !e.id ? gt("[Assets] parser should have an id") : (t[e.name] || t[e.id]) && gt(`[Assets] parser id conflict "${e.id}"`), t[e.name] = e, e.id && (t[e.id] = e), t), {});
  }
  async _loadAssetWithRetry(t, e, i, r) {
    let a = 0;
    const { onError: n, strategy: o, retryCount: l, retryDelay: h } = i, u = (c) => new Promise((g) => setTimeout(g, c));
    for (; ; )
      try {
        this.promiseCache[t] || (this.promiseCache[t] = this._getLoadPromiseAndParser(t, e)), r[e.src] = await this.promiseCache[t].promise;
        return;
      } catch (c) {
        delete this.promiseCache[t], delete r[e.src], a++;
        const g = o !== "retry" || a > l;
        if (o === "retry" && !g) {
          n && n(c, e), await u(h);
          continue;
        }
        if (o === "skip") {
          n && n(c, e);
          return;
        }
        n && n(c, e);
        const d = new Error(`[Loader.load] Failed to load ${t}.
${c}`);
        throw c instanceof Error && c.stack && (d.stack = c.stack), d;
      }
  }
};
ur.defaultOptions = {
  onProgress: void 0,
  onError: void 0,
  strategy: "throw",
  retryCount: 3,
  retryDelay: 250
};
let Oa = ur;
function Wt(s, t) {
  if (Array.isArray(t)) {
    for (const e of t)
      if (s.startsWith(`data:${e}`)) return !0;
    return !1;
  }
  return s.startsWith(`data:${t}`);
}
function $t(s, t) {
  const e = s.split("?")[0], i = Mt.extname(e).toLowerCase();
  return Array.isArray(t) ? t.includes(i) : i === t;
}
const Da = ".json", ka = "application/json", Na = {
  extension: {
    type: L.LoadParser,
    priority: Xt.Low
  },
  /** used for deprecation purposes */
  name: "loadJson",
  id: "json",
  test(s) {
    return Wt(s, ka) || $t(s, Da);
  },
  async load(s) {
    return await (await W.get().fetch(s)).json();
  }
}, Ua = ".txt", za = "text/plain", Ga = {
  /** used for deprecation purposes */
  name: "loadTxt",
  id: "text",
  extension: {
    type: L.LoadParser,
    priority: Xt.Low,
    name: "loadTxt"
  },
  test(s) {
    return Wt(s, za) || $t(s, Ua);
  },
  async load(s) {
    return await (await W.get().fetch(s)).text();
  }
}, ja = [
  "normal",
  "bold",
  "100",
  "200",
  "300",
  "400",
  "500",
  "600",
  "700",
  "800",
  "900"
], Ha = [".ttf", ".otf", ".woff", ".woff2"], Xa = [
  "font/ttf",
  "font/otf",
  "font/woff",
  "font/woff2"
], Wa = /^(--|-?[A-Z_])[0-9A-Z_-]*$/i;
function $a(s) {
  const t = Mt.extname(s), r = Mt.basename(s, t).replace(/(-|_)/g, " ").toLowerCase().split(" ").map((o) => o.charAt(0).toUpperCase() + o.slice(1));
  let a = r.length > 0;
  for (const o of r)
    if (!o.match(Wa)) {
      a = !1;
      break;
    }
  let n = r.join(" ");
  return a || (n = `"${n.replace(/[\\"]/g, "\\$&")}"`), n;
}
const Ya = /^[0-9A-Za-z%:/?#\[\]@!\$&'()\*\+,;=\-._~]*$/;
function qa(s) {
  return Ya.test(s) ? s : encodeURI(s);
}
const Ja = {
  extension: {
    type: L.LoadParser,
    priority: Xt.Low
  },
  /** used for deprecation purposes */
  name: "loadWebFont",
  id: "web-font",
  test(s) {
    return Wt(s, Xa) || $t(s, Ha);
  },
  async load(s, t) {
    const e = W.get().getFontFaceSet();
    if (e) {
      const i = [], r = t.data?.family ?? $a(s), a = t.data?.weights?.filter((o) => ja.includes(o)) ?? ["normal"], n = t.data ?? {};
      for (let o = 0; o < a.length; o++) {
        const l = a[o], h = new FontFace(r, `url('${qa(s)}')`, {
          ...n,
          weight: l
        });
        await h.load(), e.add(h), i.push(h);
      }
      return tt.has(`${r}-and-url`) ? tt.get(`${r}-and-url`).entries.push({ url: s, faces: i }) : tt.set(`${r}-and-url`, {
        entries: [{ url: s, faces: i }]
      }), i.length === 1 ? i[0] : i;
    }
    return gt("[loadWebFont] FontFace API is not supported. Skipping loading font"), null;
  },
  unload(s) {
    const t = Array.isArray(s) ? s : [s], e = t[0].family, i = tt.get(`${e}-and-url`), r = i.entries.find((a) => a.faces.some((n) => t.indexOf(n) !== -1));
    r.faces = r.faces.filter((a) => t.indexOf(a) === -1), r.faces.length === 0 && (i.entries = i.entries.filter((a) => a !== r)), t.forEach((a) => {
      W.get().getFontFaceSet().delete(a);
    }), i.entries.length === 0 && tt.remove(`${e}-and-url`);
  }
};
function Ci(s, t = 1) {
  const e = Le.RETINA_PREFIX?.exec(s);
  return e ? parseFloat(e[1]) : t;
}
function vi(s, t, e) {
  s.label = e, s._sourceOrigin = e;
  const i = new xi({
    source: s,
    label: e
  }), r = () => {
    delete t.promiseCache[e], tt.has(e) && tt.remove(e);
  };
  return i.source.once("destroy", () => {
    t.promiseCache[e] && (gt("[Assets] A TextureSource managed by Assets was destroyed instead of unloaded! Use Assets.unload() instead of destroying the TextureSource."), r());
  }), i.once("destroy", () => {
    s.destroyed || (gt("[Assets] A Texture managed by Assets was destroyed instead of unloaded! Use Assets.unload() instead of destroying the Texture."), r());
  }), i;
}
const Ka = ".svg", Za = "image/svg+xml", Qa = {
  extension: {
    type: L.LoadParser,
    priority: Xt.Low,
    name: "loadSVG"
  },
  /** used for deprecation purposes */
  name: "loadSVG",
  id: "svg",
  config: {
    crossOrigin: "anonymous",
    parseAsGraphicsContext: !1
  },
  test(s) {
    return Wt(s, Za) || $t(s, Ka);
  },
  async load(s, t, e) {
    return t.data?.parseAsGraphicsContext ?? this.config.parseAsGraphicsContext ? en(s) : tn(s, t, e, this.config.crossOrigin);
  },
  unload(s) {
    s.destroy(!0);
  }
};
async function tn(s, t, e, i) {
  const r = await W.get().fetch(s), a = W.get().createImage();
  a.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(await r.text())}`, a.crossOrigin = i, await a.decode();
  const n = t.data?.width ?? a.width, o = t.data?.height ?? a.height, l = t.data?.resolution || Ci(s), h = Math.ceil(n * l), u = Math.ceil(o * l), c = W.get().createCanvas(h, u), g = c.getContext("2d");
  g.imageSmoothingEnabled = !0, g.imageSmoothingQuality = "high", g.drawImage(a, 0, 0, n * l, o * l);
  const { parseAsGraphicsContext: d, ...m } = t.data ?? {}, f = new nr({
    resource: c,
    alphaMode: "premultiply-alpha-on-upload",
    resolution: l,
    ...m
  });
  return vi(f, e, s);
}
async function en(s) {
  const e = await (await W.get().fetch(s)).text(), i = new Sa();
  return i.svg(e), i;
}
const sn = `(function () {
    'use strict';

    const WHITE_PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=";
    async function checkImageBitmap() {
      try {
        if (typeof createImageBitmap !== "function") return false;
        const response = await fetch(WHITE_PNG);
        const imageBlob = await response.blob();
        const imageBitmap = await createImageBitmap(imageBlob);
        return imageBitmap.width === 1 && imageBitmap.height === 1;
      } catch (_e) {
        return false;
      }
    }
    void checkImageBitmap().then((result) => {
      self.postMessage(result);
    });

})();
`;
let Dt = null, li = class {
  constructor() {
    Dt || (Dt = URL.createObjectURL(new Blob([sn], { type: "application/javascript" }))), this.worker = new Worker(Dt);
  }
};
li.revokeObjectURL = function() {
  Dt && (URL.revokeObjectURL(Dt), Dt = null);
};
const rn = `(function () {
    'use strict';

    async function loadImageBitmap(url, alphaMode) {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(\`[WorkerManager.loadImageBitmap] Failed to fetch \${url}: \${response.status} \${response.statusText}\`);
      }
      const imageBlob = await response.blob();
      return alphaMode === "premultiplied-alpha" ? createImageBitmap(imageBlob, { premultiplyAlpha: "none" }) : createImageBitmap(imageBlob);
    }
    self.onmessage = async (event) => {
      try {
        const imageBitmap = await loadImageBitmap(event.data.data[0], event.data.data[1]);
        self.postMessage({
          data: imageBitmap,
          uuid: event.data.uuid,
          id: event.data.id
        }, [imageBitmap]);
      } catch (e) {
        self.postMessage({
          error: e,
          uuid: event.data.uuid,
          id: event.data.id
        });
      }
    };

})();
`;
let kt = null;
class hr {
  constructor() {
    kt || (kt = URL.createObjectURL(new Blob([rn], { type: "application/javascript" }))), this.worker = new Worker(kt);
  }
}
hr.revokeObjectURL = function() {
  kt && (URL.revokeObjectURL(kt), kt = null);
};
let Oi = 0, Je;
class an {
  constructor() {
    this._initialized = !1, this._createdWorkers = 0, this._workerPool = [], this._queue = [], this._resolveHash = {};
  }
  /**
   * Checks if ImageBitmap is supported in the current environment.
   *
   * This method uses a dedicated worker to test ImageBitmap support
   * and caches the result for subsequent calls.
   * @returns Promise that resolves to true if ImageBitmap is supported, false otherwise
   */
  isImageBitmapSupported() {
    return this._isImageBitmapSupported !== void 0 ? this._isImageBitmapSupported : (this._isImageBitmapSupported = new Promise((t) => {
      const { worker: e } = new li();
      e.addEventListener("message", (i) => {
        e.terminate(), li.revokeObjectURL(), t(i.data);
      });
    }), this._isImageBitmapSupported);
  }
  /**
   * Loads an image as an ImageBitmap using a web worker.
   * @param src - The source URL or path of the image to load
   * @param asset - Optional resolved asset containing additional texture source options
   * @returns Promise that resolves to the loaded ImageBitmap
   * @example
   * ```typescript
   * const bitmap = await WorkerManager.loadImageBitmap('image.png');
   * const bitmapWithOptions = await WorkerManager.loadImageBitmap('image.png', asset);
   * ```
   */
  loadImageBitmap(t, e) {
    return this._run("loadImageBitmap", [t, e?.data?.alphaMode]);
  }
  /**
   * Initializes the worker pool if not already initialized.
   * Currently a no-op but reserved for future initialization logic.
   */
  async _initWorkers() {
    this._initialized || (this._initialized = !0);
  }
  /**
   * Gets an available worker from the pool or creates a new one if needed.
   *
   * Workers are created up to the MAX_WORKERS limit (based on navigator.hardwareConcurrency).
   * Each worker is configured with a message handler for processing results.
   * @returns Available worker or undefined if pool is at capacity and no workers are free
   */
  _getWorker() {
    Je === void 0 && (Je = navigator.hardwareConcurrency || 4);
    let t = this._workerPool.pop();
    return !t && this._createdWorkers < Je && (this._createdWorkers++, t = new hr().worker, t.addEventListener("message", (e) => {
      this._complete(e.data), this._returnWorker(e.target), this._next();
    })), t;
  }
  /**
   * Returns a worker to the pool after completing a task.
   * @param worker - The worker to return to the pool
   */
  _returnWorker(t) {
    this._workerPool.push(t);
  }
  /**
   * Handles completion of a worker task by resolving or rejecting the corresponding promise.
   * @param data - Result data from the worker containing uuid, data, and optional error
   */
  _complete(t) {
    this._resolveHash[t.uuid] && (t.error !== void 0 ? this._resolveHash[t.uuid].reject(t.error) : this._resolveHash[t.uuid].resolve(t.data), delete this._resolveHash[t.uuid]);
  }
  /**
   * Executes a task using the worker pool system.
   *
   * Queues the task and processes it when a worker becomes available.
   * @param id - Identifier for the type of task to run
   * @param args - Arguments to pass to the worker
   * @returns Promise that resolves with the worker's result
   */
  async _run(t, e) {
    await this._initWorkers();
    const i = new Promise((r, a) => {
      this._queue.push({ id: t, arguments: e, resolve: r, reject: a });
    });
    return this._next(), i;
  }
  /**
   * Processes the next item in the queue if workers are available.
   *
   * This method is called after worker initialization and when workers
   * complete tasks to continue processing the queue.
   */
  _next() {
    if (!this._queue.length) return;
    const t = this._getWorker();
    if (!t)
      return;
    const e = this._queue.pop(), i = e.id;
    this._resolveHash[Oi] = { resolve: e.resolve, reject: e.reject }, t.postMessage({
      data: e.arguments,
      uuid: Oi++,
      id: i
    });
  }
  /**
   * Resets the worker manager, terminating all workers and clearing the queue.
   *
   * This method:
   * - Terminates all active workers
   * - Rejects all pending promises with an error
   * - Clears all internal state
   * - Resets initialization flags
   *
   * This should be called when the worker manager is no longer needed
   * to prevent memory leaks and ensure proper cleanup.
   * @example
   * ```typescript
   * // Clean up when shutting down
   * WorkerManager.reset();
   * ```
   */
  reset() {
    this._workerPool.forEach((t) => t.terminate()), this._workerPool.length = 0, Object.values(this._resolveHash).forEach(({ reject: t }) => {
      t?.(new Error("WorkerManager has been reset before completion"));
    }), this._resolveHash = {}, this._queue.length = 0, this._initialized = !1, this._createdWorkers = 0;
  }
}
const Di = new an(), nn = [".jpeg", ".jpg", ".png", ".webp", ".avif"], on = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif"
];
async function ln(s, t) {
  const e = await W.get().fetch(s);
  if (!e.ok)
    throw new Error(`[loadImageBitmap] Failed to fetch ${s}: ${e.status} ${e.statusText}`);
  const i = await e.blob();
  return t?.data?.alphaMode === "premultiplied-alpha" ? createImageBitmap(i, { premultiplyAlpha: "none" }) : createImageBitmap(i);
}
const Mi = {
  /** used for deprecation purposes */
  name: "loadTextures",
  id: "texture",
  extension: {
    type: L.LoadParser,
    priority: Xt.High,
    name: "loadTextures"
  },
  config: {
    preferWorkers: !0,
    preferCreateImageBitmap: !0,
    crossOrigin: "anonymous"
  },
  test(s) {
    return Wt(s, on) || $t(s, nn);
  },
  async load(s, t, e) {
    let i = null;
    globalThis.createImageBitmap && this.config.preferCreateImageBitmap ? this.config.preferWorkers && await Di.isImageBitmapSupported() ? i = await Di.loadImageBitmap(s, t) : i = await ln(s, t) : i = await new Promise((a, n) => {
      i = W.get().createImage(), i.crossOrigin = this.config.crossOrigin, i.src = s, i.complete ? a(i) : (i.onload = () => {
        a(i);
      }, i.onerror = n);
    });
    const r = new nr({
      resource: i,
      alphaMode: "premultiply-alpha-on-upload",
      resolution: t.data?.resolution || Ci(s),
      ...t.data
    });
    return vi(r, e, s);
  },
  unload(s) {
    s.destroy(!0);
  }
}, un = [".mp4", ".m4v", ".webm", ".ogg", ".ogv", ".h264", ".avi", ".mov"];
let Ke, Ze;
function hn(s, t, e) {
  e === void 0 && !t.startsWith("data:") ? s.crossOrigin = dn(t) : e !== !1 && (s.crossOrigin = typeof e == "string" ? e : "anonymous");
}
function cn(s) {
  return new Promise((t, e) => {
    s.addEventListener("canplaythrough", i), s.addEventListener("error", r), s.load();
    function i() {
      a(), t();
    }
    function r(n) {
      a(), e(n);
    }
    function a() {
      s.removeEventListener("canplaythrough", i), s.removeEventListener("error", r);
    }
  });
}
function dn(s, t = globalThis.location) {
  if (s.startsWith("data:"))
    return "";
  t || (t = globalThis.location);
  const e = new URL(s, document.baseURI);
  return e.hostname !== t.hostname || e.port !== t.port || e.protocol !== t.protocol ? "anonymous" : "";
}
function gn() {
  const s = [], t = [];
  for (const e of un) {
    const i = Ce.MIME_TYPES[e.substring(1)] || `video/${e.substring(1)}`;
    Oe(i) && (s.push(e), t.includes(i) || t.push(i));
  }
  return {
    validVideoExtensions: s,
    validVideoMime: t
  };
}
const pn = {
  /** used for deprecation purposes */
  name: "loadVideo",
  id: "video",
  extension: {
    type: L.LoadParser,
    name: "loadVideo"
  },
  test(s) {
    if (!Ke || !Ze) {
      const { validVideoExtensions: i, validVideoMime: r } = gn();
      Ke = i, Ze = r;
    }
    const t = Wt(s, Ze), e = $t(s, Ke);
    return t || e;
  },
  async load(s, t, e) {
    const i = {
      ...Ce.defaultOptions,
      resolution: t.data?.resolution || Ci(s),
      alphaMode: t.data?.alphaMode || await _a(),
      ...t.data
    }, r = document.createElement("video"), a = {
      preload: i.autoLoad !== !1 ? "auto" : void 0,
      "webkit-playsinline": i.playsinline !== !1 ? "" : void 0,
      playsinline: i.playsinline !== !1 ? "" : void 0,
      muted: i.muted === !0 ? "" : void 0,
      loop: i.loop === !0 ? "" : void 0,
      autoplay: i.autoPlay !== !1 ? "" : void 0
    };
    Object.keys(a).forEach((l) => {
      const h = a[l];
      h !== void 0 && r.setAttribute(l, h);
    }), i.muted === !0 && (r.muted = !0), hn(r, s, i.crossorigin);
    const n = document.createElement("source");
    let o;
    if (i.mime)
      o = i.mime;
    else if (s.startsWith("data:"))
      o = s.slice(5, s.indexOf(";"));
    else if (!s.startsWith("blob:")) {
      const l = s.split("?")[0].slice(s.lastIndexOf(".") + 1).toLowerCase();
      o = Ce.MIME_TYPES[l] || `video/${l}`;
    }
    return n.src = s, o && (n.type = o), new Promise((l, h) => {
      i.preload && !i.autoPlay && r.load(), r.addEventListener("canplay", u), r.addEventListener("error", c), n.addEventListener("error", c), r.appendChild(n);
      async function u() {
        const d = new Ce({ ...i, resource: r });
        g(), t.data.preload && await cn(r), l(vi(d, e, s));
      }
      function c(d) {
        g(), h(d);
      }
      function g() {
        r.removeEventListener("canplay", u), r.removeEventListener("error", c), n.removeEventListener("error", c);
      }
    });
  },
  unload(s) {
    s.destroy(!0);
  }
}, cr = {
  extension: {
    type: L.ResolveParser,
    name: "resolveTexture"
  },
  test: Mi.test,
  parse: (s) => ({
    resolution: parseFloat(Le.RETINA_PREFIX.exec(s)?.[1] ?? "1"),
    format: s.split(".").pop(),
    src: s
  })
}, mn = {
  extension: {
    type: L.ResolveParser,
    priority: -2,
    name: "resolveJson"
  },
  test: (s) => Le.RETINA_PREFIX.test(s) && s.endsWith(".json"),
  parse: cr.parse
};
class fn {
  constructor() {
    this._detections = [], this._initialized = !1, this.resolver = new Le(), this.loader = new Oa(), this.cache = tt, this._backgroundLoader = new wa(this.loader), this._backgroundLoader.active = !0, this.reset();
  }
  /**
   * Initializes the Assets class with configuration options. While not required,
   * calling this before loading assets is recommended to set up default behaviors.
   * @param options - Configuration options for the Assets system
   * @example
   * ```ts
   * // Basic initialization (optional as Assets.load will call this automatically)
   * await Assets.init();
   *
   * // With CDN configuration
   * await Assets.init({
   *     basePath: 'https://my-cdn.com/assets/',
   *     defaultSearchParams: { version: '1.0.0' }
   * });
   *
   * // With manifest and preferences
   * await Assets.init({
   *     manifest: {
   *         bundles: [{
   *             name: 'game-screen',
   *             assets: [
   *                 {
   *                     alias: 'hero',
   *                     src: 'hero.{png,webp}',
   *                     data: { scaleMode: 'nearest' }
   *                 },
   *                 {
   *                     alias: 'map',
   *                     src: 'map.json'
   *                 }
   *             ]
   *         }]
   *     },
   *     // Optimize for device capabilities
   *     texturePreference: {
   *         resolution: window.devicePixelRatio,
   *         format: ['webp', 'png']
   *     },
   *     // Set global preferences
   *     preferences: {
   *         crossOrigin: 'anonymous',
   *     }
   * });
   *
   * // Load assets after initialization
   * const heroTexture = await Assets.load('hero');
   * ```
   * @remarks
   * - Can be called only once; subsequent calls will be ignored with a warning
   * - Format detection runs automatically unless `skipDetections` is true
   * - The manifest can be a URL to a JSON file or an inline object
   * @see {@link AssetInitOptions} For all available initialization options
   * @see {@link AssetsManifest} For manifest format details
   */
  async init(t = {}) {
    if (this._initialized) {
      gt("[Assets]AssetManager already initialized, did you load before calling this Assets.init()?");
      return;
    }
    if (this._initialized = !0, t.defaultSearchParams && this.resolver.setDefaultSearchParams(t.defaultSearchParams), t.basePath && (this.resolver.basePath = t.basePath), t.bundleIdentifier && this.resolver.setBundleIdentifier(t.bundleIdentifier), t.manifest) {
      let a = t.manifest;
      typeof a == "string" && (a = await this.load(a)), this.resolver.addManifest(a);
    }
    const e = t.texturePreference?.resolution ?? 1, i = typeof e == "number" ? [e] : e, r = await this._detectFormats({
      preferredFormats: t.texturePreference?.format,
      skipDetections: t.skipDetections,
      detections: this._detections
    });
    this.resolver.prefer({
      params: {
        format: r,
        resolution: i
      }
    }), t.preferences && this.setPreferences(t.preferences), t.loadOptions && (this.loader.loadOptions = {
      ...this.loader.loadOptions,
      ...t.loadOptions
    });
  }
  /**
   * Registers assets with the Assets resolver. This method maps keys (aliases) to asset sources,
   * allowing you to load assets using friendly names instead of direct URLs.
   * @param assets - The unresolved assets to add to the resolver
   * @example
   * ```ts
   * // Basic usage - single asset
   * Assets.add({
   *     alias: 'myTexture',
   *     src: 'assets/texture.png'
   * });
   * const texture = await Assets.load('myTexture');
   *
   * // Multiple aliases for the same asset
   * Assets.add({
   *     alias: ['hero', 'player'],
   *     src: 'hero.png'
   * });
   * const hero1 = await Assets.load('hero');
   * const hero2 = await Assets.load('player'); // Same texture
   *
   * // Multiple format support
   * Assets.add({
   *     alias: 'character',
   *     src: 'character.{webp,png}' // Will choose best format
   * });
   * Assets.add({
   *     alias: 'character',
   *     src: ['character.webp', 'character.png'], // Explicitly specify formats
   * });
   *
   * // With texture options
   * Assets.add({
   *     alias: 'sprite',
   *     src: 'sprite.png',
   *     data: { scaleMode: 'nearest' }
   * });
   *
   * // Multiple assets at once
   * Assets.add([
   *     { alias: 'bg', src: 'background.png' },
   *     { alias: 'music', src: 'music.mp3' },
   *     { alias: 'spritesheet', src: 'sheet.json', data: { ignoreMultiPack: false } }
   * ]);
   * ```
   * @remarks
   * - Assets are resolved when loaded, not when added
   * - Multiple formats use the best available format for the browser
   * - Adding with same alias overwrites previous definition
   * - The `data` property is passed to the asset loader
   * @see {@link Resolver} For details on asset resolution
   * @see {@link LoaderParser} For asset-specific data options
   * @advanced
   */
  add(t) {
    this.resolver.add(t);
  }
  async load(t, e) {
    this._initialized || await this.init();
    const i = ar(t), r = se(t).map((o) => {
      if (typeof o != "string") {
        const l = this.resolver.getAlias(o);
        return l.some((h) => !this.resolver.hasKey(h)) && this.add(o), Array.isArray(l) ? l[0] : l;
      }
      return this.resolver.hasKey(o) || this.add({ alias: o, src: o }), o;
    }), a = this.resolver.resolve(r), n = await this._mapLoadToResolve(a, e);
    return i ? n[r[0]] : n;
  }
  /**
   * Registers a bundle of assets that can be loaded as a group. Bundles are useful for organizing
   * assets into logical groups, such as game levels or UI screens.
   * @param bundleId - Unique identifier for the bundle
   * @param assets - Assets to include in the bundle
   * @example
   * ```ts
   * // Add a bundle using array format
   * Assets.addBundle('animals', [
   *     { alias: 'bunny', src: 'bunny.png' },
   *     { alias: 'chicken', src: 'chicken.png' },
   *     { alias: 'thumper', src: 'thumper.png' },
   * ]);
   *
   * // Add a bundle using object format
   * Assets.addBundle('animals', {
   *     bunny: 'bunny.png',
   *     chicken: 'chicken.png',
   *     thumper: 'thumper.png',
   * });
   *
   * // Add a bundle with advanced options
   * Assets.addBundle('ui', [
   *     {
   *         alias: 'button',
   *         src: 'button.{webp,png}',
   *         data: { scaleMode: 'nearest' }
   *     },
   *     {
   *         alias: ['logo', 'brand'],  // Multiple aliases
   *         src: 'logo.svg',
   *         data: { resolution: 2 }
   *     }
   * ]);
   *
   * // Load the bundle
   * await Assets.loadBundle('animals');
   *
   * // Use the loaded assets
   * const bunny = Sprite.from('bunny');
   * const chicken = Sprite.from('chicken');
   * ```
   * @remarks
   * - Bundle IDs must be unique
   * - Assets in bundles are not loaded until `loadBundle` is called
   * - Bundles can be background loaded using `backgroundLoadBundle`
   * - Assets in bundles can be loaded individually using their aliases
   * @see {@link Assets.loadBundle} For loading bundles
   * @see {@link Assets.backgroundLoadBundle} For background loading bundles
   * @see {@link Assets.unloadBundle} For unloading bundles
   * @see {@link AssetsManifest} For manifest format details
   */
  addBundle(t, e) {
    this.resolver.addBundle(t, e);
  }
  /**
   * Loads a bundle or multiple bundles of assets. Bundles are collections of related assets
   * that can be loaded together.
   * @param bundleIds - Single bundle ID or array of bundle IDs to load
   * @param onProgress - Optional callback for load progress (0.0 to 1.0)
   * @returns Promise that resolves with the loaded bundle assets
   * @example
   * ```ts
   * // Define bundles in your manifest
   * const manifest = {
   *     bundles: [
   *         {
   *             name: 'load-screen',
   *             assets: [
   *                 {
   *                     alias: 'background',
   *                     src: 'sunset.png',
   *                 },
   *                 {
   *                     alias: 'bar',
   *                     src: 'load-bar.{png,webp}', // use an array of individual assets
   *                 },
   *             ],
   *         },
   *         {
   *             name: 'game-screen',
   *             assets: [
   *                 {
   *                     alias: 'character',
   *                     src: 'robot.png',
   *                 },
   *                 {
   *                     alias: 'enemy',
   *                     src: 'bad-guy.png',
   *                 },
   *             ],
   *         },
   *     ]
   * };
   *
   * // Initialize with manifest
   * await Assets.init({ manifest });
   *
   * // Or add bundles programmatically
   * Assets.addBundle('load-screen', [...]);
   * Assets.loadBundle('load-screen');
   *
   * // Load a single bundle
   * await Assets.loadBundle('load-screen');
   * const bg = Sprite.from('background'); // Uses alias from bundle
   *
   * // Load multiple bundles
   * await Assets.loadBundle([
   *     'load-screen',
   *     'game-screen'
   * ]);
   *
   * // Load with progress tracking
   * await Assets.loadBundle('game-screen', (progress) => {
   *     console.log(`Loading: ${Math.round(progress * 100)}%`);
   * });
   * ```
   * @remarks
   * - Bundle assets are cached automatically
   * - Bundles can be pre-loaded using `backgroundLoadBundle`
   * - Assets in bundles can be accessed by their aliases
   * - Progress callback receives values from 0.0 to 1.0
   * @throws {Error} If the bundle ID doesn't exist in the manifest
   * @see {@link Assets.addBundle} For adding bundles programmatically
   * @see {@link Assets.backgroundLoadBundle} For background loading bundles
   * @see {@link Assets.unloadBundle} For unloading bundles
   * @see {@link AssetsManifest} For manifest format details
   */
  async loadBundle(t, e) {
    this._initialized || await this.init();
    let i = !1;
    typeof t == "string" && (i = !0, t = [t]);
    const r = this.resolver.resolveBundle(t), a = {}, n = Object.keys(r);
    let o = 0;
    const l = [], h = () => {
      e?.(l.reduce((c, g) => c + g, 0) / o);
    }, u = n.map((c, g) => {
      const d = r[c], m = Object.values(d), _ = [...new Set(m.flat())].reduce((C, A) => C + (A.progressSize || 1), 0);
      return l.push(0), o += _, this._mapLoadToResolve(d, (C) => {
        l[g] = C * _, h();
      }).then((C) => {
        a[c] = C;
      });
    });
    return await Promise.all(u), i ? a[t[0]] : a;
  }
  /**
   * Initiates background loading of assets. This allows assets to be loaded passively while other operations
   * continue, making them instantly available when needed later.
   *
   * Background loading is useful for:
   * - Preloading game levels while in a menu
   * - Loading non-critical assets during gameplay
   * - Reducing visible loading screens
   * @param urls - Single URL/alias or array of URLs/aliases to load in the background
   * @example
   * ```ts
   * // Basic background loading
   * Assets.backgroundLoad('images/level2-assets.png');
   *
   * // Background load multiple assets
   * Assets.backgroundLoad([
   *     'images/sprite1.png',
   *     'images/sprite2.png',
   *     'images/background.png'
   * ]);
   *
   * // Later, when you need the assets
   * const textures = await Assets.load([
   *     'images/sprite1.png',
   *     'images/sprite2.png'
   * ]); // Resolves immediately if background loading completed
   * ```
   * @remarks
   * - Background loading happens one asset at a time to avoid blocking the main thread
   * - Loading can be interrupted safely by calling `Assets.load()`
   * - Assets are cached as they complete loading
   * - No progress tracking is available for background loading
   */
  async backgroundLoad(t) {
    this._initialized || await this.init(), typeof t == "string" && (t = [t]);
    const e = this.resolver.resolve(t);
    this._backgroundLoader.add(Object.values(e));
  }
  /**
   * Initiates background loading of asset bundles. Similar to backgroundLoad but works with
   * predefined bundles of assets.
   *
   * Perfect for:
   * - Preloading level bundles during gameplay
   * - Loading UI assets during splash screens
   * - Preparing assets for upcoming game states
   * @param bundleIds - Single bundle ID or array of bundle IDs to load in the background
   * @example
   * ```ts
   * // Define bundles in your manifest
   * await Assets.init({
   *     manifest: {
   *         bundles: [
   *             {
   *               name: 'home',
   *               assets: [
   *                 {
   *                     alias: 'background',
   *                     src: 'images/home-bg.png',
   *                 },
   *                 {
   *                     alias: 'logo',
   *                     src: 'images/logo.png',
   *                 }
   *              ]
   *            },
   *            {
   *             name: 'level-1',
   *             assets: [
   *                 {
   *                     alias: 'background',
   *                     src: 'images/level1/bg.png',
   *                 },
   *                 {
   *                     alias: 'sprites',
   *                     src: 'images/level1/sprites.json'
   *                 }
   *             ]
   *         }]
   *     }
   * });
   *
   * // Load the home screen assets right away
   * await Assets.loadBundle('home');
   * showHomeScreen();
   *
   * // Start background loading while showing home screen
   * Assets.backgroundLoadBundle('level-1');
   *
   * // When player starts level, load completes faster
   * await Assets.loadBundle('level-1');
   * hideHomeScreen();
   * startLevel();
   * ```
   * @remarks
   * - Bundle assets are loaded one at a time
   * - Loading can be interrupted safely by calling `Assets.loadBundle()`
   * - Assets are cached as they complete loading
   * - Requires bundles to be registered via manifest or `addBundle`
   * @see {@link Assets.addBundle} For adding bundles programmatically
   * @see {@link Assets.loadBundle} For immediate bundle loading
   * @see {@link AssetsManifest} For manifest format details
   */
  async backgroundLoadBundle(t) {
    this._initialized || await this.init(), typeof t == "string" && (t = [t]);
    const e = this.resolver.resolveBundle(t);
    Object.values(e).forEach((i) => {
      this._backgroundLoader.add(Object.values(i));
    });
  }
  /**
   * Only intended for development purposes.
   * This will wipe the resolver and caches.
   * You will need to reinitialize the Asset
   * @internal
   */
  reset() {
    this.resolver.reset(), this.loader.reset(), this.cache.reset(), this._initialized = !1;
  }
  get(t) {
    if (typeof t == "string")
      return tt.get(t);
    const e = {};
    for (let i = 0; i < t.length; i++)
      e[i] = tt.get(t[i]);
    return e;
  }
  /**
   * helper function to map resolved assets back to loaded assets
   * @param resolveResults - the resolve results from the resolver
   * @param progressOrLoadOptions - the progress callback or load options
   */
  async _mapLoadToResolve(t, e) {
    const i = [...new Set(Object.values(t))];
    this._backgroundLoader.active = !1;
    const r = await this.loader.load(i, e);
    this._backgroundLoader.active = !0;
    const a = {};
    return i.forEach((n) => {
      const o = r[n.src], l = [n.src];
      n.alias && l.push(...n.alias), l.forEach((h) => {
        a[h] = o;
      }), tt.set(l, o);
    }), a;
  }
  /**
   * Unloads assets and releases them from memory. This method ensures proper cleanup of
   * loaded assets when they're no longer needed.
   * @param urls - Single URL/alias or array of URLs/aliases to unload
   * @example
   * ```ts
   * // Unload a single asset
   * await Assets.unload('images/sprite.png');
   *
   * // Unload using an alias
   * await Assets.unload('hero'); // Unloads the asset registered with 'hero' alias
   *
   * // Unload multiple assets
   * await Assets.unload([
   *     'images/background.png',
   *     'images/character.png',
   *     'hero'
   * ]);
   *
   * // Unload and handle creation of new instances
   * await Assets.unload('hero');
   * const newHero = await Assets.load('hero'); // Will load fresh from source
   * ```
   * @remarks
   * > [!WARNING]
   * > Make sure assets aren't being used before unloading:
   * > - Remove sprites using the texture
   * > - Clear any references to the asset
   * > - Textures will be destroyed and can't be used after unloading
   * @throws {Error} If the asset is not found in cache
   */
  async unload(t) {
    this._initialized || await this.init();
    const e = se(t).map((r) => typeof r != "string" ? r.src : r), i = this.resolver.resolve(e);
    await this._unloadFromResolved(i);
  }
  /**
   * Unloads all assets in a bundle. Use this to free memory when a bundle's assets
   * are no longer needed, such as when switching game levels.
   * @param bundleIds - Single bundle ID or array of bundle IDs to unload
   * @example
   * ```ts
   * // Define and load a bundle
   * Assets.addBundle('level-1', {
   *     background: 'level1/bg.png',
   *     sprites: 'level1/sprites.json',
   *     music: 'level1/music.mp3'
   * });
   *
   * // Load the bundle
   * const level1 = await Assets.loadBundle('level-1');
   *
   * // Use the assets
   * const background = Sprite.from(level1.background);
   *
   * // When done with the level, unload everything
   * await Assets.unloadBundle('level-1');
   * // background sprite is now invalid!
   *
   * // Unload multiple bundles
   * await Assets.unloadBundle([
   *     'level-1',
   *     'level-2',
   *     'ui-elements'
   * ]);
   * ```
   * @remarks
   * > [!WARNING]
   * > - All assets in the bundle will be destroyed
   * > - Bundle needs to be reloaded to use assets again
   * > - Make sure no sprites or other objects are using the assets
   * @throws {Error} If the bundle is not found
   * @see {@link Assets.addBundle} For adding bundles
   * @see {@link Assets.loadBundle} For loading bundles
   */
  async unloadBundle(t) {
    this._initialized || await this.init(), t = se(t);
    const e = this.resolver.resolveBundle(t), i = Object.keys(e).map((r) => this._unloadFromResolved(e[r]));
    await Promise.all(i);
  }
  async _unloadFromResolved(t) {
    const e = Object.values(t);
    e.forEach((i) => {
      tt.remove(i.src);
    }), await this.loader.unload(e);
  }
  /**
   * Detects the supported formats for the browser, and returns an array of supported formats, respecting
   * the users preferred formats order.
   * @param options - the options to use when detecting formats
   * @param options.preferredFormats - the preferred formats to use
   * @param options.skipDetections - if we should skip the detections altogether
   * @param options.detections - the detections to use
   * @returns - the detected formats
   */
  async _detectFormats(t) {
    let e = [];
    t.preferredFormats && (e = Array.isArray(t.preferredFormats) ? t.preferredFormats : [t.preferredFormats]);
    for (const i of t.detections)
      t.skipDetections || await i.test() ? e = await i.add(e) : t.skipDetections || (e = await i.remove(e));
    return e = e.filter((i, r) => e.indexOf(i) === r), e;
  }
  /**
   * All the detection parsers currently added to the Assets class.
   * @advanced
   */
  get detections() {
    return this._detections;
  }
  /**
   * Sets global preferences for asset loading behavior. This method configures how assets
   * are loaded and processed across all parsers.
   * @param preferences - Asset loading preferences
   * @example
   * ```ts
   * // Basic preferences
   * Assets.setPreferences({
   *     crossOrigin: 'anonymous',
   *     parseAsGraphicsContext: false
   * });
   * ```
   * @remarks
   * Preferences are applied to all compatible parsers and affect future asset loading.
   * Common preferences include:
   * - `crossOrigin`: CORS setting for loaded assets
   * - `preferWorkers`: Whether to use web workers for loading textures
   * - `preferCreateImageBitmap`: Use `createImageBitmap` for texture creation. Turning this off will use the `Image` constructor instead.
   * @see {@link AssetsPreferences} For all available preferences
   */
  setPreferences(t) {
    this.loader.parsers.forEach((e) => {
      e.config && Object.keys(e.config).filter((i) => i in t).forEach((i) => {
        e.config[i] = t[i];
      });
    });
  }
}
const ie = new fn();
re.handleByList(L.LoadParser, ie.loader.parsers).handleByList(L.ResolveParser, ie.resolver.parsers).handleByList(L.CacheParser, ie.cache.parsers).handleByList(L.DetectionParser, ie.detections);
re.add(
  Ia,
  Fa,
  Aa,
  Ta,
  Ra,
  Va,
  La,
  Na,
  Ga,
  Ja,
  Qa,
  Mi,
  pn,
  Ba,
  Pa,
  cr,
  mn
);
const ki = {
  loader: L.LoadParser,
  resolver: L.ResolveParser,
  cache: L.CacheParser,
  detection: L.DetectionParser
};
re.handle(L.Asset, (s) => {
  const t = s.ref;
  Object.entries(ki).filter(([e]) => !!t[e]).forEach(([e, i]) => re.add(Object.assign(
    t[e],
    // Allow the function to optionally define it's own
    // ExtensionMetadata, the use cases here is priority for LoaderParsers
    { extension: t[e].extension ?? i }
  )));
}, (s) => {
  const t = s.ref;
  Object.keys(ki).filter((e) => !!t[e]).forEach((e) => re.remove(t[e]));
});
class _n {
  /**
   * @param options - Options for the transform.
   * @param options.matrix - The matrix to use.
   * @param options.observer - The observer to use.
   */
  constructor({ matrix: t, observer: e } = {}) {
    this.dirty = !0, this._matrix = t ?? new Ft(), this.observer = e, this.position = new ee(this, 0, 0), this.scale = new ee(this, 1, 1), this.pivot = new ee(this, 0, 0), this.skew = new ee(this, 0, 0), this._rotation = 0, this._cx = 1, this._sx = 0, this._cy = 0, this._sy = 1;
  }
  /**
   * The transformation matrix computed from the transform's properties.
   * Combines position, scale, rotation, skew, and pivot into a single matrix.
   * @example
   * ```ts
   * // Get current matrix
   * const matrix = transform.matrix;
   * console.log(matrix.toString());
   * ```
   * @readonly
   * @see {@link Matrix} For matrix operations
   * @see {@link Transform.setFromMatrix} For setting transform from matrix
   */
  get matrix() {
    const t = this._matrix;
    return this.dirty && (t.a = this._cx * this.scale.x, t.b = this._sx * this.scale.x, t.c = this._cy * this.scale.y, t.d = this._sy * this.scale.y, t.tx = this.position.x - (this.pivot.x * t.a + this.pivot.y * t.c), t.ty = this.position.y - (this.pivot.x * t.b + this.pivot.y * t.d), this.dirty = !1), t;
  }
  /**
   * Called when a value changes.
   * @param point
   * @internal
   */
  _onUpdate(t) {
    this.dirty = !0, t === this.skew && this.updateSkew(), this.observer?._onUpdate(this);
  }
  /** Called when the skew or the rotation changes. */
  updateSkew() {
    this._cx = Math.cos(this._rotation + this.skew.y), this._sx = Math.sin(this._rotation + this.skew.y), this._cy = -Math.sin(this._rotation - this.skew.x), this._sy = Math.cos(this._rotation - this.skew.x), this.dirty = !0;
  }
  toString() {
    return `[pixi.js/math:Transform position=(${this.position.x}, ${this.position.y}) rotation=${this.rotation} scale=(${this.scale.x}, ${this.scale.y}) skew=(${this.skew.x}, ${this.skew.y}) ]`;
  }
  /**
   * Decomposes a matrix and sets the transforms properties based on it.
   * @example
   * ```ts
   * // Basic matrix decomposition
   * const transform = new Transform();
   * const matrix = new Matrix()
   *     .translate(100, 100)
   *     .rotate(Math.PI / 4)
   *     .scale(2, 2);
   *
   * transform.setFromMatrix(matrix);
   * console.log(transform.position.x); // 100
   * console.log(transform.rotation); // ~0.785 (π/4)
   * ```
   * @param matrix - The matrix to decompose
   * @see {@link Matrix#decompose} For the decomposition logic
   * @see {@link Transform#matrix} For getting the current matrix
   */
  setFromMatrix(t) {
    t.decompose(this), this.dirty = !0;
  }
  /**
   * The rotation of the object in radians.
   * @example
   * ```ts
   * // Basic rotation
   * transform.rotation = Math.PI / 4; // 45 degrees
   *
   * // Rotate around pivot point
   * transform.pivot.set(50, 50);
   * transform.rotation = Math.PI; // 180 degrees around pivot
   *
   * // Animate rotation
   * app.ticker.add(() => {
   *     transform.rotation += 0.1;
   * });
   * ```
   * @see {@link Transform#pivot} For rotation point
   * @see {@link Transform#skew} For skew effects
   */
  get rotation() {
    return this._rotation;
  }
  set rotation(t) {
    this._rotation !== t && (this._rotation = t, this._onUpdate(this.skew));
  }
}
var yn = Object.defineProperty, xn = Object.defineProperties, Cn = Object.getOwnPropertyDescriptors, Ni = Object.getOwnPropertySymbols, vn = Object.prototype.hasOwnProperty, Mn = Object.prototype.propertyIsEnumerable, lt = Math.pow, ui = (s, t, e) => t in s ? yn(s, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : s[t] = e, ae = (s, t) => {
  for (var e in t || (t = {}))
    vn.call(t, e) && ui(s, e, t[e]);
  if (Ni)
    for (var e of Ni(t))
      Mn.call(t, e) && ui(s, e, t[e]);
  return s;
}, dr = (s, t) => xn(s, Cn(t)), p = (s, t, e) => ui(s, typeof t != "symbol" ? t + "" : t, e), V = (s, t, e) => new Promise((i, r) => {
  var a = (l) => {
    try {
      o(e.next(l));
    } catch (h) {
      r(h);
    }
  }, n = (l) => {
    try {
      o(e.throw(l));
    } catch (h) {
      r(h);
    }
  }, o = (l) => l.done ? i(l.value) : Promise.resolve(l.value).then(a, n);
  o((e = e.apply(s, t)).next());
});
const gr = class hi {
  /**
   * 引数付きコンストラクタ
   * @param iniitalCapacity 初期化後のキャパシティ。データサイズは_capacity * sizeof(T)
   * @param zeroClear trueなら初期化時に確保した領域を0で埋める
   */
  constructor(t = 0) {
    t < 1 ? (this._ptr = [], this._capacity = 0, this._size = 0) : (this._ptr = new Array(t), this._capacity = t, this._size = 0);
  }
  /**
   * インデックスで指定した要素を返す
   */
  at(t) {
    return this._ptr[t];
  }
  /**
   * 要素をセット
   * @param index 要素をセットするインデックス
   * @param value セットする要素
   */
  set(t, e) {
    this._ptr[t] = e;
  }
  /**
   * コンテナを取得する
   */
  get(t = 0) {
    const e = new Array();
    for (let i = t; i < this._size; i++)
      e.push(this._ptr[i]);
    return e;
  }
  /**
   * pushBack処理、コンテナに新たな要素を追加する
   * @param value PushBack処理で追加する値
   */
  pushBack(t) {
    this._size >= this._capacity && this.prepareCapacity(
      this._capacity == 0 ? hi.DefaultSize : this._capacity * 2
    ), this._ptr[this._size++] = t;
  }
  /**
   * コンテナの全要素を解放する
   */
  clear() {
    this._ptr.length = 0, this._size = 0;
  }
  /**
   * コンテナの要素数を返す
   * @return コンテナの要素数
   */
  getSize() {
    return this._size;
  }
  /**
   * コンテナの全要素に対して代入処理を行う
   * @param newSize 代入処理後のサイズ
   * @param value 要素に代入する値
   */
  assign(t, e) {
    this._size < t && this.prepareCapacity(t);
    for (let r = 0; r < t; r++)
      this._ptr[r] = e;
    this._size = t;
  }
  /**
   * サイズ変更
   */
  resize(t, e = null) {
    this.updateSize(t, e, !0);
  }
  /**
   * サイズ変更
   */
  updateSize(t, e = null, i = !0) {
    if (this._size < t)
      if (this.prepareCapacity(t), i)
        for (let a = this._size; a < t; a++)
          typeof e == "function" ? this._ptr[a] = JSON.parse(JSON.stringify(new e())) : this._ptr[a] = e;
      else
        for (let a = this._size; a < t; a++)
          this._ptr[a] = e;
    else {
      const a = this._size - t;
      this._ptr.splice(this._size - a, a);
    }
    this._size = t;
  }
  /**
   * コンテナにコンテナ要素を挿入する
   * @param position 挿入する位置
   * @param begin 挿入するコンテナの開始位置
   * @param end 挿入するコンテナの終端位置
   */
  insert(t, e, i) {
    let r = t._index;
    const a = e._index, n = i._index, o = n - a;
    this.prepareCapacity(this._size + o);
    const l = this._size - r;
    if (l > 0)
      for (let h = 0; h < l; h++)
        this._ptr.splice(r + h, 0, null);
    for (let h = a; h < n; h++, r++)
      this._ptr[r] = e._vector._ptr[h];
    this._size = this._size + o;
  }
  /**
   * コンテナからインデックスで指定した要素を削除する
   * @param index インデックス値
   * @return true 削除実行
   * @return false 削除範囲外
   */
  remove(t) {
    return t < 0 || this._size <= t ? !1 : (this._ptr.splice(t, 1), --this._size, !0);
  }
  /**
   * コンテナから要素を削除して他の要素をシフトする
   * @param ite 削除する要素
   */
  erase(t) {
    const e = t._index;
    return e < 0 || this._size <= e ? t : (this._ptr.splice(e, 1), --this._size, new Me(this, e));
  }
  /**
   * コンテナのキャパシティを確保する
   * @param newSize 新たなキャパシティ。引数の値が現在のサイズ未満の場合は何もしない.
   */
  prepareCapacity(t) {
    t > this._capacity && (this._capacity == 0 ? (this._ptr = new Array(t), this._capacity = t) : (this._ptr.length = t, this._capacity = t));
  }
  /**
   * コンテナの先頭要素を返す
   */
  begin() {
    return this._size == 0 ? this.end() : new Me(this, 0);
  }
  /**
   * コンテナの終端要素を返す
   */
  end() {
    return new Me(this, this._size);
  }
  getOffset(t) {
    const e = new hi();
    return e._ptr = this.get(t), e._size = this.get(t).length, e._capacity = this.get(t).length, e;
  }
  // コンテナ初期化のデフォルトサイズ
};
gr.DefaultSize = 10;
let S = gr, Me = class ci {
  /**
   * コンストラクタ
   */
  constructor(t, e) {
    this._vector = t ?? null, this._index = e ?? 0;
  }
  /**
   * 代入
   */
  set(t) {
    return this._index = t._index, this._vector = t._vector, this;
  }
  /**
   * 前置き++演算
   */
  preIncrement() {
    return ++this._index, this;
  }
  /**
   * 前置き--演算
   */
  preDecrement() {
    return --this._index, this;
  }
  /**
   * 後置き++演算子
   */
  increment() {
    return new ci(this._vector, this._index++);
  }
  /**
   * 後置き--演算子
   */
  decrement() {
    return new ci(this._vector, this._index--);
  }
  /**
   * ptr
   */
  ptr() {
    return this._vector._ptr[this._index];
  }
  /**
   * =演算子のオーバーロード
   */
  substitution(t) {
    return this._index = t._index, this._vector = t._vector, this;
  }
  /**
   * !=演算子のオーバーロード
   */
  notEqual(t) {
    return this._index != t._index || this._vector != t._vector;
  }
  // コンテナ
};
var Ui;
((s) => {
  s.csmVector = S, s.iterator = Me;
})(Ui || (Ui = {}));
class rt {
  /**
   * 文字列を後方に追加する
   *
   * @param c 追加する文字列
   * @return 更新された文字列
   */
  append(t, e) {
    return this.s += e !== void 0 ? t.substr(0, e) : t, this;
  }
  /**
   * 文字サイズを拡張して文字を埋める
   * @param length    拡張する文字数
   * @param v         埋める文字
   * @return 更新された文字列
   */
  expansion(t, e) {
    for (let i = 0; i < t; i++)
      this.append(e);
    return this;
  }
  /**
   * 文字列の長さをバイト数で取得する
   */
  getBytes() {
    return encodeURIComponent(this.s).replace(/%../g, "x").length;
  }
  /**
   * 文字列の長さを返す
   */
  getLength() {
    return this.s.length;
  }
  /**
   * 文字列比較 <
   * @param s 比較する文字列
   * @return true:    比較する文字列より小さい
   * @return false:   比較する文字列より大きい
   */
  isLess(t) {
    return this.s < t.s;
  }
  /**
   * 文字列比較 >
   * @param s 比較する文字列
   * @return true:    比較する文字列より大きい
   * @return false:   比較する文字列より小さい
   */
  isGreat(t) {
    return this.s > t.s;
  }
  /**
   * 文字列比較 ==
   * @param s 比較する文字列
   * @return true:    比較する文字列と等しい
   * @return false:   比較する文字列と異なる
   */
  isEqual(t) {
    return this.s == t;
  }
  /**
   * 文字列が空かどうか
   * @return true: 空の文字列
   * @return false: 値が設定されている
   */
  isEmpty() {
    return this.s.length == 0;
  }
  /**
   * 引数付きコンストラクタ
   */
  constructor(t) {
    this.s = t;
  }
}
var zi;
((s) => {
  s.csmString = rt;
})(zi || (zi = {}));
class Nt {
  /**
   * 内部で使用するCubismIdクラス生成メソッド
   *
   * @param id ID文字列
   * @returns CubismId
   * @note 指定したID文字列からCubismIdを取得する際は
   *       CubismIdManager().getId(id)を使用してください
   */
  static createIdInternal(t) {
    return new Nt(t);
  }
  /**
   * ID名を取得する
   */
  getString() {
    return this._id;
  }
  /**
   * idを比較
   * @param c 比較するid
   * @return 同じならばtrue,異なっていればfalseを返す
   */
  isEqual(t) {
    return typeof t == "string" ? this._id.isEqual(t) : t instanceof rt ? this._id.isEqual(t.s) : t instanceof Nt ? this._id.isEqual(t._id.s) : !1;
  }
  /**
   * idを比較
   * @param c 比較するid
   * @return 同じならばtrue,異なっていればfalseを返す
   */
  isNotEqual(t) {
    return typeof t == "string" ? !this._id.isEqual(t) : t instanceof rt ? !this._id.isEqual(t.s) : t instanceof Nt ? !this._id.isEqual(t._id.s) : !1;
  }
  /**
   * プライベートコンストラクタ
   *
   * @note ユーザーによる生成は許可しません
   */
  constructor(t) {
    if (typeof t == "string") {
      this._id = new rt(t);
      return;
    }
    this._id = t;
  }
  // ID名
}
var Gi;
((s) => {
  s.CubismId = Nt;
})(Gi || (Gi = {}));
class pr {
  /**
   * コンストラクタ
   */
  constructor() {
    this._ids = new S();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    for (let t = 0; t < this._ids.getSize(); ++t)
      this._ids.set(t, void 0);
    this._ids = null;
  }
  /**
   * ID名をリストから登録
   *
   * @param ids ID名リスト
   * @param count IDの個数
   */
  registerIds(t) {
    for (let e = 0; e < t.length; e++)
      this.registerId(t[e]);
  }
  /**
   * ID名を登録
   *
   * @param id ID名
   */
  registerId(t) {
    let e = null;
    if (typeof t == "string") {
      if ((e = this.findId(t)) != null)
        return e;
      e = Nt.createIdInternal(t), this._ids.pushBack(e);
    } else
      return this.registerId(t.s);
    return e;
  }
  /**
   * ID名からIDを取得する
   *
   * @param id ID名
   */
  getId(t) {
    return this.registerId(t);
  }
  /**
   * ID名からIDの確認
   *
   * @return true 存在する
   * @return false 存在しない
   */
  isExist(t) {
    return typeof t == "string" ? this.findId(t) != null : this.isExist(t.s);
  }
  /**
   * ID名からIDを検索する。
   *
   * @param id ID名
   * @return 登録されているID。なければNULL。
   */
  findId(t) {
    for (let e = 0; e < this._ids.getSize(); ++e)
      if (this._ids.at(e).getString().isEqual(t))
        return this._ids.at(e);
    return null;
  }
  // 登録されているIDのリスト
}
var ji;
((s) => {
  s.CubismIdManager = pr;
})(ji || (ji = {}));
class q {
  /**
   * コンストラクタ
   */
  constructor() {
    this._tr = new Float32Array(16), this.loadIdentity();
  }
  /**
   * 受け取った２つの行列の乗算を行う。
   *
   * @param a 行列a
   * @param b 行列b
   * @return 乗算結果の行列
   */
  static multiply(t, e, i) {
    const r = new Float32Array([
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ]), a = 4;
    for (let n = 0; n < a; ++n)
      for (let o = 0; o < a; ++o)
        for (let l = 0; l < a; ++l)
          r[o + n * 4] += t[l + n * 4] * e[o + l * 4];
    for (let n = 0; n < 16; ++n)
      i[n] = r[n];
  }
  /**
   * 単位行列に初期化する
   */
  loadIdentity() {
    const t = new Float32Array([
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1
    ]);
    this.setMatrix(t);
  }
  /**
   * 行列を設定
   *
   * @param tr 16個の浮動小数点数で表される4x4の行列
   */
  setMatrix(t) {
    for (let e = 0; e < 16; ++e)
      this._tr[e] = t[e];
  }
  /**
   * 行列を浮動小数点数の配列で取得
   *
   * @return 16個の浮動小数点数で表される4x4の行列
   */
  getArray() {
    return this._tr;
  }
  /**
   * X軸の拡大率を取得
   * @return X軸の拡大率
   */
  getScaleX() {
    return this._tr[0];
  }
  /**
   * Y軸の拡大率を取得する
   *
   * @return Y軸の拡大率
   */
  getScaleY() {
    return this._tr[5];
  }
  /**
   * X軸の移動量を取得
   * @return X軸の移動量
   */
  getTranslateX() {
    return this._tr[12];
  }
  /**
   * Y軸の移動量を取得
   * @return Y軸の移動量
   */
  getTranslateY() {
    return this._tr[13];
  }
  /**
   * X軸の値を現在の行列で計算
   *
   * @param src X軸の値
   * @return 現在の行列で計算されたX軸の値
   */
  transformX(t) {
    return this._tr[0] * t + this._tr[12];
  }
  /**
   * Y軸の値を現在の行列で計算
   *
   * @param src Y軸の値
   * @return 現在の行列で計算されたY軸の値
   */
  transformY(t) {
    return this._tr[5] * t + this._tr[13];
  }
  /**
   * X軸の値を現在の行列で逆計算
   */
  invertTransformX(t) {
    return (t - this._tr[12]) / this._tr[0];
  }
  /**
   * Y軸の値を現在の行列で逆計算
   */
  invertTransformY(t) {
    return (t - this._tr[13]) / this._tr[5];
  }
  /**
   * 現在の行列の位置を起点にして移動
   *
   * 現在の行列の位置を起点にして相対的に移動する。
   *
   * @param x X軸の移動量
   * @param y Y軸の移動量
   */
  translateRelative(t, e) {
    const i = new Float32Array([
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      t,
      e,
      0,
      1
    ]);
    q.multiply(i, this._tr, this._tr);
  }
  /**
   * 現在の行列の位置を移動
   *
   * 現在の行列の位置を指定した位置へ移動する
   *
   * @param x X軸の移動量
   * @param y y軸の移動量
   */
  translate(t, e) {
    this._tr[12] = t, this._tr[13] = e;
  }
  /**
   * 現在の行列のX軸の位置を指定した位置へ移動する
   *
   * @param x X軸の移動量
   */
  translateX(t) {
    this._tr[12] = t;
  }
  /**
   * 現在の行列のY軸の位置を指定した位置へ移動する
   *
   * @param y Y軸の移動量
   */
  translateY(t) {
    this._tr[13] = t;
  }
  /**
   * 現在の行列の拡大率を相対的に設定する
   *
   * @param x X軸の拡大率
   * @param y Y軸の拡大率
   */
  scaleRelative(t, e) {
    const i = new Float32Array([
      t,
      0,
      0,
      0,
      0,
      e,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1
    ]);
    q.multiply(i, this._tr, this._tr);
  }
  /**
   * 現在の行列の拡大率を指定した倍率に設定する
   *
   * @param x X軸の拡大率
   * @param y Y軸の拡大率
   */
  scale(t, e) {
    this._tr[0] = t, this._tr[5] = e;
  }
  /**
   * 引数で与えられた行列にこの行列を乗算する。
   * (引数で与えられた行列) * (この行列)
   *
   * @note 関数名と実際の計算内容に乖離があるため、今後計算順が修正される可能性があります。
   * @param m 行列
   */
  multiplyByMatrix(t) {
    q.multiply(t.getArray(), this._tr, this._tr);
  }
  /**
   * オブジェクトのコピーを生成する
   */
  clone() {
    const t = new q();
    for (let e = 0; e < this._tr.length; e++)
      t._tr[e] = this._tr[e];
    return t;
  }
  // 4x4行列データ
}
var Hi;
((s) => {
  s.CubismMatrix44 = q;
})(Hi || (Hi = {}));
class Be {
  /**
   * コンストラクタ
   * @param x 左端X座標
   * @param y 上端Y座標
   * @param w 幅
   * @param h 高さ
   */
  constructor(t, e, i, r) {
    this.x = t, this.y = e, this.width = i, this.height = r;
  }
  /**
   * 矩形中央のX座標を取得する
   */
  getCenterX() {
    return this.x + 0.5 * this.width;
  }
  /**
   * 矩形中央のY座標を取得する
   */
  getCenterY() {
    return this.y + 0.5 * this.height;
  }
  /**
   * 右側のX座標を取得する
   */
  getRight() {
    return this.x + this.width;
  }
  /**
   * 下端のY座標を取得する
   */
  getBottom() {
    return this.y + this.height;
  }
  /**
   * 矩形に値をセットする
   * @param r 矩形のインスタンス
   */
  setRect(t) {
    this.x = t.x, this.y = t.y, this.width = t.width, this.height = t.height;
  }
  /**
   * 矩形中央を軸にして縦横を拡縮する
   * @param w 幅方向に拡縮する量
   * @param h 高さ方向に拡縮する量
   */
  expand(t, e) {
    this.x -= t, this.y -= e, this.width += t * 2, this.height += e * 2;
  }
  // 高さ
}
var Xi;
((s) => {
  s.csmRect = Be;
})(Xi || (Xi = {}));
class De {
  /**
   * レンダラのインスタンスを生成して取得する
   *
   * @return レンダラのインスタンス
   */
  static create() {
    return null;
  }
  /**
   * レンダラのインスタンスを解放する
   */
  static delete(t) {
  }
  /**
   * レンダラの初期化処理を実行する
   * 引数に渡したモデルからレンダラの初期化処理に必要な情報を取り出すことができる
   * @param model モデルのインスタンス
   */
  initialize(t) {
    this._model = t;
  }
  /**
   * モデルを描画する
   */
  drawModel() {
    this.getModel() != null && (this.saveProfile(), this.doDrawModel(), this.restoreProfile());
  }
  /**
   * Model-View-Projection 行列をセットする
   * 配列は複製されるので、元の配列は外で破棄して良い
   * @param matrix44 Model-View-Projection 行列
   */
  setMvpMatrix(t) {
    this._mvpMatrix4x4.setMatrix(t.getArray());
  }
  /**
   * Model-View-Projection 行列を取得する
   * @return Model-View-Projection 行列
   */
  getMvpMatrix() {
    return this._mvpMatrix4x4;
  }
  /**
   * モデルの色をセットする
   * 各色0.0~1.0の間で指定する（1.0が標準の状態）
   * @param red 赤チャンネルの値
   * @param green 緑チャンネルの値
   * @param blue 青チャンネルの値
   * @param alpha αチャンネルの値
   */
  setModelColor(t, e, i, r) {
    t < 0 ? t = 0 : t > 1 && (t = 1), e < 0 ? e = 0 : e > 1 && (e = 1), i < 0 ? i = 0 : i > 1 && (i = 1), r < 0 ? r = 0 : r > 1 && (r = 1), this._modelColor.r = t, this._modelColor.g = e, this._modelColor.b = i, this._modelColor.a = r;
  }
  /**
   * モデルの色を取得する
   * 各色0.0~1.0の間で指定する(1.0が標準の状態)
   *
   * @return RGBAのカラー情報
   */
  getModelColor() {
    return JSON.parse(JSON.stringify(this._modelColor));
  }
  /**
   * 透明度を考慮したモデルの色を計算する。
   *
   * @param opacity 透明度
   *
   * @return RGBAのカラー情報
   */
  getModelColorWithOpacity(t) {
    const e = this.getModelColor();
    return e.a *= t, this.isPremultipliedAlpha() && (e.r *= e.a, e.g *= e.a, e.b *= e.a), e;
  }
  /**
   * 乗算済みαの有効・無効をセットする
   * 有効にするならtrue、無効にするならfalseをセットする
   */
  setIsPremultipliedAlpha(t) {
    this._isPremultipliedAlpha = t;
  }
  /**
   * 乗算済みαの有効・無効を取得する
   * @return true 乗算済みのα有効
   * @return false 乗算済みのα無効
   */
  isPremultipliedAlpha() {
    return this._isPremultipliedAlpha;
  }
  /**
   * カリング（片面描画）の有効・無効をセットする。
   * 有効にするならtrue、無効にするならfalseをセットする
   */
  setIsCulling(t) {
    this._isCulling = t;
  }
  /**
   * カリング（片面描画）の有効・無効を取得する。
   * @return true カリング有効
   * @return false カリング無効
   */
  isCulling() {
    return this._isCulling;
  }
  /**
   * テクスチャの異方性フィルタリングのパラメータをセットする
   * パラメータ値の影響度はレンダラの実装に依存する
   * @param n パラメータの値
   */
  setAnisotropy(t) {
    this._anisotropy = t;
  }
  /**
   * テクスチャの異方性フィルタリングのパラメータをセットする
   * @return 異方性フィルタリングのパラメータ
   */
  getAnisotropy() {
    return this._anisotropy;
  }
  /**
   * レンダリングするモデルを取得する
   * @return レンダリングするモデル
   */
  getModel() {
    return this._model;
  }
  /**
   * マスク描画の方式を変更する。
   * falseの場合、マスクを1枚のテクスチャに分割してレンダリングする（デフォルト）
   * 高速だが、マスク個数の上限が36に限定され、質も荒くなる
   * trueの場合、パーツ描画の前にその都度必要なマスクを描き直す
   * レンダリング品質は高いが描画処理負荷は増す
   * @param high 高精細マスクに切り替えるか？
   */
  useHighPrecisionMask(t) {
    this._useHighPrecisionMask = t;
  }
  /**
   * マスクの描画方式を取得する
   * @return true 高精細方式
   * @return false デフォルト
   */
  isUsingHighPrecisionMask() {
    return this._useHighPrecisionMask;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._isCulling = !1, this._isPremultipliedAlpha = !1, this._anisotropy = 0, this._model = null, this._modelColor = new H(), this._useHighPrecisionMask = !1, this._mvpMatrix4x4 = new q(), this._mvpMatrix4x4.loadIdentity();
  }
  // falseの場合、マスクを纏めて描画する trueの場合、マスクはパーツ描画ごとに書き直す
}
var St = /* @__PURE__ */ ((s) => (s[s.CubismBlendMode_Normal = 0] = "CubismBlendMode_Normal", s[s.CubismBlendMode_Additive = 1] = "CubismBlendMode_Additive", s[s.CubismBlendMode_Multiplicative = 2] = "CubismBlendMode_Multiplicative", s))(St || {});
class H {
  /**
   * コンストラクタ
   */
  constructor(t = 1, e = 1, i = 1, r = 1) {
    this.r = t, this.g = e, this.b = i, this.a = r;
  }
  // αチャンネル
}
class Sn {
  /**
   * 引数付きコンストラクタ
   */
  constructor(t, e) {
    this._clippingIdList = t, this._clippingIdCount = e, this._allClippedDrawRect = new Be(), this._layoutBounds = new Be(), this._clippedDrawableIndexList = [], this._matrixForMask = new q(), this._matrixForDraw = new q(), this._bufferIndex = 0;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._layoutBounds != null && (this._layoutBounds = null), this._allClippedDrawRect != null && (this._allClippedDrawRect = null), this._clippedDrawableIndexList != null && (this._clippedDrawableIndexList = null);
  }
  /**
   * このマスクにクリップされる描画オブジェクトを追加する
   *
   * @param drawableIndex クリッピング対象に追加する描画オブジェクトのインデックス
   */
  addClippedDrawable(t) {
    this._clippedDrawableIndexList.push(t);
  }
  // このマスクが割り当てられるレンダーテクスチャ（フレームバッファ）やカラーバッファのインデックス
}
var Wi;
((s) => {
  s.CubismBlendMode = St, s.CubismRenderer = De, s.CubismTextureColor = H;
})(Wi || (Wi = {}));
const mr = 0, bn = 1, Pn = 2, Bn = 3, wn = 4, In = 5, An = mr, Fn = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  CSM_LOG_LEVEL: An,
  CSM_LOG_LEVEL_DEBUG: bn,
  CSM_LOG_LEVEL_ERROR: wn,
  CSM_LOG_LEVEL_INFO: Pn,
  CSM_LOG_LEVEL_OFF: In,
  CSM_LOG_LEVEL_VERBOSE: mr,
  CSM_LOG_LEVEL_WARNING: Bn
}, Symbol.toStringTag, { value: "Module" })), En = (s, t, e) => {
  Si.print(s, "[CSM]" + t, e);
}, he = (s, t, e) => {
  En(s, t + `
`, e);
}, j = (s) => {
  console.assert(s);
};
let ne, Bt, E, X;
ne = (s, ...t) => {
  he(wt.LogLevel_Debug, "[D]" + s, t);
}, Bt = (s, ...t) => {
  he(wt.LogLevel_Info, "[I]" + s, t);
}, E = (s, ...t) => {
  he(wt.LogLevel_Warning, "[W]" + s, t);
}, X = (s, ...t) => {
  he(wt.LogLevel_Error, "[E]" + s, t);
};
class Si {
  /**
   * ログを出力する。第一引数にログレベルを設定する。
   * CubismFramework.initialize()時にオプションで設定されたログ出力レベルを下回る場合はログに出さない。
   *
   * @param logLevel ログレベルの設定
   * @param format 書式付き文字列
   * @param args 可変長引数
   */
  static print(t, e, i) {
    if (t < R.getLoggingLevel())
      return;
    const r = R.coreLogFunction;
    if (!r) return;
    const a = e.replace(/\{(\d+)\}/g, (n, o) => i[o]);
    r(a);
  }
  /**
   * データから指定した長さだけダンプ出力する。
   * CubismFramework.initialize()時にオプションで設定されたログ出力レベルを下回る場合はログに出さない。
   *
   * @param logLevel ログレベルの設定
   * @param data ダンプするデータ
   * @param length ダンプする長さ
   */
  static dumpBytes(t, e, i) {
    for (let r = 0; r < i; r++)
      r % 16 == 0 && r > 0 ? this.print(t, `
`) : r % 8 == 0 && r > 0 && this.print(t, "  "), this.print(t, "{0} ", [e[r] & 255]);
    this.print(t, `
`);
  }
  /**
   * private コンストラクタ
   */
  constructor() {
  }
}
var $i;
((s) => {
  s.CubismDebug = Si;
})($i || ($i = {}));
class fr {
  /**
   * コンストラクタ
   * @param key Keyとしてセットする値
   * @param value Valueとしてセットする値
   */
  constructor(t, e) {
    this.first = t ?? null, this.second = e ?? null;
  }
  // valueとして用いる変数
}
const _r = class di {
  /**
   * 引数付きコンストラクタ
   * @param size 初期化時点で確保するサイズ
   */
  constructor(t) {
    t != null ? t < 1 ? (this._keyValues = [], this._dummyValue = null, this._size = 0) : (this._keyValues = new Array(t), this._size = t) : (this._keyValues = [], this._dummyValue = null, this._size = 0);
  }
  /**
   * デストラクタ
   */
  release() {
    this.clear();
  }
  /**
   * キーを追加する
   * @param key 新たに追加するキー
   */
  appendKey(t) {
    let e = -1;
    for (let i = 0; i < this._size; i++)
      if (this._keyValues[i].first == t) {
        e = i;
        break;
      }
    if (e != -1) {
      E("The key `{0}` is already append.", t);
      return;
    }
    this.prepareCapacity(this._size + 1, !1), this._keyValues[this._size] = new fr(t), this._size += 1;
  }
  /**
   * 添字演算子[key]のオーバーロード(get)
   * @param key 添字から特定されるValue値
   */
  getValue(t) {
    let e = -1;
    for (let i = 0; i < this._size; i++)
      if (this._keyValues[i].first == t) {
        e = i;
        break;
      }
    return e >= 0 ? this._keyValues[e].second : (this.appendKey(t), this._keyValues[this._size - 1].second);
  }
  /**
   * 添字演算子[key]のオーバーロード(set)
   * @param key 添字から特定されるValue値
   * @param value 代入するValue値
   */
  setValue(t, e) {
    let i = -1;
    for (let r = 0; r < this._size; r++)
      if (this._keyValues[r].first == t) {
        i = r;
        break;
      }
    i >= 0 ? this._keyValues[i].second = e : (this.appendKey(t), this._keyValues[this._size - 1].second = e);
  }
  /**
   * 引数で渡したKeyを持つ要素が存在するか
   * @param key 存在を確認するkey
   * @return true 引数で渡したkeyを持つ要素が存在する
   * @return false 引数で渡したkeyを持つ要素が存在しない
   */
  isExist(t) {
    for (let e = 0; e < this._size; e++)
      if (this._keyValues[e].first == t)
        return !0;
    return !1;
  }
  /**
   * keyValueのポインタを全て解放する
   */
  clear() {
    this._keyValues = void 0, this._keyValues = null, this._keyValues = [], this._size = 0;
  }
  /**
   * コンテナのサイズを取得する
   *
   * @return コンテナのサイズ
   */
  getSize() {
    return this._size;
  }
  /**
   * コンテナのキャパシティを確保する
   * @param newSize 新たなキャパシティ。引数の値が現在のサイズ未満の場合は何もしない。
   * @param fitToSize trueなら指定したサイズに合わせる。falseならサイズを2倍確保しておく。
   */
  prepareCapacity(t, e) {
    t > this._keyValues.length && (this._keyValues.length == 0 ? (!e && t < di.DefaultSize && (t = di.DefaultSize), this._keyValues.length = t) : (!e && t < this._keyValues.length * 2 && (t = this._keyValues.length * 2), this._keyValues.length = t));
  }
  /**
   * コンテナの先頭要素を返す
   */
  begin() {
    return new At(this, 0);
  }
  /**
   * コンテナの終端要素を返す
   */
  end() {
    return new At(
      this,
      this._size
    );
  }
  /**
   * コンテナから要素を削除する
   *
   * @param ite 削除する要素
   */
  erase(t) {
    const e = t._index;
    return e < 0 || this._size <= e ? t : (this._keyValues.splice(e, 1), --this._size, new At(
      this,
      e
    ));
  }
  /**
   * コンテナの値を32ビット符号付き整数型でダンプする
   */
  dumpAsInt() {
    for (let t = 0; t < this._size; t++)
      ne("{0} ,", this._keyValues[t]), ne(`
`);
  }
  // コンテナの要素数
};
_r.DefaultSize = 10;
let ft = _r;
class At {
  /**
   * コンストラクタ
   */
  constructor(t, e) {
    this._map = t ?? new ft(), this._index = e ?? 0;
  }
  /**
   * =演算子のオーバーロード
   */
  set(t) {
    return this._index = t._index, this._map = t._map, this;
  }
  /**
   * 前置き++演算子のオーバーロード
   */
  preIncrement() {
    return ++this._index, this;
  }
  /**
   * 前置き--演算子のオーバーロード
   */
  preDecrement() {
    return --this._index, this;
  }
  /**
   * 後置き++演算子のオーバーロード
   */
  increment() {
    return new At(this._map, this._index++);
  }
  /**
   * 後置き--演算子のオーバーロード
   */
  decrement() {
    const t = new At(this._map, this._index);
    return this._map = t._map, this._index = t._index, this;
  }
  /**
   * *演算子のオーバーロード
   */
  ptr() {
    return this._map._keyValues[this._index];
  }
  /**
   * !=演算
   */
  notEqual(t) {
    return this._index != t._index || this._map != t._map;
  }
  // コンテナ
}
var Yi;
((s) => {
  s.csmMap = ft, s.csmPair = fr, s.iterator = At;
})(Yi || (Yi = {}));
class we {
  static parseJsonObject(t, e) {
    return Object.keys(t).forEach((i) => {
      if (typeof t[i] == "boolean") {
        const r = !!t[i];
        e.put(i, new st(r));
      } else if (typeof t[i] == "string") {
        const r = String(t[i]);
        e.put(i, new Ht(r));
      } else if (typeof t[i] == "number") {
        const r = Number(t[i]);
        e.put(i, new Ae(r));
      } else t[i] instanceof Array ? e.put(
        i,
        we.parseJsonArray(t[i])
      ) : t[i] instanceof Object ? e.put(
        i,
        we.parseJsonObject(t[i], new zt())
      ) : t[i] == null ? e.put(i, new Ut()) : e.put(i, t[i]);
    }), e;
  }
  static parseJsonArray(t) {
    const e = new bi();
    return Object.keys(t).forEach((i) => {
      if (typeof Number(i) == "number")
        if (typeof t[i] == "boolean") {
          const a = !!t[i];
          e.add(new st(a));
        } else if (typeof t[i] == "string") {
          const a = String(t[i]);
          e.add(new Ht(a));
        } else if (typeof t[i] == "number") {
          const a = Number(t[i]);
          e.add(new Ae(a));
        } else t[i] instanceof Array ? e.add(this.parseJsonArray(t[i])) : t[i] instanceof Object ? e.add(this.parseJsonObject(t[i], new zt())) : t[i] == null ? e.add(new Ut()) : e.add(t[i]);
      else if (t[i] instanceof Array)
        e.add(this.parseJsonArray(t[i]));
      else if (t[i] instanceof Object)
        e.add(this.parseJsonObject(t[i], new zt()));
      else if (t[i] == null)
        e.add(new Ut());
      else {
        const a = Array(t[i]);
        for (let n = 0; n < a.length; n++)
          e.add(a[n]);
      }
    }), e;
  }
}
const Ie = "Error: type mismatch", Rn = "Error: index out of bounds";
let k = class nt {
  /**
   * コンストラクタ
   */
  constructor() {
  }
  /**
   * 要素を文字列型で返す(string)
   */
  getRawString(t, e) {
    return this.getString(t, e);
  }
  /**
   * 要素を数値型で返す(number)
   */
  toInt(t = 0) {
    return t;
  }
  /**
   * 要素を数値型で返す(number)
   */
  toFloat(t = 0) {
    return t;
  }
  /**
   * 要素を真偽値で返す(boolean)
   */
  toBoolean(t = !1) {
    return t;
  }
  /**
   * サイズを返す
   */
  getSize() {
    return 0;
  }
  /**
   * 要素を配列で返す(Value[])
   */
  getArray(t = null) {
    return t;
  }
  /**
   * 要素をコンテナで返す(array)
   */
  getVector(t = new S()) {
    return t;
  }
  /**
   * 要素をマップで返す(csmMap<csmString, Value>)
   */
  getMap(t) {
    return t;
  }
  /**
   * 添字演算子[index]
   */
  getValueByIndex(t) {
    return nt.errorValue.setErrorNotForClientCall(
      Ie
    );
  }
  /**
   * 添字演算子[string | csmString]
   */
  getValueByString(t) {
    return nt.nullValue.setErrorNotForClientCall(
      Ie
    );
  }
  /**
   * マップのキー一覧をコンテナで返す
   *
   * @return マップのキーの一覧
   */
  getKeys() {
    return nt.dummyKeys;
  }
  /**
   * Valueの種類がエラー値ならtrue
   */
  isError() {
    return !1;
  }
  /**
   * Valueの種類がnullならtrue
   */
  isNull() {
    return !1;
  }
  /**
   * Valueの種類が真偽値ならtrue
   */
  isBool() {
    return !1;
  }
  /**
   * Valueの種類が数値型ならtrue
   */
  isFloat() {
    return !1;
  }
  /**
   * Valueの種類が文字列ならtrue
   */
  isString() {
    return !1;
  }
  /**
   * Valueの種類が配列ならtrue
   */
  isArray() {
    return !1;
  }
  /**
   * Valueの種類がマップ型ならtrue
   */
  isMap() {
    return !1;
  }
  equals(t) {
    return !1;
  }
  /**
   * Valueの値が静的ならtrue、静的なら解放しない
   */
  isStatic() {
    return !1;
  }
  /**
   * Valueにエラー値をセットする
   */
  setErrorNotForClientCall(t) {
    return oe.errorValue;
  }
  /**
   * 初期化用メソッド
   */
  static staticInitializeNotForClientCall() {
    st.trueValue = new st(!0), st.falseValue = new st(!1), nt.errorValue = new oe("ERROR", !0), nt.nullValue = new Ut(), nt.dummyKeys = new S();
  }
  /**
   * リリース用メソッド
   */
  static staticReleaseNotForClientCall() {
    st.trueValue = null, st.falseValue = null, nt.errorValue = null, nt.nullValue = null, nt.dummyKeys = null;
  }
  // 明示的に連想配列をany型で指定
};
class U {
  /**
   * コンストラクタ
   */
  constructor(t, e) {
    this._parseCallback = we.parseJsonObject, this._error = null, this._lineCount = 0, this._root = null, t != null && this.parseBytes(t, e, this._parseCallback);
  }
  /**
   * バイトデータから直接ロードしてパースする
   *
   * @param buffer バッファ
   * @param size バッファサイズ
   * @return CubismJsonクラスのインスタンス。失敗したらNULL
   */
  static create(t, e) {
    const i = new U();
    return i.parseBytes(
      t,
      e,
      i._parseCallback
    ) ? i : (U.delete(i), null);
  }
  /**
   * パースしたJSONオブジェクトの解放処理
   *
   * @param instance CubismJsonクラスのインスタンス
   */
  static delete(t) {
  }
  /**
   * パースしたJSONのルート要素を返す
   */
  getRoot() {
    return this._root;
  }
  /**
   *  UnicodeのバイナリをStringに変換
   *
   * @param buffer 変換するバイナリデータ
   * @return 変換後の文字列
   */
  static arrayBufferToString(t) {
    const e = new Uint8Array(t);
    let i = "";
    for (let r = 0, a = e.length; r < a; ++r)
      i += "%" + this.pad(e[r].toString(16));
    return i = decodeURIComponent(i), i;
  }
  /**
   * エンコード、パディング
   */
  static pad(t) {
    return t.length < 2 ? "0" + t : t;
  }
  /**
   * JSONのパースを実行する
   * @param buffer    パース対象のデータバイト
   * @param size      データバイトのサイズ
   * return true : 成功
   * return false: 失敗
   */
  parseBytes(t, e, i) {
    const r = new Array(1), a = U.arrayBufferToString(t);
    if (i == null ? this._root = this.parseValue(a, e, 0, r) : this._root = i(JSON.parse(a), new zt()), this._error) {
      let n = "\0";
      return n = "Json parse error : @line " + (this._lineCount + 1) + `
`, this._root = new Ht(n), Bt("{0}", this._root.getRawString()), !1;
    } else if (this._root == null)
      return this._root = new oe(new rt(this._error), !1), !1;
    return !0;
  }
  /**
   * パース時のエラー値を返す
   */
  getParseError() {
    return this._error;
  }
  /**
   * ルート要素の次の要素がファイルの終端だったらtrueを返す
   */
  checkEndOfFile() {
    return this._root.getArray()[1].equals("EOF");
  }
  /**
   * JSONエレメントからValue(float,String,Value*,Array,null,true,false)をパースする
   * エレメントの書式に応じて内部でParseString(), ParseObject(), ParseArray()を呼ぶ
   *
   * @param   buffer      JSONエレメントのバッファ
   * @param   length      パースする長さ
   * @param   begin       パースを開始する位置
   * @param   outEndPos   パース終了時の位置
   * @return      パースから取得したValueオブジェクト
   */
  parseValue(t, e, i, r) {
    if (this._error) return null;
    let a = null, n = i, o;
    for (; n < e; n++)
      switch (t[n]) {
        case "-":
        case ".":
        case "0":
        case "1":
        case "2":
        case "3":
        case "4":
        case "5":
        case "6":
        case "7":
        case "8":
        case "9": {
          const h = new Array(1);
          return o = Vn(t.slice(n), h), r[0] = t.indexOf(h[0]), new Ae(o);
        }
        case '"':
          return new Ht(
            this.parseString(t, e, n + 1, r)
          );
        // \"の次の文字から
        case "[":
          return a = this.parseArray(t, e, n + 1, r), a;
        case "{":
          return a = this.parseObject(t, e, n + 1, r), a;
        case "n":
          return n + 3 < e ? (a = new Ut(), r[0] = n + 4) : this._error = "parse null", a;
        case "t":
          return n + 3 < e ? (a = st.trueValue, r[0] = n + 4) : this._error = "parse true", a;
        case "f":
          return n + 4 < e ? (a = st.falseValue, r[0] = n + 5) : this._error = "illegal ',' position", a;
        case ",":
          return this._error = "illegal ',' position", null;
        case "]":
          return r[0] = n, null;
        case `
`:
          this._lineCount++;
      }
    return this._error = "illegal end of value", null;
  }
  /**
   * 次の「"」までの文字列をパースする。
   *
   * @param   string  ->  パース対象の文字列
   * @param   length  ->  パースする長さ
   * @param   begin   ->  パースを開始する位置
   * @param  outEndPos   ->  パース終了時の位置
   * @return      パースした文F字列要素
   */
  parseString(t, e, i, r) {
    if (this._error)
      return null;
    if (!t)
      return this._error = "string is null", null;
    let a = i, n, o;
    const l = new rt("");
    let h = i;
    for (; a < e; a++)
      switch (n = t[a], n) {
        case '"':
          return r[0] = a + 1, l.append(t.slice(h), a - h), l.s;
        // falls through
        case "//":
          if (a++, a - 1 > h && l.append(t.slice(h), a - h), h = a + 1, a < e)
            switch (o = t[a], o) {
              case "\\":
                l.expansion(1, "\\");
                break;
              case '"':
                l.expansion(1, '"');
                break;
              case "/":
                l.expansion(1, "/");
                break;
              case "b":
                l.expansion(1, "\b");
                break;
              case "f":
                l.expansion(1, "\f");
                break;
              case "n":
                l.expansion(1, `
`);
                break;
              case "r":
                l.expansion(1, "\r");
                break;
              case "t":
                l.expansion(1, "	");
                break;
              case "u":
                this._error = "parse string/unicord escape not supported";
                break;
            }
          else
            this._error = "parse string/escape error";
      }
    return this._error = "parse string/illegal end", null;
  }
  /**
   * JSONのオブジェクトエレメントをパースしてValueオブジェクトを返す
   *
   * @param buffer    JSONエレメントのバッファ
   * @param length    パースする長さ
   * @param begin     パースを開始する位置
   * @param outEndPos パース終了時の位置
   * @return パースから取得したValueオブジェクト
   */
  parseObject(t, e, i, r) {
    if (this._error)
      return null;
    if (!t)
      return this._error = "buffer is null", null;
    const a = new zt();
    let n = "", o = i, l = "";
    const h = Array(1);
    let u = !1;
    for (; o < e; o++) {
      t: for (; o < e; o++)
        switch (l = t[o], l) {
          case '"':
            if (n = this.parseString(t, e, o + 1, h), this._error)
              return null;
            o = h[0], u = !0;
            break t;
          //-- loopから出る
          case "}":
            return r[0] = o + 1, a;
          // 空
          case ":":
            this._error = "illegal ':' position";
            break;
          case `
`:
            this._lineCount++;
        }
      if (!u)
        return this._error = "key not found", null;
      u = !1;
      t: for (; o < e; o++)
        switch (l = t[o], l) {
          case ":":
            u = !0, o++;
            break t;
          case "}":
            this._error = "illegal '}' position";
            break;
          // falls through
          case `
`:
            this._lineCount++;
        }
      if (!u)
        return this._error = "':' not found", null;
      const c = this.parseValue(t, e, o, h);
      if (this._error)
        return null;
      o = h[0], a.put(n, c);
      t: for (; o < e; o++)
        switch (l = t[o], l) {
          case ",":
            break t;
          case "}":
            return r[0] = o + 1, a;
          // 正常終了
          case `
`:
            this._lineCount++;
        }
    }
    return this._error = "illegal end of perseObject", null;
  }
  /**
   * 次の「"」までの文字列をパースする。
   * @param buffer    JSONエレメントのバッファ
   * @param length    パースする長さ
   * @param begin     パースを開始する位置
   * @param outEndPos パース終了時の位置
   * @return パースから取得したValueオブジェクト
   */
  parseArray(t, e, i, r) {
    if (this._error)
      return null;
    if (!t)
      return this._error = "buffer is null", null;
    let a = new bi(), n = i, o;
    const l = new Array(1);
    for (; n < e; n++) {
      const h = this.parseValue(t, e, n, l);
      if (this._error)
        return null;
      n = l[0], h && a.add(h);
      t: for (; n < e; n++)
        switch (o = t[n], o) {
          case ",":
            break t;
          case "]":
            return r[0] = n + 1, a;
          // 終了
          case `
`:
            ++this._lineCount;
        }
    }
    return a = void 0, this._error = "illegal end of parseObject", null;
  }
  // パースされたルート要素
}
class Ae extends k {
  /**
   * コンストラクタ
   */
  constructor(t) {
    super(), this._value = t;
  }
  /**
   * Valueの種類が数値型ならtrue
   */
  isFloat() {
    return !0;
  }
  /**
   * 要素を文字列で返す(csmString型)
   */
  getString(t, e) {
    return this._value = parseFloat("\0"), this._stringBuffer = "\0", this._stringBuffer;
  }
  /**
   * 要素を数値型で返す(number)
   */
  toInt(t = 0) {
    return parseInt(this._value.toString());
  }
  /**
   * 要素を数値型で返す(number)
   */
  toFloat(t = 0) {
    return this._value;
  }
  equals(t) {
    return typeof t == "number" ? Math.round(t) ? !1 : t == this._value : !1;
  }
  // JSON要素の値
}
class st extends k {
  /**
   * Valueの種類が真偽値ならtrue
   */
  isBool() {
    return !0;
  }
  /**
   * 要素を真偽値で返す(boolean)
   */
  toBoolean(t = !1) {
    return this._boolValue;
  }
  /**
   * 要素を文字列で返す(csmString型)
   */
  getString(t, e) {
    return this._stringBuffer = this._boolValue ? "true" : "false", this._stringBuffer;
  }
  equals(t) {
    return typeof t == "boolean" ? t == this._boolValue : !1;
  }
  /**
   * Valueの値が静的ならtrue, 静的なら解放しない
   */
  isStatic() {
    return !0;
  }
  /**
   * 引数付きコンストラクタ
   */
  constructor(t) {
    super(), this._boolValue = t;
  }
  // JSON要素の値
}
class Ht extends k {
  constructor(t) {
    super(), typeof t == "string" && (this._stringBuffer = t), t instanceof rt && (this._stringBuffer = t.s);
  }
  /**
   * Valueの種類が文字列ならtrue
   */
  isString() {
    return !0;
  }
  /**
   * 要素を文字列で返す(csmString型)
   */
  getString(t, e) {
    return this._stringBuffer;
  }
  equals(t) {
    return typeof t == "string" ? this._stringBuffer == t : t instanceof rt ? this._stringBuffer == t.s : !1;
  }
}
class oe extends Ht {
  /**
   * Valueの値が静的ならtrue、静的なら解放しない
   */
  isStatic() {
    return this._isStatic;
  }
  /**
   * エラー情報をセットする
   */
  setErrorNotForClientCall(t) {
    return this._stringBuffer = t, this;
  }
  /**
   * 引数付きコンストラクタ
   */
  constructor(t, e) {
    typeof t == "string" ? super(t) : super(t), this._isStatic = e;
  }
  /**
   * Valueの種類がエラー値ならtrue
   */
  isError() {
    return !0;
  }
  // 静的なValueかどうか
}
class Ut extends k {
  /**
   * Valueの種類がNULL値ならtrue
   */
  isNull() {
    return !0;
  }
  /**
   * 要素を文字列で返す(csmString型)
   */
  getString(t, e) {
    return this._stringBuffer;
  }
  /**
   * Valueの値が静的ならtrue, 静的なら解放しない
   */
  isStatic() {
    return !0;
  }
  /**
   * Valueにエラー値をセットする
   */
  setErrorNotForClientCall(t) {
    return this._stringBuffer = t, oe.nullValue;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    super(), this._stringBuffer = "NullValue";
  }
}
class bi extends k {
  /**
   * コンストラクタ
   */
  constructor() {
    super(), this._array = new S();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    for (let t = this._array.begin(); t.notEqual(this._array.end()); t.preIncrement()) {
      let e = t.ptr();
      e && !e.isStatic() && (e = void 0, e = null);
    }
  }
  /**
   * Valueの種類が配列ならtrue
   */
  isArray() {
    return !0;
  }
  /**
   * 添字演算子[index]
   */
  getValueByIndex(t) {
    if (t < 0 || this._array.getSize() <= t)
      return k.errorValue.setErrorNotForClientCall(
        Rn
      );
    const e = this._array.at(t);
    return e ?? k.nullValue;
  }
  /**
   * 添字演算子[string | csmString]
   */
  getValueByString(t) {
    return k.errorValue.setErrorNotForClientCall(
      Ie
    );
  }
  /**
   * 要素を文字列で返す(csmString型)
   */
  getString(t, e) {
    const i = e + `[
`;
    for (let r = this._array.begin(); r.notEqual(this._array.end()); r.increment()) {
      const a = r.ptr();
      this._stringBuffer += e + "" + a.getString(e + " ") + `
`;
    }
    return this._stringBuffer = i + e + `]
`, this._stringBuffer;
  }
  /**
   * 配列要素を追加する
   * @param v 追加する要素
   */
  add(t) {
    this._array.pushBack(t);
  }
  /**
   * 要素をコンテナで返す(csmVector<Value>)
   */
  getVector(t = null) {
    return this._array;
  }
  /**
   * 要素の数を返す
   */
  getSize() {
    return this._array.getSize();
  }
  // JSON要素の値
}
class zt extends k {
  /**
   * コンストラクタ
   */
  constructor() {
    super(), this._map = new ft();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    const t = this._map.begin();
    for (; t.notEqual(this._map.end()); ) {
      let e = t.ptr().second;
      e && !e.isStatic() && (e = void 0, e = null), t.preIncrement();
    }
  }
  /**
   * Valueの値がMap型ならtrue
   */
  isMap() {
    return !0;
  }
  /**
   * 添字演算子[string | csmString]
   */
  getValueByString(t) {
    if (t instanceof rt) {
      const e = this._map.getValue(t.s);
      return e ?? k.nullValue;
    }
    for (let e = this._map.begin(); e.notEqual(this._map.end()); e.preIncrement())
      if (e.ptr().first == t)
        return e.ptr().second == null ? k.nullValue : e.ptr().second;
    return k.nullValue;
  }
  /**
   * 添字演算子[index]
   */
  getValueByIndex(t) {
    return k.errorValue.setErrorNotForClientCall(
      Ie
    );
  }
  /**
   * 要素を文字列で返す(csmString型)
   */
  getString(t, e) {
    this._stringBuffer = e + `{
`;
    const i = this._map.begin();
    for (; i.notEqual(this._map.end()); ) {
      const r = i.ptr().first, a = i.ptr().second;
      this._stringBuffer += e + " " + r + " : " + a.getString(e + "   ") + ` 
`, i.preIncrement();
    }
    return this._stringBuffer += e + `}
`, this._stringBuffer;
  }
  /**
   * 要素をMap型で返す
   */
  getMap(t) {
    return this._map;
  }
  /**
   * Mapに要素を追加する
   */
  put(t, e) {
    this._map.setValue(t, e);
  }
  /**
   * Mapからキーのリストを取得する
   */
  getKeys() {
    if (!this._keys) {
      this._keys = new S();
      const t = this._map.begin();
      for (; t.notEqual(this._map.end()); ) {
        const e = t.ptr().first;
        this._keys.pushBack(e), t.preIncrement();
      }
    }
    return this._keys;
  }
  /**
   * Mapの要素数を取得する
   */
  getSize() {
    return this._keys.getSize();
  }
  // JSON要素の値
}
var qi;
((s) => {
  s.CubismJson = U, s.JsonArray = bi, s.JsonBoolean = st, s.JsonError = oe, s.JsonFloat = Ae, s.JsonMap = zt, s.JsonNullvalue = Ut, s.JsonString = Ht, s.Value = k;
})(qi || (qi = {}));
function Vn(s, t) {
  let e = 0;
  for (let r = 1; ; r++) {
    const a = s.slice(r - 1, r);
    if (a == "e" || a == "-" || a == "E")
      continue;
    const n = s.substring(0, r), o = Number(n);
    if (isNaN(o))
      break;
    e = r;
  }
  let i = parseFloat(s);
  return isNaN(i) && (i = NaN), t[0] = s.slice(e), i;
}
let et = !1, Rt = !1, Vt = null, Jt = null;
const Se = Object.freeze({
  vertexOffset: 0,
  // メッシュ頂点のオフセット値
  vertexStep: 2
  // メッシュ頂点のステップ値
});
function yr(s) {
  s && (s = void 0);
}
class R {
  /**
   * Cubism FrameworkのAPIを使用可能にする。
   *  APIを実行する前に必ずこの関数を実行すること。
   *  一度準備が完了して以降は、再び実行しても内部処理がスキップされます。
   *
   * @param    option      Optionクラスのインスタンス
   *
   * @return   準備処理が完了したらtrueが返ります。
   */
  static startUp(t = null) {
    if (et)
      return Bt("CubismFramework.startUp() is already done."), et;
    if (Vt = t, Vt != null && Live2DCubismCore.Logging.csmSetLogFunction(Vt.logFunction), et = !0, et) {
      const e = Live2DCubismCore.Version.csmGetVersion(), i = (e & 4278190080) >> 24, r = (e & 16711680) >> 16, a = e & 65535, n = e;
      Bt(
        "Live2D Cubism Core version: {0}.{1}.{2} ({3})",
        ("00" + i).slice(-2),
        ("00" + r).slice(-2),
        ("0000" + a).slice(-4),
        n
      );
    }
    return Bt("CubismFramework.startUp() is complete."), et;
  }
  /**
   * StartUp()で初期化したCubismFrameworkの各パラメータをクリアします。
   * Dispose()したCubismFrameworkを再利用する際に利用してください。
   */
  static cleanUp() {
    et = !1, Rt = !1, Vt = null, Jt = null;
  }
  /**
   * Cubism Framework内のリソースを初期化してモデルを表示可能な状態にします。<br>
   *     再度Initialize()するには先にDispose()を実行する必要があります。
   *
   * @param memorySize 初期化時メモリ量 [byte(s)]
   *    複数モデル表示時などにモデルが更新されない際に使用してください。
   *    指定する際は必ず1024*1024*16 byte(16MB)以上の値を指定してください。
   *    それ以外はすべて1024*1024*16 byteに丸めます。
   */
  static initialize(t = 0) {
    if (j(et), !et) {
      E("CubismFramework is not started.");
      return;
    }
    if (Rt) {
      E(
        "CubismFramework.initialize() skipped, already initialized."
      );
      return;
    }
    k.staticInitializeNotForClientCall(), Jt = new pr(), Live2DCubismCore.Memory.initializeAmountOfMemory(t), Rt = !0, Bt("CubismFramework.initialize() is complete.");
  }
  /**
   * Cubism Framework内の全てのリソースを解放します。
   *      ただし、外部で確保されたリソースについては解放しません。
   *      外部で適切に破棄する必要があります。
   */
  static dispose() {
    if (j(et), !et) {
      E("CubismFramework is not started.");
      return;
    }
    if (!Rt) {
      E("CubismFramework.dispose() skipped, not initialized.");
      return;
    }
    k.staticReleaseNotForClientCall(), Jt.release(), Jt = null, De.staticRelease(), Rt = !1, Bt("CubismFramework.dispose() is complete.");
  }
  /**
   * Cubism FrameworkのAPIを使用する準備が完了したかどうか
   * @return APIを使用する準備が完了していればtrueが返ります。
   */
  static isStarted() {
    return et;
  }
  /**
   * Cubism Frameworkのリソース初期化がすでに行われているかどうか
   * @return リソース確保が完了していればtrueが返ります
   */
  static isInitialized() {
    return Rt;
  }
  /**
   * Core APIにバインドしたログ関数を実行する
   *
   * @praram message ログメッセージ
   */
  static coreLogFunction(t) {
    Live2DCubismCore.Logging.csmGetLogFunction() && Live2DCubismCore.Logging.csmGetLogFunction()(t);
  }
  /**
   * 現在のログ出力レベル設定の値を返す。
   *
   * @return  現在のログ出力レベル設定の値
   */
  static getLoggingLevel() {
    return Vt != null ? Vt.loggingLevel : 5;
  }
  /**
   * IDマネージャのインスタンスを取得する
   * @return CubismManagerクラスのインスタンス
   */
  static getIdManager() {
    return Jt;
  }
  /**
   * 静的クラスとして使用する
   * インスタンス化させない
   */
  constructor() {
  }
}
class Fu {
  // ログ出力レベルの設定
}
var wt = /* @__PURE__ */ ((s) => (s[s.LogLevel_Verbose = 0] = "LogLevel_Verbose", s[s.LogLevel_Debug = 1] = "LogLevel_Debug", s[s.LogLevel_Info = 2] = "LogLevel_Info", s[s.LogLevel_Warning = 3] = "LogLevel_Warning", s[s.LogLevel_Error = 4] = "LogLevel_Error", s[s.LogLevel_Off = 5] = "LogLevel_Off", s))(wt || {}), Ji;
((s) => {
  s.Constant = Se, s.csmDelete = yr, s.CubismFramework = R;
})(Ji || (Ji = {}));
const Qe = 2, ht = 2, Ln = 0, Ki = 1, Tn = 2, On = 999, Y = {
  LOG_LEVEL_VERBOSE: Ln,
  LOG_LEVEL_WARNING: Ki,
  LOG_LEVEL_ERROR: Tn,
  LOG_LEVEL_NONE: On,
  /**
   * Global log level.
   * @default config.LOG_LEVEL_WARNING
   */
  logLevel: Ki,
  /**
   * Enabling sound for motions.
   */
  sound: !0,
  /**
   * fftSize for sound analyzer for lipsync.
   * Must be a power of 2 between 2^5 and 2^15, so one of: 32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384, and 32768.
   * @default 512
   */
  fftSize: 512,
  /**
   * Deferring motion and corresponding sound until both are loaded.
   */
  motionSync: !0,
  /**
   * Default fading duration for motions without such value specified.
   */
  motionFadingDuration: 500,
  /**
   * Default fading duration for idle motions without such value specified.
   */
  idleMotionFadingDuration: 2e3,
  /**
   * Default fading duration for expressions without such value specified.
   */
  expressionFadingDuration: 500,
  /**
   * If false, expression will be reset to default when playing non-idle motions.
   */
  preserveExpressionOnMotion: !0,
  cubism: Fn
}, Eu = "1.4.0", B = {
  log(s, ...t) {
    Y.logLevel <= Y.LOG_LEVEL_VERBOSE && console.log(`[${s}]`, ...t);
  },
  warn(s, ...t) {
    Y.logLevel <= Y.LOG_LEVEL_WARNING && console.warn(`[${s}]`, ...t);
  },
  error(s, ...t) {
    Y.logLevel <= Y.LOG_LEVEL_ERROR && console.error(`[${s}]`, ...t);
  }
};
function gi(s, t, e) {
  return s < t ? t : s > e ? e : s;
}
function Ru(s, t) {
  return Math.random() * (t - s) + s;
}
function Dn(s) {
  return s * 1024 * 1024;
}
function Kt(s, t, e, i, r) {
  const a = t[i];
  a !== null && typeof a === s && (e[r] = a);
}
function Zt(s, t, e, i, r) {
  const a = t[i];
  Array.isArray(a) && (e[r] = a.filter(
    (n) => n !== null && typeof n === s
  ));
}
function kn(s, t) {
  t.forEach((e) => {
    Object.getOwnPropertyNames(e.prototype).forEach((i) => {
      i !== "constructor" && Object.defineProperty(
        s.prototype,
        i,
        Object.getOwnPropertyDescriptor(e.prototype, i)
      );
    });
  });
}
function Zi(s) {
  let t = s.lastIndexOf("/");
  return t != -1 && (s = s.slice(0, t)), t = s.lastIndexOf("/"), t !== -1 && (s = s.slice(t + 1)), s;
}
function Nn(s, t) {
  const e = s.indexOf(t);
  e !== -1 && s.splice(e, 1);
}
const ti = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
function xr(s, t) {
  if (!t)
    return s;
  if (ti.test(t))
    return t;
  if (t.startsWith("/"))
    return ti.test(s) ? new URL(t, s).toString() : t;
  if (ti.test(s))
    return new URL(t, s).toString();
  const e = "http://example.com", i = s.startsWith("/") ? e + s : `${e}/${s}`, r = new URL(t, i);
  let a = r.pathname + r.search + r.hash;
  return !s.startsWith("/") && a.startsWith("/") && (a = a.slice(1)), a;
}
class Cr extends Te {
  constructor(t, e) {
    super(), p(this, "expressionDataType", "json"), p(this, "tag"), p(this, "settings"), p(this, "expressions", []), p(this, "defaultExpression"), p(this, "currentExpression"), p(this, "reserveExpressionIndex", -1), p(this, "destroyed", !1), this.settings = t, this.tag = `ExpressionManager(${t.name})`;
  }
  /**
   * Should be called in the constructor of derived class.
   */
  init() {
    this.defaultExpression = this.createDefaultExpression(), this.currentExpression = this.defaultExpression, this.stopAllExpressions();
  }
  /**
   * Creates the default expression instance used for resets.
   */
  createDefaultExpression() {
    return this.createExpression({}, void 0);
  }
  /**
   * Loads an Expression. Errors in this method will not be thrown,
   * but be emitted with an "expressionLoadError" event.
   * @param index - Index of the expression in definitions.
   * @return Promise that resolves with the Expression, or with undefined if it can't be loaded.
   * @emits {@link ExpressionManagerEvents.expressionLoaded}
   * @emits {@link ExpressionManagerEvents.expressionLoadError}
   */
  loadExpression(t) {
    return V(this, null, function* () {
      if (!this.definitions[t]) {
        B.warn(this.tag, `Undefined expression at [${t}]`);
        return;
      }
      if (this.expressions[t] === null) {
        B.warn(
          this.tag,
          `Cannot set expression at [${t}] because it's already failed in loading.`
        );
        return;
      }
      if (this.expressions[t])
        return this.expressions[t];
      const e = yield this._loadExpression(t);
      return this.expressions[t] = e, e;
    });
  }
  /**
   * Loads the Expression. Will be implemented by Live2DFactory in order to avoid circular dependency.
   * @ignore
   */
  _loadExpression(t) {
    throw new Error("Not implemented.");
  }
  /**
   * Sets a random Expression that differs from current one.
   * @return Promise that resolves with true if succeeded, with false otherwise.
   */
  setRandomExpression() {
    return V(this, null, function* () {
      if (this.definitions.length) {
        const t = [];
        for (let e = 0; e < this.definitions.length; e++)
          this.expressions[e] !== null && this.expressions[e] !== this.currentExpression && e !== this.reserveExpressionIndex && t.push(e);
        if (t.length) {
          const e = Math.floor(Math.random() * t.length);
          return this.setExpression(e);
        }
      }
      return !1;
    });
  }
  /**
   * Resets model's expression using {@link ExpressionManager#defaultExpression}.
   */
  resetExpression() {
    this._setExpression(this.defaultExpression);
  }
  /**
   * Restores model's expression to {@link currentExpression}.
   */
  restoreExpression() {
    this._setExpression(this.currentExpression);
  }
  /**
   * Sets an Expression.
   * @param index - Either the index, or the name of the expression.
   * @return Promise that resolves with true if succeeded, with false otherwise.
   */
  setExpression(t) {
    return V(this, null, function* () {
      if (typeof t != "number" && (t = this.getExpressionIndex(t)), !(t > -1 && t < this.definitions.length) || t === this.expressions.indexOf(this.currentExpression))
        return !1;
      this.reserveExpressionIndex = t;
      const e = yield this.loadExpression(t);
      return !e || this.reserveExpressionIndex !== t ? !1 : (this.reserveExpressionIndex = -1, this.currentExpression = e, this._setExpression(e), !0);
    });
  }
  /**
   * Updates parameters of the core model.
   * @return True if the parameters are actually updated.
   */
  update(t, e) {
    return this.isFinished() ? !1 : this.updateParameters(t, e);
  }
  /**
   * Destroys the instance.
   * @emits {@link ExpressionManagerEvents.destroy}
   */
  destroy() {
    this.destroyed = !0, this.emit("destroy");
    const t = this;
    t.definitions = void 0, t.expressions = void 0;
  }
}
const Qi = 0.01, Un = 40 / 7.5, zn = 1 / (0.15 * 1e3);
class Gn {
  constructor() {
    p(this, "targetX", 0), p(this, "targetY", 0), p(this, "x", 0), p(this, "y", 0), p(this, "vx", 0), p(this, "vy", 0);
  }
  /**
   * Sets the focus position.
   * @param x - X position in range `[-1, 1]`.
   * @param y - Y position in range `[-1, 1]`.
   * @param instant - Should the focus position be instantly applied.
   */
  focus(t, e, i = !1) {
    this.targetX = gi(t, -1, 1), this.targetY = gi(e, -1, 1), i && (this.x = this.targetX, this.y = this.targetY);
  }
  /**
   * Updates the interpolation.
   * @param dt - Delta time in milliseconds.
   */
  update(t) {
    const e = this.targetX - this.x, i = this.targetY - this.y;
    if (Math.abs(e) < Qi && Math.abs(i) < Qi) return;
    const r = Math.sqrt(lt(e, 2) + lt(i, 2)), a = Un / (1e3 / t);
    let n = a * (e / r) - this.vx, o = a * (i / r) - this.vy;
    const l = Math.sqrt(lt(n, 2) + lt(o, 2)), h = a * zn * t;
    l > h && (n *= h / l, o *= h / l), this.vx += n, this.vy += o;
    const u = Math.sqrt(lt(this.vx, 2) + lt(this.vy, 2)), c = 0.5 * (Math.sqrt(lt(h, 2) + 8 * h * r) - h);
    u > c && (this.vx *= c / u, this.vy *= c / u), this.x += this.vx, this.y += this.vy;
  }
}
class ke {
  /**
   * @param json - The settings JSON object.
   * @param json.url - The `url` field must be defined to specify the settings file's URL.
   */
  constructor(t) {
    p(this, "json"), p(this, "name"), p(this, "url"), p(this, "pose"), p(this, "physics"), this.json = t, this.url = t.url, this.name = Zi(this.url);
  }
  /**
   * Ensures the model name is meaningful; falls back to the folder name when missing or placeholder.
   */
  normalizeName() {
    (!this.name || this.name.toLowerCase() === "name") && (this.name = Zi(this.url));
  }
  /**
   * Picks the first non-empty, non-placeholder name from candidates and applies it.
   * Falls back to {@link normalizeName} when no candidate is usable.
   */
  setModelName(...t) {
    for (const e of t) {
      const i = typeof e == "string" ? e.trim() : "";
      if (i && i.toLowerCase() !== "name") {
        this.name = i;
        return;
      }
    }
    this.normalizeName();
  }
  /**
   * Returns the file name without extension from a path.
   */
  getFileStem(t) {
    if (!t) return;
    const e = t.split(/[/\\]/).filter(Boolean).pop();
    return e?.replace(/\.[^.]+$/, "");
  }
  /**
   * Resolves a relative path using the {@link url}. This is used to resolve the resource files
   * defined in the settings.
   * @param path - Relative path.
   * @return Resolved path.
   */
  resolveURL(t) {
    return xr(this.url, t);
  }
  /**
   * Replaces the resource files by running each file through the `replacer`.
   * @param replacer - Invoked with two arguments: `(file, path)`, where `file` is the file definition,
   * and `path` is its property path in the ModelSettings instance. A string must be returned to be the replacement.
   *
   * ```js
   * modelSettings.replaceFiles((file, path) => {
   *     // file = "foo.moc", path = "moc"
   *     // file = "foo.png", path = "textures[0]"
   *     // file = "foo.mtn", path = "motions.idle[0].file"
   *     // file = "foo.motion3.json", path = "motions.idle[0].File"
   *
   *     return "bar/" + file;
   * });
   * ```
   */
  replaceFiles(t) {
    this.moc = t(this.moc, "moc"), this.pose !== void 0 && (this.pose = t(this.pose, "pose")), this.physics !== void 0 && (this.physics = t(this.physics, "physics"));
    for (let e = 0; e < this.textures.length; e++)
      this.textures[e] = t(this.textures[e], `textures[${e}]`);
  }
  /**
   * Retrieves all resource files defined in the settings.
   * @return A flat array of the paths of all resource files.
   *
   * ```js
   * modelSettings.getDefinedFiles();
   * // returns: ["foo.moc", "foo.png", ...]
   * ```
   */
  getDefinedFiles() {
    const t = [];
    return this.replaceFiles((e) => (t.push(e), e)), t;
  }
  /**
   * Validates that the files defined in the settings exist in given files. Each file will be
   * resolved by {@link resolveURL} before comparison.
   * @param files - A flat array of file paths.
   * @return All the files which are defined in the settings and also exist in given files,
   * *including the optional files*.
   * @throws Error if any *essential* file is defined in settings but not included in given files.
   */
  validateFiles(t) {
    const e = (a, n) => {
      const o = this.resolveURL(a);
      if (!t.includes(o)) {
        if (n)
          throw new Error(
            `File "${a}" is defined in settings, but doesn't exist in given files`
          );
        return !1;
      }
      return !0;
    };
    return [this.moc, ...this.textures].forEach((a) => e(a, !0)), this.getDefinedFiles().filter((a) => e(a, !1));
  }
}
var pt = /* @__PURE__ */ ((s) => (s[s.NONE = 0] = "NONE", s[s.IDLE = 1] = "IDLE", s[s.NORMAL = 2] = "NORMAL", s[s.FORCE = 3] = "FORCE", s))(pt || {});
class vr {
  constructor() {
    p(this, "tag"), p(this, "debug", !1), p(this, "currentPriority", 0), p(this, "reservePriority", 0), p(this, "currentGroup"), p(this, "currentIndex"), p(this, "reservedGroup"), p(this, "reservedIndex"), p(this, "reservedIdleGroup"), p(this, "reservedIdleIndex");
  }
  /**
   * Reserves the playback for a motion.
   * @param group - The motion group.
   * @param index - Index in the motion group.
   * @param priority - The priority to be applied.
   * @return True if the reserving has succeeded.
   */
  reserve(t, e, i) {
    if (i <= 0)
      return B.log(this.tag, "Cannot start a motion with MotionPriority.NONE."), !1;
    if (t === this.currentGroup && e === this.currentIndex)
      return B.log(this.tag, "Motion is already playing.", this.dump(t, e)), !1;
    if (t === this.reservedGroup && e === this.reservedIndex || t === this.reservedIdleGroup && e === this.reservedIdleIndex)
      return B.log(this.tag, "Motion is already reserved.", this.dump(t, e)), !1;
    if (i === 1) {
      if (this.currentPriority !== 0)
        return B.log(
          this.tag,
          "Cannot start idle motion because another motion is playing.",
          this.dump(t, e)
        ), !1;
      if (this.reservedIdleGroup !== void 0)
        return B.log(
          this.tag,
          "Cannot start idle motion because another idle motion has reserved.",
          this.dump(t, e)
        ), !1;
      this.setReservedIdle(t, e);
    } else {
      if (i < 3) {
        if (i <= this.currentPriority)
          return B.log(
            this.tag,
            "Cannot start motion because another motion is playing as an equivalent or higher priority.",
            this.dump(t, e)
          ), !1;
        if (i <= this.reservePriority)
          return B.log(
            this.tag,
            "Cannot start motion because another motion has reserved as an equivalent or higher priority.",
            this.dump(t, e)
          ), !1;
      }
      this.setReserved(t, e, i);
    }
    return !0;
  }
  /**
   * Requests the playback for a motion.
   * @param motion - The Motion, can be undefined.
   * @param group - The motion group.
   * @param index - Index in the motion group.
   * @param priority - The priority to be applied.
   * @return True if the request has been approved, i.e. the motion is allowed to play.
   */
  start(t, e, i, r) {
    if (r === 1) {
      if (this.setReservedIdle(void 0, void 0), this.currentPriority !== 0)
        return B.log(
          this.tag,
          "Cannot start idle motion because another motion is playing.",
          this.dump(e, i)
        ), !1;
    } else {
      if (e !== this.reservedGroup || i !== this.reservedIndex)
        return B.log(
          this.tag,
          "Cannot start motion because another motion has taken the place.",
          this.dump(e, i)
        ), !1;
      this.setReserved(
        void 0,
        void 0,
        0
        /* NONE */
      );
    }
    return t ? (this.setCurrent(e, i, r), !0) : !1;
  }
  /**
   * Notifies the motion playback has finished.
   */
  complete() {
    this.setCurrent(
      void 0,
      void 0,
      0
      /* NONE */
    );
  }
  /**
   * Sets the current motion.
   */
  setCurrent(t, e, i) {
    this.currentPriority = i, this.currentGroup = t, this.currentIndex = e;
  }
  /**
   * Sets the reserved motion.
   */
  setReserved(t, e, i) {
    this.reservePriority = i, this.reservedGroup = t, this.reservedIndex = e;
  }
  /**
   * Sets the reserved idle motion.
   */
  setReservedIdle(t, e) {
    this.reservedIdleGroup = t, this.reservedIdleIndex = e;
  }
  /**
   * Checks if a Motion is currently playing or has reserved.
   * @return True if active.
   */
  isActive(t, e) {
    return t === this.currentGroup && e === this.currentIndex || t === this.reservedGroup && e === this.reservedIndex || t === this.reservedIdleGroup && e === this.reservedIdleIndex;
  }
  /**
   * Resets the state.
   */
  reset() {
    this.setCurrent(
      void 0,
      void 0,
      0
      /* NONE */
    ), this.setReserved(
      void 0,
      void 0,
      0
      /* NONE */
    ), this.setReservedIdle(void 0, void 0);
  }
  /**
   * Checks if an idle motion should be requests to play.
   */
  shouldRequestIdleMotion() {
    return this.currentGroup === void 0 && this.reservedIdleGroup === void 0;
  }
  /**
   * Checks if the model's expression should be overridden by the motion.
   */
  shouldOverrideExpression() {
    return !Y.preserveExpressionOnMotion && this.currentPriority > 1;
  }
  /**
   * Dumps the state for debugging.
   */
  dump(t, e) {
    if (this.debug) {
      const i = [
        "currentPriority",
        "reservePriority",
        "currentGroup",
        "currentIndex",
        "reservedGroup",
        "reservedIndex",
        "reservedIdleGroup",
        "reservedIdleIndex"
      ];
      return `
<Requested> group = "${t}", index = ${e}
` + i.map((r) => "[" + r + "] " + this[r]).join(`
`);
    }
    return "";
  }
}
const Ct = "SoundManager", Gt = 0.5, jn = "live2d-sound-";
let Hn = 0, ce;
const ts = /* @__PURE__ */ new WeakSet();
function es(s) {
  if (!ts.has(s)) {
    try {
      s.disableAutoPause = !0;
    } catch (t) {
      B.warn(Ct, "Failed to disable @pixi/sound auto pause.", t);
    }
    ts.add(s);
  }
  return s;
}
function Xn() {
  return typeof PIXI < "u" ? PIXI == null ? void 0 : PIXI.sound : void 0;
}
function Wn() {
  return V(this, null, function* () {
    const s = Xn();
    return s ? es(s) : (ce ?? (ce = import("./index-HjmJV0sM.js").then(({ sound: t }) => es(t)).catch((t) => (B.warn(
      Ct,
      "@pixi/sound is not available. Load pixi-sound.js before using motion sounds, speak(), or lip sync.",
      t
    ), null))), ce);
  });
}
function is(s, t) {
  try {
    s.remove(t);
  } catch (e) {
    B.warn(Ct, `Failed to remove sound "${t}".`, e);
  }
}
function $n(s) {
  try {
    s.destroy();
  } catch (t) {
    B.warn(Ct, "Failed to destroy audio.", t);
  }
}
function ss(s) {
  const e = s.media.buffer;
  return !e || typeof e != "object" ? void 0 : typeof e.getChannelData == "function" ? e : void 0;
}
class D {
  /**
   * Global volume that applies to all the sounds.
   */
  static get volume() {
    return this._volume;
  }
  static set volume(t) {
    this._volume = (t > 1 ? 1 : t < 0 ? 0 : t) || 0, this.audios.forEach((e) => e.volume = this._volume);
  }
  // TODO: return an ID?
  /**
   * Creates an audio element and adds it to the {@link audios}.
   * @param file - URL of the sound file.
   * @param onError - Callback invoked when error occurs.
   * @return Created audio element.
   */
  static add(t, e) {
    return V(this, null, function* () {
      let i = null, r;
      try {
        if (i = yield Wn(), !i)
          throw new Error("@pixi/sound is not available");
        r = `${jn}${Hn++}`;
        const a = i, n = r, l = yield new Promise((h, u) => {
          const c = a.add(n, {
            url: t,
            volume: this._volume,
            preload: !0,
            loaded: (g, d) => {
              if (g) {
                u(g);
                return;
              }
              const m = d ?? c;
              if (!m) {
                u(new Error(`Error: ${t} failed to load`));
                return;
              }
              if (!ss(m)) {
                u(new Error(`Error: ${t} is not WebAudioMedia`));
                return;
              }
              h(m);
            }
          });
        });
        return this.aliases.set(l, { alias: n, library: a }), this.audios.push(l), l;
      } catch (a) {
        return i && r && is(i, r), B.warn(Ct, `Error occurred on "${t}"`, a), e?.(a), null;
      }
    });
  }
  /**
   * Plays the sound.
   * @param audio - An audio element.
   * @param onFinish - Callback invoked when the playback has finished.
   */
  static play(t, e) {
    t.play({
      singleInstance: !0,
      complete: () => {
        e?.(), this.dispose(t);
      }
    });
  }
  static addAnalyzer(t, e) {
    const i = ss(t);
    if (!i) {
      B.warn(Ct, "Cannot create audio analyzer because WebAudio media is unavailable.");
      return;
    }
    const r = e.createBufferSource();
    r.buffer = i;
    const a = e.createAnalyser();
    return a.fftSize = Y.fftSize, a.minDecibels = -90, a.maxDecibels = -10, a.smoothingTimeConstant = 0.85, r.connect(a), r.start(0), this.analysers.push(a), a;
  }
  /**
   * Get volume for lip sync
   * @param analyser - An analyzer element.
   * @return Returns value to feed into lip sync
   */
  static analyze(t) {
    if (!t) return parseFloat(Math.random().toFixed(1));
    const e = new Float32Array(t.fftSize);
    t.getFloatTimeDomainData(e);
    let i = 0;
    for (let l = 0; l < e.length; l++)
      i += lt(e[l], 2);
    const r = Math.sqrt(i / e.length), n = 20 * Math.log10(r || lt(10, -100 / 20)), o = Math.min(
      Math.max((n - t.minDecibels) / (t.maxDecibels - t.minDecibels), 0),
      1
    );
    return parseFloat(o.toFixed(1));
  }
  /**
   * Disposes an audio element and removes it from {@link audios}.
   * @param audio - An audio element.
   */
  static dispose(t) {
    try {
      t.pause();
    } catch (i) {
      B.warn(Ct, "Failed to pause audio.", i);
    }
    const e = this.aliases.get(t);
    e ? (is(e.library, e.alias), this.aliases.delete(t)) : $n(t), Nn(this.audios, t);
  }
  /**
   * Destroys all managed audios.
   */
  static destroy() {
    for (let t = this.contexts.length - 1; t >= 0; t--) {
      const e = this.contexts[t];
      e?.close().catch((i) => {
        B.warn(Ct, "Failed to close AudioContext.", i);
      });
    }
    for (let t = this.audios.length - 1; t >= 0; t--)
      this.dispose(this.audios[t]);
  }
}
p(D, "audios", []);
p(D, "analysers", []);
p(D, "contexts", []);
p(D, "aliases", /* @__PURE__ */ new WeakMap());
p(D, "_volume", Gt);
var Yn = /* @__PURE__ */ ((s) => (s.ALL = "ALL", s.IDLE = "IDLE", s.NONE = "NONE", s))(Yn || {});
class Mr extends Te {
  /**
   * Constructor for MotionManager.
   * @param parent - The parent InternalModel.
   */
  constructor(t) {
    super(), p(this, "tag"), p(this, "settings"), p(this, "motionGroups", {}), p(this, "state", new vr()), p(this, "currentAudio"), p(this, "currentAnalyzer"), p(this, "currentContext"), p(this, "playing", !1), p(this, "destroyed", !1), p(this, "parent"), this.settings = t.settings, this.tag = `MotionManager(${this.settings.name})`, this.state.tag = this.tag, this.parent = t;
  }
  /**
   * Should be called in the constructor of derived class to initialize options and setup motions.
   * @param options - Initialization options for the manager.
   */
  init(t) {
    t?.idleMotionGroup && (this.groups.idle = t.idleMotionGroup), this.setupMotions(t), this.stopAllMotions();
  }
  /**
   * Sets up motions from the definitions, and preloads them according to the preload strategy.
   * @param options - Options controlling which motions to preload.
   */
  setupMotions(t) {
    if (!this.definitions) {
      B.warn(this.tag, "Motion definitions are not initialized.");
      return;
    }
    for (const i of Object.keys(this.definitions))
      this.motionGroups[i] = [];
    let e;
    switch (t?.motionPreload) {
      case "NONE":
        return;
      case "ALL":
        e = Object.keys(this.definitions);
        break;
      default:
        e = [this.groups.idle];
        break;
    }
    for (const i of e) {
      const r = this.definitions[i];
      if (r)
        for (let a = 0; a < r.length; a++)
          this.loadMotion(i, a);
    }
  }
  /**
   * Loads a Motion in a motion group. Errors in this method will not be thrown,
   * but be emitted with a "motionLoadError" event.
   * @param group - The motion group.
   * @param index - Index in the motion group.
   * @return Promise that resolves with the Motion, or with undefined if it can't be loaded.
   * @emits {@link MotionManagerEvents.motionLoaded}
   * @emits {@link MotionManagerEvents.motionLoadError}
   */
  loadMotion(t, e) {
    return V(this, null, function* () {
      var i, r;
      if (this.destroyed || !this.getMotionDefinition(t, e))
        return;
      const n = (r = (i = this.motionGroups)[t]) != null ? r : i[t] = [];
      if (n[e] === null) {
        B.warn(
          this.tag,
          `Cannot start motion at "${t}"[${e}] because it's already failed in loading.`
        );
        return;
      }
      if (n[e])
        return n[e];
      const o = yield this._loadMotion(t, e);
      if (!this.destroyed)
        return n[e] = o ?? null, o;
    });
  }
  /**
   * Loads the Motion. Will be implemented by Live2DFactory in order to avoid circular dependency.
   * @ignore
   */
  _loadMotion(t, e) {
    throw new Error("Not implemented.");
  }
  /**
   * Initializes audio playback and sets up audio analysis for lipsync.
   * @param audio - The Sound to initialize.
   * @param volume - The playback volume (0-1).
   */
  initializeAudio(t, e) {
    this.currentAudio = t, D.volume = e, this.currentContext = t.context.audioContext, this.currentAnalyzer = D.addAnalyzer(this.currentAudio, this.currentContext);
  }
  /**
   * Only play sound with lip sync.
   * @param sound - The audio url or base64 content.
   * @param volume - Volume of the sound (0-1).
   * @param expression - Expression to apply while playing sound.
   * @param resetExpression - Whether to reset the expression before and after playing sound (default: true).
   * @param crossOrigin - Cross origin setting.
   * @param onFinish - Callback when playback finishes.
   * @param onError - Callback when playback errors.
   * @returns Promise that resolves with true if the sound is playing, false otherwise.
   */
  speak(t) {
    return V(this, arguments, function* (e, {
      volume: i = Gt,
      expression: r,
      resetExpression: a = !0,
      onFinish: n,
      onError: o
    } = {}) {
      if (!Y.sound)
        return !1;
      let l;
      if (this.currentAudio && this.currentAudio.isPlaying)
        return !1;
      let h;
      const u = e && e.startsWith("data:");
      if (e && !u) {
        const g = document.createElement("a");
        g.href = e, e = g.href, h = e;
      } else
        h = "data:audio/";
      const c = e;
      if (c)
        try {
          if (l = yield D.add(c, (g, d = this) => {
            B.error(this.tag, "Error during audio playback:", g), o?.(g), a && r && d.expressionManager && d.expressionManager.resetExpression(), d.currentAudio = void 0;
          }), !l)
            return !1;
          this.initializeAudio(l, i);
        } catch (g) {
          return B.warn(this.tag, "Failed to create audio", h, g), !1;
        }
      if (l) {
        let g = !0;
        try {
          Y.motionSync && D.play(l, () => {
            n?.(), a && r && this.expressionManager && this.expressionManager.resetExpression(), this.currentAudio = void 0;
          });
        } catch (d) {
          B.warn(this.tag, "Failed to play audio", l.url, d), g = !1;
        }
        if (!g)
          return !1;
      }
      return this.state.shouldOverrideExpression() && this.expressionManager && this.expressionManager.resetExpression(), r && this.expressionManager && (yield this.expressionManager.setExpression(r)), this.playing = !0, !0;
    });
  }
  /**
   * Starts a motion with the given priority.
   * @param group - The motion group.
   * @param index - Index in the motion group.
   * @param priority - The priority to be applied. Default: NORMAL (2).
   * @param sound - The audio url or base64 content.
   * @param volume - Volume of the sound (0-1).
   * @param expression - Expression to apply while playing sound.
   * @param resetExpression - Whether to reset the expression before and after playing sound (default: true).
   * @param crossOrigin - Cross origin setting.
   * @param onFinish - Callback when playback finishes.
   * @param onError - Callback when playback errors.
   * @param ignoreParamIds - The ids to be ignored.
   * @param loop - Whether the motion should loop. Overrides Cubism 3/4/5 motion JSON loop metadata when specified.
   * @return Promise that resolves with true if the motion is successfully started, false otherwise.
   */
  startMotion(t, e) {
    return V(this, arguments, function* (i, r, a = pt.NORMAL, {
      sound: n = void 0,
      volume: o = Gt,
      expression: l = void 0,
      resetExpression: h = !0,
      onFinish: u,
      onError: c,
      ignoreParamIds: g = [],
      loop: d = void 0
    } = {}) {
      if (this.destroyed || !this.state.reserve(i, r, a) || this.currentAudio && this.currentAudio.isPlaying && a != pt.FORCE)
        return !1;
      const m = this.getMotionDefinition(i, r);
      if (!m)
        return !1;
      this.currentAudio && D.dispose(this.currentAudio);
      let f, _;
      const C = n && n.startsWith("data:");
      if (n && !C) {
        const y = document.createElement("a");
        y.href = n, n = y.href, _ = n;
      } else
        _ = this.getSoundFile(m), _ && (_ = this.settings.resolveURL(_));
      const A = _;
      if (A)
        try {
          f = yield D.add(A, (y, F = this) => {
            B.error(this.tag, "Error during audio playback:", y), c?.(y), h && l && F.expressionManager && F.expressionManager.resetExpression(), F.currentAudio = void 0;
          }), f && this.initializeAudio(f, o);
        } catch (y) {
          B.warn(this.tag, "Failed to create audio", _, y);
        }
      const x = yield this.loadMotion(i, r);
      if (f && Y.motionSync)
        try {
          D.play(f, (y = this) => {
            u?.(), h && l && y.expressionManager && y.expressionManager.resetExpression(), y.currentAudio = void 0;
          });
        } catch (y) {
          B.warn(this.tag, "Failed to play audio", f.url, y);
        }
      return this.state.start(x, i, r, a) ? (this.state.shouldOverrideExpression() && this.expressionManager && this.expressionManager.resetExpression(), B.log(this.tag, "Start motion:", this.getMotionName(m)), this.emit("motionStart", i, r, f), l && this.expressionManager && this.state.shouldOverrideExpression() && (yield this.expressionManager.setExpression(l)), this.playing = !0, x && this._startMotion(x, void 0, g, d), !0) : (f && (D.dispose(f), this.currentAudio = void 0), !1);
    });
  }
  /**
   * Starts a random Motion as given priority.
   * @param group - The motion group.
   * @param priority - The priority to be applied. Default: IDLE (1).
   * @param sound - The audio url or base64 content.
   * @param volume - Volume of the sound (0-1).
   * @param expression - Expression to apply while playing sound.
   * @param resetExpression - Whether to reset the expression before and after playing sound (default: true).
   * @param crossOrigin - Cross origin setting.
   * @param onFinish - Callback when playback finishes.
   * @param onError - Callback when playback errors.
   * @param loop - Whether the motion should loop. Overrides Cubism 3/4/5 motion JSON loop metadata when specified.
   * @return Promise that resolves with true if the motion is successfully started, false otherwise.
   */
  startRandomMotion(t, e) {
    return V(this, arguments, function* (i, r, {
      sound: a,
      volume: n = Gt,
      expression: o,
      resetExpression: l = !0,
      onFinish: h,
      onError: u,
      loop: c = void 0
    } = {}) {
      var g, d;
      if (this.destroyed)
        return !1;
      const m = (g = this.definitions) == null ? void 0 : g[i];
      if (m?.length) {
        const f = [], _ = (d = this.motionGroups[i]) != null ? d : [];
        for (let C = 0; C < m.length; C++)
          _[C] !== null && !this.state.isActive(i, C) && f.push(C);
        if (f.length) {
          const C = f[Math.floor(Math.random() * f.length)];
          return this.startMotion(i, C, r, {
            sound: a,
            volume: n,
            expression: o,
            resetExpression: l,
            onFinish: h,
            onError: u,
            loop: c
          });
        }
      }
      return !1;
    });
  }
  /**
   * Stops current audio playback and lipsync.
   */
  stopSpeaking() {
    this.currentAudio && (D.dispose(this.currentAudio), this.currentAudio = void 0);
  }
  /**
   * Stops all playing motions as well as the sound.
   */
  stopAllMotions() {
    this._stopAllMotions(), this.state.reset(), this.stopSpeaking();
  }
  /**
   * Updates parameters of the core model.
   * @param model - The core model.
   * @param now - Current time in milliseconds.
   * @return True if the parameters have been actually updated.
   */
  update(t, e) {
    var i;
    return this.isFinished() && (this.playing && (this.playing = !1, this.emit("motionFinish")), this.state.shouldOverrideExpression() && ((i = this.expressionManager) == null || i.restoreExpression()), this.state.complete(), this.state.shouldRequestIdleMotion() && this.startRandomMotion(this.groups.idle, pt.IDLE)), this.updateParameters(t, e);
  }
  /**
   * Move the mouth for lipsync.
   * @returns The current lipsync value.
   */
  mouthSync() {
    return this.currentAnalyzer ? D.analyze(this.currentAnalyzer) : 0;
  }
  /**
   * Destroys the instance and releases all resources.
   * @emits {@link MotionManagerEvents.destroy}
   */
  destroy() {
    var t;
    this.destroyed = !0, this.emit("destroy"), this.stopAllMotions(), (t = this.expressionManager) == null || t.destroy();
    const e = this;
    e.definitions = void 0, e.motionGroups = void 0;
  }
  /**
   * Loads a motion and applies the given expression with FORCE priority.
   * @param group - The motion group.
   * @param index - The motion index.
   * @param expression - Expression to apply (optional).
   * @returns The loaded motion, or null if not started.
   * @protected
   */
  getMotionAndApplyExpression(t, e, i) {
    return V(this, null, function* () {
      if (this.destroyed || !this.state.reserve(t, e, pt.FORCE))
        return null;
      const r = this.getMotionDefinition(t, e);
      if (!r)
        return null;
      this.currentAudio && D.dispose(this.currentAudio);
      const a = yield this.loadMotion(t, e);
      return this.state.start(a, t, e, pt.FORCE) ? (this.state.shouldOverrideExpression() && this.expressionManager && this.expressionManager.resetExpression(), B.log(this.tag, "Start motion:", this.getMotionName(r)), this.emit("motionStart", t, e, void 0), i && this.expressionManager && this.state.shouldOverrideExpression() && (yield this.expressionManager.setExpression(i)), a) : null;
    });
  }
  getMotionDefinition(t, e) {
    var i, r;
    const a = (r = (i = this.definitions) == null ? void 0 : i[t]) == null ? void 0 : r[e];
    return a || B.warn(this.tag, `Undefined motion at "${t}"[${e}]`), a;
  }
}
function qn(s, t) {
  s.a = t, s.b = 0, s.c = 0, s.d = t;
}
function Jn(s) {
  const t = [];
  for (const [e, i] of Object.entries(s))
    typeof i == "number" && t.push([e, i]);
  return t;
}
function Kn(s, t, e, i) {
  var r, a;
  const n = ae({
    width: Qe,
    height: ht
  }, i), o = (r = n.width) != null ? r : Qe, l = (a = n.height) != null ? a : ht;
  s.identity(), s.scale(o / Qe, l / ht);
  const h = t * s.a, u = e * s.d, c = n.x !== void 0 && n.x - o / 2 || n.centerX !== void 0 && n.centerX || n.left !== void 0 && n.left - o / 2 || n.right !== void 0 && n.right + o / 2 || 0, g = n.y !== void 0 && n.y - l / 2 || n.centerY !== void 0 && n.centerY || n.top !== void 0 && n.top - l / 2 || n.bottom !== void 0 && n.bottom + l / 2 || 0;
  return s.translate(h * c, -u * g), {
    width: h,
    height: u
  };
}
function Sr(s, t) {
  return ht * t * s.scale;
}
function br(s) {
  return ht * s.scale;
}
function Zn(s, t, e) {
  s.scale = e / (ht * t);
}
function Qn(s, t) {
  s.scale = t / ht;
}
function Fe(s, t) {
  s.x = t;
}
function Ee(s, t) {
  s.y = t;
}
function to(s, t, e) {
  Fe(s, e - Sr(s, t) / 2);
}
function eo(s, t) {
  Ee(s, t - br(s) / 2);
}
function io(s, t, e) {
  Fe(s, e - Sr(s, t));
}
function so(s, t) {
  Ee(s, t - br(s));
}
function ro(s, t, e, i) {
  if (t <= 0 || e <= 0)
    return s.identity(), { width: 0, height: 0 };
  const r = Jn(i), a = t / e, n = { scale: 1, x: 0, y: 0 };
  for (const [u, c] of r)
    u === "width" ? Zn(n, a, c) : u === "height" && Qn(n, c);
  for (const [u, c] of r)
    u === "x" ? Fe(n, c) : u === "y" ? Ee(n, c) : u === "centerX" ? to(n, a, c) : u === "centerY" ? eo(n, c) : u === "top" ? Ee(n, c) : u === "bottom" ? so(n, c) : u === "left" ? Fe(n, c) : u === "right" && io(n, a, c);
  const o = e / ht, l = ht * a / 2, h = ht / 2;
  return s.identity(), qn(s, n.scale), s.tx = o * (n.x + l) - t * n.scale / 2, s.ty = o * (h - n.y) - e * n.scale / 2, {
    width: t * n.scale,
    height: e * n.scale
  };
}
function ao(s, t) {
  if (!Array.isArray(s))
    return [];
  const e = [];
  for (const i of s) {
    if (!i || typeof i != "object")
      continue;
    const r = i, a = typeof r.id == "string" ? r.id : typeof r.Id == "string" ? r.Id : void 0, n = typeof r.name == "string" ? r.name : typeof r.Name == "string" ? r.Name : void 0;
    !a || !n || e.push({
      id: a,
      name: n,
      index: t(a)
    });
  }
  return e;
}
const no = { x: 0, y: 0, width: 0, height: 0 };
class oo extends Te {
  constructor() {
    super(...arguments), p(this, "focusController", new Gn()), p(this, "pose"), p(this, "physics"), p(this, "originalWidth", 0), p(this, "originalHeight", 0), p(this, "width", 0), p(this, "height", 0), p(this, "localTransform", new Ft()), p(this, "drawingMatrix", new Ft()), p(this, "hitAreas", {}), p(this, "textureFlipY", !1), p(this, "viewport", [0, 0, 0, 0]), p(this, "destroyed", !1);
  }
  /**
   * Should be called in the constructor of derived class.
   */
  init() {
    this.setupLayout(), this.setupHitAreas();
  }
  /**
   * Sets up the model's size and local transform by the model's layout.
   */
  setupLayout() {
    const t = this, e = this.getSize();
    t.originalWidth = e[0], t.originalHeight = e[1];
    const i = Kn(
      this.localTransform,
      this.originalWidth,
      this.originalHeight,
      this.getLayout()
    );
    t.width = i.width, t.height = i.height;
  }
  /**
   * Sets up the hit areas by their definitions in settings.
   */
  setupHitAreas() {
    const t = this.getHitAreaDefs();
    this.hitAreas = {};
    for (const e of t)
      e.name && (this.hitAreas[e.name] = e);
  }
  /**
   * Hit-test on the model.
   * @param x - Position in model canvas.
   * @param y - Position in model canvas.
   * @return The names of the *hit* hit areas. Can be empty if none is hit.
   */
  hitTest(t, e) {
    return Object.keys(this.hitAreas).filter((i) => this.isHit(i, t, e));
  }
  /**
   * Hit-test for a single hit area.
   * @param hitAreaName - The hit area's name.
   * @param x - Position in model canvas.
   * @param y - Position in model canvas.
   * @return True if hit.
   */
  isHit(t, e, i) {
    const r = this.hitAreas[t];
    if (!r)
      return !1;
    let a = r.index;
    if (a < 0) {
      if (!r.id || (a = this.getDrawableIndex(r.id), a < 0))
        return !1;
      r.index = a;
    }
    const n = this.getDrawableBounds(a, no);
    return n.x <= e && e <= n.x + n.width && n.y <= i && i <= n.y + n.height;
  }
  /**
   * Gets a drawable's bounds.
   * @param index - Index of the drawable.
   * @param bounds - Object to store the output values.
   * @return The bounds in model canvas space.
   */
  getDrawableBounds(t, e) {
    const i = this.getDrawableVertices(t);
    let r = i[0], a = i[0], n = i[1], o = i[1];
    for (let l = 0; l < i.length; l += 2) {
      const h = i[l], u = i[l + 1];
      r = Math.min(h, r), a = Math.max(h, a), n = Math.min(u, n), o = Math.max(u, o);
    }
    return e ?? (e = {}), e.x = r, e.y = n, e.width = a - r, e.height = o - n, e;
  }
  /**
   * Updates the model's transform.
   * @param transform - The world transform.
   */
  updateTransform(t) {
    this.drawingMatrix.copyFrom(t).append(this.localTransform);
  }
  /**
   * Updates the model's parameters.
   * @param dt - Elapsed time in milliseconds from last frame.
   * @param _now - Current time in milliseconds.
   */
  update(t, e) {
    this.focusController.update(t);
  }
  /**
   * Destroys the model and all related resources.
   * @emits {@link `InternalModelEvents.destroy` | destroy}
   */
  destroy() {
    this.destroyed = !0, this.emit("destroy"), this.motionManager.destroy(), this.motionManager = void 0, this.parallelMotionManager.forEach((t) => t.destroy()), this.parallelMotionManager = [];
  }
  // noinspection JSValidateJSDoc
  /**
   * Updates all active motions for the model and emits lifecycle events.
   *
   * This method coordinates the update cycle for both primary and parallel motion managers,
   * ensuring all animations are synchronized with the current timestamp. It emits events
   * before and after the update process, allowing external listeners to hook into the motion
   * lifecycle. The return value indicates whether any motion was actively updated during this cycle.
   *
   * @param {object} model - The model instance to apply motion updates to.
   * @param {number} now - The current timestamp (in milliseconds) used to calculate motion progress.
   * @returns {boolean} Returns `true` if any motion (primary or parallel) was updated; `false` otherwise.
   *
   * @emits beforeMotionUpdate - Triggered before any motion updates are processed.
   * @emits afterMotionUpdate - Triggered after all motion updates are completed.
   *
   */
  updateMotions(t, e) {
    this.emit("beforeMotionUpdate");
    const i = this.motionManager.update(t, e), r = this.parallelMotionManager.map((n) => n.update(t, e)), a = i || r.reduce((n, o) => n || o, !1);
    return this.emit("afterMotionUpdate"), a;
  }
}
const lo = "XHRLoader";
class rs extends Error {
  constructor(t, e, i, r = !1) {
    super(t), this.url = e, this.status = i, this.aborted = r;
  }
}
const It = class Z {
  /**
   * Creates a managed XHR.
   * @param target - If provided, the XHR will be canceled when receiving an "destroy" event from the target.
   * @param url - The URL.
   * @param type - The XHR response type.
   * @param onload - Load listener.
   * @param onerror - Error handler.
   */
  static createXHR(t, e, i, r, a) {
    const n = new XMLHttpRequest();
    if (Z.allXhrSet.add(n), t) {
      let o = Z.xhrMap.get(t);
      o ? o.add(n) : (o = /* @__PURE__ */ new Set([n]), Z.xhrMap.set(t, o));
    }
    return n.open("GET", e), n.responseType = i, n.onload = () => {
      var o;
      (n.status === 200 || n.status === 0) && n.response ? r(n.response) : (o = n.onerror) == null || o.call(n, new ProgressEvent("error"));
    }, n.onerror = () => {
      B.warn(
        lo,
        `Failed to load resource as ${n.responseType} (Status ${n.status}): ${e}`
      ), a(new rs("Network error.", e, n.status));
    }, n.onabort = () => a(new rs("Aborted.", e, n.status, !0)), n.onloadend = () => {
      var o;
      Z.allXhrSet.delete(n), t && ((o = Z.xhrMap.get(t)) == null || o.delete(n));
    }, n;
  }
  /**
   * Cancels all XHRs related to this target.
   */
  static cancelXHRs() {
    var t;
    (t = Z.xhrMap.get(this)) == null || t.forEach((e) => {
      e.abort(), Z.allXhrSet.delete(e);
    }), Z.xhrMap.delete(this);
  }
  /**
   * Release all XHRs.
   */
  static release() {
    Z.allXhrSet.forEach((t) => t.abort()), Z.allXhrSet.clear(), Z.xhrMap = /* @__PURE__ */ new WeakMap();
  }
};
p(It, "xhrMap", /* @__PURE__ */ new WeakMap());
p(It, "allXhrSet", /* @__PURE__ */ new Set());
p(It, "loader", (s) => new Promise((t, e) => {
  const i = s.target, r = s.target && typeof It.cancelXHRs == "function" ? It.cancelXHRs.bind(s.target) : void 0, a = It.createXHR(
    s.target,
    s.settings ? s.settings.resolveURL(s.url) : s.url,
    s.type,
    (n) => {
      s.result = n, t();
    },
    e
  );
  if (s.target && r && typeof i.listeners == "function" && typeof i.once == "function") {
    const n = i.listeners("destroy");
    (!Array.isArray(n) || !n.includes(r)) && i.once("destroy", r);
  }
  a.send();
}));
let uo = It;
function Pr(s, t) {
  let e = -1;
  return i(0);
  function i(r, a) {
    if (a) return Promise.reject(a);
    if (r <= e) return Promise.reject(new Error("next() called multiple times"));
    e = r;
    const n = s[r];
    if (!n) return Promise.resolve();
    try {
      return Promise.resolve(n(t, i.bind(null, r + 1)));
    } catch (o) {
      const l = o instanceof Error ? o : new Error(String(o));
      return Promise.reject(l);
    }
  }
}
class Et {
  /**
   * Loads a resource.
   * @return Promise that resolves with the loaded data in a format that's consistent with the specified `type`.
   */
  static load(t) {
    return V(this, null, function* () {
      return yield Pr(this.middlewares, t), t.result;
    });
  }
}
p(Et, "middlewares", [uo.loader]);
class Ne extends ke {
  constructor(t) {
    if (super(t), p(this, "moc"), p(this, "textures"), p(this, "layout"), p(this, "hitAreas"), p(this, "initParams"), p(this, "initOpacities"), p(this, "expressions"), p(this, "motions", {}), !Ne.isValidJSON(t))
      throw new TypeError("Invalid JSON.");
    this.moc = t.model, Zt("string", t, this, "textures", "textures"), this.copy(t);
  }
  /**
   * Checks if a JSON object is valid model settings.
   * @param json
   */
  static isValidJSON(t) {
    if (!t || typeof t != "object")
      return !1;
    const e = Array.isArray(t.textures) ? t.textures.every((i) => typeof i == "string") : !1;
    return typeof t.model == "string" && e;
  }
  /**
   * Validates and copies *optional* properties from raw JSON.
   */
  copy(t) {
    Kt("string", t, this, "name", "name"), Kt("string", t, this, "pose", "pose"), Kt("string", t, this, "physics", "physics"), Kt("object", t, this, "layout", "layout"), Kt("object", t, this, "motions", "motions"), Zt("object", t, this, "hit_areas", "hitAreas"), Zt("object", t, this, "expressions", "expressions"), Zt("object", t, this, "init_params", "initParams"), Zt("object", t, this, "init_opacities", "initOpacities");
    const e = this.getFileStem(this.moc);
    this.setModelName(this.name, e);
  }
  replaceFiles(t) {
    super.replaceFiles(t);
    for (const [e, i] of Object.entries(this.motions))
      for (let r = 0; r < i.length; r++)
        i[r].file = t(i[r].file, `motions.${e}[${r}].file`), i[r].sound !== void 0 && (i[r].sound = t(i[r].sound, `motions.${e}[${r}].sound`));
    if (this.expressions)
      for (let e = 0; e < this.expressions.length; e++)
        this.expressions[e].file = t(this.expressions[e].file, `expressions[${e}].file`);
  }
}
const ho = 0.5, co = 4096;
function go({
  lod: s,
  effectiveScale: t,
  textureWidth: e,
  textureHeight: i,
  lodScaleThreshold: r,
  lodTextureSizeThreshold: a,
  lodMaxLevel: n
}) {
  if (Br(s) !== "single-auto" || !Number.isFinite(t) || t <= 0)
    return;
  const o = Math.floor(e), l = Math.floor(i);
  if (o <= 1 || l <= 1)
    return;
  const h = as(r, ho);
  if (t >= h)
    return;
  const u = as(
    a,
    co
  );
  if (Math.max(o, l) < u)
    return;
  const c = Math.round(Math.log2(1 / t)), g = Math.max(1, Math.floor(Math.log2(Math.max(o, l)))), d = Math.min(g, mo(n, g)), m = fo(Math.max(1, c), 1, d), f = lt(2, m);
  return {
    level: m,
    width: Math.max(1, Math.round(o / f)),
    height: Math.max(1, Math.round(l / f))
  };
}
function Br(s) {
  return s === !1 || s === "single-auto" ? s : "full";
}
function po(s) {
  return s === "nearest" ? "nearest" : "linear";
}
function as(s, t) {
  return s !== void 0 && Number.isFinite(s) && s > 0 ? s : t;
}
function mo(s, t) {
  return s !== void 0 && Number.isFinite(s) && s >= 1 ? Math.floor(s) : t;
}
function fo(s, t, e) {
  return Math.min(e, Math.max(t, s));
}
function _o(s) {
  const [t = ""] = s.split(/[?#]/, 1), e = t.slice(t.lastIndexOf("/") + 1), i = e.lastIndexOf(".");
  if (!(i <= 0 || i === e.length - 1))
    return e.slice(i + 1).toLowerCase();
}
function yo(s, t = {}) {
  const e = Mi.config, i = e?.crossOrigin, r = e?.preferCreateImageBitmap, a = e?.preferWorkers;
  return t.crossOrigin !== void 0 && e && (e.crossOrigin = t.crossOrigin), t.preferCreateImageBitmap === !1 && e && (e.preferCreateImageBitmap = !1, e.preferWorkers = !1), ie.load({
    src: s,
    format: t.format,
    parser: "texture",
    data: {
      autoGenerateMipmaps: Br(t.lod) === "full"
    }
  }).catch((n) => {
    throw n instanceof Error ? n : new Error("Texture loading error", { cause: n });
  }).finally(() => {
    e && (e.crossOrigin = i ?? e.crossOrigin, t.preferCreateImageBitmap === !1 && (e.preferCreateImageBitmap = r ?? e.preferCreateImageBitmap, e.preferWorkers = a ?? e.preferWorkers));
  });
}
function xo() {
}
const ns = "Live2DFactory", wr = (s, t) => V(null, null, function* () {
  if (typeof s.source == "string") {
    const e = yield Et.load({
      url: s.source,
      type: "json",
      target: s.live2dModel
    });
    e.url = typeof e.url == "string" ? e.url : s.source, s.source = e, s.live2dModel.emit("settingsJSONLoaded", e);
  }
  return t();
}), Ir = (s, t) => V(null, null, function* () {
  if (s.source instanceof ke)
    return s.settings = s.source, t();
  if (typeof s.source == "object") {
    const a = J.findRuntime(s.source);
    if (a) {
      const n = a.createModelSettings(s.source);
      return s.settings = n, s.live2dModel.emit("settingsLoaded", n), t();
    }
  }
  const e = s.source && typeof s.source.url == "string" ? s.source.url : void 0, i = J.runtimes.map((a) => a.version).join(", ");
  if (J.runtimes.length === 0)
    throw new TypeError(
      [
        "Unknown settings format: no Live2D runtimes registered.",
        'Import a published runtime entry before loading models (e.g. "<package>/cubism" for Cubism 3/4/5, "<package>/cubism-legacy" for Cubism 2).',
        e ? `Settings URL: ${e}` : void 0
      ].filter(Boolean).join(`
`)
    );
  const r = (() => {
    try {
      return !s.source || typeof s.source != "object" || Array.isArray(s.source) ? void 0 : Object.keys(s.source).slice(0, 30).join(", ");
    } catch {
      return;
    }
  })();
  throw new TypeError(
    [
      "Unknown settings format: no matching runtime found for the loaded settings JSON.",
      i ? `Registered runtimes (versions): ${i}` : void 0,
      r ? `Settings JSON keys: ${r}` : void 0,
      e ? `Settings URL: ${e}` : void 0
    ].filter(Boolean).join(`
`)
  );
}), Ar = (s, t) => {
  if (s.settings) {
    const e = J.findRuntime(s.settings);
    if (e)
      return e.ready().then(() => t());
  }
  return t();
}, Fr = (s, t) => V(null, null, function* () {
  yield t();
  const e = s.internalModel;
  if (e) {
    const i = s.settings, r = J.findRuntime(i);
    if (r) {
      const a = [], n = i instanceof Ne ? "json" : "arraybuffer";
      i.pose && a.push(
        Et.load({
          settings: i,
          url: i.pose,
          type: n,
          target: e
        }).then((o) => {
          e.pose = r.createPose(e.coreModel, o), s.live2dModel.emit("poseLoaded", e.pose);
        }).catch((o) => {
          s.live2dModel.emit("poseLoadError", o), B.warn(ns, "Failed to load pose.", o);
        })
      ), i.physics && a.push(
        Et.load({
          settings: i,
          url: i.physics,
          type: n,
          target: e
        }).then((o) => {
          e.physics = r.createPhysics(e.coreModel, o), s.live2dModel.emit("physicsLoaded", e.physics);
        }).catch((o) => {
          s.live2dModel.emit("physicsLoadError", o), B.warn(ns, "Failed to load physics.", o);
        })
      ), a.length && (yield Promise.all(a));
    }
  }
}), Er = (s, t) => V(null, null, function* () {
  if (s.settings) {
    const e = s.live2dModel, i = ae({
      crossOrigin: s.options.crossOrigin
    }, s.options.textureOptions);
    s.settings instanceof Ne && (i.preferCreateImageBitmap = !1);
    const r = Promise.all(
      s.settings.textures.map((a) => {
        const n = s.settings.resolveURL(a);
        return yo(n, dr(ae({}, i), {
          format: _o(a)
        }));
      })
    );
    if (r.catch(xo), yield t(), s.internalModel)
      e.internalModel = s.internalModel, e.emit("modelLoaded", s.internalModel);
    else
      throw new TypeError("Missing internal model.");
    e.textures = yield r, e.emit("textureLoaded", e.textures);
  } else
    throw new TypeError("Missing settings.");
}), Rr = (s, t) => V(null, null, function* () {
  const e = s.settings;
  if (e instanceof ke) {
    const i = J.findRuntime(e);
    if (!i)
      throw new TypeError("Unknown model settings.");
    const r = yield Et.load({
      settings: e,
      url: e.moc,
      type: "arraybuffer",
      target: s.live2dModel
    });
    if (!i.isValidMoc(r))
      throw new Error("Invalid moc data");
    const a = i.createCoreModel(r);
    return s.internalModel = i.createInternalModel(a, e, s.options), t();
  }
  throw new TypeError("Missing settings.");
}), ut = class be {
  /**
   * Resolves the path of a resource file to the object URL.
   * @param settingsURL - Object URL of the settings file.
   * @param filePath - Resource file path.
   * @return Resolved object URL.
   */
  static resolveURL(t, e) {
    var i;
    const r = (i = be.filesMap[t]) == null ? void 0 : i[e];
    if (r === void 0)
      throw new Error("Cannot find this file from uploaded files: " + e);
    return r;
  }
  /**
   * Consumes the files by storing their object URLs. Files not defined in the settings will be ignored.
   */
  static upload(t, e) {
    const i = {};
    for (const r of e.getDefinedFiles()) {
      const a = decodeURI(xr(e.url, r)), n = t.find((o) => o.webkitRelativePath === a);
      n && (i[r] = URL.createObjectURL(n));
    }
    be.filesMap[e._objectURL] = i;
  }
  /**
   * Creates a ModelSettings by given files.
   * @return Promise that resolves with the created ModelSettings.
   */
  static createSettings(t) {
    return V(this, null, function* () {
      const e = t.find(
        (o) => o.name.endsWith("model.json") || o.name.endsWith("model3.json")
      );
      if (!e)
        throw new TypeError("Settings file not found");
      const i = yield be.readText(e), r = JSON.parse(i);
      r.url = e.webkitRelativePath;
      const a = J.findRuntime(r);
      if (!a)
        throw new Error("Unknown settings JSON");
      const n = a.createModelSettings(r);
      return n._objectURL = URL.createObjectURL(e), n;
    });
  }
  /**
   * Reads a file as text in UTF-8.
   */
  static readText(t) {
    return V(this, null, function* () {
      return new Promise((e, i) => {
        const r = new FileReader();
        r.onload = () => e(r.result), r.onerror = i, r.readAsText(t, "utf8");
      });
    });
  }
};
p(ut, "live2dFactory");
p(ut, "filesMap", {});
p(ut, "factory", (s, t) => V(null, null, function* () {
  if (Array.isArray(s.source) && s.source[0] instanceof File) {
    const e = s.source;
    let i = e.settings;
    if (!i)
      i = yield ut.createSettings(e);
    else if (!i._objectURL)
      throw new Error('"_objectURL" must be specified in ModelSettings');
    i.validateFiles(e.map((r) => encodeURI(r.webkitRelativePath))), ut.upload(e, i), i.resolveURL = function(r) {
      return ut.resolveURL(this._objectURL, r);
    }, s.source = i, s.live2dModel.once("modelLoaded", (r) => {
      r.once("destroy", function() {
        const a = this.settings._objectURL;
        if (URL.revokeObjectURL(a), ut.filesMap[a])
          for (const n of Object.values(ut.filesMap[a]))
            URL.revokeObjectURL(n);
        delete ut.filesMap[a];
      });
    });
  }
  return t();
}));
let Vr = ut;
const at = class N {
  /**
   * Registers a Live2DRuntime.
   */
  static registerRuntime(t) {
    N.runtimes.push(t), N.runtimes.sort((e, i) => i.version - e.version);
  }
  /**
   * Finds a runtime that matches given source.
   * @param source - Either a settings JSON object or a ModelSettings instance.
   * @return The Live2DRuntime, or undefined if not found.
   */
  static findRuntime(t) {
    for (const e of N.runtimes)
      if (e.test(t))
        return e;
  }
  /**
   * Sets up a Live2DModel, populating it with all defined resources.
   * @param live2dModel - The Live2DModel instance.
   * @param source - Can be one of: settings file URL, settings JSON object, ModelSettings instance.
   * @param options - Options for the process.
   * @return Promise that resolves when all resources have been loaded, rejects when error occurs.
   */
  static setupLive2DModel(t, e, i) {
    return V(this, null, function* () {
      const r = new Promise((o) => t.once("textureLoaded", o)), a = new Promise((o) => t.once("modelLoaded", o)), n = Promise.all([r, a]).then(
        () => t.emit("ready")
      );
      yield Pr(N.live2DModelMiddlewares, {
        live2dModel: t,
        source: e,
        options: i || {}
      }), yield n, t.emit("load");
    });
  }
  /**
   * Loads a Motion and registers the task to {@link motionTasksMap}. The task will be automatically
   * canceled when its owner - the MotionManager instance - has been destroyed.
   * @param motionManager - MotionManager that owns this Motion.
   * @param group - The motion group.
   * @param index - Index in the motion group.
   * @return Promise that resolves with the Motion, or with undefined if it can't be loaded.
   */
  static loadMotion(t, e, i) {
    var r, a;
    const n = (o) => t.emit("motionLoadError", e, i, o);
    try {
      const o = (r = t.definitions[e]) == null ? void 0 : r[i];
      if (!o)
        return Promise.resolve(void 0);
      t.once("destroy", () => N.releaseMotionTasks(t));
      let l = N.motionTasksMap.get(t);
      l || (l = {}, N.motionTasksMap.set(t, l));
      let h = l[e];
      h || (h = [], l[e] = h);
      const u = t.getMotionFile(o);
      return (a = h[i]) != null || (h[i] = Et.load({
        url: u,
        settings: t.settings,
        type: t.motionDataType,
        target: t
      }).then((c) => {
        var g;
        const d = (g = N.motionTasksMap.get(t)) == null ? void 0 : g[e];
        d && (d[i] = void 0);
        const m = c, f = t.createMotion(m, e, o);
        return t.emit("motionLoaded", e, i, f), f;
      }).catch((c) => {
        B.warn(t.tag, `Failed to load motion: ${u}
`, c), n(c);
      })), h[i];
    } catch (o) {
      B.warn(t.tag, `Failed to load motion at "${e}"[${i}]
`, o), n(o);
    }
    return Promise.resolve(void 0);
  }
  /**
   * Loads an Expression and registers the task to {@link expressionTasksMap}. The task will be automatically
   * canceled when its owner - the ExpressionManager instance - has been destroyed.
   * @param expressionManager - ExpressionManager that owns this Expression.
   * @param index - Index of the Expression.
   * @return Promise that resolves with the Expression, or with undefined if it can't be loaded.
   */
  static loadExpression(t, e) {
    var i, r;
    const a = (n) => t.emit("expressionLoadError", e, n);
    try {
      const n = t.definitions[e];
      if (!n)
        return Promise.resolve(void 0);
      t.once(
        "destroy",
        () => N.releaseExpressionTasks(t)
      );
      let o = N.expressionTasksMap.get(t);
      o || (o = [], N.expressionTasksMap.set(t, o));
      const l = t.getExpressionFile(n), h = (i = t.expressionDataType) != null ? i : "json";
      return (r = o[e]) != null || (o[e] = Et.load({
        url: l,
        settings: t.settings,
        type: h,
        target: t
      }).then((u) => {
        const c = N.expressionTasksMap.get(t);
        c && (c[e] = void 0);
        const g = u, d = t.createExpression(g, n);
        return t.emit("expressionLoaded", e, d), d;
      }).catch((u) => {
        B.warn(t.tag, `Failed to load expression: ${l}
`, u), a(u);
      })), o[e];
    } catch (n) {
      B.warn(t.tag, `Failed to load expression at [${e}]
`, n), a(n);
    }
    return Promise.resolve(void 0);
  }
  static releaseMotionTasks(t) {
    N.motionTasksMap.delete(t);
  }
  static releaseExpressionTasks(t) {
    N.expressionTasksMap.delete(t);
  }
};
p(at, "runtimes", []);
p(at, "urlToJSON", wr);
p(at, "jsonToSettings", Ir);
p(at, "waitUntilReady", Ar);
p(at, "setupOptionals", Fr);
p(at, "setupEssentials", Er);
p(at, "createInternalModel", Rr);
p(at, "live2DModelMiddlewares", [
  Vr.factory,
  wr,
  Ir,
  Ar,
  Fr,
  Er,
  Rr
]);
p(at, "motionTasksMap", /* @__PURE__ */ new WeakMap());
p(at, "expressionTasksMap", /* @__PURE__ */ new WeakMap());
let J = at;
Mr.prototype._loadMotion = function(s, t) {
  return J.loadMotion(this, s, t);
};
Cr.prototype._loadExpression = function(s) {
  return J.loadExpression(this, s);
};
Vr.live2dFactory = J;
const Lr = class Tr {
  constructor(t, {
    autoUpdate: e = !0,
    autoHitTest: i = !0,
    autoFocus: r = !0,
    autoInteract: a,
    ticker: n
  } = {}) {
    p(this, "model"), p(this, "destroyed", !1), p(this, "_ticker"), p(this, "_autoUpdate", !1), p(this, "_autoHitTest", !1), p(this, "_autoFocus", !1);
    var o;
    n ?? (n = (o = Tr.defaultTicker) != null ? o : typeof PIXI < "u" ? PIXI.Ticker.shared : Ca.shared), a !== void 0 && (i = a, r = a, B.warn(
      t.tag,
      "options.autoInteract is deprecated since v0.5.0, use autoHitTest and autoFocus instead."
    )), this.model = t, this.ticker = n, this.autoUpdate = e, this.autoHitTest = i, this.autoFocus = r, (i || r) && (this.model.eventMode = "static");
  }
  get ticker() {
    return this._ticker;
  }
  set ticker(t) {
    var e, i;
    this._ticker && this._ticker.remove(de, this), this._ticker = t, this._autoUpdate && ((e = this._ticker) == null || e.add(de, this), (i = this._ticker) == null || i.start());
  }
  /**
   * @see {@link AutomatorOptions.autoUpdate}
   */
  get autoUpdate() {
    return this._autoUpdate;
  }
  set autoUpdate(t) {
    var e;
    this.destroyed || (t ? this._ticker ? (this._ticker.add(de, this), this._autoUpdate = !0) : B.warn(
      this.model.tag,
      "No Ticker to be used for automatic updates. Either set option.ticker when creating Live2DModel, or expose PIXI to global scope (window.PIXI = PIXI)."
    ) : ((e = this._ticker) == null || e.remove(de, this), this._autoUpdate = !1));
  }
  /**
   * @see {@link AutomatorOptions.autoHitTest}
   */
  get autoHitTest() {
    return this._autoHitTest;
  }
  set autoHitTest(t) {
    t !== this.autoHitTest && (t ? this.model.on("pointertap", ls, this) : this.model.off("pointertap", ls, this), this._autoHitTest = t);
  }
  /**
   * @see {@link AutomatorOptions.autoFocus}
   */
  get autoFocus() {
    return this._autoFocus;
  }
  set autoFocus(t) {
    t !== this.autoFocus && (t ? (this.model.on("globalpointermove", ge, this), this.model.on("pointermove", ge, this)) : (this.model.off("globalpointermove", ge, this), this.model.off("pointermove", ge, this)), this._autoFocus = t);
  }
  /**
   * @see {@link AutomatorOptions.autoInteract}
   */
  get autoInteract() {
    return this._autoHitTest && this._autoFocus;
  }
  set autoInteract(t) {
    this.autoHitTest = t, this.autoFocus = t;
  }
  onTickerUpdate() {
    const t = this.ticker.deltaMS;
    this.model.update(t);
  }
  onTap(t) {
    this.model.tap(t.global.x, t.global.y);
  }
  onPointerMove(t) {
    this.model.focus(t.global.x, t.global.y);
  }
  destroy() {
    this.autoFocus = !1, this.autoHitTest = !1, this.autoUpdate = !1, this.ticker = void 0, this.destroyed = !0;
  }
};
p(Lr, "defaultTicker");
let os = Lr;
function de() {
  this.onTickerUpdate();
}
function ls(s) {
  this.onTap(s);
}
function ge(s) {
  this.onPointerMove(s);
}
class Co extends _n {
}
const K = new xa(), vo = new Ft(), Mo = new Ft(), So = { x: 0, y: 0, width: 0, height: 0 }, yt = new or();
let us = !1;
class Pi {
  constructor(t) {
    this.renderer = t;
  }
  addPrepare(t, e) {
    var i, r;
    (r = (i = this.renderer.renderPipes.batch) == null ? void 0 : i.break) == null || r.call(i, e), e.add({
      renderPipeId: "live2d",
      action: "prepare",
      canBundle: !1,
      prepare: t
    });
  }
  addRenderable(t, e) {
    var i, r;
    (r = (i = this.renderer.renderPipes.batch) == null ? void 0 : i.break) == null || r.call(i, e), e.add(t);
  }
  execute(t) {
    if (!(t instanceof Io)) {
      t.prepare();
      return;
    }
    const e = t;
    !e.visible || e.alpha <= 0 || e.renderLive2D(this.renderer);
  }
  updateRenderable() {
  }
  destroyRenderable() {
  }
  validateRenderable() {
    return !1;
  }
  destroy() {
  }
}
p(Pi, "extension", {
  type: [L.WebGLPipes],
  name: "live2d"
});
const Vu = Pi;
function bo(s) {
  const t = s;
  t.renderPipes.live2d || (us || (us = !0, console.warn(
    "[untitled-pixi-live2d-engine] Lazy Live2D render pipe registration is deprecated. Register Live2DPlugin explicitly with `extensions.add(Live2DPlugin)` before creating the Pixi renderer."
  )), t.renderPipes.live2d = new Pi(s));
}
function Po(s) {
  return Math.max(Math.hypot(s.a, s.b), Math.hypot(s.c, s.d));
}
function Bo(s) {
  if (!s || typeof s != "object")
    return !1;
  const { width: t, height: e } = s;
  return typeof t == "number" && t > 0 && typeof e == "number" && e > 0;
}
function wo(s, t, e, i, r) {
  var a, n;
  const o = s.source.resource;
  if (!Bo(o))
    return;
  const l = W.get().createCanvas(e, i), h = l.getContext("2d");
  if (!h)
    return;
  try {
    h.clearRect(0, 0, e, i), h.imageSmoothingEnabled = r !== "nearest", "imageSmoothingQuality" in h && r !== "nearest" && (h.imageSmoothingQuality = "high"), h.drawImage(
      o,
      0,
      0,
      s.source.pixelWidth,
      s.source.pixelHeight,
      0,
      0,
      e,
      i
    );
  } catch {
    return;
  }
  const u = `${(n = (a = s.label) != null ? a : s.source.label) != null ? n : "Live2DTexture"} LOD ${t}`;
  return new xi({
    label: u,
    source: new va({
      resource: l,
      width: e,
      height: i,
      resolution: 1,
      scaleMode: po(r),
      autoGenerateMipmaps: !1,
      label: u
    })
  });
}
class Io extends ya {
  /**
   * Creates a new Live2DModel instance.
   * @param options - Options for Live2DModel and Automator.
   */
  constructor(t) {
    var e;
    super(), p(this, "renderPipeId", "live2d"), p(this, "tag", "Live2DModel(uninitialized)"), p(this, "internalModel"), p(this, "textures", []), p(this, "textureOptions"), p(this, "anchorMode"), p(this, "textureLODStates", []), p(this, "textureLODFailures", []), p(this, "transform", new Co()), p(this, "anchor"), p(this, "_bounds", new or()), p(this, "_boundsDirty", !0), p(this, "_boundsRetryAfterDraw", !1), p(this, "gl", null), p(this, "elapsedTime", 0), p(this, "deltaTime", 0), p(this, "automator"), p(this, "currentGlId", 0), p(this, "renderLive2D", (i) => {
      var r, a, n, o, l;
      if (!(i instanceof Ma))
        throw new Error("Renderer is not supported");
      i.geometry.resetState(), i.shader.resetState(), i.texture.resetState();
      let h = !1;
      this.gl !== i.gl && (this.gl = i.gl, this.internalModel.updateWebGLContext(i.gl, this.generateUID()), h = !0);
      const { projectionMatrix: u, offset: c, worldTransformMatrix: g } = i.globalUniforms.globalUniformData, d = Mo.copyFrom(g).append(this.groupTransform), m = Po(d) * i.resolution;
      for (let P = 0; P < this.textures.length; P++) {
        const I = this.textures[P];
        let b = this.resolveTextureForRender(P, I, m);
        try {
          this.uploadTextureForRender(i, b, h);
        } catch {
          if (b === I)
            throw new Error("Failed to upload Live2D texture.");
          const G = this.textureLODStates[P];
          G?.texture === b && (this.markTextureLODFailure(P, I, G.level), this.destroyTextureLODState(P)), b = I, this.uploadTextureForRender(i, b, h);
        }
        this.internalModel.bindTexture(P, i.texture.getGlSource(b.source).texture);
      }
      const f = i.renderTarget.viewport, _ = i.renderTarget.renderTarget;
      let C = f.y;
      _?.isRoot && (C = _.colorTexture.source.pixelHeight - f.height - f.y), this.internalModel.viewport = [f.x, C, f.width, f.height];
      const A = this.deltaTime;
      this.deltaTime = 0, A && this.internalModel.update(A, this.elapsedTime), d.tx -= (r = c?.x) != null ? r : 0, d.ty -= (a = c?.y) != null ? a : 0;
      const x = vo.copyFrom(u).append(d);
      this.internalModel.updateTransform(x), this.internalModel.draw(i.gl), this._boundsRetryAfterDraw && this.updateDrawableBounds(!0), i.state.resetState(), i.texture.resetState();
      const y = (n = i.renderTarget) == null ? void 0 : n.defaultClearColor, F = (l = (o = i.renderTarget) == null ? void 0 : o.adaptor) == null ? void 0 : l._clearColorCache;
      y && (i.gl.clearColor(y[0], y[1], y[2], y[3]), F && (F[0] = y[0], F[1] = y[1], F[2] = y[2], F[3] = y[3]));
    }), this.textureOptions = t?.textureOptions, this.anchorMode = (e = t?.anchorMode) != null ? e : "canvas", this.anchor = new ee(
      {
        _onUpdate: () => this.onAnchorChange()
      },
      0,
      0
    ), this.automator = new os(this, t), this.once("modelLoaded", () => this.initializeOnModelLoad(t));
  }
  /** @internal */
  get isRenderable() {
    return !0;
  }
  /** @internal */
  get canBundle() {
    return !1;
  }
  /**
   * Creates a Live2DModel from given source.
   * @param source - Can be one of: settings file URL, settings JSON object, ModelSettings instance.
   * @param options - Options for the creation.
   * @return Promise that resolves with the Live2DModel.
   */
  static from(t, e) {
    return V(this, null, function* () {
      const i = new this(e);
      return yield J.setupLive2DModel(i, t, e), i;
    });
  }
  /**
   * Synchronous version of `Live2DModel.from()`. This method immediately returns a Live2DModel instance,
   * whose resources have not been loaded. Therefore, this model can't be manipulated or rendered
   * until the "load" event has been emitted.
   *
   * ```js
   * // no `await` here as it's not a Promise
   * const model = Live2DModel.fromSync('shizuku.model.json');
   *
   * // these will cause errors!
   * // app.stage.addChild(model);
   * // model.motion('tap_body');
   *
   * model.once('load', () => {
   *     // now it's safe
   *     app.stage.addChild(model);
   *     model.motion('tap_body');
   * });
   * ```
   * @param source - Model source, can be a file path, JSON object, or ModelSettings instance.
   * @param options - Options for the model creation.
   * @returns The created Live2DModel instance.
   */
  static fromSync(t, e) {
    const i = new this(e);
    return J.setupLive2DModel(i, t, e).then(() => {
      var r;
      return (r = e?.onLoad) == null ? void 0 : r.call(e);
    }).catch((r) => {
      var a;
      return (a = e?.onError) == null ? void 0 : a.call(e, r);
    }), i;
  }
  /**
   * Registers the class of `PIXI.Ticker` for auto updating.
   * @deprecated Use {@link Live2DModelOptions.ticker} instead.
   * @param tickerClass - The Ticker class to be registered.
   */
  static registerTicker(t) {
    os.defaultTicker = t.shared;
  }
  /** @internal */
  get bounds() {
    return this.internalModel ? (this._boundsDirty && this.updateDrawableBounds(), this._bounds) : (this._bounds.set(0, 0, 0, 0), this._bounds);
  }
  updateDrawableBounds(t = !1) {
    if (!this.internalModel) {
      this._bounds.set(0, 0, 0, 0), this._boundsDirty = !1;
      return;
    }
    const e = this.internalModel.getDrawableIDs();
    yt.clear();
    for (let i = 0; i < e.length; i++) {
      const r = e[i], a = this.internalModel.getDrawableIndex(r);
      if (a < 0)
        continue;
      const n = this.internalModel.getDrawableBounds(a, So);
      !Number.isFinite(n.x) || !Number.isFinite(n.y) || !Number.isFinite(n.width) || !Number.isFinite(n.height) || yt.addFrame(
        n.x,
        n.y,
        n.x + n.width,
        n.y + n.height,
        Ft.IDENTITY
      );
    }
    if (this._bounds.clear(), yt.isValid && yt.isPositive)
      this._bounds.addFrame(
        yt.minX,
        yt.minY,
        yt.maxX,
        yt.maxY,
        this.internalModel.localTransform
      ), this._boundsRetryAfterDraw = !1;
    else {
      const i = this.internalModel.originalWidth || this.internalModel.width, r = this.internalModel.originalHeight || this.internalModel.height;
      this._bounds.addFrame(0, 0, i, r, this.internalModel.localTransform), this._boundsRetryAfterDraw = !0;
    }
    this._boundsDirty = !1, this._didViewChangeTick++, t && this.anchorMode === "drawable" && this.onAnchorChange();
  }
  /**
   * Updates the model and its drawable bounds before Pixi calculates filter areas.
   * Filter pipes collect their framebuffer bounds before the Live2D render pipe runs,
   * so waiting until `renderLive2D()` is too late for animated vertices.
   */
  prepareForRender() {
    if (!this.internalModel)
      return;
    const t = this.deltaTime;
    this.deltaTime = 0, t && this.internalModel.update(t, this.elapsedTime), this.updateDrawableBounds();
  }
  generateUID() {
    return ++this.currentGlId;
  }
  /**
   * Insert this model into Pixi's instruction set so zIndex ordering works with other objects.
   */
  collectRenderables(t, e, i) {
    var r, a, n, o;
    if (this.parentRenderLayer && this.parentRenderLayer !== i || this.globalDisplayStatus < 7 || !this.includeInBuild)
      return;
    this.sortableChildren && this.sortChildren(), bo(e);
    const l = e.renderPipes, h = () => {
      l.live2d.addRenderable(this, t);
    }, u = () => {
      const g = this.children, d = g.length;
      for (let m = 0; m < d; m++)
        g[m].collectRenderables(t, e, i);
    }, c = this.effects;
    if (c) {
      c.length && l.live2d.addPrepare(() => this.prepareForRender(), t);
      for (let g = 0; g < c.length; g++) {
        const d = c[g], m = d.filters;
        if (m)
          for (const f of m)
            f && typeof f.resolution == "number" && f.resolution === 1 && (f.resolution = "inherit");
        (a = (r = l[d.pipe]) == null ? void 0 : r.push) == null || a.call(r, d, this, t);
      }
      h(), u();
      for (let g = c.length - 1; g >= 0; g--) {
        const d = c[g];
        (o = (n = l[d.pipe]) == null ? void 0 : n.pop) == null || o.call(n, d, this, t);
      }
    } else
      h(), u();
  }
  /**
   * A handler of the "modelLoaded" event, invoked when the internal model has been loaded.
   * @protected
   * @param _options - The options used for initialization.
   */
  initializeOnModelLoad(t) {
    this.tag = `Live2DModel(${this.internalModel.settings.name})`, this.updateDrawableBounds(!0), this.anchorMode === "canvas" && this.onAnchorChange();
  }
  /**
   * A callback that observes {@link anchor}, invoked when the anchor's values have been changed.
   * @protected
   */
  onAnchorChange() {
    if (!(!this.internalModel || !this.pivot))
      if (this.anchorMode === "drawable") {
        const t = this.bounds;
        this.pivot.set(
          t.minX + this.anchor.x * t.width,
          t.minY + this.anchor.y * t.height
        );
      } else
        this.pivot.set(
          this.anchor.x * this.internalModel.width,
          this.anchor.y * this.internalModel.height
        );
  }
  /**
   * Shorthand to start a motion.
   * @param group - The motion group.
   * @param [index] - Index in the motion group.
   * @param [priority=2] - The priority to be applied. (0: No priority, 1: IDLE, 2:NORMAL, 3:FORCE)
   * @param {Object} options - Additional options for motion.
   * @param [options.sound] - The audio url to file or base64 content.
   * @param [options.volume=0.5] - Volume of the sound (0-1).
   * @param [options.expression] - In case you want to mix up an expression while playing sound (bind with Model.expression()).
   * @param [options.resetExpression=true] - Reset the expression to default after the motion is finished.
   * @param [options.onFinish] - Callback function when speaking completes.
   * @param [options.onError] - Callback function when an error occurs.
   * @param [options.loop] - Whether the motion should loop. Overrides Cubism 3/4/5 motion JSON loop metadata when specified.
   * @return Promise that resolves with true if the motion is successfully started, with false otherwise.
   */
  motion(t, e, i) {
    return V(this, arguments, function* (r, a, n, {
      sound: o = void 0,
      volume: l = Gt,
      expression: h = void 0,
      resetExpression: u = !0,
      onFinish: c,
      onError: g,
      loop: d = void 0
    } = {}) {
      return a === void 0 ? this.internalModel.motionManager.startRandomMotion(r, n, {
        sound: o,
        volume: l,
        expression: h,
        resetExpression: u,
        onFinish: c,
        onError: g,
        loop: d
      }) : this.internalModel.motionManager.startMotion(r, a, n, {
        sound: o,
        volume: l,
        expression: h,
        resetExpression: u,
        onFinish: c,
        onError: g,
        loop: d
      });
    });
  }
  motionLastFrame(t, e) {
    return V(this, arguments, function* (i, r, {
      expression: a = void 0
    } = {}) {
      return this.internalModel.motionManager.motionLastFrame(i, r, { expression: a });
    });
  }
  /**
   * Shorthand to start multiple motions in parallel.
   * @param motionList - The motion list, each item includes:
   *  group: The motion group,
   *  index: Index in the motion group,
   *  priority: The priority to be applied. (0: No priority, 1: IDLE, 2:NORMAL, 3:FORCE) (default: 2)
   *  ignoreParamIds: The ids to be ignored,
   *  loop: Whether the motion should loop.
   * @return Promise that resolves with a list, indicates the motion is successfully started, with false otherwise.
   */
  parallelMotion(t) {
    return V(this, null, function* () {
      this.internalModel.extendParallelMotionManager(t.length);
      const e = t.map(
        (r, a) => this.internalModel.parallelMotionManager[a].startMotion(r.group, r.index, r.priority, {
          ignoreParamIds: r.ignoreParamIds,
          loop: r.loop
        })
      ), i = [];
      for (const r of e)
        i.push(yield r);
      return i;
    });
  }
  /**
   * Shorthand to play the last frame of multiple motions in parallel and await their completion.
   *
   * This method initiates the final frame of each specified motion concurrently,
   * leveraging the internal parallel motion manager. Each motion's completion is awaited
   * sequentially, and the results are returned as an array of success flags.
   *
   * @async
   * @param {{group: string, index: number, priority?: MotionPriority}[]} motionList - Array of motions to execute.
   * @param {string} motionList.group - Motion group identifier (e.g., "idle", "walk").
   * @param {number} motionList.index - Index within the motion group.
   * @param {MotionPriority} [motionList.priority=2] - Motion priority (0: None, 1: IDLE, 2: NORMAL, 3: FORCE).
   * @returns {Promise<boolean[]>} Resolves with an array where each boolean indicates
   *                               whether the corresponding motion completed successfully.
   */
  parallelLastFrame(t) {
    return V(this, null, function* () {
      this.internalModel.extendParallelMotionManager(t.length);
      const e = t.map(
        (r, a) => this.internalModel.parallelMotionManager[a].playMotionLastFrame(r.group, r.index)
      ), i = [];
      for (const r of e)
        i.push(yield r);
      return i;
    });
  }
  /**
   * Stops all playing motions as well as the sound.
   */
  stopMotions() {
    return this.internalModel.motionManager.stopAllMotions();
  }
  /**
   * Shorthand to start speaking a sound with an expression.
   * @param sound - The audio url to file or base64 content.
   * @param {Object} options - Additional options for speaking.
   * @param [options.volume] - Volume of the sound (0-1).
   * @param [options.expression] - In case you want to mix up an expression while playing sound (bind with Model.expression()).
   * @param [options.resetExpression=true] - Reset the expression to default after the motion is finished.
   * @param [options.onFinish] - Callback function when speaking completes.
   * @param [options.onError] - Callback function when an error occurs.
   * @returns Promise that resolves with true if the sound is playing, false if it's not.
   */
  speak(t, {
    volume: e = Gt,
    expression: i,
    resetExpression: r = !0,
    onFinish: a,
    onError: n
  } = {}) {
    return this.internalModel.motionManager.speak(t, {
      volume: e,
      expression: i,
      resetExpression: r,
      onFinish: a,
      onError: n
    });
  }
  /**
   * Stop current audio playback and lipsync.
   */
  stopSpeaking() {
    return this.internalModel.motionManager.stopSpeaking();
  }
  /**
   * Shorthand to set an expression.
   * @param id - Either the index, or the name of the expression. If not presented, a random expression will be set.
   * @return Promise that resolves with true if succeeded, with false otherwise.
   */
  expression(t) {
    return this.internalModel.motionManager.expressionManager ? t === void 0 ? this.internalModel.motionManager.expressionManager.setRandomExpression() : this.internalModel.motionManager.expressionManager.setExpression(t) : Promise.resolve(!1);
  }
  /**
   * Updates the focus position. This will not cause the model to immediately look at the position,
   * instead the movement will be interpolated.
   * @param x - Position in world space.
   * @param y - Position in world space.
   * @param instant - Should the focus position be instantly applied.
   */
  focus(t, e, i = !1) {
    K.x = t, K.y = e, this.toModelPosition(K, K, !0);
    const r = K.x / this.internalModel.originalWidth * 2 - 1, a = K.y / this.internalModel.originalHeight * 2 - 1, n = Math.atan2(a, r);
    this.internalModel.focusController.focus(Math.cos(n), -Math.sin(n), i);
  }
  /**
   * Tap on the model. This will perform a hit-testing, and emit a "hit" event
   * if at least one of the hit areas is hit.
   * @param x - Position in world space.
   * @param y - Position in world space.
   * @emits {@link Live2DModelEvents.hit}
   */
  tap(t, e) {
    const i = this.hitTest(t, e);
    i.length && this.emit("hit", i);
  }
  /**
   * Hit-test on the model.
   * @param x - Position in world space.
   * @param y - Position in world space.
   * @return The names of the *hit* hit areas. Can be empty if none is hit.
   */
  hitTest(t, e) {
    return K.x = t, K.y = e, this.toModelPosition(K, K), this.internalModel.hitTest(K.x, K.y);
  }
  /**
   * Calculates the position in the canvas of original, unscaled Live2D model.
   * @param position - A Point in world space.
   * @param result - A Point to store the new value. Defaults to a new Point.
   * @param skipUpdate - True to skip the update transform.
   * @return The Point in model canvas space.
   */
  toModelPosition(t, e = t.clone(), i) {
    return i || this.updateLocalTransform(), this.toLocal(t, void 0, e, i), this.internalModel.localTransform.applyInverse(e, e), e;
  }
  /**
   * A method required by `PIXI.InteractionManager` to perform hit-testing.
   * @param point - A Point in local space.
   * @return True if the point is inside this model.
   */
  containsPoint(t) {
    return this.bounds.containsPoint(t.x, t.y);
  }
  /** @override
   * Calculates the bounds of the Live2DModel for rendering and interaction purposes.
   */
  _calculateBounds() {
    if (!this.internalModel) {
      this.getBounds().set(0, 0, 0, 0);
      return;
    }
    const t = this.bounds;
    this.getBounds().addFrame(
      t.minX,
      t.minY,
      t.maxX,
      t.maxY,
      this.transform.matrix
    );
  }
  /**
   * Updates the model. Note this method just updates the timer,
   * and the actual update will be done right before rendering the model.
   * @param dt - The elapsed time in milliseconds since last frame.
   */
  update(t) {
    this.deltaTime += t, this.elapsedTime += t;
  }
  resolveTextureForRender(t, e, i) {
    var r;
    const a = go(dr(ae({}, this.textureOptions), {
      effectiveScale: i,
      textureWidth: e.source.pixelWidth,
      textureHeight: e.source.pixelHeight
    }));
    if (!a)
      return e;
    const n = this.textureLODFailures[t];
    if (n?.source === e && n.levels.has(a.level))
      return e;
    const o = this.textureLODStates[t];
    if (o?.source === e && o.level === a.level && !o.texture.destroyed)
      return o.texture;
    this.destroyTextureLODState(t);
    const l = wo(
      e,
      a.level,
      a.width,
      a.height,
      (r = this.textureOptions) == null ? void 0 : r.lodFilter
    );
    return l ? (this.textureLODStates[t] = {
      source: e,
      level: a.level,
      texture: l
    }, l) : (this.markTextureLODFailure(t, e, a.level), e);
  }
  markTextureLODFailure(t, e, i) {
    let r = this.textureLODFailures[t];
    r?.source !== e && (r = { source: e, levels: /* @__PURE__ */ new Set() }, this.textureLODFailures[t] = r), r.levels.add(i);
  }
  destroyTextureLODState(t) {
    const e = this.textureLODStates[t];
    e && (e.texture.destroy(!0), this.textureLODStates[t] = void 0);
  }
  destroyTextureLODStates() {
    for (let t = 0; t < this.textureLODStates.length; t++)
      this.destroyTextureLODState(t);
    this.textureLODFailures.length = 0;
  }
  uploadTextureForRender(t, e, i) {
    const r = !!e.source._gpuData[t.uid];
    (i || !r) && (t.gl.pixelStorei(
      WebGLRenderingContext.UNPACK_FLIP_Y_WEBGL,
      this.internalModel.textureFlipY
    ), t.texture.bind(e, 0));
  }
  /**
   * Destroys the model and all related resources. This takes the same options and also
   * behaves the same as `PIXI.Container#destroy`.
   * @param options - Options parameter. A boolean will act as if all options
   *  have been set to that value
   * @param [options.children=false] - if set to true, all the children will have their destroy
   *  method called as well. `options` will be passed on to those calls.
   * @param [options.texture=false] - Only used for child Sprites if `options.children` is set to true
   *  Should it destroy the texture of the child sprite
   * @param [options.baseTexture=false] - Only used for child Sprites if `options.children` is set to true
   *  Should it destroy the base texture of the child sprite
   */
  destroy(t) {
    this.emit("destroy"), this.destroyTextureLODStates(), t?.texture && this.textures.forEach((e) => e.destroy(t.baseTexture)), this.automator.destroy(), this.internalModel.destroy(), super.destroy(t);
  }
}
if (typeof window > "u" || typeof window.Live2DCubismCore > "u")
  throw new Error(
    "Could not find Cubism runtime. This plugin requires live2dcubismcore.js to be loaded."
  );
class M {
  /**
   * コンストラクタ
   */
  constructor(t, e) {
    this.x = t, this.y = e, this.x = t ?? 0, this.y = e ?? 0;
  }
  /**
   * ベクトルの加算
   *
   * @param vector2 加算するベクトル値
   * @return 加算結果 ベクトル値
   */
  add(t) {
    const e = new M(0, 0);
    return e.x = this.x + t.x, e.y = this.y + t.y, e;
  }
  /**
   * ベクトルの減算
   *
   * @param vector2 減算するベクトル値
   * @return 減算結果 ベクトル値
   */
  substract(t) {
    const e = new M(0, 0);
    return e.x = this.x - t.x, e.y = this.y - t.y, e;
  }
  /**
   * ベクトルの乗算
   *
   * @param vector2 乗算するベクトル値
   * @return 乗算結果 ベクトル値
   */
  multiply(t) {
    const e = new M(0, 0);
    return e.x = this.x * t.x, e.y = this.y * t.y, e;
  }
  /**
   * ベクトルの乗算(スカラー)
   *
   * @param scalar 乗算するスカラー値
   * @return 乗算結果 ベクトル値
   */
  multiplyByScaler(t) {
    return this.multiply(new M(t, t));
  }
  /**
   * ベクトルの除算
   *
   * @param vector2 除算するベクトル値
   * @return 除算結果 ベクトル値
   */
  division(t) {
    const e = new M(0, 0);
    return e.x = this.x / t.x, e.y = this.y / t.y, e;
  }
  /**
   * ベクトルの除算(スカラー)
   *
   * @param scalar 除算するスカラー値
   * @return 除算結果 ベクトル値
   */
  divisionByScalar(t) {
    return this.division(new M(t, t));
  }
  /**
   * ベクトルの長さを取得する
   *
   * @return ベクトルの長さ
   */
  getLength() {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }
  /**
   * ベクトルの距離の取得
   *
   * @param a 点
   * @return ベクトルの距離
   */
  getDistanceWith(t) {
    return Math.sqrt(
      (this.x - t.x) * (this.x - t.x) + (this.y - t.y) * (this.y - t.y)
    );
  }
  /**
   * ドット積の計算
   *
   * @param a 値
   * @return 結果
   */
  dot(t) {
    return this.x * t.x + this.y * t.y;
  }
  /**
   * 正規化の適用
   */
  normalize() {
    const t = Math.pow(this.x * this.x + this.y * this.y, 0.5);
    this.x = this.x / t, this.y = this.y / t;
  }
  /**
   * 等しさの確認（等しいか？）
   *
   * 値が等しいか？
   *
   * @param rhs 確認する値
   * @return true 値は等しい
   * @return false 値は等しくない
   */
  isEqual(t) {
    return this.x == t.x && this.y == t.y;
  }
  /**
   * 等しさの確認（等しくないか？）
   *
   * 値が等しくないか？
   *
   * @param rhs 確認する値
   * @return true 値は等しくない
   * @return false 値は等しい
   */
  isNotEqual(t) {
    return !this.isEqual(t);
  }
}
var hs;
((s) => {
  s.CubismVector2 = M;
})(hs || (hs = {}));
const Or = class Pe {
  /**
   * 第一引数の値を最小値と最大値の範囲に収めた値を返す
   *
   * @param value 収められる値
   * @param min   範囲の最小値
   * @param max   範囲の最大値
   * @return 最小値と最大値の範囲に収めた値
   */
  static range(t, e, i) {
    return t < e ? t = e : t > i && (t = i), t;
  }
  /**
   * サイン関数の値を求める
   *
   * @param x 角度値（ラジアン）
   * @return サイン関数sin(x)の値
   */
  static sin(t) {
    return Math.sin(t);
  }
  /**
   * コサイン関数の値を求める
   *
   * @param x 角度値(ラジアン)
   * @return コサイン関数cos(x)の値
   */
  static cos(t) {
    return Math.cos(t);
  }
  /**
   * 値の絶対値を求める
   *
   * @param x 絶対値を求める値
   * @return 値の絶対値
   */
  static abs(t) {
    return Math.abs(t);
  }
  /**
   * 平方根(ルート)を求める
   * @param x -> 平方根を求める値
   * @return 値の平方根
   */
  static sqrt(t) {
    return Math.sqrt(t);
  }
  /**
   * 立方根を求める
   * @param x -> 立方根を求める値
   * @return 値の立方根
   */
  static cbrt(t) {
    if (t === 0)
      return t;
    let e = t;
    const i = e < 0;
    i && (e = -e);
    let r;
    return e === 1 / 0 ? r = 1 / 0 : (r = Math.exp(Math.log(e) / 3), r = (e / (r * r) + 2 * r) / 3), i ? -r : r;
  }
  /**
   * イージング処理されたサインを求める
   * フェードイン・アウト時のイージングに利用できる
   *
   * @param value イージングを行う値
   * @return イージング処理されたサイン値
   */
  static getEasingSine(t) {
    return t < 0 ? 0 : t > 1 ? 1 : 0.5 - 0.5 * this.cos(t * Math.PI);
  }
  /**
   * 大きい方の値を返す
   *
   * @param left 左辺の値
   * @param right 右辺の値
   * @return 大きい方の値
   */
  static max(t, e) {
    return t > e ? t : e;
  }
  /**
   * 小さい方の値を返す
   *
   * @param left  左辺の値
   * @param right 右辺の値
   * @return 小さい方の値
   */
  static min(t, e) {
    return t > e ? e : t;
  }
  static clamp(t, e, i) {
    return t < e ? e : i < t ? i : t;
  }
  /**
   * 角度値をラジアン値に変換する
   *
   * @param degrees   角度値
   * @return 角度値から変換したラジアン値
   */
  static degreesToRadian(t) {
    return t / 180 * Math.PI;
  }
  /**
   * ラジアン値を角度値に変換する
   *
   * @param radian    ラジアン値
   * @return ラジアン値から変換した角度値
   */
  static radianToDegrees(t) {
    return t * 180 / Math.PI;
  }
  /**
   * ２つのベクトルからラジアン値を求める
   *
   * @param from  始点ベクトル
   * @param to    終点ベクトル
   * @return ラジアン値から求めた方向ベクトル
   */
  static directionToRadian(t, e) {
    const i = Math.atan2(e.y, e.x), r = Math.atan2(t.y, t.x);
    let a = i - r;
    for (; a < -Math.PI; )
      a += Math.PI * 2;
    for (; a > Math.PI; )
      a -= Math.PI * 2;
    return a;
  }
  /**
   * ２つのベクトルから角度値を求める
   *
   * @param from  始点ベクトル
   * @param to    終点ベクトル
   * @return 角度値から求めた方向ベクトル
   */
  static directionToDegrees(t, e) {
    const i = this.directionToRadian(t, e);
    let r = this.radianToDegrees(i);
    return e.x - t.x > 0 && (r = -r), r;
  }
  /**
   * ラジアン値を方向ベクトルに変換する。
   *
   * @param totalAngle    ラジアン値
   * @return ラジアン値から変換した方向ベクトル
   */
  static radianToDirection(t) {
    const e = new M();
    return e.x = this.sin(t), e.y = this.cos(t), e;
  }
  /**
   * 三次方程式の三次項の係数が0になったときに補欠的に二次方程式の解をもとめる。
   * a * x^2 + b * x + c = 0
   *
   * @param   a -> 二次項の係数値
   * @param   b -> 一次項の係数値
   * @param   c -> 定数項の値
   * @return  二次方程式の解
   */
  static quadraticEquation(t, e, i) {
    return this.abs(t) < Pe.Epsilon ? this.abs(e) < Pe.Epsilon ? -i : -i / e : -(e + this.sqrt(e * e - 4 * t * i)) / (2 * t);
  }
  /**
   * カルダノの公式によってベジェのt値に該当する３次方程式の解を求める。
   * 重解になったときには0.0～1.0の値になる解を返す。
   *
   * a * x^3 + b * x^2 + c * x + d = 0
   *
   * @param   a -> 三次項の係数値
   * @param   b -> 二次項の係数値
   * @param   c -> 一次項の係数値
   * @param   d -> 定数項の値
   * @return  0.0～1.0の間にある解
   */
  static cardanoAlgorithmForBezier(t, e, i, r) {
    if (this.abs(t) < Pe.Epsilon)
      return this.range(this.quadraticEquation(e, i, r), 0, 1);
    const a = e / t, n = i / t, o = r / t, l = (3 * n - a * a) / 3, h = l / 3, u = (2 * a * a * a - 9 * a * n + 27 * o) / 27, c = u / 2, g = c * c + h * h * h, d = 0.5, m = d + 0.01;
    if (g < 0) {
      const x = -l / 3, y = x * x * x, F = this.sqrt(y), P = -u / (2 * F), I = this.range(P, -1, 1), b = Math.acos(I), G = 2 * this.cbrt(F), _t = G * this.cos(b / 3) - a / 3;
      if (this.abs(_t - d) < m)
        return this.range(_t, 0, 1);
      const Yt = G * this.cos((b + 2 * Math.PI) / 3) - a / 3;
      if (this.abs(Yt - d) < m)
        return this.range(Yt, 0, 1);
      const qt = G * this.cos((b + 4 * Math.PI) / 3) - a / 3;
      return this.range(qt, 0, 1);
    }
    if (g == 0) {
      let x;
      c < 0 ? x = this.cbrt(-c) : x = -this.cbrt(c);
      const y = 2 * x - a / 3;
      if (this.abs(y - d) < m)
        return this.range(y, 0, 1);
      const F = -x - a / 3;
      return this.range(F, 0, 1);
    }
    const f = this.sqrt(g), _ = this.cbrt(f - c), C = this.cbrt(f + c), A = _ - C - a / 3;
    return this.range(A, 0, 1);
  }
  /**
   * 浮動小数点の余りを求める。
   *
   * @param dividend 被除数（割られる値）
   * @param divisor 除数（割る値）
   * @returns 余り
   */
  static mod(t, e) {
    if (!isFinite(t) || e === 0 || isNaN(t) || isNaN(e))
      return console.warn(
        `divided: ${t}, divisor: ${e} mod() returns 'NaN'.`
      ), NaN;
    const i = Math.abs(t), r = Math.abs(e);
    let a = i - Math.floor(i / r) * r;
    return a *= Math.sign(t), a;
  }
  /**
   * コンストラクタ
   */
  constructor() {
  }
};
Or.Epsilon = 1e-5;
let w = Or;
var cs;
((s) => {
  s.CubismMath = w;
})(cs || (cs = {}));
class Ue {
  /**
   * コンストラクタ
   */
  constructor() {
    this.setBeganMotionHandler = (t) => this._onBeganMotion = t, this.getBeganMotionHandler = () => this._onBeganMotion, this.setFinishedMotionHandler = (t) => this._onFinishedMotion = t, this.getFinishedMotionHandler = () => this._onFinishedMotion, this._fadeInSeconds = -1, this._fadeOutSeconds = -1, this._weight = 1, this._offsetSeconds = 0, this._isLoop = !1, this._isLoopFadeIn = !0, this._previousLoopState = this._isLoop, this._firedEventValues = new S();
  }
  /**
   * インスタンスの破棄
   */
  static delete(t) {
    t.release(), t = null;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._weight = 0;
  }
  /**
   * モデルのパラメータ
   * @param model 対象のモデル
   * @param motionQueueEntry CubismMotionQueueManagerで管理されているモーション
   * @param userTimeSeconds デルタ時間の積算値[秒]
   */
  updateParameters(t, e, i) {
    if (!e.isAvailable() || e.isFinished())
      return;
    this.setupMotionQueueEntry(e, i);
    const r = this.updateFadeWeight(e, i);
    this.doUpdateParameters(
      t,
      i,
      r,
      e
    ), e.getEndTime() > 0 && e.getEndTime() < i && e.setIsFinished(!0);
  }
  /**
   * @brief モデルの再生開始処理
   *
   * モーションの再生を開始するためのセットアップを行う。
   *
   * @param[in]   motionQueueEntry    CubismMotionQueueManagerで管理されているモーション
   * @param[in]   userTimeSeconds     デルタ時間の積算値[秒]
   */
  setupMotionQueueEntry(t, e) {
    t == null || t.isStarted() || t.isAvailable() && (t.setIsStarted(!0), t.setStartTime(e - this._offsetSeconds), t.setFadeInStartTime(e), t.getEndTime() < 0 && this.adjustEndTime(t), t._motion._onBeganMotion && t._motion._onBeganMotion(t._motion));
  }
  /**
   * @brief モデルのウェイト更新
   *
   * モーションのウェイトを更新する。
   *
   * @param[in]   motionQueueEntry    CubismMotionQueueManagerで管理されているモーション
   * @param[in]   userTimeSeconds     デルタ時間の積算値[秒]
   */
  updateFadeWeight(t, e) {
    t == null && Si.print(wt.LogLevel_Error, "motionQueueEntry is null.");
    let i = this._weight;
    const r = this._fadeInSeconds == 0 ? 1 : w.getEasingSine(
      (e - t.getFadeInStartTime()) / this._fadeInSeconds
    ), a = this._fadeOutSeconds == 0 || t.getEndTime() < 0 ? 1 : w.getEasingSine(
      (t.getEndTime() - e) / this._fadeOutSeconds
    );
    return i = i * r * a, t.setState(e, i), j(0 <= i && i <= 1), i;
  }
  /**
   * フェードインの時間を設定する
   * @param fadeInSeconds フェードインにかかる時間[秒]
   */
  setFadeInTime(t) {
    this._fadeInSeconds = t;
  }
  /**
   * フェードアウトの時間を設定する
   * @param fadeOutSeconds フェードアウトにかかる時間[秒]
   */
  setFadeOutTime(t) {
    this._fadeOutSeconds = t;
  }
  /**
   * フェードアウトにかかる時間の取得
   * @return フェードアウトにかかる時間[秒]
   */
  getFadeOutTime() {
    return this._fadeOutSeconds;
  }
  /**
   * フェードインにかかる時間の取得
   * @return フェードインにかかる時間[秒]
   */
  getFadeInTime() {
    return this._fadeInSeconds;
  }
  /**
   * モーション適用の重みの設定
   * @param weight 重み（0.0 - 1.0）
   */
  setWeight(t) {
    this._weight = t;
  }
  /**
   * モーション適用の重みの取得
   * @return 重み（0.0 - 1.0）
   */
  getWeight() {
    return this._weight;
  }
  /**
   * モーションの長さの取得
   * @return モーションの長さ[秒]
   *
   * @note ループの時は「-1」。
   *       ループでない場合は、オーバーライドする。
   *       正の値の時は取得される時間で終了する。
   *       「-1」の時は外部から停止命令がない限り終わらない処理となる。
   */
  getDuration() {
    return -1;
  }
  /**
   * モーションのループ1回分の長さの取得
   * @return モーションのループ一回分の長さ[秒]
   *
   * @note ループしない場合は、getDuration()と同じ値を返す
   *       ループ一回分の長さが定義できない場合(プログラム的に動き続けるサブクラスなど)の場合は「-1」を返す
   */
  getLoopDuration() {
    return -1;
  }
  /**
   * モーション再生の開始時刻の設定
   * @param offsetSeconds モーション再生の開始時刻[秒]
   */
  setOffsetTime(t) {
    this._offsetSeconds = t;
  }
  /**
   * ループ情報の設定
   * @param loop ループ情報
   */
  setLoop(t) {
    this._isLoop = t;
  }
  /**
   * ループ情報の取得
   * @return true ループする
   * @return false ループしない
   */
  getLoop() {
    return this._isLoop;
  }
  /**
   * ループ時のフェードイン情報の設定
   * @param loopFadeIn  ループ時のフェードイン情報
   */
  setLoopFadeIn(t) {
    this._isLoopFadeIn = t;
  }
  /**
   * ループ時のフェードイン情報の取得
   *
   * @return  true    する
   * @return  false   しない
   */
  getLoopFadeIn() {
    return this._isLoopFadeIn;
  }
  /**
   * モデルのパラメータ更新
   *
   * イベント発火のチェック。
   * 入力する時間は呼ばれるモーションタイミングを０とした秒数で行う。
   *
   * @param beforeCheckTimeSeconds 前回のイベントチェック時間[秒]
   * @param motionTimeSeconds 今回の再生時間[秒]
   */
  getFiredEvent(t, e) {
    return this._firedEventValues;
  }
  /**
   * 透明度のカーブが存在するかどうかを確認する
   *
   * @returns true  -> キーが存在する
   *          false -> キーが存在しない
   */
  isExistModelOpacity() {
    return !1;
  }
  /**
   * 透明度のカーブのインデックスを返す
   *
   * @returns success:透明度のカーブのインデックス
   */
  getModelOpacityIndex() {
    return -1;
  }
  /**
   * 透明度のIdを返す
   *
   * @param index モーションカーブのインデックス
   * @returns success:透明度のId
   */
  getModelOpacityId(t) {
    return null;
  }
  /**
   * 指定時間の透明度の値を返す
   *
   * @returns success:モーションの現在時間におけるOpacityの値
   *
   * @note  更新後の値を取るにはUpdateParameters() の後に呼び出す。
   */
  getModelOpacityValue() {
    return 1;
  }
  /**
   * 終了時刻の調整
   * @param motionQueueEntry CubismMotionQueueManagerで管理されているモーション
   */
  adjustEndTime(t) {
    const e = this.getDuration(), i = e <= 0 ? -1 : t.getStartTime() + e;
    t.setEndTime(i);
  }
}
var ds;
((s) => {
  s.ACubismMotion = Ue;
})(ds || (ds = {}));
const Ao = "FadeInTime", Fo = "FadeOutTime", gs = "Parameters", Eo = "Id", Ro = "Value", pe = "Blend", Vo = "Add", Lo = "Multiply", To = "Overwrite", ps = 1, Bi = class ot extends Ue {
  // 乗算適用の初期値
  /**
   * インスタンスを作成する。
   * @param buffer expファイルが読み込まれているバッファ
   * @param size バッファのサイズ
   * @return 作成されたインスタンス
   */
  static create(t, e) {
    const i = new ot();
    return i.parse(t, e), i;
  }
  /**
   * モデルのパラメータの更新の実行
   * @param model 対象のモデル
   * @param userTimeSeconds デルタ時間の積算値[秒]
   * @param weight モーションの重み
   * @param motionQueueEntry CubismMotionQueueManagerで管理されているモーション
   */
  doUpdateParameters(t, e, i, r) {
    for (let a = 0; a < this._parameters.getSize(); ++a) {
      const n = this._parameters.at(a);
      switch (n.blendType) {
        case 0: {
          t.addParameterValueById(
            n.parameterId,
            n.value,
            i
          );
          break;
        }
        case 1: {
          t.multiplyParameterValueById(
            n.parameterId,
            n.value,
            i
          );
          break;
        }
        case 2: {
          t.setParameterValueById(
            n.parameterId,
            n.value,
            i
          );
          break;
        }
      }
    }
  }
  /**
   * @brief 表情によるモデルのパラメータの計算
   *
   * モデルの表情に関するパラメータを計算する。
   *
   * @param[in]   model                        対象のモデル
   * @param[in]   userTimeSeconds              デルタ時間の積算値[秒]
   * @param[in]   motionQueueEntry             CubismMotionQueueManagerで管理されているモーション
   * @param[in]   expressionParameterValues    モデルに適用する各パラメータの値
   * @param[in]   expressionIndex              表情のインデックス
   * @param[in]   fadeWeight                   表情のウェイト
   */
  calculateExpressionParameters(t, e, i, r, a, n) {
    if (!(i == null || r == null) && i.isAvailable()) {
      this._fadeWeight = this.updateFadeWeight(i, e);
      for (let o = 0; o < r.getSize(); ++o) {
        const l = r.at(o);
        if (l.parameterId == null)
          continue;
        const h = l.overwriteValue = t.getParameterValueById(l.parameterId), u = this.getExpressionParameters();
        let c = -1;
        for (let _ = 0; _ < u.getSize(); ++_)
          if (l.parameterId == u.at(_).parameterId) {
            c = _;
            break;
          }
        if (c < 0) {
          a == 0 ? (l.additiveValue = ot.DefaultAdditiveValue, l.multiplyValue = ot.DefaultMultiplyValue, l.overwriteValue = h) : (l.additiveValue = this.calculateValue(
            l.additiveValue,
            ot.DefaultAdditiveValue,
            n
          ), l.multiplyValue = this.calculateValue(
            l.multiplyValue,
            ot.DefaultMultiplyValue,
            n
          ), l.overwriteValue = this.calculateValue(
            l.overwriteValue,
            h,
            n
          ));
          continue;
        }
        const g = u.at(c).value;
        let d, m, f;
        switch (u.at(c).blendType) {
          case 0:
            d = g, m = ot.DefaultMultiplyValue, f = h;
            break;
          case 1:
            d = ot.DefaultAdditiveValue, m = g, f = h;
            break;
          case 2:
            d = ot.DefaultAdditiveValue, m = ot.DefaultMultiplyValue, f = g;
            break;
          default:
            return;
        }
        a == 0 ? (l.additiveValue = d, l.multiplyValue = m, l.overwriteValue = f) : (l.additiveValue = l.additiveValue * (1 - n) + d * n, l.multiplyValue = l.multiplyValue * (1 - n) + m * n, l.overwriteValue = l.overwriteValue * (1 - n) + f * n);
      }
    }
  }
  /**
   * @brief 表情が参照しているパラメータを取得
   *
   * 表情が参照しているパラメータを取得する
   *
   * @return 表情パラメータ
   */
  getExpressionParameters() {
    return this._parameters;
  }
  /**
   * @brief 表情のフェードの値を取得
   *
   * 現在の表情のフェードのウェイト値を取得する
   *
   * @returns 表情のフェードのウェイト値
   *
   * @deprecated CubismExpressionMotion.fadeWeightが削除予定のため非推奨。
   * CubismExpressionMotionManager.getFadeWeight(index: number): number を使用してください。
   * @see CubismExpressionMotionManager#getFadeWeight(index: number)
   */
  getFadeWeight() {
    return this._fadeWeight;
  }
  parse(t, e) {
    const i = U.create(t, e);
    if (!i)
      return;
    const r = i.getRoot();
    this.setFadeInTime(
      r.getValueByString(Ao).toFloat(ps)
    ), this.setFadeOutTime(
      r.getValueByString(Fo).toFloat(ps)
    );
    const a = r.getValueByString(gs).getSize();
    this._parameters.prepareCapacity(a);
    for (let n = 0; n < a; ++n) {
      const o = r.getValueByString(gs).getValueByIndex(n), l = R.getIdManager().getId(
        o.getValueByString(Eo).getRawString()
      ), h = o.getValueByString(Ro).toFloat();
      let u;
      o.getValueByString(pe).isNull() || o.getValueByString(pe).getString() == Vo ? u = 0 : o.getValueByString(pe).getString() == Lo ? u = 1 : o.getValueByString(pe).getString() == To ? u = 2 : u = 0;
      const c = new kr();
      c.parameterId = l, c.blendType = u, c.value = h, this._parameters.pushBack(c);
    }
    U.delete(i);
  }
  /**
   * @brief ブレンド計算
   *
   * 入力された値でブレンド計算をする。
   *
   * @param source 現在の値
   * @param destination 適用する値
   * @param weight ウェイト
   * @returns 計算結果
   */
  calculateValue(t, e, i) {
    return t * (1 - i) + e * i;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    super(), this._parameters = new S(), this._fadeWeight = 0;
  }
};
Bi.DefaultAdditiveValue = 0;
Bi.DefaultMultiplyValue = 1;
let pi = Bi;
var Dr = /* @__PURE__ */ ((s) => (s[s.Additive = 0] = "Additive", s[s.Multiply = 1] = "Multiply", s[s.Overwrite = 2] = "Overwrite", s))(Dr || {});
class kr {
  // 値
}
var ms;
((s) => {
  s.CubismExpressionMotion = pi, s.ExpressionBlendType = Dr, s.ExpressionParameter = kr;
})(ms || (ms = {}));
class Nr {
  /**
   * コンストラクタ
   */
  constructor() {
    this._autoDelete = !1, this._motion = null, this._available = !0, this._finished = !1, this._started = !1, this._startTimeSeconds = -1, this._fadeInStartTimeSeconds = 0, this._endTimeSeconds = -1, this._stateTimeSeconds = 0, this._stateWeight = 0, this._lastEventCheckSeconds = 0, this._motionQueueEntryHandle = this, this._fadeOutSeconds = 0, this._isTriggeredFadeOut = !1;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._autoDelete && this._motion && Ue.delete(this._motion);
  }
  /**
   * フェードアウト時間と開始判定の設定
   * @param fadeOutSeconds フェードアウトにかかる時間[秒]
   */
  setFadeOut(t) {
    this._fadeOutSeconds = t, this._isTriggeredFadeOut = !0;
  }
  /**
   * フェードアウトの開始
   * @param fadeOutSeconds フェードアウトにかかる時間[秒]
   * @param userTimeSeconds デルタ時間の積算値[秒]
   */
  startFadeOut(t, e) {
    const i = e + t;
    this._isTriggeredFadeOut = !0, (this._endTimeSeconds < 0 || i < this._endTimeSeconds) && (this._endTimeSeconds = i);
  }
  /**
   * モーションの終了の確認
   *
   * @return true モーションが終了した
   * @return false 終了していない
   */
  isFinished() {
    return this._finished;
  }
  /**
   * モーションの開始の確認
   * @return true モーションが開始した
   * @return false 開始していない
   */
  isStarted() {
    return this._started;
  }
  /**
   * モーションの開始時刻の取得
   * @return モーションの開始時刻[秒]
   */
  getStartTime() {
    return this._startTimeSeconds;
  }
  /**
   * フェードインの開始時刻の取得
   * @return フェードインの開始時刻[秒]
   */
  getFadeInStartTime() {
    return this._fadeInStartTimeSeconds;
  }
  /**
   * フェードインの終了時刻の取得
   * @return フェードインの終了時刻の取得
   */
  getEndTime() {
    return this._endTimeSeconds;
  }
  /**
   * モーションの開始時刻の設定
   * @param startTime モーションの開始時刻
   */
  setStartTime(t) {
    this._startTimeSeconds = t;
  }
  /**
   * フェードインの開始時刻の設定
   * @param startTime フェードインの開始時刻[秒]
   */
  setFadeInStartTime(t) {
    this._fadeInStartTimeSeconds = t;
  }
  /**
   * フェードインの終了時刻の設定
   * @param endTime フェードインの終了時刻[秒]
   */
  setEndTime(t) {
    this._endTimeSeconds = t;
  }
  /**
   * モーションの終了の設定
   * @param f trueならモーションの終了
   */
  setIsFinished(t) {
    this._finished = t;
  }
  /**
   * モーション開始の設定
   * @param f trueならモーションの開始
   */
  setIsStarted(t) {
    this._started = t;
  }
  /**
   * モーションの有効性の確認
   * @return true モーションは有効
   * @return false モーションは無効
   */
  isAvailable() {
    return this._available;
  }
  /**
   * モーションの有効性の設定
   * @param v trueならモーションは有効
   */
  setIsAvailable(t) {
    this._available = t;
  }
  /**
   * モーションの状態の設定
   * @param timeSeconds 現在時刻[秒]
   * @param weight モーション尾重み
   */
  setState(t, e) {
    this._stateTimeSeconds = t, this._stateWeight = e;
  }
  /**
   * モーションの現在時刻の取得
   * @return モーションの現在時刻[秒]
   */
  getStateTime() {
    return this._stateTimeSeconds;
  }
  /**
   * モーションの重みの取得
   * @return モーションの重み
   */
  getStateWeight() {
    return this._stateWeight;
  }
  /**
   * 最後にイベントの発火をチェックした時間を取得
   *
   * @return 最後にイベントの発火をチェックした時間[秒]
   */
  getLastCheckEventSeconds() {
    return this._lastEventCheckSeconds;
  }
  /**
   * 最後にイベントをチェックした時間を設定
   * @param checkSeconds 最後にイベントをチェックした時間[秒]
   */
  setLastCheckEventSeconds(t) {
    this._lastEventCheckSeconds = t;
  }
  /**
   * フェードアウト開始判定の取得
   * @return フェードアウト開始するかどうか
   */
  isTriggeredFadeOut() {
    return this._isTriggeredFadeOut;
  }
  /**
   * フェードアウト時間の取得
   * @return フェードアウト時間[秒]
   */
  getFadeOutSeconds() {
    return this._fadeOutSeconds;
  }
  /**
   * モーションの取得
   *
   * @return モーション
   */
  getCubismMotion() {
    return this._motion;
  }
  // インスタンスごとに一意の値を持つ識別番号
}
var fs;
((s) => {
  s.CubismMotionQueueEntry = Nr;
})(fs || (fs = {}));
class ze {
  /**
   * コンストラクタ
   */
  constructor() {
    this._userTimeSeconds = 0, this._eventCallBack = null, this._eventCustomData = null, this._motions = new S();
  }
  /**
   * デストラクタ
   */
  release() {
    for (let t = 0; t < this._motions.getSize(); ++t)
      this._motions.at(t) && (this._motions.at(t).release(), this._motions.set(t, null));
    this._motions = null;
  }
  /**
   * 指定したモーションの開始
   *
   * 指定したモーションを開始する。同じタイプのモーションが既にある場合は、既存のモーションに終了フラグを立て、フェードアウトを開始させる。
   *
   * @param   motion          開始するモーション
   * @param   autoDelete      再生が終了したモーションのインスタンスを削除するなら true
   * @param   userTimeSeconds Deprecated: デルタ時間の積算値[秒] 関数内で参照していないため使用は非推奨。
   * @return                      開始したモーションの識別番号を返す。個別のモーションが終了したか否かを判定するIsFinished()の引数で使用する。開始できない時は「-1」
   */
  startMotion(t, e, i) {
    if (t == null)
      return Ur;
    let r = null;
    for (let a = 0; a < this._motions.getSize(); ++a)
      r = this._motions.at(a), r?.setFadeOut(r._motion.getFadeOutTime());
    return r = new Nr(), r._autoDelete = e, r._motion = t, this._motions.pushBack(r), r._motionQueueEntryHandle;
  }
  /**
   * 全てのモーションの終了の確認
   * @return true 全て終了している
   * @return false 終了していない
   */
  isFinished() {
    for (let t = this._motions.begin(); t.notEqual(this._motions.end()); ) {
      let e = t.ptr();
      if (e == null) {
        t = this._motions.erase(t);
        continue;
      }
      if (e._motion == null) {
        e.release(), e = null, t = this._motions.erase(t);
        continue;
      }
      if (e.isFinished())
        t.preIncrement();
      else
        return !1;
    }
    return !0;
  }
  /**
   * 指定したモーションの終了の確認
   * @param motionQueueEntryNumber モーションの識別番号
   * @return true 全て終了している
   * @return false 終了していない
   */
  isFinishedByHandle(t) {
    for (let e = this._motions.begin(); e.notEqual(this._motions.end()); e.increment()) {
      const i = e.ptr();
      if (i != null && i._motionQueueEntryHandle == t && !i.isFinished())
        return !1;
    }
    return !0;
  }
  /**
   * 全てのモーションを停止する
   */
  stopAllMotions() {
    for (let t = this._motions.begin(); t.notEqual(this._motions.end()); ) {
      let e = t.ptr();
      if (e == null) {
        t = this._motions.erase(t);
        continue;
      }
      e.release(), e = null, t = this._motions.erase(t);
    }
  }
  /**
   * @brief CubismMotionQueueEntryの配列の取得
   *
   * CubismMotionQueueEntryの配列を取得する。
   *
   * @return  CubismMotionQueueEntryの配列へのポインタ
   * @retval  NULL   見つからなかった
   */
  getCubismMotionQueueEntries() {
    return this._motions;
  }
  /**
     * 指定したCubismMotionQueueEntryの取得
  
     * @param   motionQueueEntryNumber  モーションの識別番号
     * @return  指定したCubismMotionQueueEntry
     * @return  null   見つからなかった
     */
  getCubismMotionQueueEntry(t) {
    for (let e = this._motions.begin(); e.notEqual(this._motions.end()); e.preIncrement()) {
      const i = e.ptr();
      if (i != null && i._motionQueueEntryHandle == t)
        return i;
    }
    return null;
  }
  /**
   * イベントを受け取るCallbackの登録
   *
   * @param callback コールバック関数
   * @param customData コールバックに返されるデータ
   */
  setEventCallback(t, e = null) {
    this._eventCallBack = t, this._eventCustomData = e;
  }
  /**
   * モーションを更新して、モデルにパラメータ値を反映する。
   *
   * @param   model   対象のモデル
   * @param   userTimeSeconds   デルタ時間の積算値[秒]
   * @return  true    モデルへパラメータ値の反映あり
   * @return  false   モデルへパラメータ値の反映なし(モーションの変化なし)
   */
  doUpdateMotion(t, e) {
    let i = !1;
    for (let r = this._motions.begin(); r.notEqual(this._motions.end()); ) {
      let a = r.ptr();
      if (a == null) {
        r = this._motions.erase(r);
        continue;
      }
      const n = a._motion;
      if (n == null) {
        a.release(), a = null, r = this._motions.erase(r);
        continue;
      }
      n.updateParameters(t, a, e), i = !0;
      const o = n.getFiredEvent(
        a.getLastCheckEventSeconds() - a.getStartTime(),
        e - a.getStartTime()
      );
      for (let l = 0; l < o.getSize(); ++l)
        this._eventCallBack(this, o.at(l), this._eventCustomData);
      a.setLastCheckEventSeconds(e), a.isFinished() ? (a.release(), a = null, r = this._motions.erase(r)) : (a.isTriggeredFadeOut() && a.startFadeOut(
        a.getFadeOutSeconds(),
        e
      ), r.preIncrement());
    }
    return i;
  }
  // コールバックに戻されるデータ
}
const Ur = -1;
var _s;
((s) => {
  s.CubismMotionQueueManager = ze, s.InvalidMotionQueueEntryHandleValue = Ur;
})(_s || (_s = {}));
class Oo extends Cr {
  constructor(t, e) {
    var i, r;
    super(t, e), p(this, "expressionDataType", "arraybuffer"), p(this, "queueManager", new ze()), p(this, "definitions"), this.definitions = (r = (i = t.expressions) == null ? void 0 : i.filter(
      (a) => !!a && typeof a.File == "string"
    )) != null ? r : [], this.init();
  }
  isFinished() {
    return this.queueManager.isFinished();
  }
  getExpressionIndex(t) {
    return this.definitions.findIndex((e) => e.Name === t);
  }
  getExpressionFile(t) {
    return t.File;
  }
  createExpression(t, e) {
    return pi.create(t, t.byteLength);
  }
  _setExpression(t) {
    return this.queueManager.startMotion(t, !1);
  }
  stopAllExpressions() {
    this.queueManager.stopAllMotions();
  }
  updateParameters(t, e) {
    return this.queueManager.doUpdateMotion(t, e);
  }
  createDefaultExpression() {
    const t = new TextEncoder().encode(
      JSON.stringify({ FadeInTime: 0, FadeOutTime: 0, Parameters: [] })
    ).buffer;
    return pi.create(t, t.byteLength);
  }
}
var it = /* @__PURE__ */ ((s) => (s[s.CubismMotionCurveTarget_Model = 0] = "CubismMotionCurveTarget_Model", s[s.CubismMotionCurveTarget_Parameter = 1] = "CubismMotionCurveTarget_Parameter", s[s.CubismMotionCurveTarget_PartOpacity = 2] = "CubismMotionCurveTarget_PartOpacity", s))(it || {}), O = /* @__PURE__ */ ((s) => (s[s.CubismMotionSegmentType_Linear = 0] = "CubismMotionSegmentType_Linear", s[s.CubismMotionSegmentType_Bezier = 1] = "CubismMotionSegmentType_Bezier", s[s.CubismMotionSegmentType_Stepped = 2] = "CubismMotionSegmentType_Stepped", s[s.CubismMotionSegmentType_InverseStepped = 3] = "CubismMotionSegmentType_InverseStepped", s))(O || {});
class le {
  constructor() {
    this.time = 0, this.value = 0;
  }
  // 値
}
class zr {
  /**
   * @brief コンストラクタ
   *
   * コンストラクタ。
   */
  constructor() {
    this.evaluate = null, this.basePointIndex = 0, this.segmentType = 0;
  }
  // セグメントの種類
}
class Gr {
  constructor() {
    this.type = 0, this.segmentCount = 0, this.baseSegmentIndex = 0, this.fadeInTime = 0, this.fadeOutTime = 0;
  }
  // フェードアウトにかかる時間[秒]
}
class jr {
  constructor() {
    this.fireTime = 0;
  }
}
class Hr {
  constructor() {
    this.duration = 0, this.loop = !1, this.curveCount = 0, this.eventCount = 0, this.fps = 0, this.curves = new S(), this.segments = new S(), this.points = new S(), this.events = new S();
  }
  // イベントのリスト
}
var ys;
((s) => {
  s.CubismMotionCurve = Gr, s.CubismMotionCurveTarget = it, s.CubismMotionData = Hr, s.CubismMotionEvent = jr, s.CubismMotionPoint = le, s.CubismMotionSegment = zr, s.CubismMotionSegmentType = O;
})(ys || (ys = {}));
const $ = "Meta", Do = "Duration", ko = "Loop", No = "AreBeziersRestricted", Uo = "CurveCount", zo = "Fps", Go = "TotalSegmentCount", jo = "TotalPointCount", ct = "Curves", Ho = "Target", Xo = "Id", me = "FadeInTime", fe = "FadeOutTime", xs = "Segments", Cs = "UserData", Wo = "UserDataCount", $o = "TotalUserDataSize", Yo = "Time", qo = "Value";
class wi {
  /**
   * コンストラクタ
   * @param buffer motion3.jsonが読み込まれているバッファ
   * @param size バッファのサイズ
   */
  constructor(t, e) {
    this._json = U.create(t, e);
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    U.delete(this._json);
  }
  /**
   * モーションの長さを取得する
   * @return モーションの長さ[秒]
   */
  getMotionDuration() {
    return this._json.getRoot().getValueByString($).getValueByString(Do).toFloat();
  }
  /**
   * モーションのループ情報の取得
   * @return true ループする
   * @return false ループしない
   */
  isMotionLoop() {
    return this._json.getRoot().getValueByString($).getValueByString(ko).toBoolean();
  }
  /**
   *  motion3.jsonファイルの整合性チェック
   *
   * @return 正常なファイルの場合はtrueを返す。
   */
  hasConsistency() {
    let t = !0;
    if (!this._json || !this._json.getRoot())
      return !1;
    const e = this._json.getRoot().getValueByString(ct).getVector().getSize();
    let i = 0, r = 0;
    for (let a = 0; a < e; ++a)
      for (let n = 0; n < this.getMotionCurveSegmentCount(a); ) {
        switch (n == 0 && (r += 1, n += 2), this.getMotionCurveSegment(
          a,
          n
        )) {
          case O.CubismMotionSegmentType_Linear:
            r += 1, n += 3;
            break;
          case O.CubismMotionSegmentType_Bezier:
            r += 3, n += 7;
            break;
          case O.CubismMotionSegmentType_Stepped:
            r += 1, n += 3;
            break;
          case O.CubismMotionSegmentType_InverseStepped:
            r += 1, n += 3;
            break;
          default:
            j(0);
            break;
        }
        ++i;
      }
    return e != this.getMotionCurveCount() && (E("The number of curves does not match the metadata."), t = !1), i != this.getMotionTotalSegmentCount() && (E("The number of segment does not match the metadata."), t = !1), r != this.getMotionTotalPointCount() && (E("The number of point does not match the metadata."), t = !1), t;
  }
  getEvaluationOptionFlag(t) {
    return t == 0 ? this._json.getRoot().getValueByString($).getValueByString(No).toBoolean() : !1;
  }
  /**
   * モーションカーブの個数の取得
   * @return モーションカーブの個数
   */
  getMotionCurveCount() {
    return this._json.getRoot().getValueByString($).getValueByString(Uo).toInt();
  }
  /**
   * モーションのフレームレートの取得
   * @return フレームレート[FPS]
   */
  getMotionFps() {
    return this._json.getRoot().getValueByString($).getValueByString(zo).toFloat();
  }
  /**
   * モーションのセグメントの総合計の取得
   * @return モーションのセグメントの取得
   */
  getMotionTotalSegmentCount() {
    return this._json.getRoot().getValueByString($).getValueByString(Go).toInt();
  }
  /**
   * モーションのカーブの制御店の総合計の取得
   * @return モーションのカーブの制御点の総合計
   */
  getMotionTotalPointCount() {
    return this._json.getRoot().getValueByString($).getValueByString(jo).toInt();
  }
  /**
   * モーションのフェードイン時間の存在
   * @return true 存在する
   * @return false 存在しない
   */
  isExistMotionFadeInTime() {
    return !this._json.getRoot().getValueByString($).getValueByString(me).isNull();
  }
  /**
   * モーションのフェードアウト時間の存在
   * @return true 存在する
   * @return false 存在しない
   */
  isExistMotionFadeOutTime() {
    return !this._json.getRoot().getValueByString($).getValueByString(fe).isNull();
  }
  /**
   * モーションのフェードイン時間の取得
   * @return フェードイン時間[秒]
   */
  getMotionFadeInTime() {
    return this._json.getRoot().getValueByString($).getValueByString(me).toFloat();
  }
  /**
   * モーションのフェードアウト時間の取得
   * @return フェードアウト時間[秒]
   */
  getMotionFadeOutTime() {
    return this._json.getRoot().getValueByString($).getValueByString(fe).toFloat();
  }
  /**
   * モーションのカーブの種類の取得
   * @param curveIndex カーブのインデックス
   * @return カーブの種類
   */
  getMotionCurveTarget(t) {
    return this._json.getRoot().getValueByString(ct).getValueByIndex(t).getValueByString(Ho).getRawString();
  }
  /**
   * モーションのカーブのIDの取得
   * @param curveIndex カーブのインデックス
   * @return カーブのID
   */
  getMotionCurveId(t) {
    return R.getIdManager().getId(
      this._json.getRoot().getValueByString(ct).getValueByIndex(t).getValueByString(Xo).getRawString()
    );
  }
  /**
   * モーションのカーブのフェードイン時間の存在
   * @param curveIndex カーブのインデックス
   * @return true 存在する
   * @return false 存在しない
   */
  isExistMotionCurveFadeInTime(t) {
    return !this._json.getRoot().getValueByString(ct).getValueByIndex(t).getValueByString(me).isNull();
  }
  /**
   * モーションのカーブのフェードアウト時間の存在
   * @param curveIndex カーブのインデックス
   * @return true 存在する
   * @return false 存在しない
   */
  isExistMotionCurveFadeOutTime(t) {
    return !this._json.getRoot().getValueByString(ct).getValueByIndex(t).getValueByString(fe).isNull();
  }
  /**
   * モーションのカーブのフェードイン時間の取得
   * @param curveIndex カーブのインデックス
   * @return フェードイン時間[秒]
   */
  getMotionCurveFadeInTime(t) {
    return this._json.getRoot().getValueByString(ct).getValueByIndex(t).getValueByString(me).toFloat();
  }
  /**
   * モーションのカーブのフェードアウト時間の取得
   * @param curveIndex カーブのインデックス
   * @return フェードアウト時間[秒]
   */
  getMotionCurveFadeOutTime(t) {
    return this._json.getRoot().getValueByString(ct).getValueByIndex(t).getValueByString(fe).toFloat();
  }
  /**
   * モーションのカーブのセグメントの個数を取得する
   * @param curveIndex カーブのインデックス
   * @return モーションのカーブのセグメントの個数
   */
  getMotionCurveSegmentCount(t) {
    return this._json.getRoot().getValueByString(ct).getValueByIndex(t).getValueByString(xs).getVector().getSize();
  }
  /**
   * モーションのカーブのセグメントの値の取得
   * @param curveIndex カーブのインデックス
   * @param segmentIndex セグメントのインデックス
   * @return セグメントの値
   */
  getMotionCurveSegment(t, e) {
    return this._json.getRoot().getValueByString(ct).getValueByIndex(t).getValueByString(xs).getValueByIndex(e).toFloat();
  }
  /**
   * イベントの個数の取得
   * @return イベントの個数
   */
  getEventCount() {
    return this._json.getRoot().getValueByString($).getValueByString(Wo).toInt();
  }
  /**
   *  イベントの総文字数の取得
   * @return イベントの総文字数
   */
  getTotalEventValueSize() {
    return this._json.getRoot().getValueByString($).getValueByString($o).toInt();
  }
  /**
   * イベントの時間の取得
   * @param userDataIndex イベントのインデックス
   * @return イベントの時間[秒]
   */
  getEventTime(t) {
    return this._json.getRoot().getValueByString(Cs).getValueByIndex(t).getValueByString(Yo).toFloat();
  }
  /**
   * イベントの取得
   * @param userDataIndex イベントのインデックス
   * @return イベントの文字列
   */
  getEventValue(t) {
    return new rt(
      this._json.getRoot().getValueByString(Cs).getValueByIndex(t).getValueByString(qo).getRawString()
    );
  }
  // motion3.jsonのデータ
}
var Xr = /* @__PURE__ */ ((s) => (s[s.EvaluationOptionFlag_AreBeziersRistricted = 0] = "EvaluationOptionFlag_AreBeziersRistricted", s))(Xr || {}), vs;
((s) => {
  s.CubismMotionJson = wi;
})(vs || (vs = {}));
const Jo = "EyeBlink", Ko = "LipSync", Zo = "Model", Qo = "Parameter", tl = "PartOpacity", _e = "Opacity", el = !1;
function Q(s, t, e) {
  const i = new le();
  return i.time = s.time + (t.time - s.time) * e, i.value = s.value + (t.value - s.value) * e, i;
}
function Wr(s, t) {
  let e = (t - s[0].time) / (s[1].time - s[0].time);
  return e < 0 && (e = 0), s[0].value + (s[1].value - s[0].value) * e;
}
function il(s, t) {
  let e = (t - s[0].time) / (s[3].time - s[0].time);
  e < 0 && (e = 0);
  const i = Q(s[0], s[1], e), r = Q(s[1], s[2], e), a = Q(s[2], s[3], e), n = Q(i, r, e), o = Q(r, a, e);
  return Q(n, o, e).value;
}
function sl(s, t) {
  const e = t, i = s[0].time, r = s[3].time, a = s[1].time, n = s[2].time, o = r - 3 * n + 3 * a - i, l = 3 * n - 6 * a + 3 * i, h = 3 * a - 3 * i, u = i - e, c = w.cardanoAlgorithmForBezier(o, l, h, u), g = Q(s[0], s[1], c), d = Q(s[1], s[2], c), m = Q(s[2], s[3], c), f = Q(g, d, c), _ = Q(d, m, c);
  return Q(f, _, c).value;
}
function $r(s, t) {
  return s[0].value;
}
function Yr(s, t) {
  return s[1].value;
}
function ei(s, t, e, i, r) {
  const a = s.curves.at(t);
  let n = -1;
  const o = a.baseSegmentIndex + a.segmentCount;
  let l = 0;
  for (let u = a.baseSegmentIndex; u < o; ++u)
    if (l = s.segments.at(u).basePointIndex + (s.segments.at(u).segmentType == O.CubismMotionSegmentType_Bezier ? 3 : 1), s.points.at(l).time > e) {
      n = u;
      break;
    }
  if (n == -1)
    return i && e < r ? rl(
      s,
      o - 1,
      s.segments.at(a.baseSegmentIndex).basePointIndex,
      l,
      e,
      r
    ) : s.points.at(l).value;
  const h = s.segments.at(n);
  return h.evaluate(s.points.get(h.basePointIndex), e);
}
function rl(s, t, e, i, r, a) {
  const n = [
    new le(),
    new le()
  ];
  {
    const o = s.points.at(i);
    n[0].time = o.time, n[0].value = o.value;
  }
  {
    const o = s.points.at(e);
    n[1].time = a, n[1].value = o.value;
  }
  switch (s.segments.at(t).segmentType) {
    case O.CubismMotionSegmentType_Linear:
    case O.CubismMotionSegmentType_Bezier:
    default:
      return Wr(n, r);
    case O.CubismMotionSegmentType_Stepped:
      return $r(n);
    case O.CubismMotionSegmentType_InverseStepped:
      return Yr(n);
  }
}
class Ge extends Ue {
  /**
   * コンストラクタ
   */
  constructor() {
    super(), this._motionBehavior = 1, this._sourceFrameRate = 30, this._loopDurationSeconds = -1, this._isLoop = !1, this._isLoopFadeIn = !0, this._lastWeight = 0, this._motionData = null, this._modelCurveIdEyeBlink = null, this._modelCurveIdLipSync = null, this._modelCurveIdOpacity = null, this._eyeBlinkParameterIds = null, this._lipSyncParameterIds = null, this._modelOpacity = 1, this._debugMode = !1;
  }
  /**
   * インスタンスを作成する
   *
   * @param buffer motion3.jsonが読み込まれているバッファ
   * @param size バッファのサイズ
   * @param onFinishedMotionHandler モーション再生終了時に呼び出されるコールバック関数
   * @param onBeganMotionHandler モーション再生開始時に呼び出されるコールバック関数
   * @param shouldCheckMotionConsistency motion3.json整合性チェックするかどうか
   * @return 作成されたインスタンス
   */
  static create(t, e, i, r, a = !1) {
    const n = new Ge();
    if (n.parse(t, e, a), n._motionData)
      n._sourceFrameRate = n._motionData.fps, n._loopDurationSeconds = n._motionData.duration, n._onFinishedMotion = i, n._onBeganMotion = r;
    else
      return yr(n), null;
    return n;
  }
  /**
   * モデルのパラメータの更新の実行
   * @param model             対象のモデル
   * @param userTimeSeconds   現在の時刻[秒]
   * @param fadeWeight        モーションの重み
   * @param motionQueueEntry  CubismMotionQueueManagerで管理されているモーション
   */
  doUpdateParameters(t, e, i, r) {
    this._modelCurveIdEyeBlink == null && (this._modelCurveIdEyeBlink = R.getIdManager().getId(Jo)), this._modelCurveIdLipSync == null && (this._modelCurveIdLipSync = R.getIdManager().getId(Ko)), this._modelCurveIdOpacity == null && (this._modelCurveIdOpacity = R.getIdManager().getId(_e)), this._motionBehavior === 1 && this._previousLoopState !== this._isLoop && (this.adjustEndTime(r), this._previousLoopState = this._isLoop);
    let a = e - r.getStartTime();
    a < 0 && (a = 0);
    let n = Number.MAX_VALUE, o = Number.MAX_VALUE;
    const l = 64;
    let h = 0, u = 0;
    this._eyeBlinkParameterIds.getSize() > l && ne(
      "too many eye blink targets : {0}",
      this._eyeBlinkParameterIds.getSize()
    ), this._lipSyncParameterIds.getSize() > l && ne(
      "too many lip sync targets : {0}",
      this._lipSyncParameterIds.getSize()
    );
    const c = this._fadeInSeconds <= 0 ? 1 : w.getEasingSine(
      (e - r.getFadeInStartTime()) / this._fadeInSeconds
    ), g = this._fadeOutSeconds <= 0 || r.getEndTime() < 0 ? 1 : w.getEasingSine(
      (r.getEndTime() - e) / this._fadeOutSeconds
    );
    let d, m, f, _ = a, C = this._motionData.duration;
    const A = this._motionBehavior === 1 && this._isLoop;
    if (this._isLoop)
      for (this._motionBehavior === 1 && (C += 1 / this._motionData.fps); _ > C; )
        _ -= C;
    const x = this._motionData.curves;
    for (m = 0; m < this._motionData.curveCount && x.at(m).type == it.CubismMotionCurveTarget_Model; ++m)
      d = ei(this._motionData, m, _, A, C), x.at(m).id == this._modelCurveIdEyeBlink ? o = d : x.at(m).id == this._modelCurveIdLipSync ? n = d : x.at(m).id == this._modelCurveIdOpacity && (this._modelOpacity = d, t.setModelOapcity(this.getModelOpacityValue()));
    for (; m < this._motionData.curveCount && x.at(m).type == it.CubismMotionCurveTarget_Parameter; ++m) {
      if (f = t.getParameterIndex(x.at(m).id), f == -1)
        continue;
      const y = t.getParameterValueByIndex(f);
      if (d = ei(this._motionData, m, _, A, C), o != Number.MAX_VALUE) {
        for (let P = 0; P < this._eyeBlinkParameterIds.getSize() && P < l; ++P)
          if (this._eyeBlinkParameterIds.at(P) == x.at(m).id) {
            d *= o, u |= 1 << P;
            break;
          }
      }
      if (n != Number.MAX_VALUE) {
        for (let P = 0; P < this._lipSyncParameterIds.getSize() && P < l; ++P)
          if (this._lipSyncParameterIds.at(P) == x.at(m).id) {
            d += n, h |= 1 << P;
            break;
          }
      }
      t.isRepeat(f) && (d = t.getParameterRepeatValue(f, d));
      let F;
      if (x.at(m).fadeInTime < 0 && x.at(m).fadeOutTime < 0)
        F = y + (d - y) * i;
      else {
        let P, I;
        x.at(m).fadeInTime < 0 ? P = c : P = x.at(m).fadeInTime == 0 ? 1 : w.getEasingSine(
          (e - r.getFadeInStartTime()) / x.at(m).fadeInTime
        ), x.at(m).fadeOutTime < 0 ? I = g : I = x.at(m).fadeOutTime == 0 || r.getEndTime() < 0 ? 1 : w.getEasingSine(
          (r.getEndTime() - e) / x.at(m).fadeOutTime
        );
        const b = this._weight * P * I;
        F = y + (d - y) * b;
      }
      t.setParameterValueByIndex(f, F, 1);
    }
    {
      if (o != Number.MAX_VALUE)
        for (let y = 0; y < this._eyeBlinkParameterIds.getSize() && y < l; ++y) {
          const F = t.getParameterValueById(
            this._eyeBlinkParameterIds.at(y)
          );
          if (u >> y & 1)
            continue;
          const P = F + (o - F) * i;
          t.setParameterValueById(this._eyeBlinkParameterIds.at(y), P);
        }
      if (n != Number.MAX_VALUE)
        for (let y = 0; y < this._lipSyncParameterIds.getSize() && y < l; ++y) {
          const F = t.getParameterValueById(
            this._lipSyncParameterIds.at(y)
          );
          if (h >> y & 1)
            continue;
          const P = F + (n - F) * i;
          t.setParameterValueById(this._lipSyncParameterIds.at(y), P);
        }
    }
    for (; m < this._motionData.curveCount && x.at(m).type == it.CubismMotionCurveTarget_PartOpacity; ++m)
      f = t.getParameterIndex(x.at(m).id), f != -1 && (d = ei(this._motionData, m, _, A, C), t.setParameterValueByIndex(f, d));
    a >= C && (this._isLoop ? this.updateForNextLoop(r, e, _) : (this._onFinishedMotion && this._onFinishedMotion(this), r.setIsFinished(!0))), this._lastWeight = i;
  }
  /**
   * ループ情報の設定
   * @param loop ループ情報
   */
  setIsLoop(t) {
    E(
      "setIsLoop() is a deprecated function. Please use setLoop()."
    ), this._isLoop = t;
  }
  /**
   * ループ情報の取得
   * @return true ループする
   * @return false ループしない
   */
  isLoop() {
    return E(
      "isLoop() is a deprecated function. Please use getLoop()."
    ), this._isLoop;
  }
  /**
   * ループ時のフェードイン情報の設定
   * @param loopFadeIn  ループ時のフェードイン情報
   */
  setIsLoopFadeIn(t) {
    E(
      "setIsLoopFadeIn() is a deprecated function. Please use setLoopFadeIn()."
    ), this._isLoopFadeIn = t;
  }
  /**
   * ループ時のフェードイン情報の取得
   *
   * @return  true    する
   * @return  false   しない
   */
  isLoopFadeIn() {
    return E(
      "isLoopFadeIn() is a deprecated function. Please use getLoopFadeIn()."
    ), this._isLoopFadeIn;
  }
  /**
   * Sets the version of the Motion Behavior.
   *
   * @param Specifies the version of the Motion Behavior.
   */
  setMotionBehavior(t) {
    this._motionBehavior = t;
  }
  /**
   * Gets the version of the Motion Behavior.
   *
   * @return Returns the version of the Motion Behavior.
   */
  getMotionBehavior() {
    return this._motionBehavior;
  }
  /**
   * モーションの長さを取得する。
   *
   * @return  モーションの長さ[秒]
   */
  getDuration() {
    return this._isLoop ? -1 : this._loopDurationSeconds;
  }
  /**
   * モーションのループ時の長さを取得する。
   *
   * @return  モーションのループ時の長さ[秒]
   */
  getLoopDuration() {
    return this._loopDurationSeconds;
  }
  /**
   * パラメータに対するフェードインの時間を設定する。
   *
   * @param parameterId     パラメータID
   * @param value           フェードインにかかる時間[秒]
   */
  setParameterFadeInTime(t, e) {
    const i = this._motionData.curves;
    for (let r = 0; r < this._motionData.curveCount; ++r)
      if (t == i.at(r).id) {
        i.at(r).fadeInTime = e;
        return;
      }
  }
  /**
   * パラメータに対するフェードアウトの時間の設定
   * @param parameterId     パラメータID
   * @param value           フェードアウトにかかる時間[秒]
   */
  setParameterFadeOutTime(t, e) {
    const i = this._motionData.curves;
    for (let r = 0; r < this._motionData.curveCount; ++r)
      if (t == i.at(r).id) {
        i.at(r).fadeOutTime = e;
        return;
      }
  }
  /**
   * パラメータに対するフェードインの時間の取得
   * @param    parameterId     パラメータID
   * @return   フェードインにかかる時間[秒]
   */
  getParameterFadeInTime(t) {
    const e = this._motionData.curves;
    for (let i = 0; i < this._motionData.curveCount; ++i)
      if (t == e.at(i).id)
        return e.at(i).fadeInTime;
    return -1;
  }
  /**
   * パラメータに対するフェードアウトの時間を取得
   *
   * @param   parameterId     パラメータID
   * @return   フェードアウトにかかる時間[秒]
   */
  getParameterFadeOutTime(t) {
    const e = this._motionData.curves;
    for (let i = 0; i < this._motionData.curveCount; ++i)
      if (t == e.at(i).id)
        return e.at(i).fadeOutTime;
    return -1;
  }
  /**
   * 自動エフェクトがかかっているパラメータIDリストの設定
   * @param eyeBlinkParameterIds    自動まばたきがかかっているパラメータIDのリスト
   * @param lipSyncParameterIds     リップシンクがかかっているパラメータIDのリスト
   */
  setEffectIds(t, e) {
    this._eyeBlinkParameterIds = t, this._lipSyncParameterIds = e;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._motionData = void 0, this._motionData = null;
  }
  /**
   *
   * @param motionQueueEntry
   * @param userTimeSeconds
   * @param time
   */
  updateForNextLoop(t, e, i) {
    switch (this._motionBehavior) {
      case 1:
      default:
        t.setStartTime(e - i), this._isLoopFadeIn && t.setFadeInStartTime(e - i), this._onFinishedMotion != null && this._onFinishedMotion(this);
        break;
      case 0:
        t.setStartTime(e), this._isLoopFadeIn && t.setFadeInStartTime(e);
        break;
    }
  }
  /**
   * motion3.jsonをパースする。
   *
   * @param motionJson  motion3.jsonが読み込まれているバッファ
   * @param size        バッファのサイズ
   * @param shouldCheckMotionConsistency motion3.json整合性チェックするかどうか
   */
  parse(t, e, i = !1) {
    let r = new wi(t, e);
    if (!r) {
      r.release(), r = void 0;
      return;
    }
    if (i && !r.hasConsistency()) {
      r.release(), X("Inconsistent motion3.json.");
      return;
    }
    this._motionData = new Hr(), this._motionData.duration = r.getMotionDuration(), this._motionData.loop = r.isMotionLoop(), this._motionData.curveCount = r.getMotionCurveCount(), this._motionData.fps = r.getMotionFps(), this._motionData.eventCount = r.getEventCount();
    const a = r.getEvaluationOptionFlag(
      Xr.EvaluationOptionFlag_AreBeziersRistricted
    );
    r.isExistMotionFadeInTime() ? this._fadeInSeconds = r.getMotionFadeInTime() < 0 ? 1 : r.getMotionFadeInTime() : this._fadeInSeconds = 1, r.isExistMotionFadeOutTime() ? this._fadeOutSeconds = r.getMotionFadeOutTime() < 0 ? 1 : r.getMotionFadeOutTime() : this._fadeOutSeconds = 1, this._motionData.curves.updateSize(
      this._motionData.curveCount,
      Gr,
      !0
    ), this._motionData.segments.updateSize(
      r.getMotionTotalSegmentCount(),
      zr,
      !0
    ), this._motionData.points.updateSize(
      r.getMotionTotalPointCount(),
      le,
      !0
    ), this._motionData.events.updateSize(
      this._motionData.eventCount,
      jr,
      !0
    );
    let n = 0, o = 0;
    for (let l = 0; l < this._motionData.curveCount; ++l) {
      r.getMotionCurveTarget(l) == Zo ? this._motionData.curves.at(l).type = it.CubismMotionCurveTarget_Model : r.getMotionCurveTarget(l) == Qo ? this._motionData.curves.at(l).type = it.CubismMotionCurveTarget_Parameter : r.getMotionCurveTarget(l) == tl ? this._motionData.curves.at(l).type = it.CubismMotionCurveTarget_PartOpacity : E(
        'Warning : Unable to get segment type from Curve! The number of "CurveCount" may be incorrect!'
      ), this._motionData.curves.at(l).id = r.getMotionCurveId(l), this._motionData.curves.at(l).baseSegmentIndex = o, this._motionData.curves.at(l).fadeInTime = r.isExistMotionCurveFadeInTime(l) ? r.getMotionCurveFadeInTime(l) : -1, this._motionData.curves.at(l).fadeOutTime = r.isExistMotionCurveFadeOutTime(l) ? r.getMotionCurveFadeOutTime(l) : -1;
      for (let h = 0; h < r.getMotionCurveSegmentCount(l); ) {
        switch (h == 0 ? (this._motionData.segments.at(o).basePointIndex = n, this._motionData.points.at(n).time = r.getMotionCurveSegment(l, h), this._motionData.points.at(n).value = r.getMotionCurveSegment(l, h + 1), n += 1, h += 2) : this._motionData.segments.at(o).basePointIndex = n - 1, r.getMotionCurveSegment(
          l,
          h
        )) {
          case O.CubismMotionSegmentType_Linear: {
            this._motionData.segments.at(o).segmentType = O.CubismMotionSegmentType_Linear, this._motionData.segments.at(o).evaluate = Wr, this._motionData.points.at(n).time = r.getMotionCurveSegment(l, h + 1), this._motionData.points.at(n).value = r.getMotionCurveSegment(l, h + 2), n += 1, h += 3;
            break;
          }
          case O.CubismMotionSegmentType_Bezier: {
            this._motionData.segments.at(o).segmentType = O.CubismMotionSegmentType_Bezier, a || el ? this._motionData.segments.at(o).evaluate = il : this._motionData.segments.at(o).evaluate = sl, this._motionData.points.at(n).time = r.getMotionCurveSegment(l, h + 1), this._motionData.points.at(n).value = r.getMotionCurveSegment(l, h + 2), this._motionData.points.at(n + 1).time = r.getMotionCurveSegment(l, h + 3), this._motionData.points.at(n + 1).value = r.getMotionCurveSegment(l, h + 4), this._motionData.points.at(n + 2).time = r.getMotionCurveSegment(l, h + 5), this._motionData.points.at(n + 2).value = r.getMotionCurveSegment(l, h + 6), n += 3, h += 7;
            break;
          }
          case O.CubismMotionSegmentType_Stepped: {
            this._motionData.segments.at(o).segmentType = O.CubismMotionSegmentType_Stepped, this._motionData.segments.at(o).evaluate = $r, this._motionData.points.at(n).time = r.getMotionCurveSegment(l, h + 1), this._motionData.points.at(n).value = r.getMotionCurveSegment(l, h + 2), n += 1, h += 3;
            break;
          }
          case O.CubismMotionSegmentType_InverseStepped: {
            this._motionData.segments.at(o).segmentType = O.CubismMotionSegmentType_InverseStepped, this._motionData.segments.at(o).evaluate = Yr, this._motionData.points.at(n).time = r.getMotionCurveSegment(l, h + 1), this._motionData.points.at(n).value = r.getMotionCurveSegment(l, h + 2), n += 1, h += 3;
            break;
          }
          default: {
            j(0);
            break;
          }
        }
        ++this._motionData.curves.at(l).segmentCount, ++o;
      }
    }
    for (let l = 0; l < r.getEventCount(); ++l)
      this._motionData.events.at(l).fireTime = r.getEventTime(l), this._motionData.events.at(l).value = r.getEventValue(l);
    r.release(), r = void 0, r = null;
  }
  /**
   * モデルのパラメータ更新
   *
   * イベント発火のチェック。
   * 入力する時間は呼ばれるモーションタイミングを０とした秒数で行う。
   *
   * @param beforeCheckTimeSeconds   前回のイベントチェック時間[秒]
   * @param motionTimeSeconds        今回の再生時間[秒]
   */
  getFiredEvent(t, e) {
    this._firedEventValues.updateSize(0);
    for (let i = 0; i < this._motionData.eventCount; ++i)
      this._motionData.events.at(i).fireTime > t && this._motionData.events.at(i).fireTime <= e && this._firedEventValues.pushBack(
        new rt(this._motionData.events.at(i).value.s)
      );
    return this._firedEventValues;
  }
  /**
   * 透明度のカーブが存在するかどうかを確認する
   *
   * @returns true  -> キーが存在する
   *          false -> キーが存在しない
   */
  isExistModelOpacity() {
    for (let t = 0; t < this._motionData.curveCount; t++) {
      const e = this._motionData.curves.at(t);
      if (e.type == it.CubismMotionCurveTarget_Model && e.id.getString().s.localeCompare(_e) == 0)
        return !0;
    }
    return !1;
  }
  /**
   * 透明度のカーブのインデックスを返す
   *
   * @returns success:透明度のカーブのインデックス
   */
  getModelOpacityIndex() {
    if (this.isExistModelOpacity())
      for (let t = 0; t < this._motionData.curveCount; t++) {
        const e = this._motionData.curves.at(t);
        if (e.type == it.CubismMotionCurveTarget_Model && e.id.getString().s.localeCompare(_e) == 0)
          return t;
      }
    return -1;
  }
  /**
   * 透明度のIdを返す
   *
   * @param index モーションカーブのインデックス
   * @returns success:透明度のカーブのインデックス
   */
  getModelOpacityId(t) {
    if (t != -1) {
      const e = this._motionData.curves.at(t);
      if (e.type == it.CubismMotionCurveTarget_Model && e.id.getString().s.localeCompare(_e) == 0)
        return R.getIdManager().getId(e.id.getString().s);
    }
    return null;
  }
  /**
   * 現在時間の透明度の値を返す
   *
   * @returns success:モーションの当該時間におけるOpacityの値
   */
  getModelOpacityValue() {
    return this._modelOpacity;
  }
  /**
   * デバッグ用フラグを設定する
   *
   * @param debugMode デバッグモードの有効・無効
   */
  setDebugMode(t) {
    this._debugMode = t;
  }
  // デバッグモードかどうか
}
var Ms;
((s) => {
  s.CubismMotion = Ge;
})(Ms || (Ms = {}));
function qr(s, t, e) {
  const i = s.startMotion(e, !1), r = s.getCubismMotionQueueEntry(i);
  if (!r)
    return !1;
  r.setStartTime(0), r.setFadeInStartTime(0);
  const a = e.getDuration(), n = r.getStartTime() + a;
  return e.doUpdateParameters(t.coreModel, n, 1, r), r.setIsFinished(!0), !0;
}
class al extends Mr {
  constructor(t) {
    var e;
    super(t), p(this, "definitions"), p(this, "groups", { idle: "Idle" }), p(this, "motionDataType", "arraybuffer"), p(this, "queueManager", new ze()), p(this, "expressionManager"), p(this, "eyeBlinkIds"), p(this, "lipSyncIds", ["ParamMouthOpenY"]), this.definitions = (e = t.settings.motions) != null ? e : {}, this.eyeBlinkIds = t.settings.getEyeBlinkParameters() || [];
    const i = t.settings.getLipSyncParameters();
    i?.length && (this.lipSyncIds = i), this.init(t.options);
  }
  init(t) {
    super.init(t), this.settings.expressions && (this.expressionManager = new Oo(this.settings, t)), this.queueManager.setEventCallback((e, i) => {
      const r = typeof i == "string" ? i : typeof i == "number" ? String(i) : i && typeof i == "object" ? i.s : "undefined";
      this.emit("motion:" + r);
    });
  }
  isFinished() {
    return this.queueManager.isFinished();
  }
  _startMotion(t, e, i, r) {
    if (t.setFinishedMotionHandler(e), t.setLoop(r ?? t._motionData.loop), i && i.length > 0) {
      const a = t._motionData.curves, n = ll(a), o = Ss(a);
      for (let l = 0; l < o; l++) {
        const h = nl(a, l);
        if (!h)
          continue;
        const u = ol(h);
        (!u || !i.includes(u)) && ul(n, h);
      }
      t._motionData.curves = n, t._motionData.curveCount = Ss(n);
    }
    return this.queueManager.stopAllMotions(), this.queueManager.startMotion(t, !1);
  }
  _stopAllMotions() {
    this.queueManager.stopAllMotions();
  }
  createMotion(t, e, i) {
    const r = !!this.parent.options.checkMotionConsistency, a = Ge.create(
      t,
      t.byteLength,
      void 0,
      void 0,
      r
    ), n = new wi(t, t.byteLength);
    a.setLoop(n.isMotionLoop());
    const o = (e === this.groups.idle ? Y.idleMotionFadingDuration : Y.motionFadingDuration) / 1e3;
    return n.getMotionFadeInTime() === void 0 && a.setFadeInTime(
      i.FadeInTime > 0 ? i.FadeInTime : o
    ), n.getMotionFadeOutTime() === void 0 && a.setFadeOutTime(
      i.FadeOutTime > 0 ? i.FadeOutTime : o
    ), a.setEffectIds(this.createIdVector(this.eyeBlinkIds), this.createIdVector(this.lipSyncIds)), a;
  }
  getMotionFile(t) {
    return t.File;
  }
  getMotionName(t) {
    return t.File;
  }
  getSoundFile(t) {
    return t.Sound;
  }
  updateParameters(t, e) {
    return this.queueManager.doUpdateMotion(t, e);
  }
  destroy() {
    super.destroy(), this.queueManager.release(), this.queueManager = void 0;
  }
  motionLastFrame(t, e) {
    return V(this, arguments, function* (i, r, {
      expression: a = void 0
    } = {}) {
      const n = yield this.getMotionAndApplyExpression(i, r, a);
      return n ? (this.playing = !0, qr(
        this.queueManager,
        this.parent,
        n
      ), this.playing = !1, !0) : !1;
    });
  }
  createIdVector(t) {
    const e = new S(), i = R.getIdManager();
    for (const r of t)
      e.pushBack(i.getId(r));
    return e;
  }
}
function je(s) {
  return typeof s.pushBack == "function";
}
function Ss(s) {
  return je(s) ? s.getSize() : s.length;
}
function nl(s, t) {
  return je(s) ? s.at(t) : s[t];
}
function ol(s) {
  if (!s || typeof s != "object")
    return;
  const t = s.id;
  if (typeof t == "string")
    return t;
  if (t && typeof t.getString == "function")
    return t.getString().s;
}
function ll(s) {
  return je(s) ? new S() : [];
}
function ul(s, t) {
  je(s) ? s.pushBack(t) : s.push(t);
}
class hl extends Te {
  constructor(t) {
    super(), p(this, "tag"), p(this, "manager"), p(this, "settings"), p(this, "state", new vr()), p(this, "playing", !1), p(this, "destroyed", !1), p(this, "parent"), this.settings = t.settings, this.tag = `ParallelMotionManager(${this.settings.name})`, this.state.tag = this.tag, this.manager = t.motionManager, this.parent = t;
  }
  /**
   * Starts a motion as given priority.
   * @param group - The motion group.
   * @param index - Index in the motion group.
   * @param priority - The priority to be applied. default: 2 (NORMAL)
   * @param ignoreParamIds - The ids to be ignored.
   * @param loop - Whether the motion should loop. Overrides Cubism 3/4/5 motion JSON loop metadata when specified.
   * @return Promise that resolves with true if the motion is successfully started, with false otherwise.
   */
  startMotion(t, e) {
    return V(this, arguments, function* (i, r, a = pt.NORMAL, n = {}) {
      var o;
      const { ignoreParamIds: l = [], loop: h } = Array.isArray(n) ? { ignoreParamIds: n, loop: void 0 } : n;
      if (!this.state.reserve(i, r, a))
        return !1;
      const u = (o = this.manager.definitions[i]) == null ? void 0 : o[r];
      if (!u)
        return !1;
      const c = yield this.manager.loadMotion(i, r);
      return this.state.start(c, i, r, a) ? (B.log(this.tag, "Start motion:", this.getMotionName(u)), this.emit("motionStart", i, r, void 0), this.playing = !0, this._startMotion(c, void 0, l, h), !0) : !1;
    });
  }
  /**
   * Starts a random Motion as given priority.
   * @param group - The motion group.
   * @param priority - The priority to be applied. (default: 1 `IDLE`)
   * @param loop - Whether the motion should loop. Overrides Cubism 3/4/5 motion JSON loop metadata when specified.
   * @return Promise that resolves with true if the motion is successfully started, with false otherwise.
   */
  startRandomMotion(t, e) {
    return V(this, arguments, function* (i, r, { loop: a = void 0 } = {}) {
      var n;
      const o = this.manager.definitions[i];
      if (o?.length) {
        const l = [], h = (n = this.manager.motionGroups[i]) != null ? n : [];
        for (let u = 0; u < o.length; u++)
          h[u] !== null && !this.state.isActive(i, u) && l.push(u);
        if (l.length) {
          const u = l[Math.floor(Math.random() * l.length)];
          return this.startMotion(i, u, r, { loop: a });
        }
      }
      return !1;
    });
  }
  /**
   * Stops all playing motions as well as the sound.
   */
  stopAllMotions() {
    this._stopAllMotions(), this.state.reset();
  }
  /**
   * Updates parameters of the core model.
   * @param model - The core model.
   * @param now - Current time in milliseconds.
   * @return True if the parameters have been actually updated.
   */
  update(t, e) {
    return this.isFinished() && (this.playing && (this.playing = !1, this.emit("motionFinish")), this.state.complete()), this.updateParameters(t, e);
  }
  /**
   * Destroys the instance.
   * @emits {@link MotionManagerEvents.destroy}
   */
  destroy() {
    this.destroyed = !0, this.emit("destroy"), this.stopAllMotions();
  }
}
class cl extends hl {
  constructor(t) {
    super(t), p(this, "queueManager", new ze()), this.init();
  }
  init() {
    this.queueManager.setEventCallback((t, e) => {
      const i = typeof e == "string" ? e : typeof e == "number" ? String(e) : e && typeof e == "object" ? e.s : "undefined";
      this.emit("motion:" + i);
    });
  }
  isFinished() {
    return this.queueManager.isFinished();
  }
  _startMotion(t, e, i, r) {
    if (t.setFinishedMotionHandler(e), t.setLoop(r ?? t._motionData.loop), i && i.length > 0) {
      const a = t._motionData.curves, n = pl(a), o = bs(a);
      for (let l = 0; l < o; l++) {
        const h = dl(a, l);
        if (!h)
          continue;
        const u = gl(h);
        (!u || !i.includes(u)) && ml(n, h);
      }
      t._motionData.curves = n, t._motionData.curveCount = bs(n);
    }
    return this.queueManager.stopAllMotions(), this.queueManager.startMotion(t, !1);
  }
  _stopAllMotions() {
    this.queueManager.stopAllMotions();
  }
  updateParameters(t, e) {
    return this.queueManager.doUpdateMotion(t, e);
  }
  getMotionName(t) {
    return t.File;
  }
  destroy() {
    super.destroy(), this.queueManager.release(), this.queueManager = void 0;
  }
  playMotionLastFrame(t, e) {
    return V(this, null, function* () {
      var i;
      if (!this.state.reserve(t, e, pt.FORCE))
        return !1;
      const r = (i = this.manager.definitions[t]) == null ? void 0 : i[e];
      if (!r)
        return !1;
      const a = yield this.manager.loadMotion(t, e);
      return this.state.start(a, t, e, pt.FORCE) ? (B.log(this.tag, "Start motion:", this.getMotionName(r)), this.emit("motionStart", t, e, void 0), this.playing = !0, this.queueManager.stopAllMotions(), qr(this.queueManager, this.parent, a) ? (this.playing = !1, !0) : (this.playing = !1, !1)) : !1;
    });
  }
}
function He(s) {
  return typeof s.pushBack == "function";
}
function bs(s) {
  return He(s) ? s.getSize() : s.length;
}
function dl(s, t) {
  return He(s) ? s.at(t) : s[t];
}
function gl(s) {
  if (!s || typeof s != "object")
    return;
  const t = s.id;
  if (typeof t == "string")
    return t;
  if (t && typeof t.getString == "function")
    return t.getString().s;
}
function pl(s) {
  return He(s) ? new S() : [];
}
function ml(s, t) {
  He(s) ? s.pushBack(t) : s.push(t);
}
const v = Object.freeze({
  // パーツID
  HitAreaPrefix: "HitArea",
  HitAreaHead: "Head",
  HitAreaBody: "Body",
  PartsIdCore: "Parts01Core",
  PartsArmPrefix: "Parts01Arm_",
  PartsArmLPrefix: "Parts01ArmL_",
  PartsArmRPrefix: "Parts01ArmR_",
  // パラメータID
  ParamAngleX: "ParamAngleX",
  ParamAngleY: "ParamAngleY",
  ParamAngleZ: "ParamAngleZ",
  ParamEyeLOpen: "ParamEyeLOpen",
  ParamEyeLSmile: "ParamEyeLSmile",
  ParamEyeROpen: "ParamEyeROpen",
  ParamEyeRSmile: "ParamEyeRSmile",
  ParamEyeBallX: "ParamEyeBallX",
  ParamEyeBallY: "ParamEyeBallY",
  ParamEyeBallForm: "ParamEyeBallForm",
  ParamBrowLY: "ParamBrowLY",
  ParamBrowRY: "ParamBrowRY",
  ParamBrowLX: "ParamBrowLX",
  ParamBrowRX: "ParamBrowRX",
  ParamBrowLAngle: "ParamBrowLAngle",
  ParamBrowRAngle: "ParamBrowRAngle",
  ParamBrowLForm: "ParamBrowLForm",
  ParamBrowRForm: "ParamBrowRForm",
  ParamMouthForm: "ParamMouthForm",
  ParamMouthOpenY: "ParamMouthOpenY",
  ParamCheek: "ParamCheek",
  ParamBodyAngleX: "ParamBodyAngleX",
  ParamBodyAngleY: "ParamBodyAngleY",
  ParamBodyAngleZ: "ParamBodyAngleZ",
  ParamBreath: "ParamBreath",
  ParamArmLA: "ParamArmLA",
  ParamArmRA: "ParamArmRA",
  ParamArmLB: "ParamArmLB",
  ParamArmRB: "ParamArmRB",
  ParamHandL: "ParamHandL",
  ParamHandR: "ParamHandR",
  ParamHairFront: "ParamHairFront",
  ParamHairSide: "ParamHairSide",
  ParamHairBack: "ParamHairBack",
  ParamHairFluffy: "ParamHairFluffy",
  ParamShoulderY: "ParamShoulderY",
  ParamBustX: "ParamBustX",
  ParamBustY: "ParamBustY",
  ParamBaseX: "ParamBaseX",
  ParamBaseY: "ParamBaseY",
  ParamNONE: "NONE:"
});
var Ps;
((s) => {
  s.HitAreaBody = v.HitAreaBody, s.HitAreaHead = v.HitAreaHead, s.HitAreaPrefix = v.HitAreaPrefix, s.ParamAngleX = v.ParamAngleX, s.ParamAngleY = v.ParamAngleY, s.ParamAngleZ = v.ParamAngleZ, s.ParamArmLA = v.ParamArmLA, s.ParamArmLB = v.ParamArmLB, s.ParamArmRA = v.ParamArmRA, s.ParamArmRB = v.ParamArmRB, s.ParamBaseX = v.ParamBaseX, s.ParamBaseY = v.ParamBaseY, s.ParamBodyAngleX = v.ParamBodyAngleX, s.ParamBodyAngleY = v.ParamBodyAngleY, s.ParamBodyAngleZ = v.ParamBodyAngleZ, s.ParamBreath = v.ParamBreath, s.ParamBrowLAngle = v.ParamBrowLAngle, s.ParamBrowLForm = v.ParamBrowLForm, s.ParamBrowLX = v.ParamBrowLX, s.ParamBrowLY = v.ParamBrowLY, s.ParamBrowRAngle = v.ParamBrowRAngle, s.ParamBrowRForm = v.ParamBrowRForm, s.ParamBrowRX = v.ParamBrowRX, s.ParamBrowRY = v.ParamBrowRY, s.ParamBustX = v.ParamBustX, s.ParamBustY = v.ParamBustY, s.ParamCheek = v.ParamCheek, s.ParamEyeBallForm = v.ParamEyeBallForm, s.ParamEyeBallX = v.ParamEyeBallX, s.ParamEyeBallY = v.ParamEyeBallY, s.ParamEyeLOpen = v.ParamEyeLOpen, s.ParamEyeLSmile = v.ParamEyeLSmile, s.ParamEyeROpen = v.ParamEyeROpen, s.ParamEyeRSmile = v.ParamEyeRSmile, s.ParamHairBack = v.ParamHairBack, s.ParamHairFluffy = v.ParamHairFluffy, s.ParamHairFront = v.ParamHairFront, s.ParamHairSide = v.ParamHairSide, s.ParamHandL = v.ParamHandL, s.ParamHandR = v.ParamHandR, s.ParamMouthForm = v.ParamMouthForm, s.ParamMouthOpenY = v.ParamMouthOpenY, s.ParamNONE = v.ParamNONE, s.ParamShoulderY = v.ParamShoulderY, s.PartsArmLPrefix = v.PartsArmLPrefix, s.PartsArmPrefix = v.PartsArmPrefix, s.PartsArmRPrefix = v.PartsArmRPrefix, s.PartsIdCore = v.PartsIdCore;
})(Ps || (Ps = {}));
class Xe {
  /**
   * インスタンスの作成
   */
  static create() {
    return new Xe();
  }
  /**
   * インスタンスの破棄
   * @param instance 対象のCubismBreath
   */
  static delete(t) {
  }
  /**
   * 呼吸のパラメータの紐づけ
   * @param breathParameters 呼吸を紐づけたいパラメータのリスト
   */
  setParameters(t) {
    this._breathParameters = t;
  }
  /**
   * 呼吸に紐づいているパラメータの取得
   * @return 呼吸に紐づいているパラメータのリスト
   */
  getParameters() {
    return this._breathParameters;
  }
  /**
   * モデルのパラメータの更新
   * @param model 対象のモデル
   * @param deltaTimeSeconds デルタ時間[秒]
   */
  updateParameters(t, e) {
    this._currentTime += e;
    const i = this._currentTime * 2 * Math.PI;
    for (let r = 0; r < this._breathParameters.getSize(); ++r) {
      const a = this._breathParameters.at(r);
      t.addParameterValueById(
        a.parameterId,
        a.offset + a.peak * Math.sin(i / a.cycle),
        a.weight
      );
    }
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._currentTime = 0;
  }
  // 積算時間[秒]
}
class Ot {
  /**
   * コンストラクタ
   * @param parameterId   呼吸をひもづけるパラメータID
   * @param offset        呼吸を正弦波としたときの、波のオフセット
   * @param peak          呼吸を正弦波としたときの、波の高さ
   * @param cycle         呼吸を正弦波としたときの、波の周期
   * @param weight        パラメータへの重み
   */
  constructor(t, e, i, r, a) {
    this.parameterId = t ?? null, this.offset = e ?? 0, this.peak = i ?? 0, this.cycle = r ?? 0, this.weight = a ?? 0;
  }
  // パラメータへの重み
}
var Bs;
((s) => {
  s.BreathParameterData = Ot, s.CubismBreath = Xe;
})(Bs || (Bs = {}));
const Jr = class mi {
  /**
   * インスタンスを作成する
   * @param modelSetting モデルの設定情報
   * @return 作成されたインスタンス
   * @note 引数がNULLの場合、パラメータIDが設定されていない空のインスタンスを作成する。
   */
  static create(t = null) {
    return new mi(t);
  }
  /**
   * インスタンスの破棄
   * @param eyeBlink 対象のCubismEyeBlink
   */
  static delete(t) {
  }
  /**
   * まばたきの間隔の設定
   * @param blinkingInterval まばたきの間隔の時間[秒]
   */
  setBlinkingInterval(t) {
    this._blinkingIntervalSeconds = t;
  }
  /**
   * まばたきのモーションの詳細設定
   * @param closing   まぶたを閉じる動作の所要時間[秒]
   * @param closed    まぶたを閉じている動作の所要時間[秒]
   * @param opening   まぶたを開く動作の所要時間[秒]
   */
  setBlinkingSetting(t, e, i) {
    this._closingSeconds = t, this._closedSeconds = e, this._openingSeconds = i;
  }
  /**
   * まばたきさせるパラメータIDのリストの設定
   * @param parameterIds パラメータのIDのリスト
   */
  setParameterIds(t) {
    this._parameterIds = t;
  }
  /**
   * まばたきさせるパラメータIDのリストの取得
   * @return パラメータIDのリスト
   */
  getParameterIds() {
    return this._parameterIds;
  }
  /**
   * モデルのパラメータの更新
   * @param model 対象のモデル
   * @param deltaTimeSeconds デルタ時間[秒]
   */
  updateParameters(t, e) {
    this._userTimeSeconds += e;
    let i, r = 0;
    switch (this._blinkingState) {
      case 2:
        r = (this._userTimeSeconds - this._stateStartTimeSeconds) / this._closingSeconds, r >= 1 && (r = 1, this._blinkingState = 3, this._stateStartTimeSeconds = this._userTimeSeconds), i = 1 - r;
        break;
      case 3:
        r = (this._userTimeSeconds - this._stateStartTimeSeconds) / this._closedSeconds, r >= 1 && (this._blinkingState = 4, this._stateStartTimeSeconds = this._userTimeSeconds), i = 0;
        break;
      case 4:
        r = (this._userTimeSeconds - this._stateStartTimeSeconds) / this._openingSeconds, r >= 1 && (r = 1, this._blinkingState = 1, this._nextBlinkingTime = this.determinNextBlinkingTiming()), i = r;
        break;
      case 1:
        this._nextBlinkingTime < this._userTimeSeconds && (this._blinkingState = 2, this._stateStartTimeSeconds = this._userTimeSeconds), i = 1;
        break;
      default:
        this._blinkingState = 1, this._nextBlinkingTime = this.determinNextBlinkingTiming(), i = 1;
        break;
    }
    mi.CloseIfZero || (i = -i);
    for (let n = 0; n < this._parameterIds.getSize(); ++n)
      t.setParameterValueById(this._parameterIds.at(n), i);
  }
  /**
   * コンストラクタ
   * @param modelSetting モデルの設定情報
   */
  constructor(t) {
    if (this._blinkingState = 0, this._nextBlinkingTime = 0, this._stateStartTimeSeconds = 0, this._blinkingIntervalSeconds = 4, this._closingSeconds = 0.1, this._closedSeconds = 0.05, this._openingSeconds = 0.15, this._userTimeSeconds = 0, this._parameterIds = new S(), t != null)
      for (let e = 0; e < t.getEyeBlinkParameterCount(); ++e)
        this._parameterIds.pushBack(t.getEyeBlinkParameterId(e));
  }
  /**
   * 次の瞬きのタイミングの決定
   *
   * @return 次のまばたきを行う時刻[秒]
   */
  determinNextBlinkingTiming() {
    const t = Math.random();
    return this._userTimeSeconds + t * (2 * this._blinkingIntervalSeconds - 1);
  }
};
Jr.CloseIfZero = !0;
let Kr = Jr;
var Zr = /* @__PURE__ */ ((s) => (s[s.EyeState_First = 0] = "EyeState_First", s[s.EyeState_Interval = 1] = "EyeState_Interval", s[s.EyeState_Closing = 2] = "EyeState_Closing", s[s.EyeState_Closed = 3] = "EyeState_Closed", s[s.EyeState_Opening = 4] = "EyeState_Opening", s))(Zr || {}), ws;
((s) => {
  s.CubismEyeBlink = Kr, s.EyeState = Zr;
})(ws || (ws = {}));
const ii = 4, fl = 36, _l = 32;
class yl {
  /**
   * コンストラクタ
   */
  constructor(t) {
    this._renderTextureCount = 0, this._clippingMaskBufferSize = 256, this._clippingContextListForMask = new S(), this._clippingContextListForDraw = new S(), this._channelColors = new S(), this._tmpBoundsOnModel = new Be(), this._tmpMatrix = new q(), this._tmpMatrixForMask = new q(), this._tmpMatrixForDraw = new q(), this._clippingContexttConstructor = t;
    let e = new H();
    e.r = 1, e.g = 0, e.b = 0, e.a = 0, this._channelColors.pushBack(e), e = new H(), e.r = 0, e.g = 1, e.b = 0, e.a = 0, this._channelColors.pushBack(e), e = new H(), e.r = 0, e.g = 0, e.b = 1, e.a = 0, this._channelColors.pushBack(e), e = new H(), e.r = 0, e.g = 0, e.b = 0, e.a = 1, this._channelColors.pushBack(e);
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    for (let t = 0; t < this._clippingContextListForMask.getSize(); t++)
      this._clippingContextListForMask.at(t) && (this._clippingContextListForMask.at(t).release(), this._clippingContextListForMask.set(t, void 0)), this._clippingContextListForMask.set(t, null);
    this._clippingContextListForMask = null;
    for (let t = 0; t < this._clippingContextListForDraw.getSize(); t++)
      this._clippingContextListForDraw.set(t, null);
    this._clippingContextListForDraw = null;
    for (let t = 0; t < this._channelColors.getSize(); t++)
      this._channelColors.set(t, null);
    this._channelColors = null, this._clearedFrameBufferFlags != null && this._clearedFrameBufferFlags.clear(), this._clearedFrameBufferFlags = null;
  }
  /**
   * マネージャの初期化処理
   * クリッピングマスクを使う描画オブジェクトの登録を行う
   * @param model モデルのインスタンス
   * @param renderTextureCount バッファの生成数
   */
  initialize(t, e) {
    e % 1 != 0 && (E(
      "The number of render textures must be specified as an integer. The decimal point is rounded down and corrected to an integer."
    ), e = ~~e), e < 1 && E(
      "The number of render textures must be an integer greater than or equal to 1. Set the number of render textures to 1."
    ), this._renderTextureCount = e < 1 ? 1 : e, this._clearedFrameBufferFlags = new S(
      this._renderTextureCount
    );
    for (let i = 0; i < t.getDrawableCount(); i++) {
      if (t.getDrawableMaskCounts()[i] <= 0) {
        this._clippingContextListForDraw.pushBack(null);
        continue;
      }
      let r = this.findSameClip(
        t.getDrawableMasks()[i],
        t.getDrawableMaskCounts()[i]
      );
      r == null && (r = new this._clippingContexttConstructor(
        this,
        t.getDrawableMasks()[i],
        t.getDrawableMaskCounts()[i]
      ), this._clippingContextListForMask.pushBack(r)), r.addClippedDrawable(i), this._clippingContextListForDraw.pushBack(r);
    }
  }
  /**
   * 既にマスクを作っているかを確認
   * 作っている様であれば該当するクリッピングマスクのインスタンスを返す
   * 作っていなければNULLを返す
   * @param drawableMasks 描画オブジェクトをマスクする描画オブジェクトのリスト
   * @param drawableMaskCounts 描画オブジェクトをマスクする描画オブジェクトの数
   * @return 該当するクリッピングマスクが存在すればインスタンスを返し、なければNULLを返す
   */
  findSameClip(t, e) {
    for (let i = 0; i < this._clippingContextListForMask.getSize(); i++) {
      const r = this._clippingContextListForMask.at(i), a = r._clippingIdCount;
      if (a != e)
        continue;
      let n = 0;
      for (let o = 0; o < a; o++) {
        const l = r._clippingIdList[o];
        for (let h = 0; h < a; h++)
          if (t[h] == l) {
            n++;
            break;
          }
      }
      if (n == a)
        return r;
    }
    return null;
  }
  /**
   * 高精細マスク処理用の行列を計算する
   * @param model モデルのインスタンス
   * @param isRightHanded 処理が右手系であるか
   */
  setupMatrixForHighPrecision(t, e) {
    let i = 0;
    for (let r = 0; r < this._clippingContextListForMask.getSize(); r++) {
      const a = this._clippingContextListForMask.at(r);
      this.calcClippedDrawTotalBounds(t, a), a._isUsing && i++;
    }
    if (i > 0) {
      if (this.setupLayoutBounds(0), this._clearedFrameBufferFlags.getSize() != this._renderTextureCount) {
        this._clearedFrameBufferFlags.clear();
        for (let r = 0; r < this._renderTextureCount; r++)
          this._clearedFrameBufferFlags.pushBack(!1);
      } else
        for (let r = 0; r < this._renderTextureCount; r++)
          this._clearedFrameBufferFlags.set(r, !1);
      for (let r = 0; r < this._clippingContextListForMask.getSize(); r++) {
        const a = this._clippingContextListForMask.at(r), n = a._allClippedDrawRect, o = a._layoutBounds, l = 0.05;
        let h = 0, u = 0;
        const c = t.getPixelsPerUnit(), g = a.getClippingManager().getClippingMaskBufferSize(), d = o.width * g, m = o.height * g;
        this._tmpBoundsOnModel.setRect(n), this._tmpBoundsOnModel.width * c > d ? (this._tmpBoundsOnModel.expand(n.width * l, 0), h = o.width / this._tmpBoundsOnModel.width) : h = c / d, this._tmpBoundsOnModel.height * c > m ? (this._tmpBoundsOnModel.expand(
          0,
          n.height * l
        ), u = o.height / this._tmpBoundsOnModel.height) : u = c / m, this.createMatrixForMask(
          e,
          o,
          h,
          u
        ), a._matrixForMask.setMatrix(this._tmpMatrixForMask.getArray()), a._matrixForDraw.setMatrix(this._tmpMatrixForDraw.getArray());
      }
    }
  }
  /**
   * マスク作成・描画用の行列を作成する。
   * @param isRightHanded 座標を右手系として扱うかを指定
   * @param layoutBoundsOnTex01 マスクを収める領域
   * @param scaleX 描画オブジェクトの伸縮率
   * @param scaleY 描画オブジェクトの伸縮率
   */
  createMatrixForMask(t, e, i, r) {
    this._tmpMatrix.loadIdentity(), this._tmpMatrix.translateRelative(-1, -1), this._tmpMatrix.scaleRelative(2, 2), this._tmpMatrix.translateRelative(
      e.x,
      e.y
    ), this._tmpMatrix.scaleRelative(i, r), this._tmpMatrix.translateRelative(
      -this._tmpBoundsOnModel.x,
      -this._tmpBoundsOnModel.y
    ), this._tmpMatrixForMask.setMatrix(this._tmpMatrix.getArray()), this._tmpMatrix.loadIdentity(), this._tmpMatrix.translateRelative(
      e.x,
      e.y * (t ? -1 : 1)
    ), this._tmpMatrix.scaleRelative(
      i,
      r * (t ? -1 : 1)
    ), this._tmpMatrix.translateRelative(
      -this._tmpBoundsOnModel.x,
      -this._tmpBoundsOnModel.y
    ), this._tmpMatrixForDraw.setMatrix(this._tmpMatrix.getArray());
  }
  /**
   * クリッピングコンテキストを配置するレイアウト
   * 指定された数のレンダーテクスチャを極力いっぱいに使ってマスクをレイアウトする
   * マスクグループの数が4以下ならRGBA各チャンネルに一つずつマスクを配置し、5以上6以下ならRGBAを2,2,1,1と配置する。
   *
   * @param usingClipCount 配置するクリッピングコンテキストの数
   */
  setupLayoutBounds(t) {
    const e = this._renderTextureCount <= 1 ? fl : _l * this._renderTextureCount;
    if (t <= 0 || t > e) {
      t > e && X(
        `not supported mask count : {0}
[Details] render texture count : {1}, mask count : {2}`,
        t - e,
        this._renderTextureCount,
        t
      );
      for (let h = 0; h < this._clippingContextListForMask.getSize(); h++) {
        const u = this._clippingContextListForMask.at(h);
        u._layoutChannelIndex = 0, u._layoutBounds.x = 0, u._layoutBounds.y = 0, u._layoutBounds.width = 1, u._layoutBounds.height = 1, u._bufferIndex = 0;
      }
      return;
    }
    const i = this._renderTextureCount <= 1 ? 9 : 8;
    let r = t / this._renderTextureCount;
    const a = t % this._renderTextureCount;
    r = Math.ceil(r);
    let n = r / ii;
    const o = r % ii;
    n = ~~n;
    let l = 0;
    for (let h = 0; h < this._renderTextureCount; h++)
      for (let u = 0; u < ii; u++) {
        let c = n + (u < o ? 1 : 0);
        const g = o + (n < 1 ? -1 : 0);
        if (u == g && a > 0 && (c -= h < a ? 0 : 1), c != 0) if (c == 1) {
          const d = this._clippingContextListForMask.at(l++);
          d._layoutChannelIndex = u, d._layoutBounds.x = 0, d._layoutBounds.y = 0, d._layoutBounds.width = 1, d._layoutBounds.height = 1, d._bufferIndex = h;
        } else if (c == 2)
          for (let d = 0; d < c; d++) {
            let m = d % 2;
            m = ~~m;
            const f = this._clippingContextListForMask.at(
              l++
            );
            f._layoutChannelIndex = u, f._layoutBounds.x = m * 0.5, f._layoutBounds.y = 0, f._layoutBounds.width = 0.5, f._layoutBounds.height = 1, f._bufferIndex = h;
          }
        else if (c <= 4)
          for (let d = 0; d < c; d++) {
            let m = d % 2, f = d / 2;
            m = ~~m, f = ~~f;
            const _ = this._clippingContextListForMask.at(l++);
            _._layoutChannelIndex = u, _._layoutBounds.x = m * 0.5, _._layoutBounds.y = f * 0.5, _._layoutBounds.width = 0.5, _._layoutBounds.height = 0.5, _._bufferIndex = h;
          }
        else if (c <= i)
          for (let d = 0; d < c; d++) {
            let m = d % 3, f = d / 3;
            m = ~~m, f = ~~f;
            const _ = this._clippingContextListForMask.at(
              l++
            );
            _._layoutChannelIndex = u, _._layoutBounds.x = m / 3, _._layoutBounds.y = f / 3, _._layoutBounds.width = 1 / 3, _._layoutBounds.height = 1 / 3, _._bufferIndex = h;
          }
        else {
          X(
            `not supported mask count : {0}
[Details] render texture count : {1}, mask count : {2}`,
            t - e,
            this._renderTextureCount,
            t
          );
          for (let d = 0; d < c; d++) {
            const m = this._clippingContextListForMask.at(
              l++
            );
            m._layoutChannelIndex = 0, m._layoutBounds.x = 0, m._layoutBounds.y = 0, m._layoutBounds.width = 1, m._layoutBounds.height = 1, m._bufferIndex = 0;
          }
        }
      }
  }
  /**
   * マスクされる描画オブジェクト群全体を囲む矩形（モデル座標系）を計算する
   * @param model モデルのインスタンス
   * @param clippingContext クリッピングマスクのコンテキスト
   */
  calcClippedDrawTotalBounds(t, e) {
    let i = Number.MAX_VALUE, r = Number.MAX_VALUE, a = Number.MIN_VALUE, n = Number.MIN_VALUE;
    const o = e._clippedDrawableIndexList.length;
    for (let l = 0; l < o; l++) {
      const h = e._clippedDrawableIndexList[l], u = t.getDrawableVertexCount(h), c = t.getDrawableVertices(h);
      let g = Number.MAX_VALUE, d = Number.MAX_VALUE, m = -Number.MAX_VALUE, f = -Number.MAX_VALUE;
      const _ = u * Se.vertexStep;
      for (let C = Se.vertexOffset; C < _; C += Se.vertexStep) {
        const A = c[C], x = c[C + 1];
        A < g && (g = A), A > m && (m = A), x < d && (d = x), x > f && (f = x);
      }
      if (g != Number.MAX_VALUE)
        if (g < i && (i = g), d < r && (r = d), m > a && (a = m), f > n && (n = f), i == Number.MAX_VALUE)
          e._allClippedDrawRect.x = 0, e._allClippedDrawRect.y = 0, e._allClippedDrawRect.width = 0, e._allClippedDrawRect.height = 0, e._isUsing = !1;
        else {
          e._isUsing = !0;
          const C = a - i, A = n - r;
          e._allClippedDrawRect.x = i, e._allClippedDrawRect.y = r, e._allClippedDrawRect.width = C, e._allClippedDrawRect.height = A;
        }
    }
  }
  /**
   * 画面描画に使用するクリッピングマスクのリストを取得する
   * @return 画面描画に使用するクリッピングマスクのリスト
   */
  getClippingContextListForDraw() {
    return this._clippingContextListForDraw;
  }
  /**
   * クリッピングマスクバッファのサイズを取得する
   * @return クリッピングマスクバッファのサイズ
   */
  getClippingMaskBufferSize() {
    return this._clippingMaskBufferSize;
  }
  /**
   * このバッファのレンダーテクスチャの枚数を取得する
   * @return このバッファのレンダーテクスチャの枚数
   */
  getRenderTextureCount() {
    return this._renderTextureCount;
  }
  /**
   * カラーチャンネル（RGBA）のフラグを取得する
   * @param channelNo カラーチャンネル（RGBA）の番号（0:R, 1:G, 2:B, 3:A）
   */
  getChannelFlagAsColor(t) {
    return this._channelColors.at(t);
  }
  /**
   * クリッピングマスクバッファのサイズを設定する
   * @param size クリッピングマスクバッファのサイズ
   */
  setClippingMaskBufferSize(t) {
    this._clippingMaskBufferSize = t;
  }
}
let Lt;
const xl = 10;
class Qr {
  /**
   * コンストラクタ
   */
  constructor() {
    this._shaderSets = new S();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this.releaseShaderProgram();
  }
  /**
   * 描画用のシェーダプログラムの一連のセットアップを実行する
   * @param renderer レンダラー
   * @param model 描画対象のモデル
   * @param index 描画対象のメッシュのインデックス
   */
  setupShaderProgramForDraw(t, e, i) {
    t.isPremultipliedAlpha() || X("NoPremultipliedAlpha is not allowed"), this._shaderSets.getSize() == 0 && this.generateShaders();
    let r, a, n, o;
    const l = t.getClippingContextBufferForDraw() != null, h = e.getDrawableInvertedMaskBit(i), u = l ? h ? 2 : 1 : 0;
    let c;
    switch (e.getDrawableBlendMode(i)) {
      case St.CubismBlendMode_Normal:
      default:
        c = this._shaderSets.at(
          1 + u
        ), r = this.gl.ONE, a = this.gl.ONE_MINUS_SRC_ALPHA, n = this.gl.ONE, o = this.gl.ONE_MINUS_SRC_ALPHA;
        break;
      case St.CubismBlendMode_Additive:
        c = this._shaderSets.at(
          4 + u
        ), r = this.gl.ONE, a = this.gl.ONE, n = this.gl.ZERO, o = this.gl.ONE;
        break;
      case St.CubismBlendMode_Multiplicative:
        c = this._shaderSets.at(
          7 + u
        ), r = this.gl.DST_COLOR, a = this.gl.ONE_MINUS_SRC_ALPHA, n = this.gl.ZERO, o = this.gl.ONE;
        break;
    }
    this.gl.useProgram(c.shaderProgram), t._bufferData.vertex == null && (t._bufferData.vertex = this.gl.createBuffer()), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, t._bufferData.vertex);
    const g = e.getDrawableVertices(i);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, g, this.gl.DYNAMIC_DRAW), this.gl.enableVertexAttribArray(c.attributePositionLocation), this.gl.vertexAttribPointer(
      c.attributePositionLocation,
      2,
      this.gl.FLOAT,
      !1,
      0,
      0
    ), t._bufferData.uv == null && (t._bufferData.uv = this.gl.createBuffer()), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, t._bufferData.uv);
    const d = e.getDrawableVertexUvs(i);
    if (this.gl.bufferData(this.gl.ARRAY_BUFFER, d, this.gl.DYNAMIC_DRAW), this.gl.enableVertexAttribArray(c.attributeTexCoordLocation), this.gl.vertexAttribPointer(
      c.attributeTexCoordLocation,
      2,
      this.gl.FLOAT,
      !1,
      0,
      0
    ), l) {
      this.gl.activeTexture(this.gl.TEXTURE1);
      const F = t.getClippingContextBufferForDraw().getClippingManager().getColorBuffer().at(t.getClippingContextBufferForDraw()._bufferIndex);
      this.gl.bindTexture(this.gl.TEXTURE_2D, F), this.gl.uniform1i(c.samplerTexture1Location, 1), this.gl.uniformMatrix4fv(
        c.uniformClipMatrixLocation,
        !1,
        t.getClippingContextBufferForDraw()._matrixForDraw.getArray()
      );
      const P = t.getClippingContextBufferForDraw()._layoutChannelIndex, I = t.getClippingContextBufferForDraw().getClippingManager().getChannelFlagAsColor(P);
      this.gl.uniform4f(
        c.uniformChannelFlagLocation,
        I.r,
        I.g,
        I.b,
        I.a
      );
    }
    const m = e.getDrawableTextureIndex(i), f = t.getBindedTextures().getValue(m);
    this.gl.activeTexture(this.gl.TEXTURE0), this.gl.bindTexture(this.gl.TEXTURE_2D, f), this.gl.uniform1i(c.samplerTexture0Location, 0);
    const _ = t.getMvpMatrix();
    this.gl.uniformMatrix4fv(
      c.uniformMatrixLocation,
      !1,
      _.getArray()
    );
    const C = t.getModelColorWithOpacity(
      e.getDrawableOpacity(i)
    ), A = e.getMultiplyColor(i), x = e.getScreenColor(i);
    this.gl.uniform4f(
      c.uniformBaseColorLocation,
      C.r,
      C.g,
      C.b,
      C.a
    ), this.gl.uniform4f(
      c.uniformMultiplyColorLocation,
      A.r,
      A.g,
      A.b,
      A.a
    ), this.gl.uniform4f(
      c.uniformScreenColorLocation,
      x.r,
      x.g,
      x.b,
      x.a
    ), t._bufferData.index == null && (t._bufferData.index = this.gl.createBuffer());
    const y = e.getDrawableVertexIndices(i);
    this.gl.bindBuffer(
      this.gl.ELEMENT_ARRAY_BUFFER,
      t._bufferData.index
    ), this.gl.bufferData(
      this.gl.ELEMENT_ARRAY_BUFFER,
      y,
      this.gl.DYNAMIC_DRAW
    ), this.gl.blendFuncSeparate(r, a, n, o);
  }
  /**
   * マスク用のシェーダプログラムの一連のセットアップを実行する
   * @param renderer レンダラー
   * @param model 描画対象のモデル
   * @param index 描画対象のメッシュのインデックス
   */
  setupShaderProgramForMask(t, e, i) {
    t.isPremultipliedAlpha() || X("NoPremultipliedAlpha is not allowed"), this._shaderSets.getSize() == 0 && this.generateShaders();
    const r = this._shaderSets.at(
      0
      /* ShaderNames_SetupMask */
    );
    this.gl.useProgram(r.shaderProgram), t._bufferData.vertex == null && (t._bufferData.vertex = this.gl.createBuffer()), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, t._bufferData.vertex);
    const a = e.getDrawableVertices(i);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, a, this.gl.DYNAMIC_DRAW), this.gl.enableVertexAttribArray(r.attributePositionLocation), this.gl.vertexAttribPointer(
      r.attributePositionLocation,
      2,
      this.gl.FLOAT,
      !1,
      0,
      0
    ), t._bufferData.uv == null && (t._bufferData.uv = this.gl.createBuffer()), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, t._bufferData.uv);
    const n = e.getDrawableTextureIndex(i), o = t.getBindedTextures().getValue(n);
    this.gl.activeTexture(this.gl.TEXTURE0), this.gl.bindTexture(this.gl.TEXTURE_2D, o), this.gl.uniform1i(r.samplerTexture0Location, 0), t._bufferData.uv == null && (t._bufferData.uv = this.gl.createBuffer()), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, t._bufferData.uv);
    const l = e.getDrawableVertexUvs(i);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, l, this.gl.DYNAMIC_DRAW), this.gl.enableVertexAttribArray(r.attributeTexCoordLocation), this.gl.vertexAttribPointer(
      r.attributeTexCoordLocation,
      2,
      this.gl.FLOAT,
      !1,
      0,
      0
    ), t.getClippingContextBufferForMask();
    const h = t.getClippingContextBufferForMask()._layoutChannelIndex, u = t.getClippingContextBufferForMask().getClippingManager().getChannelFlagAsColor(h);
    this.gl.uniform4f(
      r.uniformChannelFlagLocation,
      u.r,
      u.g,
      u.b,
      u.a
    ), this.gl.uniformMatrix4fv(
      r.uniformClipMatrixLocation,
      !1,
      t.getClippingContextBufferForMask()._matrixForMask.getArray()
    );
    const c = t.getClippingContextBufferForMask()._layoutBounds;
    this.gl.uniform4f(
      r.uniformBaseColorLocation,
      c.x * 2 - 1,
      c.y * 2 - 1,
      c.getRight() * 2 - 1,
      c.getBottom() * 2 - 1
    );
    const g = e.getMultiplyColor(i), d = e.getScreenColor(i);
    this.gl.uniform4f(
      r.uniformMultiplyColorLocation,
      g.r,
      g.g,
      g.b,
      g.a
    ), this.gl.uniform4f(
      r.uniformScreenColorLocation,
      d.r,
      d.g,
      d.b,
      d.a
    );
    const m = this.gl.ZERO, f = this.gl.ONE_MINUS_SRC_COLOR, _ = this.gl.ZERO, C = this.gl.ONE_MINUS_SRC_ALPHA;
    t._bufferData.index == null && (t._bufferData.index = this.gl.createBuffer());
    const A = e.getDrawableVertexIndices(i);
    this.gl.bindBuffer(
      this.gl.ELEMENT_ARRAY_BUFFER,
      t._bufferData.index
    ), this.gl.bufferData(
      this.gl.ELEMENT_ARRAY_BUFFER,
      A,
      this.gl.DYNAMIC_DRAW
    ), this.gl.blendFuncSeparate(m, f, _, C);
  }
  /**
   * シェーダープログラムを解放する
   */
  releaseShaderProgram() {
    for (let t = 0; t < this._shaderSets.getSize(); t++)
      this.gl.deleteProgram(this._shaderSets.at(t).shaderProgram), this._shaderSets.at(t).shaderProgram = 0, this._shaderSets.set(t, void 0), this._shaderSets.set(t, null);
  }
  /**
   * シェーダープログラムを初期化する
   * @param vertShaderSrc 頂点シェーダのソース
   * @param fragShaderSrc フラグメントシェーダのソース
   */
  generateShaders() {
    for (let t = 0; t < xl; t++)
      this._shaderSets.pushBack(new ta());
    this._shaderSets.at(0).shaderProgram = this.loadShaderProgram(
      Cl,
      vl
    ), this._shaderSets.at(1).shaderProgram = this.loadShaderProgram(
      Ml,
      Sl
    ), this._shaderSets.at(2).shaderProgram = this.loadShaderProgram(
      Is,
      bl
    ), this._shaderSets.at(3).shaderProgram = this.loadShaderProgram(
      Is,
      Pl
    ), this._shaderSets.at(4).shaderProgram = this._shaderSets.at(1).shaderProgram, this._shaderSets.at(5).shaderProgram = this._shaderSets.at(2).shaderProgram, this._shaderSets.at(6).shaderProgram = this._shaderSets.at(3).shaderProgram, this._shaderSets.at(7).shaderProgram = this._shaderSets.at(1).shaderProgram, this._shaderSets.at(8).shaderProgram = this._shaderSets.at(2).shaderProgram, this._shaderSets.at(9).shaderProgram = this._shaderSets.at(3).shaderProgram, this._shaderSets.at(0).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(0).shaderProgram,
      "a_position"
    ), this._shaderSets.at(0).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(0).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(0).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(0).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(0).uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(0).shaderProgram,
      "u_clipMatrix"
    ), this._shaderSets.at(0).uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets.at(0).shaderProgram,
      "u_channelFlag"
    ), this._shaderSets.at(0).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(0).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(0).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(0).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(0).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(0).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(1).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(1).shaderProgram,
      "a_position"
    ), this._shaderSets.at(1).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(1).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(1).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(1).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(1).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(1).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(1).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(1).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(1).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(1).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(1).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(1).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(2).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(2).shaderProgram,
      "a_position"
    ), this._shaderSets.at(2).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(2).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(2).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(2).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(2).samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets.at(2).shaderProgram,
      "s_texture1"
    ), this._shaderSets.at(2).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(2).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(2).uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(2).shaderProgram,
      "u_clipMatrix"
    ), this._shaderSets.at(2).uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets.at(2).shaderProgram,
      "u_channelFlag"
    ), this._shaderSets.at(2).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(2).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(2).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(2).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(2).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(2).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(3).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(3).shaderProgram,
      "a_position"
    ), this._shaderSets.at(3).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(3).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(3).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(3).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(3).samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets.at(3).shaderProgram,
      "s_texture1"
    ), this._shaderSets.at(3).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(3).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(3).uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(3).shaderProgram,
      "u_clipMatrix"
    ), this._shaderSets.at(3).uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets.at(3).shaderProgram,
      "u_channelFlag"
    ), this._shaderSets.at(3).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(3).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(3).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(3).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(3).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(3).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(4).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(4).shaderProgram,
      "a_position"
    ), this._shaderSets.at(4).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(4).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(4).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(4).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(4).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(4).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(4).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(4).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(4).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(4).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(4).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(4).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(5).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(5).shaderProgram,
      "a_position"
    ), this._shaderSets.at(5).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(5).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(5).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(5).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(5).samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets.at(5).shaderProgram,
      "s_texture1"
    ), this._shaderSets.at(5).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(5).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(5).uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(5).shaderProgram,
      "u_clipMatrix"
    ), this._shaderSets.at(5).uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets.at(5).shaderProgram,
      "u_channelFlag"
    ), this._shaderSets.at(5).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(5).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(5).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(5).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(5).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(5).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(6).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(6).shaderProgram,
      "a_position"
    ), this._shaderSets.at(6).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(6).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(6).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(6).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(6).samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets.at(6).shaderProgram,
      "s_texture1"
    ), this._shaderSets.at(6).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(6).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(6).uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(6).shaderProgram,
      "u_clipMatrix"
    ), this._shaderSets.at(6).uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets.at(6).shaderProgram,
      "u_channelFlag"
    ), this._shaderSets.at(6).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(6).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(6).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(6).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(6).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(6).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(7).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(7).shaderProgram,
      "a_position"
    ), this._shaderSets.at(7).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(7).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(7).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(7).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(7).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(7).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(7).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(7).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(7).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(7).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(7).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(7).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(8).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(8).shaderProgram,
      "a_position"
    ), this._shaderSets.at(8).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(8).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(8).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(8).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(8).samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets.at(8).shaderProgram,
      "s_texture1"
    ), this._shaderSets.at(8).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(8).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(8).uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(8).shaderProgram,
      "u_clipMatrix"
    ), this._shaderSets.at(8).uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets.at(8).shaderProgram,
      "u_channelFlag"
    ), this._shaderSets.at(8).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(8).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(8).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(8).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(8).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(8).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(9).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(9).shaderProgram,
      "a_position"
    ), this._shaderSets.at(9).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(9).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(9).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(9).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(9).samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets.at(9).shaderProgram,
      "s_texture1"
    ), this._shaderSets.at(9).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(9).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(9).uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(9).shaderProgram,
      "u_clipMatrix"
    ), this._shaderSets.at(9).uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets.at(9).shaderProgram,
      "u_channelFlag"
    ), this._shaderSets.at(9).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(9).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(9).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(9).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(9).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(9).shaderProgram,
      "u_screenColor"
    );
  }
  /**
   * シェーダプログラムをロードしてアドレスを返す
   * @param vertexShaderSource    頂点シェーダのソース
   * @param fragmentShaderSource  フラグメントシェーダのソース
   * @return シェーダプログラムのアドレス
   */
  loadShaderProgram(t, e) {
    let i = this.gl.createProgram(), r = this.compileShaderSource(
      this.gl.VERTEX_SHADER,
      t
    );
    if (!r)
      return X("Vertex shader compile error!"), 0;
    let a = this.compileShaderSource(
      this.gl.FRAGMENT_SHADER,
      e
    );
    return a ? (this.gl.attachShader(i, r), this.gl.attachShader(i, a), this.gl.linkProgram(i), this.gl.getProgramParameter(
      i,
      this.gl.LINK_STATUS
    ) ? (this.gl.deleteShader(r), this.gl.deleteShader(a), i) : (X("Failed to link program: {0}", i), this.gl.deleteShader(r), r = 0, this.gl.deleteShader(a), a = 0, i && (this.gl.deleteProgram(i), i = 0), 0)) : (X("Vertex shader compile error!"), 0);
  }
  /**
   * シェーダープログラムをコンパイルする
   * @param shaderType シェーダタイプ(Vertex/Fragment)
   * @param shaderSource シェーダソースコード
   *
   * @return コンパイルされたシェーダープログラム
   */
  compileShaderSource(t, e) {
    const i = e, r = this.gl.createShader(t);
    if (this.gl.shaderSource(r, i), this.gl.compileShader(r), !r) {
      const n = this.gl.getShaderInfoLog(r);
      X("Shader compile log: {0} ", n);
    }
    return this.gl.getShaderParameter(
      r,
      this.gl.COMPILE_STATUS
    ) ? r : (this.gl.deleteShader(r), null);
  }
  setGl(t) {
    this.gl = t;
  }
  // webglコンテキスト
}
class vt {
  /**
   * インスタンスを取得する（シングルトン）
   * @return インスタンス
   */
  static getInstance() {
    return Lt == null && (Lt = new vt()), Lt;
  }
  /**
   * インスタンスを開放する（シングルトン）
   */
  static deleteInstance() {
    Lt && (Lt.release(), Lt = null);
  }
  /**
   * Privateなコンストラクタ
   */
  constructor() {
    this._shaderMap = new ft();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    for (const t = this._shaderMap.begin(); t.notEqual(this._shaderMap.end()); t.preIncrement())
      t.ptr().second.release();
    this._shaderMap.clear();
  }
  /**
   * GLContextをキーにShaderを取得する
   * @param gl
   * @returns
   */
  getShader(t) {
    return this._shaderMap.getValue(t);
  }
  /**
   * GLContextを登録する
   * @param gl
   */
  setGlContext(t) {
    if (!this._shaderMap.isExist(t)) {
      const e = new Qr();
      e.setGl(t), this._shaderMap.setValue(t, e);
    }
  }
}
class ta {
  // シェーダープログラムに渡す変数のアドレス（ScreenColor）
}
var ea = /* @__PURE__ */ ((s) => (s[s.ShaderNames_SetupMask = 0] = "ShaderNames_SetupMask", s[s.ShaderNames_NormalPremultipliedAlpha = 1] = "ShaderNames_NormalPremultipliedAlpha", s[s.ShaderNames_NormalMaskedPremultipliedAlpha = 2] = "ShaderNames_NormalMaskedPremultipliedAlpha", s[s.ShaderNames_NomralMaskedInvertedPremultipliedAlpha = 3] = "ShaderNames_NomralMaskedInvertedPremultipliedAlpha", s[s.ShaderNames_AddPremultipliedAlpha = 4] = "ShaderNames_AddPremultipliedAlpha", s[s.ShaderNames_AddMaskedPremultipliedAlpha = 5] = "ShaderNames_AddMaskedPremultipliedAlpha", s[s.ShaderNames_AddMaskedPremultipliedAlphaInverted = 6] = "ShaderNames_AddMaskedPremultipliedAlphaInverted", s[s.ShaderNames_MultPremultipliedAlpha = 7] = "ShaderNames_MultPremultipliedAlpha", s[s.ShaderNames_MultMaskedPremultipliedAlpha = 8] = "ShaderNames_MultMaskedPremultipliedAlpha", s[s.ShaderNames_MultMaskedPremultipliedAlphaInverted = 9] = "ShaderNames_MultMaskedPremultipliedAlphaInverted", s))(ea || {});
const Cl = "attribute vec4     a_position;attribute vec2     a_texCoord;varying vec2       v_texCoord;varying vec4       v_myPos;uniform mat4       u_clipMatrix;void main(){   gl_Position = u_clipMatrix * a_position;   v_myPos = u_clipMatrix * a_position;   v_texCoord = a_texCoord;   v_texCoord.y = 1.0 - v_texCoord.y;}", vl = "precision mediump float;varying vec2       v_texCoord;varying vec4       v_myPos;uniform vec4       u_baseColor;uniform vec4       u_channelFlag;uniform sampler2D  s_texture0;void main(){   float isInside =        step(u_baseColor.x, v_myPos.x/v_myPos.w)       * step(u_baseColor.y, v_myPos.y/v_myPos.w)       * step(v_myPos.x/v_myPos.w, u_baseColor.z)       * step(v_myPos.y/v_myPos.w, u_baseColor.w);   gl_FragColor = u_channelFlag * texture2D(s_texture0, v_texCoord).a * isInside;}", Ml = "attribute vec4     a_position;attribute vec2     a_texCoord;varying vec2       v_texCoord;uniform mat4       u_matrix;void main(){   gl_Position = u_matrix * a_position;   v_texCoord = a_texCoord;   v_texCoord.y = 1.0 - v_texCoord.y;}", Is = "attribute vec4     a_position;attribute vec2     a_texCoord;varying vec2       v_texCoord;varying vec4       v_clipPos;uniform mat4       u_matrix;uniform mat4       u_clipMatrix;void main(){   gl_Position = u_matrix * a_position;   v_clipPos = u_clipMatrix * a_position;   v_texCoord = a_texCoord;   v_texCoord.y = 1.0 - v_texCoord.y;}", Sl = "precision mediump float;varying vec2       v_texCoord;uniform vec4       u_baseColor;uniform sampler2D  s_texture0;uniform vec4       u_multiplyColor;uniform vec4       u_screenColor;void main(){   vec4 texColor = texture2D(s_texture0, v_texCoord);   texColor.rgb = texColor.rgb * u_multiplyColor.rgb;   texColor.rgb = (texColor.rgb + u_screenColor.rgb * texColor.a) - (texColor.rgb * u_screenColor.rgb);   vec4 color = texColor * u_baseColor;   gl_FragColor = vec4(color.rgb, color.a);}", bl = "precision mediump float;varying vec2       v_texCoord;varying vec4       v_clipPos;uniform vec4       u_baseColor;uniform vec4       u_channelFlag;uniform sampler2D  s_texture0;uniform sampler2D  s_texture1;uniform vec4       u_multiplyColor;uniform vec4       u_screenColor;void main(){   vec4 texColor = texture2D(s_texture0, v_texCoord);   texColor.rgb = texColor.rgb * u_multiplyColor.rgb;   texColor.rgb = (texColor.rgb + u_screenColor.rgb * texColor.a) - (texColor.rgb * u_screenColor.rgb);   vec4 col_formask = texColor * u_baseColor;   vec4 clipMask = (1.0 - texture2D(s_texture1, v_clipPos.xy / v_clipPos.w)) * u_channelFlag;   float maskVal = clipMask.r + clipMask.g + clipMask.b + clipMask.a;   col_formask = col_formask * maskVal;   gl_FragColor = col_formask;}", Pl = "precision mediump float;varying vec2      v_texCoord;varying vec4      v_clipPos;uniform sampler2D s_texture0;uniform sampler2D s_texture1;uniform vec4      u_channelFlag;uniform vec4      u_baseColor;uniform vec4      u_multiplyColor;uniform vec4      u_screenColor;void main(){   vec4 texColor = texture2D(s_texture0, v_texCoord);   texColor.rgb = texColor.rgb * u_multiplyColor.rgb;   texColor.rgb = (texColor.rgb + u_screenColor.rgb * texColor.a) - (texColor.rgb * u_screenColor.rgb);   vec4 col_formask = texColor * u_baseColor;   vec4 clipMask = (1.0 - texture2D(s_texture1, v_clipPos.xy / v_clipPos.w)) * u_channelFlag;   float maskVal = clipMask.r + clipMask.g + clipMask.b + clipMask.a;   col_formask = col_formask * (1.0 - maskVal);   gl_FragColor = col_formask;}";
var As;
((s) => {
  s.CubismShaderSet = ta, s.CubismShader_WebGL = Qr, s.CubismShaderManager_WebGL = vt, s.ShaderNames = ea;
})(As || (As = {}));
let mt, Re;
class fi extends yl {
  /**
   * テンポラリのレンダーテクスチャのアドレスを取得する
   * FrameBufferObjectが存在しない場合、新しく生成する
   *
   * @return レンダーテクスチャの配列
   */
  getMaskRenderTexture() {
    if (this._maskTexture && this._maskTexture.textures != null)
      this._maskTexture.frameNo = this._currentFrameNo;
    else {
      this._maskRenderTextures != null && this._maskRenderTextures.clear(), this._maskRenderTextures = new S(), this._maskColorBuffers != null && this._maskColorBuffers.clear(), this._maskColorBuffers = new S();
      const t = this._clippingMaskBufferSize;
      for (let e = 0; e < this._renderTextureCount; e++)
        this._maskColorBuffers.pushBack(this.gl.createTexture()), this.gl.bindTexture(
          this.gl.TEXTURE_2D,
          this._maskColorBuffers.at(e)
        ), this.gl.texImage2D(
          this.gl.TEXTURE_2D,
          0,
          this.gl.RGBA,
          t,
          t,
          0,
          this.gl.RGBA,
          this.gl.UNSIGNED_BYTE,
          null
        ), this.gl.texParameteri(
          this.gl.TEXTURE_2D,
          this.gl.TEXTURE_WRAP_S,
          this.gl.CLAMP_TO_EDGE
        ), this.gl.texParameteri(
          this.gl.TEXTURE_2D,
          this.gl.TEXTURE_WRAP_T,
          this.gl.CLAMP_TO_EDGE
        ), this.gl.texParameteri(
          this.gl.TEXTURE_2D,
          this.gl.TEXTURE_MIN_FILTER,
          this.gl.LINEAR
        ), this.gl.texParameteri(
          this.gl.TEXTURE_2D,
          this.gl.TEXTURE_MAG_FILTER,
          this.gl.LINEAR
        ), this.gl.bindTexture(this.gl.TEXTURE_2D, null), this._maskRenderTextures.pushBack(this.gl.createFramebuffer()), this.gl.bindFramebuffer(
          this.gl.FRAMEBUFFER,
          this._maskRenderTextures.at(e)
        ), this.gl.framebufferTexture2D(
          this.gl.FRAMEBUFFER,
          this.gl.COLOR_ATTACHMENT0,
          this.gl.TEXTURE_2D,
          this._maskColorBuffers.at(e),
          0
        );
      this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, Re), this._maskTexture = new ia(
        this._currentFrameNo,
        this._maskRenderTextures
      );
    }
    return this._maskTexture.textures;
  }
  /**
   * WebGLレンダリングコンテキストを設定する
   * @param gl WebGLレンダリングコンテキスト
   */
  setGL(t) {
    this.gl = t;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    super(sa);
  }
  /**
   * クリッピングコンテキストを作成する。モデル描画時に実行する。
   * @param model モデルのインスタンス
   * @param renderer レンダラのインスタンス
   */
  setupClippingContext(t, e) {
    this._currentFrameNo++;
    let i = 0;
    for (let r = 0; r < this._clippingContextListForMask.getSize(); r++) {
      const a = this._clippingContextListForMask.at(r);
      this.calcClippedDrawTotalBounds(t, a), a._isUsing && i++;
    }
    if (i > 0) {
      this.gl.viewport(
        0,
        0,
        this._clippingMaskBufferSize,
        this._clippingMaskBufferSize
      ), this._currentMaskRenderTexture = this.getMaskRenderTexture().at(0), e.preDraw(), this.setupLayoutBounds(i), this.gl.bindFramebuffer(
        this.gl.FRAMEBUFFER,
        this._currentMaskRenderTexture
      ), this._clearedFrameBufferFlags.getSize() != this._renderTextureCount && (this._clearedFrameBufferFlags.clear(), this._clearedFrameBufferFlags = new S(
        this._renderTextureCount
      ));
      for (let r = 0; r < this._clearedFrameBufferFlags.getSize(); r++)
        this._clearedFrameBufferFlags.set(r, !1);
      for (let r = 0; r < this._clippingContextListForMask.getSize(); r++) {
        const a = this._clippingContextListForMask.at(r), n = a._allClippedDrawRect, o = a._layoutBounds, l = 0.05;
        let h = 0, u = 0;
        const c = this.getMaskRenderTexture().at(
          a._bufferIndex
        );
        this._currentMaskRenderTexture != c && (this._currentMaskRenderTexture = c, e.preDraw(), this.gl.bindFramebuffer(
          this.gl.FRAMEBUFFER,
          this._currentMaskRenderTexture
        )), this._tmpBoundsOnModel.setRect(n), this._tmpBoundsOnModel.expand(
          n.width * l,
          n.height * l
        ), h = o.width / this._tmpBoundsOnModel.width, u = o.height / this._tmpBoundsOnModel.height, this._tmpMatrix.loadIdentity(), this._tmpMatrix.translateRelative(-1, -1), this._tmpMatrix.scaleRelative(2, 2), this._tmpMatrix.translateRelative(
          o.x,
          o.y
        ), this._tmpMatrix.scaleRelative(h, u), this._tmpMatrix.translateRelative(
          -this._tmpBoundsOnModel.x,
          -this._tmpBoundsOnModel.y
        ), this._tmpMatrixForMask.setMatrix(this._tmpMatrix.getArray()), this._tmpMatrix.loadIdentity(), this._tmpMatrix.translateRelative(
          o.x,
          o.y
        ), this._tmpMatrix.scaleRelative(h, u), this._tmpMatrix.translateRelative(
          -this._tmpBoundsOnModel.x,
          -this._tmpBoundsOnModel.y
        ), this._tmpMatrixForDraw.setMatrix(this._tmpMatrix.getArray()), a._matrixForMask.setMatrix(this._tmpMatrixForMask.getArray()), a._matrixForDraw.setMatrix(this._tmpMatrixForDraw.getArray());
        const g = a._clippingIdCount;
        for (let d = 0; d < g; d++) {
          const m = a._clippingIdList[d];
          t.getDrawableDynamicFlagVertexPositionsDidChange(m) && (e.setIsCulling(
            t.getDrawableCulling(m) != !1
          ), this._clearedFrameBufferFlags.at(a._bufferIndex) || (this.gl.clearColor(1, 1, 1, 1), this.gl.clear(this.gl.COLOR_BUFFER_BIT), this._clearedFrameBufferFlags.set(a._bufferIndex, !0)), e.setClippingContextBufferForMask(a), e.drawMeshWebGL(t, m));
        }
      }
      this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, Re), e.setClippingContextBufferForMask(null), this.gl.viewport(
        mt[0],
        mt[1],
        mt[2],
        mt[3]
      );
    }
  }
  /**
   * カラーバッファを取得する
   * @return カラーバッファ
   */
  getColorBuffer() {
    return this._maskColorBuffers;
  }
  /**
   * マスクの合計数をカウント
   * @returns
   */
  getClippingMaskCount() {
    return this._clippingContextListForMask.getSize();
  }
  // WebGLレンダリングコンテキスト
}
class ia {
  /**
   * 引数付きコンストラクタ
   * @param frameNo レンダラーのフレーム番号
   * @param texture テクスチャのアドレス
   */
  constructor(t, e) {
    this.frameNo = t, this.textures = e;
  }
  // テクスチャのアドレス
}
class sa extends Sn {
  /**
   * 引数付きコンストラクタ
   */
  constructor(t, e, i) {
    super(e, i), this._owner = t;
  }
  /**
   * このマスクを管理するマネージャのインスタンスを取得する
   * @return クリッピングマネージャのインスタンス
   */
  getClippingManager() {
    return this._owner;
  }
  setGl(t) {
    this._owner.setGL(t);
  }
  // このマスクを管理しているマネージャのインスタンス
}
class Bl {
  setGlEnable(t, e) {
    e ? this.gl.enable(t) : this.gl.disable(t);
  }
  setGlEnableVertexAttribArray(t, e) {
    e ? this.gl.enableVertexAttribArray(t) : this.gl.disableVertexAttribArray(t);
  }
  save() {
    if (this.gl == null) {
      X(
        `'gl' is null. WebGLRenderingContext is required.
Please call 'CubimRenderer_WebGL.startUp' function.`
      );
      return;
    }
    this._lastArrayBufferBinding = this.gl.getParameter(
      this.gl.ARRAY_BUFFER_BINDING
    ), this._lastElementArrayBufferBinding = this.gl.getParameter(
      this.gl.ELEMENT_ARRAY_BUFFER_BINDING
    ), this._lastProgram = this.gl.getParameter(this.gl.CURRENT_PROGRAM), this._lastActiveTexture = this.gl.getParameter(this.gl.ACTIVE_TEXTURE), this.gl.activeTexture(this.gl.TEXTURE1), this._lastTexture1Binding2D = this.gl.getParameter(
      this.gl.TEXTURE_BINDING_2D
    ), this.gl.activeTexture(this.gl.TEXTURE0), this._lastTexture0Binding2D = this.gl.getParameter(
      this.gl.TEXTURE_BINDING_2D
    ), this._lastVertexAttribArrayEnabled[0] = this.gl.getVertexAttrib(
      0,
      this.gl.VERTEX_ATTRIB_ARRAY_ENABLED
    ), this._lastVertexAttribArrayEnabled[1] = this.gl.getVertexAttrib(
      1,
      this.gl.VERTEX_ATTRIB_ARRAY_ENABLED
    ), this._lastVertexAttribArrayEnabled[2] = this.gl.getVertexAttrib(
      2,
      this.gl.VERTEX_ATTRIB_ARRAY_ENABLED
    ), this._lastVertexAttribArrayEnabled[3] = this.gl.getVertexAttrib(
      3,
      this.gl.VERTEX_ATTRIB_ARRAY_ENABLED
    ), this._lastScissorTest = this.gl.isEnabled(this.gl.SCISSOR_TEST), this._lastStencilTest = this.gl.isEnabled(this.gl.STENCIL_TEST), this._lastDepthTest = this.gl.isEnabled(this.gl.DEPTH_TEST), this._lastCullFace = this.gl.isEnabled(this.gl.CULL_FACE), this._lastBlend = this.gl.isEnabled(this.gl.BLEND), this._lastFrontFace = this.gl.getParameter(this.gl.FRONT_FACE), this._lastColorMask = this.gl.getParameter(this.gl.COLOR_WRITEMASK), this._lastBlending[0] = this.gl.getParameter(this.gl.BLEND_SRC_RGB), this._lastBlending[1] = this.gl.getParameter(this.gl.BLEND_DST_RGB), this._lastBlending[2] = this.gl.getParameter(this.gl.BLEND_SRC_ALPHA), this._lastBlending[3] = this.gl.getParameter(this.gl.BLEND_DST_ALPHA), this._lastFBO = this.gl.getParameter(this.gl.FRAMEBUFFER_BINDING), this._lastViewport = this.gl.getParameter(this.gl.VIEWPORT);
  }
  restore() {
    if (this.gl == null) {
      X(
        `'gl' is null. WebGLRenderingContext is required.
Please call 'CubimRenderer_WebGL.startUp' function.`
      );
      return;
    }
    this.gl.useProgram(this._lastProgram), this.setGlEnableVertexAttribArray(0, this._lastVertexAttribArrayEnabled[0]), this.setGlEnableVertexAttribArray(1, this._lastVertexAttribArrayEnabled[1]), this.setGlEnableVertexAttribArray(2, this._lastVertexAttribArrayEnabled[2]), this.setGlEnableVertexAttribArray(3, this._lastVertexAttribArrayEnabled[3]), this.setGlEnable(this.gl.SCISSOR_TEST, this._lastScissorTest), this.setGlEnable(this.gl.STENCIL_TEST, this._lastStencilTest), this.setGlEnable(this.gl.DEPTH_TEST, this._lastDepthTest), this.setGlEnable(this.gl.CULL_FACE, this._lastCullFace), this.setGlEnable(this.gl.BLEND, this._lastBlend), this.gl.frontFace(this._lastFrontFace), this.gl.colorMask(
      this._lastColorMask[0],
      this._lastColorMask[1],
      this._lastColorMask[2],
      this._lastColorMask[3]
    ), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this._lastArrayBufferBinding), this.gl.bindBuffer(
      this.gl.ELEMENT_ARRAY_BUFFER,
      this._lastElementArrayBufferBinding
    ), this.gl.activeTexture(this.gl.TEXTURE1), this.gl.bindTexture(this.gl.TEXTURE_2D, this._lastTexture1Binding2D), this.gl.activeTexture(this.gl.TEXTURE0), this.gl.bindTexture(this.gl.TEXTURE_2D, this._lastTexture0Binding2D), this.gl.activeTexture(this._lastActiveTexture), this.gl.blendFuncSeparate(
      this._lastBlending[0],
      this._lastBlending[1],
      this._lastBlending[2],
      this._lastBlending[3]
    );
  }
  setGl(t) {
    this.gl = t;
  }
  constructor() {
    this._lastVertexAttribArrayEnabled = new Array(4), this._lastColorMask = new Array(4), this._lastBlending = new Array(4), this._lastViewport = new Array(4);
  }
}
class Ii extends De {
  /**
   * レンダラの初期化処理を実行する
   * 引数に渡したモデルからレンダラの初期化処理に必要な情報を取り出すことができる
   *
   * @param model モデルのインスタンス
   * @param maskBufferCount バッファの生成数
   */
  initialize(t, e = 1) {
    t.isUsingMasking() && (this._clippingManager = new fi(), this._clippingManager.initialize(t, e)), this._sortedDrawableIndexList.resize(t.getDrawableCount(), 0), super.initialize(t);
  }
  /**
   * WebGLテクスチャのバインド処理
   * CubismRendererにテクスチャを設定し、CubismRenderer内でその画像を参照するためのIndex値を戻り値とする
   * @param modelTextureNo セットするモデルテクスチャの番号
   * @param glTextureNo WebGLテクスチャの番号
   */
  bindTexture(t, e) {
    this._textures.setValue(t, e);
  }
  /**
   * WebGLにバインドされたテクスチャのリストを取得する
   * @return テクスチャのリスト
   */
  getBindedTextures() {
    return this._textures;
  }
  /**
   * クリッピングマスクバッファのサイズを設定する
   * マスク用のFrameBufferを破棄、再作成する為処理コストは高い
   * @param size クリッピングマスクバッファのサイズ
   */
  setClippingMaskBufferSize(t) {
    if (!this._model.isUsingMasking())
      return;
    const e = this._clippingManager.getRenderTextureCount();
    this._clippingManager.release(), this._clippingManager = void 0, this._clippingManager = null, this._clippingManager = new fi(), this._clippingManager.setClippingMaskBufferSize(t), this._clippingManager.initialize(
      this.getModel(),
      e
      // インスタンス破棄前に保存したレンダーテクスチャの数
    );
  }
  /**
   * クリッピングマスクバッファのサイズを取得する
   * @return クリッピングマスクバッファのサイズ
   */
  getClippingMaskBufferSize() {
    return this._model.isUsingMasking() ? this._clippingManager.getClippingMaskBufferSize() : -1;
  }
  /**
   * レンダーテクスチャの枚数を取得する
   * @return レンダーテクスチャの枚数
   */
  getRenderTextureCount() {
    return this._model.isUsingMasking() ? this._clippingManager.getRenderTextureCount() : -1;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    super(), this._clippingContextBufferForMask = null, this._clippingContextBufferForDraw = null, this._rendererProfile = new Bl(), this.firstDraw = !0, this._textures = new ft(), this._sortedDrawableIndexList = new S(), this._bufferData = {
      vertex: WebGLBuffer = null,
      uv: WebGLBuffer = null,
      index: WebGLBuffer = null
    }, this._textures.prepareCapacity(32, !0);
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._clippingManager && (this._clippingManager.release(), this._clippingManager = void 0, this._clippingManager = null), this.gl != null && (this.gl.deleteBuffer(this._bufferData.vertex), this._bufferData.vertex = null, this.gl.deleteBuffer(this._bufferData.uv), this._bufferData.uv = null, this.gl.deleteBuffer(this._bufferData.index), this._bufferData.index = null, this._bufferData = null, this._textures = null);
  }
  /**
   * モデルを描画する実際の処理
   */
  doDrawModel() {
    if (this.gl == null) {
      X(
        `'gl' is null. WebGLRenderingContext is required.
Please call 'CubimRenderer_WebGL.startUp' function.`
      );
      return;
    }
    this._clippingManager != null && (this.preDraw(), this.isUsingHighPrecisionMask() ? this._clippingManager.setupMatrixForHighPrecision(
      this.getModel(),
      !1
    ) : this._clippingManager.setupClippingContext(this.getModel(), this)), this.preDraw();
    const t = this.getModel().getDrawableCount(), e = this.getModel().getDrawableRenderOrders();
    for (let i = 0; i < t; ++i) {
      const r = e[i];
      this._sortedDrawableIndexList.set(r, i);
    }
    for (let i = 0; i < t; ++i) {
      const r = this._sortedDrawableIndexList.at(i);
      if (!this.getModel().getDrawableDynamicFlagIsVisible(r))
        continue;
      const a = this._clippingManager != null ? this._clippingManager.getClippingContextListForDraw().at(r) : null;
      if (a != null && this.isUsingHighPrecisionMask()) {
        a._isUsing && (this.gl.viewport(
          0,
          0,
          this._clippingManager.getClippingMaskBufferSize(),
          this._clippingManager.getClippingMaskBufferSize()
        ), this.preDraw(), this.gl.bindFramebuffer(
          this.gl.FRAMEBUFFER,
          a.getClippingManager().getMaskRenderTexture().at(a._bufferIndex)
        ), this.gl.clearColor(1, 1, 1, 1), this.gl.clear(this.gl.COLOR_BUFFER_BIT));
        {
          const n = a._clippingIdCount;
          for (let o = 0; o < n; o++) {
            const l = a._clippingIdList[o];
            this._model.getDrawableDynamicFlagVertexPositionsDidChange(
              l
            ) && (this.setIsCulling(
              this._model.getDrawableCulling(l) != !1
            ), this.setClippingContextBufferForMask(a), this.drawMeshWebGL(this._model, l));
          }
        }
        this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, Re), this.setClippingContextBufferForMask(null), this.gl.viewport(
          mt[0],
          mt[1],
          mt[2],
          mt[3]
        ), this.preDraw();
      }
      this.setClippingContextBufferForDraw(a), this.setIsCulling(this.getModel().getDrawableCulling(r)), this.drawMeshWebGL(this._model, r);
    }
  }
  /**
   * 描画オブジェクト（アートメッシュ）を描画する。
   * @param model 描画対象のモデル
   * @param index 描画対象のメッシュのインデックス
   */
  drawMeshWebGL(t, e) {
    this.isCulling() ? this.gl.enable(this.gl.CULL_FACE) : this.gl.disable(this.gl.CULL_FACE), this.gl.frontFace(this.gl.CCW), this.isGeneratingMask() ? vt.getInstance().getShader(this.gl).setupShaderProgramForMask(this, t, e) : vt.getInstance().getShader(this.gl).setupShaderProgramForDraw(this, t, e);
    {
      const i = t.getDrawableVertexIndexCount(e);
      this.gl.drawElements(
        this.gl.TRIANGLES,
        i,
        this.gl.UNSIGNED_SHORT,
        0
      );
    }
    this.gl.useProgram(null), this.setClippingContextBufferForDraw(null), this.setClippingContextBufferForMask(null);
  }
  saveProfile() {
    this._rendererProfile.save();
  }
  restoreProfile() {
    this._rendererProfile.restore();
  }
  /**
   * レンダラが保持する静的なリソースを解放する
   * WebGLの静的なシェーダープログラムを解放する
   */
  static doStaticRelease() {
    vt.deleteInstance();
  }
  /**
   * レンダーステートを設定する
   * @param fbo アプリケーション側で指定しているフレームバッファ
   * @param viewport ビューポート
   */
  setRenderState(t, e) {
    Re = t, mt = e;
  }
  /**
   * 描画開始時の追加処理
   * モデルを描画する前にクリッピングマスクに必要な処理を実装している
   */
  preDraw() {
    if (this.firstDraw && (this.firstDraw = !1), this.gl.disable(this.gl.SCISSOR_TEST), this.gl.disable(this.gl.STENCIL_TEST), this.gl.disable(this.gl.DEPTH_TEST), this.gl.frontFace(this.gl.CW), this.gl.enable(this.gl.BLEND), this.gl.colorMask(!0, !0, !0, !0), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, null), this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, null), this.getAnisotropy() > 0 && this._extension)
      for (let t = 0; t < this._textures.getSize(); ++t)
        this.gl.bindTexture(this.gl.TEXTURE_2D, this._textures.getValue(t)), this.gl.texParameterf(
          this.gl.TEXTURE_2D,
          this._extension.TEXTURE_MAX_ANISOTROPY_EXT,
          this.getAnisotropy()
        );
  }
  /**
   * マスクテクスチャに描画するクリッピングコンテキストをセットする
   */
  setClippingContextBufferForMask(t) {
    this._clippingContextBufferForMask = t;
  }
  /**
   * マスクテクスチャに描画するクリッピングコンテキストを取得する
   * @return マスクテクスチャに描画するクリッピングコンテキスト
   */
  getClippingContextBufferForMask() {
    return this._clippingContextBufferForMask;
  }
  /**
   * 画面上に描画するクリッピングコンテキストをセットする
   */
  setClippingContextBufferForDraw(t) {
    this._clippingContextBufferForDraw = t;
  }
  /**
   * 画面上に描画するクリッピングコンテキストを取得する
   * @return 画面上に描画するクリッピングコンテキスト
   */
  getClippingContextBufferForDraw() {
    return this._clippingContextBufferForDraw;
  }
  /**
   * マスク生成時かを判定する
   * @returns 判定値
   */
  isGeneratingMask() {
    return this.getClippingContextBufferForMask() != null;
  }
  /**
   * glの設定
   */
  startUp(t) {
    this.gl = t, this._clippingManager && this._clippingManager.setGL(t), vt.getInstance().setGlContext(t), this._rendererProfile.setGl(t), this._extension = this.gl.getExtension("EXT_texture_filter_anisotropic") || this.gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic") || this.gl.getExtension("MOZ_EXT_texture_filter_anisotropic");
  }
  // webglコンテキスト
}
De.staticRelease = () => {
  Ii.doStaticRelease();
};
var Fs;
((s) => {
  s.CubismClippingContext = sa, s.CubismClippingManager_WebGL = fi, s.CubismRenderTextureResource = ia, s.CubismRenderer_WebGL = Ii;
})(Fs || (Fs = {}));
const Es = new q(), wl = 36, Il = 32, Al = 16, Fl = 64, El = 3, Rl = 4096, Vl = 0.5, Ll = 24, Tl = {
  CenterX: "centerX",
  centerX: "centerX",
  center_x: "centerX",
  CenterY: "centerY",
  centerY: "centerY",
  center_y: "centerY",
  X: "x",
  x: "x",
  Y: "y",
  y: "y",
  Width: "width",
  width: "width",
  Height: "height",
  height: "height",
  Top: "top",
  top: "top",
  Bottom: "bottom",
  bottom: "bottom",
  Left: "left",
  left: "left",
  Right: "right",
  right: "right"
};
function Ol(s) {
  var t;
  if (!s.isUsingMasking())
    return 1;
  const e = s.getDrawableMaskCounts(), i = s.getDrawableMasks(), r = /* @__PURE__ */ new Set();
  for (let n = 0; n < s.getDrawableCount(); n++) {
    const o = e[n];
    if (!o || o <= 0)
      continue;
    const l = Array.from((t = i[n]) != null ? t : []).slice(0, o).sort((h, u) => h - u).join(",");
    r.add(l);
  }
  const a = r.size;
  return a <= wl ? 1 : Math.ceil(a / Il);
}
function Dl(s) {
  var t, e;
  const i = s.getDrawableMaskCounts(), r = s.getDrawableMasks(), a = /* @__PURE__ */ new Set(), n = s.getDrawableCount();
  let o = 0, l = 0, h = 0, u = 0;
  for (let c = 0; c < n; c++) {
    const g = s.getDrawableVertexCount(c), d = (t = i[c]) != null ? t : 0;
    if (u += g, d <= 0)
      continue;
    o++, h += g, l = Math.max(l, d);
    const m = Array.from((e = r[c]) != null ? e : []).slice(0, d).sort((f, _) => f - _).join(",");
    a.add(m);
  }
  return {
    maskedDrawableCount: o,
    uniqueMaskSetCount: a.size,
    maxMasksPerDrawable: l,
    maskedVertexCount: h,
    totalVertexCount: u
  };
}
function kl(s) {
  if (!s.isUsingMasking())
    return !1;
  const t = Dl(s), e = t.totalVertexCount > 0 ? t.maskedVertexCount / t.totalVertexCount : 0;
  return t.uniqueMaskSetCount > Al || t.maskedDrawableCount > Fl || t.maxMasksPerDrawable >= El || t.maskedVertexCount > Rl || e >= Vl && t.maskedDrawableCount > Ll;
}
function Nl(s, t) {
  return typeof t == "boolean" ? t : kl(s);
}
class Ul extends oo {
  constructor(t, e, i) {
    super(), p(this, "settings"), p(this, "options"), p(this, "coreModel"), p(this, "motionManager"), p(this, "parallelMotionManager"), p(this, "lipSync", !0), p(this, "breath", Xe.create()), p(this, "eyeBlink"), p(this, "renderer", new Ii()), p(this, "idManager"), p(this, "idParamAngleX"), p(this, "idParamAngleY"), p(this, "idParamAngleZ"), p(this, "idParamEyeBallX"), p(this, "idParamEyeBallY"), p(this, "idParamBodyAngleX"), p(this, "idParamBreath"), p(this, "idParamMouthForm"), p(this, "pixelsPerUnit", 1), p(this, "modelTransform", new Ft()), this.coreModel = t, this.settings = e, this.options = Object.assign(
      {},
      { breathDepth: 1, lipSyncGain: 1.5, lipSyncWeight: 0.4 },
      i
    ), this.idManager = R.getIdManager(), this.idParamAngleX = this.getIdSafe(v.ParamAngleX), this.idParamAngleY = this.getIdSafe(v.ParamAngleY), this.idParamAngleZ = this.getIdSafe(v.ParamAngleZ), this.idParamEyeBallX = this.getIdSafe(v.ParamEyeBallX), this.idParamEyeBallY = this.getIdSafe(v.ParamEyeBallY), this.idParamBodyAngleX = this.getIdSafe(v.ParamBodyAngleX), this.idParamBreath = this.getIdSafe(v.ParamBreath), this.idParamMouthForm = this.getIdSafe(v.ParamMouthForm), this.motionManager = new al(this), this.parallelMotionManager = [], this.init();
  }
  init() {
    var t;
    super.init();
    const e = this.settings.getEyeBlinkParameters();
    if (this.options.eyeBlink !== !1 && e.length) {
      const r = new S();
      for (const n of e)
        r.pushBack(this.idManager.getId(n));
      const a = Kr.create();
      (t = a.setParameterIds) == null || t.call(a, r), this.eyeBlink = a;
    }
    const i = new S();
    i.pushBack(
      new Ot(
        this.idParamAngleX,
        0,
        15 * this.options.breathDepth,
        6.5345,
        0.5
      )
    ), i.pushBack(
      new Ot(this.idParamAngleY, 0, 8 * this.options.breathDepth, 3.5345, 0.5)
    ), i.pushBack(
      new Ot(
        this.idParamAngleZ,
        0,
        10 * this.options.breathDepth,
        5.5345,
        0.5
      )
    ), i.pushBack(
      new Ot(
        this.idParamBodyAngleX,
        0,
        4 * this.options.breathDepth,
        15.5345,
        0.5
      )
    ), i.pushBack(new Ot(this.idParamBreath, 0, 0.5, 3.2345, 0.5)), this.breath.setParameters(i), this.renderer.initialize(this.coreModel, Ol(this.coreModel)), this.renderer.useHighPrecisionMask(
      Nl(this.coreModel, this.options.useHighPrecisionMask)
    ), this.renderer.setIsPremultipliedAlpha(!0);
  }
  getIdSafe(t) {
    return this.idManager.getId(t ?? "");
  }
  getSize() {
    return [
      this.coreModel.getModel().canvasinfo.CanvasWidth,
      this.coreModel.getModel().canvasinfo.CanvasHeight
    ];
  }
  getLayout() {
    const t = {}, e = this.settings.layout;
    if (e)
      for (const [i, r] of Object.entries(e)) {
        const a = Tl[i];
        a && typeof r == "number" && (t[a] = r);
      }
    return t;
  }
  setupLayout() {
    const t = this, e = this.getSize();
    t.originalWidth = e[0], t.originalHeight = e[1], t.pixelsPerUnit = this.coreModel.getModel().canvasinfo.PixelsPerUnit;
    const i = ro(
      this.localTransform,
      this.originalWidth,
      this.originalHeight,
      this.getLayout()
    );
    t.width = i.width, t.height = i.height, this.modelTransform.identity().scale(this.pixelsPerUnit, this.pixelsPerUnit).translate(this.originalWidth / 2, this.originalHeight / 2);
  }
  updateWebGLContext(t, e) {
    this.renderer.firstDraw = !0, this.renderer._bufferData = {
      vertex: null,
      uv: null,
      index: null
    }, this.renderer.startUp(t), this.renderer._clippingManager && (this.renderer._clippingManager._currentFrameNo = e), vt.getInstance().setGlContext(t);
  }
  bindTexture(t, e) {
    this.renderer.bindTexture(t, e);
  }
  getHitAreaDefs() {
    var t, e, i;
    const r = this.settings.json, a = (i = (e = (t = this.settings.hitAreas) != null ? t : r.HitAreas) != null ? e : r.hitAreas) != null ? i : r.hit_areas;
    return ao(
      a,
      (n) => this.coreModel.getDrawableIndex(this.idManager.getId(n))
    );
  }
  getDrawableIDs() {
    const t = this.coreModel.getDrawableCount(), e = [];
    for (let i = 0; i < t; i++)
      e.push(this.coreModel.getDrawableId(i).getString().s);
    return e;
  }
  getDrawableIndex(t) {
    return this.coreModel.getDrawableIndex(this.idManager.getId(t));
  }
  getDrawableVertices(t) {
    if (typeof t == "string") {
      const i = t;
      if (t = this.getDrawableIndex(i), t === -1) throw new TypeError("Unable to find drawable ID: " + i);
    }
    const e = this.coreModel.getDrawableVertices(t).slice();
    for (let i = 0; i < e.length; i += 2)
      e[i] = e[i] * this.pixelsPerUnit + this.originalWidth / 2, e[i + 1] = -e[i + 1] * this.pixelsPerUnit + this.originalHeight / 2;
    return e;
  }
  updateTransform(t) {
    this.drawingMatrix.copyFrom(this.modelTransform).prepend(this.localTransform).prepend(t);
  }
  update(t, e) {
    var i, r, a, n, o;
    super.update(t, e), t /= 1e3, e /= 1e3;
    const l = this.coreModel, h = this.updateMotions(l, e);
    if (l.saveParameters(), (i = this.motionManager.expressionManager) == null || i.update(l, e), h || (a = (r = this.eyeBlink) == null ? void 0 : r.updateParameters) == null || a.call(r, l, t), this.updateFocus(), this.updateNaturalMovements(t * 1e3, e * 1e3), this.lipSync && this.motionManager.currentAudio) {
      let u = this.motionManager.mouthSync() * this.options.lipSyncGain;
      u = Math.pow(u, 1.15);
      const c = u > 0 ? 0.1 : 0;
      u = gi(u, c, 1), this.motionManager.lipSyncIds.forEach((d) => {
        l.addParameterValueById(this.getIdSafe(d), u, this.options.lipSyncWeight);
      });
    }
    (n = this.physics) == null || n.evaluate(l, t), (o = this.pose) == null || o.updateParameters(l, t), this.emit("beforeModelUpdate"), l.update(), l.loadParameters();
  }
  updateFocus() {
    this.coreModel.addParameterValueById(this.idParamEyeBallX, this.focusController.x), this.coreModel.addParameterValueById(this.idParamEyeBallY, this.focusController.y), this.coreModel.addParameterValueById(this.idParamAngleX, this.focusController.x * 30), this.coreModel.addParameterValueById(this.idParamAngleY, this.focusController.y * 30), this.coreModel.addParameterValueById(
      this.idParamAngleZ,
      this.focusController.x * this.focusController.y * -30
    ), this.coreModel.addParameterValueById(this.idParamBodyAngleX, this.focusController.x * 10);
  }
  updateFacialEmotion(t) {
    this.coreModel.addParameterValueById(this.idParamMouthForm, t);
  }
  updateNaturalMovements(t, e) {
    var i;
    (i = this.breath) == null || i.updateParameters(this.coreModel, t / 1e3);
  }
  draw(t) {
    const e = this.drawingMatrix, i = Es.getArray();
    i[0] = e.a, i[1] = e.b, i[4] = -e.c, i[5] = -e.d, i[12] = e.tx, i[13] = e.ty, this.renderer.setMvpMatrix(Es);
    const r = t.getParameter(t.FRAMEBUFFER_BINDING), a = t.getParameter(t.CULL_FACE_MODE), n = i[0] * i[5] - i[1] * i[4];
    t.cullFace(n < 0 ? t.FRONT : t.BACK), this.renderer.setRenderState(r, this.viewport);
    try {
      this.renderer.drawModel();
    } finally {
      t.cullFace(a);
    }
  }
  extendParallelMotionManager(t) {
    for (; this.parallelMotionManager.length < t; )
      this.parallelMotionManager.push(new cl(this));
  }
  destroy() {
    super.destroy(), this.renderer.release(), this.renderer = void 0, this.coreModel = void 0;
  }
}
class ra {
}
var Rs;
((s) => {
  s.ICubismModelSetting = ra;
})(Rs || (Rs = {}));
var aa = /* @__PURE__ */ ((s) => (s[s.FrequestNode_Groups = 0] = "FrequestNode_Groups", s[s.FrequestNode_Moc = 1] = "FrequestNode_Moc", s[s.FrequestNode_Motions = 2] = "FrequestNode_Motions", s[s.FrequestNode_Expressions = 3] = "FrequestNode_Expressions", s[s.FrequestNode_Textures = 4] = "FrequestNode_Textures", s[s.FrequestNode_Physics = 5] = "FrequestNode_Physics", s[s.FrequestNode_Pose = 6] = "FrequestNode_Pose", s[s.FrequestNode_HitAreas = 7] = "FrequestNode_HitAreas", s))(aa || {});
class Ai extends ra {
  /**
   * 引数付きコンストラクタ
   *
   * @param buffer    Model3Jsonをバイト配列として読み込んだデータバッファ
   * @param size      Model3Jsonのデータサイズ
   */
  constructor(t, e) {
    super(), this.version = "Version", this.fileReferences = "FileReferences", this.groups = "Groups", this.layout = "Layout", this.hitAreas = "HitAreas", this.moc = "Moc", this.textures = "Textures", this.physics = "Physics", this.pose = "Pose", this.expressions = "Expressions", this.motions = "Motions", this.userData = "UserData", this.name = "Name", this.filePath = "File", this.id = "Id", this.ids = "Ids", this.target = "Target", this.idle = "Idle", this.tapBody = "TapBody", this.pinchIn = "PinchIn", this.pinchOut = "PinchOut", this.shake = "Shake", this.flickHead = "FlickHead", this.parameter = "Parameter", this.soundPath = "Sound", this.fadeInTime = "FadeInTime", this.fadeOutTime = "FadeOutTime", this.centerX = "CenterX", this.centerY = "CenterY", this.x = "X", this.y = "Y", this.width = "Width", this.height = "Height", this.lipSync = "LipSync", this.eyeBlink = "EyeBlink", this.initParameter = "init_param", this.initPartsVisible = "init_parts_visible", this.val = "val", this._json = U.create(t, e), this.getJson() && (this._jsonValue = new S(), this._jsonValue.pushBack(
      this.getJson().getRoot().getValueByString(this.groups)
    ), this._jsonValue.pushBack(
      this.getJson().getRoot().getValueByString(this.fileReferences).getValueByString(this.moc)
    ), this._jsonValue.pushBack(
      this.getJson().getRoot().getValueByString(this.fileReferences).getValueByString(this.motions)
    ), this._jsonValue.pushBack(
      this.getJson().getRoot().getValueByString(this.fileReferences).getValueByString(this.expressions)
    ), this._jsonValue.pushBack(
      this.getJson().getRoot().getValueByString(this.fileReferences).getValueByString(this.textures)
    ), this._jsonValue.pushBack(
      this.getJson().getRoot().getValueByString(this.fileReferences).getValueByString(this.physics)
    ), this._jsonValue.pushBack(
      this.getJson().getRoot().getValueByString(this.fileReferences).getValueByString(this.pose)
    ), this._jsonValue.pushBack(
      this.getJson().getRoot().getValueByString(this.hitAreas)
    ));
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    U.delete(this._json), this._jsonValue = null;
  }
  /**
   * CubismJsonオブジェクトを取得する
   *
   * @return CubismJson
   */
  getJson() {
    return this._json;
  }
  /**
   * Mocファイルの名前を取得する
   * @return Mocファイルの名前
   */
  getModelFileName() {
    return this.isExistModelFile() ? this._jsonValue.at(
      1
      /* FrequestNode_Moc */
    ).getRawString() : "";
  }
  /**
   * モデルが使用するテクスチャの数を取得する
   * テクスチャの数
   */
  getTextureCount() {
    return this.isExistTextureFiles() ? this._jsonValue.at(
      4
      /* FrequestNode_Textures */
    ).getSize() : 0;
  }
  /**
   * テクスチャが配置されたディレクトリの名前を取得する
   * @return テクスチャが配置されたディレクトリの名前
   */
  getTextureDirectory() {
    const e = this._jsonValue.at(
      4
      /* FrequestNode_Textures */
    ).getValueByIndex(0).getRawString().split("/"), i = e.length - 1;
    let r = "";
    for (let a = 0; a < i; a++)
      r += e[a], a < i - 1 && (r += "/");
    return r;
  }
  /**
   * モデルが使用するテクスチャの名前を取得する
   * @param index 配列のインデックス値
   * @return テクスチャの名前
   */
  getTextureFileName(t) {
    return this._jsonValue.at(
      4
      /* FrequestNode_Textures */
    ).getValueByIndex(t).getRawString();
  }
  /**
   * モデルに設定された当たり判定の数を取得する
   * @return モデルに設定された当たり判定の数
   */
  getHitAreasCount() {
    return this.isExistHitAreas() ? this._jsonValue.at(
      7
      /* FrequestNode_HitAreas */
    ).getSize() : 0;
  }
  /**
   * 当たり判定に設定されたIDを取得する
   *
   * @param index 配列のindex
   * @return 当たり判定に設定されたID
   */
  getHitAreaId(t) {
    return R.getIdManager().getId(
      this._jsonValue.at(
        7
        /* FrequestNode_HitAreas */
      ).getValueByIndex(t).getValueByString(this.id).getRawString()
    );
  }
  /**
   * 当たり判定に設定された名前を取得する
   * @param index 配列のインデックス値
   * @return 当たり判定に設定された名前
   */
  getHitAreaName(t) {
    return this._jsonValue.at(
      7
      /* FrequestNode_HitAreas */
    ).getValueByIndex(t).getValueByString(this.name).getRawString();
  }
  /**
   * 物理演算設定ファイルの名前を取得する
   * @return 物理演算設定ファイルの名前
   */
  getPhysicsFileName() {
    return this.isExistPhysicsFile() ? this._jsonValue.at(
      5
      /* FrequestNode_Physics */
    ).getRawString() : "";
  }
  /**
   * パーツ切り替え設定ファイルの名前を取得する
   * @return パーツ切り替え設定ファイルの名前
   */
  getPoseFileName() {
    return this.isExistPoseFile() ? this._jsonValue.at(
      6
      /* FrequestNode_Pose */
    ).getRawString() : "";
  }
  /**
   * 表情設定ファイルの数を取得する
   * @return 表情設定ファイルの数
   */
  getExpressionCount() {
    return this.isExistExpressionFile() ? this._jsonValue.at(
      3
      /* FrequestNode_Expressions */
    ).getSize() : 0;
  }
  /**
   * 表情設定ファイルを識別する名前（別名）を取得する
   * @param index 配列のインデックス値
   * @return 表情の名前
   */
  getExpressionName(t) {
    return this._jsonValue.at(
      3
      /* FrequestNode_Expressions */
    ).getValueByIndex(t).getValueByString(this.name).getRawString();
  }
  /**
   * 表情設定ファイルの名前を取得する
   * @param index 配列のインデックス値
   * @return 表情設定ファイルの名前
   */
  getExpressionFileName(t) {
    return this._jsonValue.at(
      3
      /* FrequestNode_Expressions */
    ).getValueByIndex(t).getValueByString(this.filePath).getRawString();
  }
  /**
   * モーショングループの数を取得する
   * @return モーショングループの数
   */
  getMotionGroupCount() {
    return this.isExistMotionGroups() ? this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getKeys().getSize() : 0;
  }
  /**
   * モーショングループの名前を取得する
   * @param index 配列のインデックス値
   * @return モーショングループの名前
   */
  getMotionGroupName(t) {
    return this.isExistMotionGroups() ? this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getKeys().at(t) : null;
  }
  /**
   * モーショングループに含まれるモーションの数を取得する
   * @param groupName モーショングループの名前
   * @return モーショングループの数
   */
  getMotionCount(t) {
    return this.isExistMotionGroupName(t) ? this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(t).getSize() : 0;
  }
  /**
   * グループ名とインデックス値からモーションファイル名を取得する
   * @param groupName モーショングループの名前
   * @param index     配列のインデックス値
   * @return モーションファイルの名前
   */
  getMotionFileName(t, e) {
    return this.isExistMotionGroupName(t) ? this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(t).getValueByIndex(e).getValueByString(this.filePath).getRawString() : "";
  }
  /**
   * モーションに対応するサウンドファイルの名前を取得する
   * @param groupName モーショングループの名前
   * @param index 配列のインデックス値
   * @return サウンドファイルの名前
   */
  getMotionSoundFileName(t, e) {
    return this.isExistMotionSoundFile(t, e) ? this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(t).getValueByIndex(e).getValueByString(this.soundPath).getRawString() : "";
  }
  /**
   * モーション開始時のフェードイン処理時間を取得する
   * @param groupName モーショングループの名前
   * @param index 配列のインデックス値
   * @return フェードイン処理時間[秒]
   */
  getMotionFadeInTimeValue(t, e) {
    return this.isExistMotionFadeIn(t, e) ? this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(t).getValueByIndex(e).getValueByString(this.fadeInTime).toFloat() : -1;
  }
  /**
   * モーション終了時のフェードアウト処理時間を取得する
   * @param groupName モーショングループの名前
   * @param index 配列のインデックス値
   * @return フェードアウト処理時間[秒]
   */
  getMotionFadeOutTimeValue(t, e) {
    return this.isExistMotionFadeOut(t, e) ? this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(t).getValueByIndex(e).getValueByString(this.fadeOutTime).toFloat() : -1;
  }
  /**
   * ユーザーデータのファイル名を取得する
   * @return ユーザーデータのファイル名
   */
  getUserDataFile() {
    return this.isExistUserDataFile() ? this.getJson().getRoot().getValueByString(this.fileReferences).getValueByString(this.userData).getRawString() : "";
  }
  /**
   * レイアウト情報を取得する
   * @param outLayoutMap csmMapクラスのインスタンス
   * @return true レイアウト情報が存在する
   * @return false レイアウト情報が存在しない
   */
  getLayoutMap(t) {
    const e = this.getJson().getRoot().getValueByString(this.layout).getMap();
    if (e == null)
      return !1;
    let i = !1;
    for (const r = e.begin(); r.notEqual(e.end()); r.preIncrement())
      t.setValue(r.ptr().first, r.ptr().second.toFloat()), i = !0;
    return i;
  }
  /**
   * 目パチに関連付けられたパラメータの数を取得する
   * @return 目パチに関連付けられたパラメータの数
   */
  getEyeBlinkParameterCount() {
    if (!this.isExistEyeBlinkParameters())
      return 0;
    let t = 0;
    for (let e = 0; e < this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).getSize(); e++) {
      const i = this._jsonValue.at(
        0
        /* FrequestNode_Groups */
      ).getValueByIndex(e);
      if (!(i.isNull() || i.isError()) && i.getValueByString(this.name).getRawString() == this.eyeBlink) {
        t = i.getValueByString(this.ids).getVector().getSize();
        break;
      }
    }
    return t;
  }
  /**
   * 目パチに関連付けられたパラメータのIDを取得する
   * @param index 配列のインデックス値
   * @return パラメータID
   */
  getEyeBlinkParameterId(t) {
    if (!this.isExistEyeBlinkParameters())
      return null;
    for (let e = 0; e < this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).getSize(); e++) {
      const i = this._jsonValue.at(
        0
        /* FrequestNode_Groups */
      ).getValueByIndex(e);
      if (!(i.isNull() || i.isError()) && i.getValueByString(this.name).getRawString() == this.eyeBlink)
        return R.getIdManager().getId(
          i.getValueByString(this.ids).getValueByIndex(t).getRawString()
        );
    }
    return null;
  }
  /**
   * リップシンクに関連付けられたパラメータの数を取得する
   * @return リップシンクに関連付けられたパラメータの数
   */
  getLipSyncParameterCount() {
    if (!this.isExistLipSyncParameters())
      return 0;
    let t = 0;
    for (let e = 0; e < this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).getSize(); e++) {
      const i = this._jsonValue.at(
        0
        /* FrequestNode_Groups */
      ).getValueByIndex(e);
      if (!(i.isNull() || i.isError()) && i.getValueByString(this.name).getRawString() == this.lipSync) {
        t = i.getValueByString(this.ids).getVector().getSize();
        break;
      }
    }
    return t;
  }
  /**
   * リップシンクに関連付けられたパラメータの数を取得する
   * @param index 配列のインデックス値
   * @return パラメータID
   */
  getLipSyncParameterId(t) {
    if (!this.isExistLipSyncParameters())
      return null;
    for (let e = 0; e < this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).getSize(); e++) {
      const i = this._jsonValue.at(
        0
        /* FrequestNode_Groups */
      ).getValueByIndex(e);
      if (!(i.isNull() || i.isError()) && i.getValueByString(this.name).getRawString() == this.lipSync)
        return R.getIdManager().getId(
          i.getValueByString(this.ids).getValueByIndex(t).getRawString()
        );
    }
    return null;
  }
  /**
   * モデルファイルのキーが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistModelFile() {
    const t = this._jsonValue.at(
      1
      /* FrequestNode_Moc */
    );
    return !t.isNull() && !t.isError();
  }
  /**
   * テクスチャファイルのキーが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistTextureFiles() {
    const t = this._jsonValue.at(
      4
      /* FrequestNode_Textures */
    );
    return !t.isNull() && !t.isError();
  }
  /**
   * 当たり判定のキーが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistHitAreas() {
    const t = this._jsonValue.at(
      7
      /* FrequestNode_HitAreas */
    );
    return !t.isNull() && !t.isError();
  }
  /**
   * 物理演算ファイルのキーが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistPhysicsFile() {
    const t = this._jsonValue.at(
      5
      /* FrequestNode_Physics */
    );
    return !t.isNull() && !t.isError();
  }
  /**
   * ポーズ設定ファイルのキーが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistPoseFile() {
    const t = this._jsonValue.at(
      6
      /* FrequestNode_Pose */
    );
    return !t.isNull() && !t.isError();
  }
  /**
   * 表情設定ファイルのキーが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistExpressionFile() {
    const t = this._jsonValue.at(
      3
      /* FrequestNode_Expressions */
    );
    return !t.isNull() && !t.isError();
  }
  /**
   * モーショングループのキーが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistMotionGroups() {
    const t = this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    );
    return !t.isNull() && !t.isError();
  }
  /**
   * 引数で指定したモーショングループのキーが存在するかどうかを確認する
   * @param groupName  グループ名
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistMotionGroupName(t) {
    const e = this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(t);
    return !e.isNull() && !e.isError();
  }
  /**
   * 引数で指定したモーションに対応するサウンドファイルのキーが存在するかどうかを確認する
   * @param groupName  グループ名
   * @param index 配列のインデックス値
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistMotionSoundFile(t, e) {
    const i = this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(t).getValueByIndex(e).getValueByString(this.soundPath);
    return !i.isNull() && !i.isError();
  }
  /**
   * 引数で指定したモーションに対応するフェードイン時間のキーが存在するかどうかを確認する
   * @param groupName  グループ名
   * @param index 配列のインデックス値
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistMotionFadeIn(t, e) {
    const i = this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(t).getValueByIndex(e).getValueByString(this.fadeInTime);
    return !i.isNull() && !i.isError();
  }
  /**
   * 引数で指定したモーションに対応するフェードアウト時間のキーが存在するかどうかを確認する
   * @param groupName  グループ名
   * @param index 配列のインデックス値
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistMotionFadeOut(t, e) {
    const i = this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(t).getValueByIndex(e).getValueByString(this.fadeOutTime);
    return !i.isNull() && !i.isError();
  }
  /**
   * UserDataのファイル名が存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistUserDataFile() {
    const t = this.getJson().getRoot().getValueByString(this.fileReferences).getValueByString(this.userData);
    return !t.isNull() && !t.isError();
  }
  /**
   * 目ぱちに対応付けられたパラメータが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistEyeBlinkParameters() {
    if (this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).isNull() || this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).isError())
      return !1;
    for (let t = 0; t < this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).getSize(); ++t)
      if (this._jsonValue.at(
        0
        /* FrequestNode_Groups */
      ).getValueByIndex(t).getValueByString(this.name).getRawString() == this.eyeBlink)
        return !0;
    return !1;
  }
  /**
   * リップシンクに対応付けられたパラメータが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistLipSyncParameters() {
    if (this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).isNull() || this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).isError())
      return !1;
    for (let t = 0; t < this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).getSize(); ++t)
      if (this._jsonValue.at(
        0
        /* FrequestNode_Groups */
      ).getValueByIndex(t).getValueByString(this.name).getRawString() == this.lipSync)
        return !0;
    return !1;
  }
}
var Vs;
((s) => {
  s.CubismModelSettingJson = Ai, s.FrequestNode = aa;
})(Vs || (Vs = {}));
const zl = [
  v.ParamEyeLOpen,
  v.ParamEyeROpen
];
class jt extends ke {
  constructor(t) {
    var e, i;
    if (super(t), p(this, "moc"), p(this, "textures"), p(this, "layout"), p(this, "hitAreas"), p(this, "expressions"), p(this, "motions"), !jt.isValidJSON(t))
      throw new TypeError("Invalid JSON.");
    const r = new TextEncoder().encode(JSON.stringify(t)).buffer;
    Object.assign(this, new Ai(r, r.byteLength)), this.moc = t.FileReferences.Moc, this.textures = [...t.FileReferences.Textures], this.pose = t.FileReferences.Pose, this.physics = t.FileReferences.Physics, this.expressions = (e = t.FileReferences.Expressions) == null ? void 0 : e.filter(
      (n) => !!n && typeof n.File == "string"
    ), this.motions = (i = t.FileReferences.Motions) != null ? i : t.Motions, this.layout = t.Layout, this.hitAreas = t.HitAreas;
    const a = this.getFileStem(this.moc);
    this.setModelName(a, this.name);
  }
  static isValidJSON(t) {
    if (!t || typeof t != "object")
      return !1;
    const e = t.FileReferences;
    if (!e || typeof e != "object" || typeof e.Moc != "string")
      return !1;
    const i = e.Textures;
    if (!Array.isArray(i) || i.length === 0 || !i.every((l) => typeof l == "string"))
      return !1;
    const a = e.Expressions, n = (l) => !!l && typeof l.File == "string";
    return !(a !== void 0 && (!Array.isArray(a) || a.some((l) => !n(l))));
  }
  replaceFiles(t) {
    if (super.replaceFiles(t), this.motions)
      for (const [e, i] of Object.entries(this.motions))
        for (let r = 0; r < i.length; r++) {
          const a = i[r];
          a?.File && (a.File = t(a.File, `motions.${e}[${r}].File`), a.Sound && (a.Sound = t(a.Sound, `motions.${e}[${r}].Sound`)));
        }
    if (this.expressions)
      for (let e = 0; e < this.expressions.length; e++) {
        const i = this.expressions[e];
        i?.File && (i.File = t(i.File, `expressions[${e}].File`));
      }
  }
  getEyeBlinkParameters() {
    var t, e, i;
    const r = [], a = (e = (t = this.getEyeBlinkParameterCount) == null ? void 0 : t.call(this)) != null ? e : 0;
    if (a > 0)
      for (let n = 0; n < a; n++) {
        const o = (i = this.getEyeBlinkParameterId) == null ? void 0 : i.call(this, n);
        o?.getString && r.push(o.getString().s);
      }
    else {
      let n = !1;
      const o = this.json.Groups;
      if (Array.isArray(o)) {
        for (const l of o)
          if (l?.Name === "EyeBlink" && (n = !0, !!Array.isArray(l.Ids)))
            for (const h of l.Ids)
              typeof h == "string" ? r.push(h) : h?.Id && r.push(h.Id);
      }
      if (n)
        return r;
    }
    return r.length ? r : [...zl];
  }
  getLipSyncParameters() {
    var t, e, i;
    const r = [], a = (e = (t = this.getLipSyncParameterCount) == null ? void 0 : t.call(this)) != null ? e : 0;
    if (a > 0)
      for (let n = 0; n < a; n++) {
        const o = (i = this.getLipSyncParameterId) == null ? void 0 : i.call(this, n);
        o?.getString && r.push(o.getString().s);
      }
    else if (Array.isArray(this.json.Groups)) {
      const n = this.json.Groups;
      for (const o of n)
        if (!(o?.Name !== "LipSync" || !Array.isArray(o.Ids)))
          for (const l of o.Ids)
            typeof l == "string" ? r.push(l) : l?.Id && r.push(l.Id);
    }
    return r;
  }
}
kn(jt, [Ai]);
let ye, Ls = 20, na = 16;
function Gl(s = {}) {
  s.memorySizeMB != null && (na = s.memorySizeMB);
}
function jl() {
  return R.isStarted() ? Promise.resolve() : (ye ?? (ye = new Promise((s, t) => {
    function e() {
      try {
        oa(), s();
      } catch (i) {
        if (Ls--, Ls < 0) {
          t(new Error("Failed to start up Cubism framework.", { cause: i }));
          return;
        }
        B.log("Cubism", "Startup failed, retrying 10ms later..."), setTimeout(e, 10);
      }
    }
    e();
  })), ye);
}
function oa(s, t) {
  const e = ae({
    logFunction: console.log,
    loggingLevel: wt.LogLevel_Verbose
  }, s), i = t ?? na;
  R.startUp(e), R.initialize(Dn(i));
}
function Lu(s = {}) {
  Gl(s), R.isInitialized() && R.dispose(), R.isStarted() && R.cleanUp(), oa(void 0, s.memorySizeMB);
}
const Hl = 1e-3, si = 0.5, Ts = "FadeInTime", Os = "Link", Xl = "Groups", Wl = "Id";
class We {
  /**
   * インスタンスの作成
   * @param pose3json pose3.jsonのデータ
   * @param size pose3.jsonのデータのサイズ[byte]
   * @return 作成されたインスタンス
   */
  static create(t, e) {
    const i = U.create(t, e);
    if (!i)
      return null;
    const r = new We(), a = i.getRoot();
    a.getValueByString(Ts).isNull() || (r._fadeTimeSeconds = a.getValueByString(Ts).toFloat(si), r._fadeTimeSeconds < 0 && (r._fadeTimeSeconds = si));
    const n = a.getValueByString(Xl), o = n.getSize();
    for (let l = 0; l < o; ++l) {
      const h = n.getValueByIndex(l), u = h.getSize();
      let c = 0;
      for (let g = 0; g < u; ++g) {
        const d = h.getValueByIndex(g), m = new ue(), f = R.getIdManager().getId(
          d.getValueByString(Wl).getRawString()
        );
        if (m.partId = f, !d.getValueByString(Os).isNull()) {
          const _ = d.getValueByString(Os), C = _.getSize();
          for (let A = 0; A < C; ++A) {
            const x = new ue(), y = R.getIdManager().getId(
              _.getValueByIndex(A).getString()
            );
            x.partId = y, m.link.pushBack(x);
          }
        }
        r._partGroups.pushBack(m.clone()), ++c;
      }
      r._partGroupCounts.pushBack(c);
    }
    return U.delete(i), r;
  }
  /**
   * インスタンスを破棄する
   * @param pose 対象のCubismPose
   */
  static delete(t) {
  }
  /**
   * モデルのパラメータの更新
   * @param model 対象のモデル
   * @param deltaTimeSeconds デルタ時間[秒]
   */
  updateParameters(t, e) {
    t != this._lastModel && this.reset(t), this._lastModel = t, e < 0 && (e = 0);
    let i = 0;
    for (let r = 0; r < this._partGroupCounts.getSize(); r++) {
      const a = this._partGroupCounts.at(r);
      this.doFade(t, e, i, a), i += a;
    }
    this.copyPartOpacities(t);
  }
  /**
   * 表示を初期化
   * @param model 対象のモデル
   * @note 不透明度の初期値が0でないパラメータは、不透明度を１に設定する
   */
  reset(t) {
    let e = 0;
    for (let i = 0; i < this._partGroupCounts.getSize(); ++i) {
      const r = this._partGroupCounts.at(i);
      for (let a = e; a < e + r; ++a) {
        this._partGroups.at(a).initialize(t);
        const n = this._partGroups.at(a).partIndex, o = this._partGroups.at(a).parameterIndex;
        if (!(n < 0)) {
          t.setPartOpacityByIndex(n, a == e ? 1 : 0), t.setParameterValueByIndex(o, a == e ? 1 : 0);
          for (let l = 0; l < this._partGroups.at(a).link.getSize(); ++l)
            this._partGroups.at(a).link.at(l).initialize(t);
        }
      }
      e += r;
    }
  }
  /**
   * パーツの不透明度をコピー
   *
   * @param model 対象のモデル
   */
  copyPartOpacities(t) {
    for (let e = 0; e < this._partGroups.getSize(); ++e) {
      const i = this._partGroups.at(e);
      if (i.link.getSize() == 0)
        continue;
      const r = this._partGroups.at(e).partIndex, a = t.getPartOpacityByIndex(r);
      for (let n = 0; n < i.link.getSize(); ++n) {
        const l = i.link.at(n).partIndex;
        l < 0 || t.setPartOpacityByIndex(l, a);
      }
    }
  }
  /**
   * パーツのフェード操作を行う。
   * @param model 対象のモデル
   * @param deltaTimeSeconds デルタ時間[秒]
   * @param beginIndex フェード操作を行うパーツグループの先頭インデックス
   * @param partGroupCount フェード操作を行うパーツグループの個数
   */
  doFade(t, e, i, r) {
    let a = -1, n = 1;
    const o = 0.5, l = 0.15;
    for (let h = i; h < i + r; ++h) {
      const u = this._partGroups.at(h).partIndex, c = this._partGroups.at(h).parameterIndex;
      if (t.getParameterValueByIndex(c) > Hl) {
        if (a >= 0)
          break;
        if (a = h, this._fadeTimeSeconds == 0) {
          n = 1;
          continue;
        }
        n = t.getPartOpacityByIndex(u), n += e / this._fadeTimeSeconds, n > 1 && (n = 1);
      }
    }
    a < 0 && (a = 0, n = 1);
    for (let h = i; h < i + r; ++h) {
      const u = this._partGroups.at(h).partIndex;
      if (a == h)
        t.setPartOpacityByIndex(u, n);
      else {
        let c = t.getPartOpacityByIndex(u), g;
        n < o ? g = n * (o - 1) / o + 1 : g = (1 - n) * o / (1 - o), (1 - g) * (1 - n) > l && (g = 1 - l / (1 - n)), c > g && (c = g), t.setPartOpacityByIndex(u, c);
      }
    }
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._fadeTimeSeconds = si, this._lastModel = null, this._partGroups = new S(), this._partGroupCounts = new S();
  }
  // 前回操作したモデル
}
class ue {
  /**
   * コンストラクタ
   */
  constructor(t) {
    if (this.parameterIndex = 0, this.partIndex = 0, this.link = new S(), t != null) {
      this.partId = t.partId;
      for (const e = t.link.begin(); e.notEqual(t.link.end()); e.preIncrement())
        this.link.pushBack(e.ptr().clone());
    }
  }
  /**
   * =演算子のオーバーロード
   */
  assignment(t) {
    this.partId = t.partId;
    for (const e = t.link.begin(); e.notEqual(t.link.end()); e.preIncrement())
      this.link.pushBack(e.ptr().clone());
    return this;
  }
  /**
   * 初期化
   * @param model 初期化に使用するモデル
   */
  initialize(t) {
    this.parameterIndex = t.getParameterIndex(this.partId), this.partIndex = t.getPartIndex(this.partId), t.setParameterValueByIndex(this.parameterIndex, 1);
  }
  /**
   * オブジェクトのコピーを生成する
   */
  clone() {
    const t = new ue();
    t.partId = this.partId, t.parameterIndex = this.parameterIndex, t.partIndex = this.partIndex, t.link = new S();
    for (let e = this.link.begin(); e.notEqual(this.link.end()); e.increment())
      t.link.pushBack(e.ptr().clone());
    return t;
  }
  // 連動するパラメータ
}
var Ds;
((s) => {
  s.CubismPose = We, s.PartData = ue;
})(Ds || (Ds = {}));
class $l {
  /**
   * Constructor
   *
   * @param isOverridden whether to be overriden
   * @param isParameterRepeated override flag for settings
   */
  constructor(t = !1, e = !1) {
    this.isOverridden = t, this.isParameterRepeated = e;
  }
}
class ks {
  constructor(t = !1, e = new H()) {
    this.isOverridden = t, this.color = e;
  }
  get isOverwritten() {
    return this.isOverridden;
  }
}
class Ns {
  constructor(t = !1, e = new H()) {
    this.isOverridden = t, this.color = e;
  }
  get isOverwritten() {
    return this.isOverridden;
  }
}
class Yl {
  /**
   * コンストラクタ
   *
   * @param isOverridden
   * @param isCulling
   */
  constructor(t = !1, e = !1) {
    this.isOverridden = t, this.isCulling = e;
  }
  get isOverwritten() {
    return this.isOverridden;
  }
}
class la {
  /**
   * モデルのパラメータの更新
   */
  update() {
    this._model.update(), this._model.drawables.resetDynamicFlags();
  }
  /**
   * PixelsPerUnitを取得する
   * @returns PixelsPerUnit
   */
  getPixelsPerUnit() {
    return this._model == null ? 0 : this._model.canvasinfo.PixelsPerUnit;
  }
  /**
   * キャンバスの幅を取得する
   */
  getCanvasWidth() {
    return this._model == null ? 0 : this._model.canvasinfo.CanvasWidth / this._model.canvasinfo.PixelsPerUnit;
  }
  /**
   * キャンバスの高さを取得する
   */
  getCanvasHeight() {
    return this._model == null ? 0 : this._model.canvasinfo.CanvasHeight / this._model.canvasinfo.PixelsPerUnit;
  }
  /**
   * パラメータを保存する
   */
  saveParameters() {
    const t = this._model.parameters.count, e = this._savedParameters.getSize();
    for (let i = 0; i < t; ++i)
      i < e ? this._savedParameters.set(i, this._parameterValues[i]) : this._savedParameters.pushBack(this._parameterValues[i]);
  }
  /**
   * 乗算色を取得する
   * @param index Drawablesのインデックス
   * @returns 指定したdrawableの乗算色(RGBA)
   */
  getMultiplyColor(t) {
    return this.getOverrideFlagForModelMultiplyColors() || this.getOverrideFlagForDrawableMultiplyColors(t) ? this._userMultiplyColors.at(t).color : this.getDrawableMultiplyColor(t);
  }
  /**
   * スクリーン色を取得する
   * @param index Drawablesのインデックス
   * @returns 指定したdrawableのスクリーン色(RGBA)
   */
  getScreenColor(t) {
    return this.getOverrideFlagForModelScreenColors() || this.getOverrideFlagForDrawableScreenColors(t) ? this._userScreenColors.at(t).color : this.getDrawableScreenColor(t);
  }
  /**
   * 乗算色をセットする
   * @param index Drawablesのインデックス
   * @param color 設定する乗算色(CubismTextureColor)
   */
  setMultiplyColorByTextureColor(t, e) {
    this.setMultiplyColorByRGBA(t, e.r, e.g, e.b, e.a);
  }
  /**
   * 乗算色をセットする
   * @param index Drawablesのインデックス
   * @param r 設定する乗算色のR値
   * @param g 設定する乗算色のG値
   * @param b 設定する乗算色のB値
   * @param a 設定する乗算色のA値
   */
  setMultiplyColorByRGBA(t, e, i, r, a = 1) {
    this._userMultiplyColors.at(t).color.r = e, this._userMultiplyColors.at(t).color.g = i, this._userMultiplyColors.at(t).color.b = r, this._userMultiplyColors.at(t).color.a = a;
  }
  /**
   * スクリーン色をセットする
   * @param index Drawablesのインデックス
   * @param color 設定するスクリーン色(CubismTextureColor)
   */
  setScreenColorByTextureColor(t, e) {
    this.setScreenColorByRGBA(t, e.r, e.g, e.b, e.a);
  }
  /**
   * スクリーン色をセットする
   * @param index Drawablesのインデックス
   * @param r 設定するスクリーン色のR値
   * @param g 設定するスクリーン色のG値
   * @param b 設定するスクリーン色のB値
   * @param a 設定するスクリーン色のA値
   */
  setScreenColorByRGBA(t, e, i, r, a = 1) {
    this._userScreenColors.at(t).color.r = e, this._userScreenColors.at(t).color.g = i, this._userScreenColors.at(t).color.b = r, this._userScreenColors.at(t).color.a = a;
  }
  /**
   * partの乗算色を取得する
   * @param partIndex partのインデックス
   * @returns 指定したpartの乗算色
   */
  getPartMultiplyColor(t) {
    return this._userPartMultiplyColors.at(t).color;
  }
  /**
   * partのスクリーン色を取得する
   * @param partIndex partのインデックス
   * @returns 指定したpartのスクリーン色
   */
  getPartScreenColor(t) {
    return this._userPartScreenColors.at(t).color;
  }
  /**
   * partのOverrideColor setter関数
   * @param partIndex partのインデックス
   * @param r 設定する色のR値
   * @param g 設定する色のG値
   * @param b 設定する色のB値
   * @param a 設定する色のA値
   * @param partColors 設定するpartのカラーデータ配列
   * @param drawableColors partに関連するDrawableのカラーデータ配列
   */
  setPartColor(t, e, i, r, a, n, o) {
    if (n.at(t).color.r = e, n.at(t).color.g = i, n.at(t).color.b = r, n.at(t).color.a = a, n.at(t).isOverridden)
      for (let l = 0; l < this._partChildDrawables.at(t).getSize(); ++l) {
        const h = this._partChildDrawables.at(t).at(l);
        o.at(h).color.r = e, o.at(h).color.g = i, o.at(h).color.b = r, o.at(h).color.a = a;
      }
  }
  /**
   * 乗算色をセットする
   * @param partIndex partのインデックス
   * @param color 設定する乗算色(CubismTextureColor)
   */
  setPartMultiplyColorByTextureColor(t, e) {
    this.setPartMultiplyColorByRGBA(
      t,
      e.r,
      e.g,
      e.b,
      e.a
    );
  }
  /**
   * 乗算色をセットする
   * @param partIndex partのインデックス
   * @param r 設定する乗算色のR値
   * @param g 設定する乗算色のG値
   * @param b 設定する乗算色のB値
   * @param a 設定する乗算色のA値
   */
  setPartMultiplyColorByRGBA(t, e, i, r, a) {
    this.setPartColor(
      t,
      e,
      i,
      r,
      a,
      this._userPartMultiplyColors,
      this._userMultiplyColors
    );
  }
  /**
   * スクリーン色をセットする
   * @param partIndex partのインデックス
   * @param color 設定するスクリーン色(CubismTextureColor)
   */
  setPartScreenColorByTextureColor(t, e) {
    this.setPartScreenColorByRGBA(
      t,
      e.r,
      e.g,
      e.b,
      e.a
    );
  }
  /**
   * スクリーン色をセットする
   * @param partIndex partのインデックス
   * @param r 設定するスクリーン色のR値
   * @param g 設定するスクリーン色のG値
   * @param b 設定するスクリーン色のB値
   * @param a 設定するスクリーン色のA値
   */
  setPartScreenColorByRGBA(t, e, i, r, a) {
    this.setPartColor(
      t,
      e,
      i,
      r,
      a,
      this._userPartScreenColors,
      this._userScreenColors
    );
  }
  /**
   * Checks whether parameter repetition is performed for the entire model.
   *
   * @return true if parameter repetition is performed for the entire model; otherwise returns false.
   */
  getOverrideFlagForModelParameterRepeat() {
    return this._isOverriddenParameterRepeat;
  }
  /**
   * Sets whether parameter repetition is performed for the entire model.
   * Use true to perform parameter repetition for the entire model, or false to not perform it.
   */
  setOverrideFlagForModelParameterRepeat(t) {
    this._isOverriddenParameterRepeat = t;
  }
  /**
   * Returns the flag indicating whether to override the parameter repeat.
   *
   * @param parameterIndex Parameter index
   *
   * @return true if the parameter repeat is overridden, false otherwise.
   */
  getOverrideFlagForParameterRepeat(t) {
    return this._userParameterRepeatDataList.at(t).isOverridden;
  }
  /**
   * Sets the flag indicating whether to override the parameter repeat.
   *
   * @param parameterIndex Parameter index
   * @param value true if it is to be overridden; otherwise, false.
   */
  setOverrideFlagForParameterRepeat(t, e) {
    this._userParameterRepeatDataList.at(t).isOverridden = e;
  }
  /**
   * Returns the repeat flag.
   *
   * @param parameterIndex Parameter index
   *
   * @return true if repeating, false otherwise.
   */
  getRepeatFlagForParameterRepeat(t) {
    return this._userParameterRepeatDataList.at(t).isParameterRepeated;
  }
  /**
   * Sets the repeat flag.
   *
   * @param parameterIndex Parameter index
   * @param value true to enable repeating, false otherwise.
   */
  setRepeatFlagForParameterRepeat(t, e) {
    this._userParameterRepeatDataList.at(t).isParameterRepeated = e;
  }
  /**
   * SDKから指定したモデルの乗算色を上書きするか
   *
   * @deprecated 名称変更のため非推奨 getOverrideFlagForModelMultiplyColors() に置き換え
   *
   * @returns true -> SDKからの情報を優先する
   *          false -> モデルに設定されている色情報を使用
   */
  getOverwriteFlagForModelMultiplyColors() {
    return E(
      "getOverwriteFlagForModelMultiplyColors() is a deprecated function. Please use getOverrideFlagForModelMultiplyColors()."
    ), this.getOverrideFlagForModelMultiplyColors();
  }
  /**
   * SDKから指定したモデルの乗算色を上書きするか
   * @returns true -> SDKからの情報を優先する
   *          false -> モデルに設定されている色情報を使用
   */
  getOverrideFlagForModelMultiplyColors() {
    return this._isOverriddenModelMultiplyColors;
  }
  /**
   * SDKから指定したモデルのスクリーン色を上書きするか
   *
   * @deprecated 名称変更のため非推奨 getOverrideFlagForModelScreenColors() に置き換え
   *
   * @returns true -> SDKからの情報を優先する
   *          false -> モデルに設定されている色情報を使用
   */
  getOverwriteFlagForModelScreenColors() {
    return E(
      "getOverwriteFlagForModelScreenColors() is a deprecated function. Please use getOverrideFlagForModelScreenColors()."
    ), this.getOverrideFlagForModelScreenColors();
  }
  /**
   * SDKから指定したモデルのスクリーン色を上書きするか
   * @returns true -> SDKからの情報を優先する
   *          false -> モデルに設定されている色情報を使用
   */
  getOverrideFlagForModelScreenColors() {
    return this._isOverriddenModelScreenColors;
  }
  /**
   * SDKから指定したモデルの乗算色を上書きするかセットする
   *
   * @deprecated 名称変更のため非推奨 setOverrideFlagForModelMultiplyColors(value: boolean) に置き換え
   *
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverwriteFlagForModelMultiplyColors(t) {
    E(
      "setOverwriteFlagForModelMultiplyColors(value: boolean) is a deprecated function. Please use setOverrideFlagForModelMultiplyColors(value: boolean)."
    ), this.setOverrideFlagForModelMultiplyColors(t);
  }
  /**
   * SDKから指定したモデルの乗算色を上書きするかセットする
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverrideFlagForModelMultiplyColors(t) {
    this._isOverriddenModelMultiplyColors = t;
  }
  /**
   * SDKから指定したモデルのスクリーン色を上書きするかセットする
   *
   * @deprecated 名称変更のため非推奨 setOverrideFlagForModelScreenColors(value: boolean) に置き換え
   *
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverwriteFlagForModelScreenColors(t) {
    E(
      "setOverwriteFlagForModelScreenColors(value: boolean) is a deprecated function. Please use setOverrideFlagForModelScreenColors(value: boolean)."
    ), this.setOverrideFlagForModelScreenColors(t);
  }
  /**
   * SDKから指定したモデルのスクリーン色を上書きするかセットする
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverrideFlagForModelScreenColors(t) {
    this._isOverriddenModelScreenColors = t;
  }
  /**
   * SDKから指定したDrawableIndexの乗算色を上書きするか
   *
   * @deprecated 名称変更のため非推奨 getOverrideFlagForDrawableMultiplyColors(drawableindex: number) に置き換え
   *
   * @returns true -> SDKからの情報を優先する
   *          false -> モデルに設定されている色情報を使用
   */
  getOverwriteFlagForDrawableMultiplyColors(t) {
    return E(
      "getOverwriteFlagForDrawableMultiplyColors(drawableindex: number) is a deprecated function. Please use getOverrideFlagForDrawableMultiplyColors(drawableindex: number)."
    ), this.getOverrideFlagForDrawableMultiplyColors(t);
  }
  /**
   * SDKから指定したDrawableIndexの乗算色を上書きするか
   * @returns true -> SDKからの情報を優先する
   *          false -> モデルに設定されている色情報を使用
   */
  getOverrideFlagForDrawableMultiplyColors(t) {
    return this._userMultiplyColors.at(t).isOverridden;
  }
  /**
   * SDKから指定したDrawableIndexのスクリーン色を上書きするか
   *
   * @deprecated 名称変更のため非推奨 getOverrideFlagForDrawableScreenColors(drawableindex: number) に置き換え
   *
   * @returns true -> SDKからの情報を優先する
   *          false -> モデルに設定されている色情報を使用
   */
  getOverwriteFlagForDrawableScreenColors(t) {
    return E(
      "getOverwriteFlagForDrawableScreenColors(drawableindex: number) is a deprecated function. Please use getOverrideFlagForDrawableScreenColors(drawableindex: number)."
    ), this.getOverrideFlagForDrawableScreenColors(t);
  }
  /**
   * SDKから指定したDrawableIndexのスクリーン色を上書きするか
   * @returns true -> SDKからの情報を優先する
   *          false -> モデルに設定されている色情報を使用
   */
  getOverrideFlagForDrawableScreenColors(t) {
    return this._userScreenColors.at(t).isOverridden;
  }
  /**
   * SDKから指定したDrawableIndexの乗算色を上書きするかセットする
   *
   * @deprecated 名称変更のため非推奨 setOverrideFlagForDrawableMultiplyColors(drawableindex: number, value: boolean) に置き換え
   *
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverwriteFlagForDrawableMultiplyColors(t, e) {
    E(
      "setOverwriteFlagForDrawableMultiplyColors(drawableindex: number, value: boolean) is a deprecated function. Please use setOverrideFlagForDrawableMultiplyColors(drawableindex: number, value: boolean)."
    ), this.setOverrideFlagForDrawableMultiplyColors(t, e);
  }
  /**
   * SDKから指定したDrawableIndexの乗算色を上書きするかセットする
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverrideFlagForDrawableMultiplyColors(t, e) {
    this._userMultiplyColors.at(t).isOverridden = e;
  }
  /**
   * SDKから指定したDrawableIndexのスクリーン色を上書きするかセットする
   *
   * @deprecated 名称変更のため非推奨 setOverrideFlagForDrawableScreenColors(drawableindex: number, value: boolean) に置き換え
   *
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverwriteFlagForDrawableScreenColors(t, e) {
    E(
      "setOverwriteFlagForDrawableScreenColors(drawableindex: number, value: boolean) is a deprecated function. Please use setOverrideFlagForDrawableScreenColors(drawableindex: number, value: boolean)."
    ), this.setOverrideFlagForDrawableScreenColors(t, e);
  }
  /**
   * SDKから指定したDrawableIndexのスクリーン色を上書きするかセットする
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverrideFlagForDrawableScreenColors(t, e) {
    this._userScreenColors.at(t).isOverridden = e;
  }
  /**
   * SDKからpartの乗算色を上書きするか
   *
   * @deprecated 名称変更のため非推奨 getOverrideColorForPartMultiplyColors(partIndex: number) に置き換え
   *
   * @param partIndex partのインデックス
   * @returns true    ->  SDKからの情報を優先する
   *          false   ->  モデルに設定されている色情報を使用
   */
  getOverwriteColorForPartMultiplyColors(t) {
    return E(
      "getOverwriteColorForPartMultiplyColors(partIndex: number) is a deprecated function. Please use getOverrideColorForPartMultiplyColors(partIndex: number)."
    ), this.getOverrideColorForPartMultiplyColors(t);
  }
  /**
   * SDKからpartの乗算色を上書きするか
   * @param partIndex partのインデックス
   * @returns true    ->  SDKからの情報を優先する
   *          false   ->  モデルに設定されている色情報を使用
   */
  getOverrideColorForPartMultiplyColors(t) {
    return this._userPartMultiplyColors.at(t).isOverridden;
  }
  /**
   * SDKからpartのスクリーン色を上書きするか
   *
   * @deprecated 名称変更のため非推奨 getOverrideColorForPartScreenColors(partIndex: number) に置き換え
   *
   * @param partIndex partのインデックス
   * @returns true    ->  SDKからの情報を優先する
   *          false   ->  モデルに設定されている色情報を使用
   */
  getOverwriteColorForPartScreenColors(t) {
    return E(
      "getOverwriteColorForPartScreenColors(partIndex: number) is a deprecated function. Please use getOverrideColorForPartScreenColors(partIndex: number)."
    ), this.getOverrideColorForPartScreenColors(t);
  }
  /**
   * SDKからpartのスクリーン色を上書きするか
   * @param partIndex partのインデックス
   * @returns true    ->  SDKからの情報を優先する
   *          false   ->  モデルに設定されている色情報を使用
   */
  getOverrideColorForPartScreenColors(t) {
    return this._userPartScreenColors.at(t).isOverridden;
  }
  /**
   * partのOverrideFlag setter関数
   *
   * @deprecated 名称変更のため非推奨 setOverrideColorForPartColors(
   * partIndex: number,
   * value: boolean,
   * partColors: csmVector<PartColorData>,
   * drawableColors: csmVector<DrawableColorData>) に置き換え
   *
   * @param partIndex partのインデックス
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   * @param partColors 設定するpartのカラーデータ配列
   * @param drawableColors partに関連するDrawableのカラーデータ配列
   */
  setOverwriteColorForPartColors(t, e, i, r) {
    E(
      "setOverwriteColorForPartColors(partIndex: number, value: boolean, partColors: csmVector<PartColorData>, drawableColors: csmVector<DrawableColorData>) is a deprecated function. Please use setOverrideColorForPartColors(partIndex: number, value: boolean, partColors: csmVector<PartColorData>, drawableColors: csmVector<DrawableColorData>)."
    ), this.setOverrideColorForPartColors(
      t,
      e,
      i,
      r
    );
  }
  /**
   * partのOverrideFlag setter関数
   * @param partIndex partのインデックス
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   * @param partColors 設定するpartのカラーデータ配列
   * @param drawableColors partに関連するDrawableのカラーデータ配列
   */
  setOverrideColorForPartColors(t, e, i, r) {
    i.at(t).isOverridden = e;
    for (let a = 0; a < this._partChildDrawables.at(t).getSize(); ++a) {
      const n = this._partChildDrawables.at(t).at(a);
      r.at(n).isOverridden = e, e && (r.at(n).color.r = i.at(t).color.r, r.at(n).color.g = i.at(t).color.g, r.at(n).color.b = i.at(t).color.b, r.at(n).color.a = i.at(t).color.a);
    }
  }
  /**
   * SDKからpartのスクリーン色を上書きするかをセットする
   *
   * @deprecated 名称変更のため非推奨 setOverrideColorForPartMultiplyColors(partIndex: number, value: boolean) に置き換え
   *
   * @param partIndex partのインデックス
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverwriteColorForPartMultiplyColors(t, e) {
    E(
      "setOverwriteColorForPartMultiplyColors(partIndex: number, value: boolean) is a deprecated function. Please use setOverrideColorForPartMultiplyColors(partIndex: number, value: boolean)."
    ), this.setOverrideColorForPartMultiplyColors(t, e);
  }
  /**
   * SDKからpartのスクリーン色を上書きするかをセットする
   * @param partIndex partのインデックス
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverrideColorForPartMultiplyColors(t, e) {
    this._userPartMultiplyColors.at(t).isOverridden = e, this.setOverrideColorForPartColors(
      t,
      e,
      this._userPartMultiplyColors,
      this._userMultiplyColors
    );
  }
  /**
   * SDKからpartのスクリーン色を上書きするかをセットする
   *
   * @deprecated 名称変更のため非推奨 setOverrideColorForPartScreenColors(partIndex: number, value: boolean) に置き換え
   *
   * @param partIndex partのインデックス
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverwriteColorForPartScreenColors(t, e) {
    E(
      "setOverwriteColorForPartScreenColors(partIndex: number, value: boolean) is a deprecated function. Please use setOverrideColorForPartScreenColors(partIndex: number, value: boolean)."
    ), this.setOverrideColorForPartScreenColors(t, e);
  }
  /**
   * SDKからpartのスクリーン色を上書きするかをセットする
   * @param partIndex partのインデックス
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverrideColorForPartScreenColors(t, e) {
    this._userPartScreenColors.at(t).isOverridden = e, this.setOverrideColorForPartColors(
      t,
      e,
      this._userPartScreenColors,
      this._userScreenColors
    );
  }
  /**
   * Drawableのカリング情報を取得する。
   *
   * @param   drawableIndex   Drawableのインデックス
   * @return  Drawableのカリング情報
   */
  getDrawableCulling(t) {
    if (this.getOverrideFlagForModelCullings() || this.getOverrideFlagForDrawableCullings(t))
      return this._userCullings.at(t).isCulling;
    const e = this._model.drawables.constantFlags;
    return !Live2DCubismCore.Utils.hasIsDoubleSidedBit(
      e[t]
    );
  }
  /**
   * Drawableのカリング情報を設定する。
   *
   * @param drawableIndex Drawableのインデックス
   * @param isCulling カリング情報
   */
  setDrawableCulling(t, e) {
    this._userCullings.at(t).isCulling = e;
  }
  /**
   * SDKからモデル全体のカリング設定を上書きするか。
   *
   * @deprecated 名称変更のため非推奨 getOverrideFlagForModelCullings() に置き換え
   *
   * @retval  true    ->  SDK上のカリング設定を使用
   * @retval  false   ->  モデルのカリング設定を使用
   */
  getOverwriteFlagForModelCullings() {
    return E(
      "getOverwriteFlagForModelCullings() is a deprecated function. Please use getOverrideFlagForModelCullings()."
    ), this.getOverrideFlagForModelCullings();
  }
  /**
   * SDKからモデル全体のカリング設定を上書きするか。
   *
   * @retval  true    ->  SDK上のカリング設定を使用
   * @retval  false   ->  モデルのカリング設定を使用
   */
  getOverrideFlagForModelCullings() {
    return this._isOverriddenCullings;
  }
  /**
   * SDKからモデル全体のカリング設定を上書きするかを設定する。
   *
   * @deprecated 名称変更のため非推奨 setOverrideFlagForModelCullings(isOverriddenCullings: boolean) に置き換え
   *
   * @param isOveriddenCullings SDK上のカリング設定を使うならtrue、モデルのカリング設定を使うならfalse
   */
  setOverwriteFlagForModelCullings(t) {
    E(
      "setOverwriteFlagForModelCullings(isOverriddenCullings: boolean) is a deprecated function. Please use setOverrideFlagForModelCullings(isOverriddenCullings: boolean)."
    ), this.setOverrideFlagForModelCullings(t);
  }
  /**
   * SDKからモデル全体のカリング設定を上書きするかを設定する。
   *
   * @param isOverriddenCullings SDK上のカリング設定を使うならtrue、モデルのカリング設定を使うならfalse
   */
  setOverrideFlagForModelCullings(t) {
    this._isOverriddenCullings = t;
  }
  /**
   *
   * @deprecated 名称変更のため非推奨 getOverrideFlagForDrawableCullings(drawableIndex: number) に置き換え
   *
   * @param drawableIndex Drawableのインデックス
   * @retval  true    ->  SDK上のカリング設定を使用
   * @retval  false   ->  モデルのカリング設定を使用
   */
  getOverwriteFlagForDrawableCullings(t) {
    return E(
      "getOverwriteFlagForDrawableCullings(drawableIndex: number) is a deprecated function. Please use getOverrideFlagForDrawableCullings(drawableIndex: number)."
    ), this.getOverrideFlagForDrawableCullings(t);
  }
  /**
   *
   * @param drawableIndex Drawableのインデックス
   * @retval  true    ->  SDK上のカリング設定を使用
   * @retval  false   ->  モデルのカリング設定を使用
   */
  getOverrideFlagForDrawableCullings(t) {
    return this._userCullings.at(t).isOverridden;
  }
  /**
   *
   * @deprecated 名称変更のため非推奨 setOverrideFlagForDrawableCullings(drawableIndex: number, isOverriddenCullings: bolean) に置き換え
   *
   * @param drawableIndex Drawableのインデックス
   * @param isOverriddenCullings SDK上のカリング設定を使うならtrue、モデルのカリング設定を使うならfalse
   */
  setOverwriteFlagForDrawableCullings(t, e) {
    E(
      "setOverwriteFlagForDrawableCullings(drawableIndex: number, isOverriddenCullings: boolean) is a deprecated function. Please use setOverrideFlagForDrawableCullings(drawableIndex: number, isOverriddenCullings: boolean)."
    ), this.setOverrideFlagForDrawableCullings(
      t,
      e
    );
  }
  /**
   *
   * @param drawableIndex Drawableのインデックス
   * @param isOverriddenCullings SDK上のカリング設定を使うならtrue、モデルのカリング設定を使うならfalse
   */
  setOverrideFlagForDrawableCullings(t, e) {
    this._userCullings.at(t).isOverridden = e;
  }
  /**
   * モデルの不透明度を取得する
   *
   * @returns 不透明度の値
   */
  getModelOapcity() {
    return this._modelOpacity;
  }
  /**
   * モデルの不透明度を設定する
   *
   * @param value 不透明度の値
   */
  setModelOapcity(t) {
    this._modelOpacity = t;
  }
  /**
   * モデルを取得
   */
  getModel() {
    return this._model;
  }
  /**
   * パーツのインデックスを取得
   * @param partId パーツのID
   * @return パーツのインデックス
   */
  getPartIndex(t) {
    let e;
    const i = this._model.parts.count;
    for (e = 0; e < i; ++e)
      if (t == this._partIds.at(e))
        return e;
    return this._notExistPartId.isExist(t) ? this._notExistPartId.getValue(t) : (e = i + this._notExistPartId.getSize(), this._notExistPartId.setValue(t, e), this._notExistPartOpacities.appendKey(e), e);
  }
  /**
   * パーツのIDを取得する。
   *
   * @param partIndex 取得するパーツのインデックス
   * @return パーツのID
   */
  getPartId(t) {
    const e = this._model.parts.ids[t];
    return R.getIdManager().getId(e);
  }
  /**
   * パーツの個数の取得
   * @return パーツの個数
   */
  getPartCount() {
    return this._model.parts.count;
  }
  /**
   * パーツの親パーツインデックスのリストを取得
   *
   * @returns パーツの親パーツインデックスのリスト
   */
  getPartParentPartIndices() {
    return this._model.parts.parentIndices;
  }
  /**
   * パーツの不透明度の設定(Index)
   * @param partIndex パーツのインデックス
   * @param opacity 不透明度
   */
  setPartOpacityByIndex(t, e) {
    if (this._notExistPartOpacities.isExist(t)) {
      this._notExistPartOpacities.setValue(t, e);
      return;
    }
    j(0 <= t && t < this.getPartCount()), this._partOpacities[t] = e;
  }
  /**
   * パーツの不透明度の設定(Id)
   * @param partId パーツのID
   * @param opacity パーツの不透明度
   */
  setPartOpacityById(t, e) {
    const i = this.getPartIndex(t);
    i < 0 || this.setPartOpacityByIndex(i, e);
  }
  /**
   * パーツの不透明度の取得(index)
   * @param partIndex パーツのインデックス
   * @return パーツの不透明度
   */
  getPartOpacityByIndex(t) {
    return this._notExistPartOpacities.isExist(t) ? this._notExistPartOpacities.getValue(t) : (j(0 <= t && t < this.getPartCount()), this._partOpacities[t]);
  }
  /**
   * パーツの不透明度の取得(id)
   * @param partId パーツのＩｄ
   * @return パーツの不透明度
   */
  getPartOpacityById(t) {
    const e = this.getPartIndex(t);
    return e < 0 ? 0 : this.getPartOpacityByIndex(e);
  }
  /**
   * パラメータのインデックスの取得
   * @param パラメータID
   * @return パラメータのインデックス
   */
  getParameterIndex(t) {
    let e;
    const i = this._model.parameters.count;
    for (e = 0; e < i; ++e)
      if (t == this._parameterIds.at(e))
        return e;
    return this._notExistParameterId.isExist(t) ? this._notExistParameterId.getValue(t) : (e = this._model.parameters.count + this._notExistParameterId.getSize(), this._notExistParameterId.setValue(t, e), this._notExistParameterValues.appendKey(e), e);
  }
  /**
   * パラメータの個数の取得
   * @return パラメータの個数
   */
  getParameterCount() {
    return this._model.parameters.count;
  }
  /**
   * パラメータの種類の取得
   * @param parameterIndex パラメータのインデックス
   * @return csmParameterType_Normal -> 通常のパラメータ
   *          csmParameterType_BlendShape -> ブレンドシェイプパラメータ
   */
  getParameterType(t) {
    return this._model.parameters.types[t];
  }
  /**
   * パラメータの最大値の取得
   * @param parameterIndex パラメータのインデックス
   * @return パラメータの最大値
   */
  getParameterMaximumValue(t) {
    return this._model.parameters.maximumValues[t];
  }
  /**
   * パラメータの最小値の取得
   * @param parameterIndex パラメータのインデックス
   * @return パラメータの最小値
   */
  getParameterMinimumValue(t) {
    return this._model.parameters.minimumValues[t];
  }
  /**
   * パラメータのデフォルト値の取得
   * @param parameterIndex パラメータのインデックス
   * @return パラメータのデフォルト値
   */
  getParameterDefaultValue(t) {
    return this._model.parameters.defaultValues[t];
  }
  /**
   * 指定したパラメータindexのIDを取得
   *
   * @param parameterIndex パラメータのインデックス
   * @returns パラメータID
   */
  getParameterId(t) {
    return R.getIdManager().getId(
      this._model.parameters.ids[t]
    );
  }
  /**
   * パラメータの値の取得
   * @param parameterIndex    パラメータのインデックス
   * @return パラメータの値
   */
  getParameterValueByIndex(t) {
    return this._notExistParameterValues.isExist(t) ? this._notExistParameterValues.getValue(t) : (j(
      0 <= t && t < this.getParameterCount()
    ), this._parameterValues[t]);
  }
  /**
   * パラメータの値の取得
   * @param parameterId    パラメータのID
   * @return パラメータの値
   */
  getParameterValueById(t) {
    const e = this.getParameterIndex(t);
    return this.getParameterValueByIndex(e);
  }
  /**
   * パラメータの値の設定
   * @param parameterIndex パラメータのインデックス
   * @param value パラメータの値
   * @param weight 重み
   */
  setParameterValueByIndex(t, e, i = 1) {
    if (this._notExistParameterValues.isExist(t)) {
      this._notExistParameterValues.setValue(
        t,
        i == 1 ? e : this._notExistParameterValues.getValue(t) * (1 - i) + e * i
      );
      return;
    }
    j(
      0 <= t && t < this.getParameterCount()
    ), this.isRepeat(t) ? e = this.getParameterRepeatValue(t, e) : e = this.getParameterClampValue(t, e), this._parameterValues[t] = i == 1 ? e : this._parameterValues[t] = this._parameterValues[t] * (1 - i) + e * i;
  }
  /**
   * パラメータの値の設定
   * @param parameterId パラメータのID
   * @param value パラメータの値
   * @param weight 重み
   */
  setParameterValueById(t, e, i = 1) {
    const r = this.getParameterIndex(t);
    this.setParameterValueByIndex(r, e, i);
  }
  /**
   * パラメータの値の加算(index)
   * @param parameterIndex パラメータインデックス
   * @param value 加算する値
   * @param weight 重み
   */
  addParameterValueByIndex(t, e, i = 1) {
    this.setParameterValueByIndex(
      t,
      this.getParameterValueByIndex(t) + e * i
    );
  }
  /**
   * パラメータの値の加算(id)
   * @param parameterId パラメータＩＤ
   * @param value 加算する値
   * @param weight 重み
   */
  addParameterValueById(t, e, i = 1) {
    const r = this.getParameterIndex(t);
    this.addParameterValueByIndex(r, e, i);
  }
  /**
   * Gets whether the parameter has the repeat setting.
   *
   * @param parameterIndex Parameter index
   *
   * @return true if it is set, otherwise returns false.
   */
  isRepeat(t) {
    if (this._notExistParameterValues.isExist(t))
      return !1;
    j(
      0 <= t && t < this.getParameterCount()
    );
    let e;
    return this._isOverriddenParameterRepeat || this._userParameterRepeatDataList.at(t).isOverridden ? e = this._userParameterRepeatDataList.at(
      t
    ).isParameterRepeated : e = this._model.parameters.repeats[t] != 0, e;
  }
  /**
   * Returns the calculated result ensuring the value falls within the parameter's range.
   *
   * @param parameterIndex Parameter index
   * @param value Parameter value
   *
   * @return a value that falls within the parameter’s range. If the parameter does not exist, returns it as is.
   */
  getParameterRepeatValue(t, e) {
    if (this._notExistParameterValues.isExist(t))
      return e;
    j(
      0 <= t && t < this.getParameterCount()
    );
    const i = this._model.parameters.maximumValues[t], r = this._model.parameters.minimumValues[t], a = i - r;
    if (i < e) {
      const n = w.mod(e - i, a);
      Number.isNaN(n) ? e = i : e = r + n;
    }
    if (e < r) {
      const n = w.mod(r - e, a);
      Number.isNaN(n) ? e = r : e = i - n;
    }
    return e;
  }
  /**
   * Returns the result of clamping the value to ensure it falls within the parameter's range.
   *
   * @param parameterIndex Parameter index
   * @param value Parameter value
   *
   * @return the clamped value. If the parameter does not exist, returns it as is.
   */
  getParameterClampValue(t, e) {
    if (this._notExistParameterValues.isExist(t))
      return e;
    j(
      0 <= t && t < this.getParameterCount()
    );
    const i = this._model.parameters.maximumValues[t], r = this._model.parameters.minimumValues[t];
    return w.clamp(e, r, i);
  }
  /**
   * Returns the repeat of the parameter.
   *
   * @param parameterIndex Parameter index
   *
   * @return the raw data parameter repeat from the Cubism Core.
   */
  getParameterRepeats(t) {
    return this._model.parameters.repeats[t] != 0;
  }
  /**
   * パラメータの値の乗算
   * @param parameterId パラメータのID
   * @param value 乗算する値
   * @param weight 重み
   */
  multiplyParameterValueById(t, e, i = 1) {
    const r = this.getParameterIndex(t);
    this.multiplyParameterValueByIndex(r, e, i);
  }
  /**
   * パラメータの値の乗算
   * @param parameterIndex パラメータのインデックス
   * @param value 乗算する値
   * @param weight 重み
   */
  multiplyParameterValueByIndex(t, e, i = 1) {
    this.setParameterValueByIndex(
      t,
      this.getParameterValueByIndex(t) * (1 + (e - 1) * i)
    );
  }
  /**
   * Drawableのインデックスの取得
   * @param drawableId DrawableのID
   * @return Drawableのインデックス
   */
  getDrawableIndex(t) {
    const e = this._model.drawables.count;
    for (let i = 0; i < e; ++i)
      if (this._drawableIds.at(i) == t)
        return i;
    return -1;
  }
  /**
   * Drawableの個数の取得
   * @return drawableの個数
   */
  getDrawableCount() {
    return this._model.drawables.count;
  }
  /**
   * DrawableのIDを取得する
   * @param drawableIndex Drawableのインデックス
   * @return drawableのID
   */
  getDrawableId(t) {
    const e = this._model.drawables.ids;
    return R.getIdManager().getId(e[t]);
  }
  /**
   * Drawableの描画順リストの取得
   * @return Drawableの描画順リスト
   */
  getDrawableRenderOrders() {
    return this._model.drawables.renderOrders;
  }
  /**
   * @deprecated
   * 関数名が誤っていたため、代替となる getDrawableTextureIndex を追加し、この関数は非推奨となりました。
   *
   * Drawableのテクスチャインデックスリストの取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableのテクスチャインデックスリスト
   */
  getDrawableTextureIndices(t) {
    return this.getDrawableTextureIndex(t);
  }
  /**
   * Drawableのテクスチャインデックスの取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableのテクスチャインデックス
   */
  getDrawableTextureIndex(t) {
    return this._model.drawables.textureIndices[t];
  }
  /**
   * DrawableのVertexPositionsの変化情報の取得
   *
   * 直近のCubismModel.update関数でDrawableの頂点情報が変化したかを取得する。
   *
   * @param   drawableIndex   Drawableのインデックス
   * @retval  true    Drawableの頂点情報が直近のCubismModel.update関数で変化した
   * @retval  false   Drawableの頂点情報が直近のCubismModel.update関数で変化していない
   */
  getDrawableDynamicFlagVertexPositionsDidChange(t) {
    const e = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasVertexPositionsDidChangeBit(
      e[t]
    );
  }
  /**
   * Drawableの頂点インデックスの個数の取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの頂点インデックスの個数
   */
  getDrawableVertexIndexCount(t) {
    return this._model.drawables.indexCounts[t];
  }
  /**
   * Drawableの頂点の個数の取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの頂点の個数
   */
  getDrawableVertexCount(t) {
    return this._model.drawables.vertexCounts[t];
  }
  /**
   * Drawableの頂点リストの取得
   * @param drawableIndex drawableのインデックス
   * @return drawableの頂点リスト
   */
  getDrawableVertices(t) {
    return this.getDrawableVertexPositions(t);
  }
  /**
   * Drawableの頂点インデックスリストの取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの頂点インデックスリスト
   */
  getDrawableVertexIndices(t) {
    return this._model.drawables.indices[t];
  }
  /**
   * Drawableの頂点リストの取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの頂点リスト
   */
  getDrawableVertexPositions(t) {
    return this._model.drawables.vertexPositions[t];
  }
  /**
   * Drawableの頂点のUVリストの取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの頂点UVリスト
   */
  getDrawableVertexUvs(t) {
    return this._model.drawables.vertexUvs[t];
  }
  /**
   * Drawableの不透明度の取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの不透明度
   */
  getDrawableOpacity(t) {
    return this._model.drawables.opacities[t];
  }
  /**
   * Drawableの乗算色の取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの乗算色(RGBA)
   * スクリーン色はRGBAで取得されるが、Aは必ず0
   */
  getDrawableMultiplyColor(t) {
    const e = this._model.drawables.multiplyColors, i = t * 4, r = new H();
    return r.r = e[i], r.g = e[i + 1], r.b = e[i + 2], r.a = e[i + 3], r;
  }
  /**
   * Drawableのスクリーン色の取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableのスクリーン色(RGBA)
   * スクリーン色はRGBAで取得されるが、Aは必ず0
   */
  getDrawableScreenColor(t) {
    const e = this._model.drawables.screenColors, i = t * 4, r = new H();
    return r.r = e[i], r.g = e[i + 1], r.b = e[i + 2], r.a = e[i + 3], r;
  }
  /**
   * Drawableの親パーツのインデックスの取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの親パーツのインデックス
   */
  getDrawableParentPartIndex(t) {
    return this._model.drawables.parentPartIndices[t];
  }
  /**
   * Drawableのブレンドモードを取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableのブレンドモード
   */
  getDrawableBlendMode(t) {
    const e = this._model.drawables.constantFlags;
    return Live2DCubismCore.Utils.hasBlendAdditiveBit(
      e[t]
    ) ? St.CubismBlendMode_Additive : Live2DCubismCore.Utils.hasBlendMultiplicativeBit(
      e[t]
    ) ? St.CubismBlendMode_Multiplicative : St.CubismBlendMode_Normal;
  }
  /**
   * Drawableのマスクの反転使用の取得
   *
   * Drawableのマスク使用時の反転設定を取得する。
   * マスクを使用しない場合は無視される。
   *
   * @param drawableIndex Drawableのインデックス
   * @return Drawableの反転設定
   */
  getDrawableInvertedMaskBit(t) {
    const e = this._model.drawables.constantFlags;
    return Live2DCubismCore.Utils.hasIsInvertedMaskBit(
      e[t]
    );
  }
  /**
   * Drawableのクリッピングマスクリストの取得
   * @return Drawableのクリッピングマスクリスト
   */
  getDrawableMasks() {
    return this._model.drawables.masks;
  }
  /**
   * Drawableのクリッピングマスクの個数リストの取得
   * @return Drawableのクリッピングマスクの個数リスト
   */
  getDrawableMaskCounts() {
    return this._model.drawables.maskCounts;
  }
  /**
   * クリッピングマスクの使用状態
   *
   * @return true クリッピングマスクを使用している
   * @return false クリッピングマスクを使用していない
   */
  isUsingMasking() {
    for (let t = 0; t < this._model.drawables.count; ++t)
      if (!(this._model.drawables.maskCounts[t] <= 0))
        return !0;
    return !1;
  }
  /**
   * Drawableの表示情報を取得する
   *
   * @param drawableIndex Drawableのインデックス
   * @return true Drawableが表示
   * @return false Drawableが非表示
   */
  getDrawableDynamicFlagIsVisible(t) {
    const e = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasIsVisibleBit(e[t]);
  }
  /**
   * DrawableのDrawOrderの変化情報の取得
   *
   * 直近のCubismModel.update関数でdrawableのdrawOrderが変化したかを取得する。
   * drawOrderはartMesh上で指定する0から1000の情報
   * @param drawableIndex drawableのインデックス
   * @return true drawableの不透明度が直近のCubismModel.update関数で変化した
   * @return false drawableの不透明度が直近のCubismModel.update関数で変化している
   */
  getDrawableDynamicFlagVisibilityDidChange(t) {
    const e = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasVisibilityDidChangeBit(
      e[t]
    );
  }
  /**
   * Drawableの不透明度の変化情報の取得
   *
   * 直近のCubismModel.update関数でdrawableの不透明度が変化したかを取得する。
   *
   * @param drawableIndex drawableのインデックス
   * @return true Drawableの不透明度が直近のCubismModel.update関数で変化した
   * @return false Drawableの不透明度が直近のCubismModel.update関数で変化してない
   */
  getDrawableDynamicFlagOpacityDidChange(t) {
    const e = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasOpacityDidChangeBit(
      e[t]
    );
  }
  /**
   * Drawableの描画順序の変化情報の取得
   *
   * 直近のCubismModel.update関数でDrawableの描画の順序が変化したかを取得する。
   *
   * @param drawableIndex Drawableのインデックス
   * @return true Drawableの描画の順序が直近のCubismModel.update関数で変化した
   * @return false Drawableの描画の順序が直近のCubismModel.update関数で変化してない
   */
  getDrawableDynamicFlagRenderOrderDidChange(t) {
    const e = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasRenderOrderDidChangeBit(
      e[t]
    );
  }
  /**
   * Drawableの乗算色・スクリーン色の変化情報の取得
   *
   * 直近のCubismModel.update関数でDrawableの乗算色・スクリーン色が変化したかを取得する。
   *
   * @param drawableIndex Drawableのインデックス
   * @return true Drawableの乗算色・スクリーン色が直近のCubismModel.update関数で変化した
   * @return false Drawableの乗算色・スクリーン色が直近のCubismModel.update関数で変化してない
   */
  getDrawableDynamicFlagBlendColorDidChange(t) {
    const e = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasBlendColorDidChangeBit(
      e[t]
    );
  }
  /**
   * 保存されたパラメータの読み込み
   */
  loadParameters() {
    let t = this._model.parameters.count;
    const e = this._savedParameters.getSize();
    t > e && (t = e);
    for (let i = 0; i < t; ++i)
      this._parameterValues[i] = this._savedParameters.at(i);
  }
  /**
   * 初期化する
   */
  initialize() {
    j(this._model), this._parameterValues = this._model.parameters.values, this._partOpacities = this._model.parts.opacities, this._parameterMaximumValues = this._model.parameters.maximumValues, this._parameterMinimumValues = this._model.parameters.minimumValues;
    {
      const e = this._model.parameters.ids, i = this._model.parameters.count;
      this._parameterIds.prepareCapacity(i), this._userParameterRepeatDataList.prepareCapacity(i);
      for (let r = 0; r < i; ++r)
        this._parameterIds.pushBack(
          R.getIdManager().getId(e[r])
        ), this._userParameterRepeatDataList.pushBack(
          new $l(!1, !1)
        );
    }
    const t = this._model.parts.count;
    {
      const e = this._model.parts.ids;
      this._partIds.prepareCapacity(t);
      for (let i = 0; i < t; ++i)
        this._partIds.pushBack(
          R.getIdManager().getId(e[i])
        );
      this._userPartMultiplyColors.prepareCapacity(t), this._userPartScreenColors.prepareCapacity(t), this._partChildDrawables.prepareCapacity(t);
    }
    {
      const e = this._model.drawables.ids, i = this._model.drawables.count;
      this._userMultiplyColors.prepareCapacity(i), this._userScreenColors.prepareCapacity(i), this._userCullings.prepareCapacity(i);
      const r = new Yl(
        !1,
        !1
      );
      for (let a = 0; a < t; ++a) {
        const n = new H(
          1,
          1,
          1,
          1
        ), o = new H(
          0,
          0,
          0,
          1
        ), l = new Ns(
          !1,
          n
        ), h = new Ns(
          !1,
          o
        );
        this._userPartMultiplyColors.pushBack(l), this._userPartScreenColors.pushBack(h), this._partChildDrawables.pushBack(new S()), this._partChildDrawables.at(a).prepareCapacity(i);
      }
      for (let a = 0; a < i; ++a) {
        const n = new H(
          1,
          1,
          1,
          1
        ), o = new H(
          0,
          0,
          0,
          1
        ), l = new ks(
          !1,
          n
        ), h = new ks(
          !1,
          o
        );
        this._drawableIds.pushBack(
          R.getIdManager().getId(e[a])
        ), this._userMultiplyColors.pushBack(l), this._userScreenColors.pushBack(h), this._userCullings.pushBack(r);
        const u = this.getDrawableParentPartIndex(a);
        u >= 0 && this._partChildDrawables.at(u).pushBack(a);
      }
    }
  }
  /**
   * コンストラクタ
   * @param model モデル
   */
  constructor(t) {
    this._model = t, this._parameterValues = null, this._parameterMaximumValues = null, this._parameterMinimumValues = null, this._partOpacities = null, this._savedParameters = new S(), this._parameterIds = new S(), this._drawableIds = new S(), this._partIds = new S(), this._isOverriddenParameterRepeat = !0, this._isOverriddenModelMultiplyColors = !1, this._isOverriddenModelScreenColors = !1, this._isOverriddenCullings = !1, this._modelOpacity = 1, this._userParameterRepeatDataList = new S(), this._userMultiplyColors = new S(), this._userScreenColors = new S(), this._userCullings = new S(), this._userPartMultiplyColors = new S(), this._userPartScreenColors = new S(), this._partChildDrawables = new S(), this._notExistPartId = new ft(), this._notExistParameterId = new ft(), this._notExistParameterValues = new ft(), this._notExistPartOpacities = new ft();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._model.release(), this._model = null;
  }
  // カリング設定の配列
}
var Us;
((s) => {
  s.CubismModel = la;
})(Us || (Us = {}));
class $e {
  /**
   * Mocデータの作成
   */
  static create(t, e) {
    let i = null;
    if (e && !this.hasMocConsistency(t))
      return X("Inconsistent MOC3."), i;
    const r = Live2DCubismCore.Moc.fromArrayBuffer(t);
    return r && (i = new $e(r), i._mocVersion = Live2DCubismCore.Version.csmGetMocVersion(
      r,
      t
    )), i;
  }
  /**
   * Mocデータを削除
   *
   * Mocデータを削除する
   */
  static delete(t) {
    t._moc._release(), t._moc = null, t = null;
  }
  /**
   * モデルを作成する
   *
   * @return Mocデータから作成されたモデル
   */
  createModel() {
    let t = null;
    const e = Live2DCubismCore.Model.fromMoc(
      this._moc
    );
    return e && (t = new la(e), t.initialize(), ++this._modelCount), t;
  }
  /**
   * モデルを削除する
   */
  deleteModel(t) {
    t != null && (t.release(), t = null, --this._modelCount);
  }
  /**
   * コンストラクタ
   */
  constructor(t) {
    this._moc = t, this._modelCount = 0, this._mocVersion = 0;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    j(this._modelCount == 0), this._moc._release(), this._moc = null;
  }
  /**
   * 最新の.moc3 Versionを取得
   */
  getLatestMocVersion() {
    return Live2DCubismCore.Version.csmGetLatestMocVersion();
  }
  /**
   * 読み込んだモデルの.moc3 Versionを取得
   */
  getMocVersion() {
    return this._mocVersion;
  }
  /**
   * .moc3 の整合性を検証する
   */
  static hasMocConsistency(t) {
    return Live2DCubismCore.Moc.prototype.hasMocConsistency(t) === 1;
  }
  // 読み込んだモデルの.moc3 Version
}
var zs;
((s) => {
  s.CubismMoc = $e;
})(zs || (zs = {}));
var Ve = /* @__PURE__ */ ((s) => (s[s.CubismPhysicsTargetType_Parameter = 0] = "CubismPhysicsTargetType_Parameter", s))(Ve || {}), xt = /* @__PURE__ */ ((s) => (s[s.CubismPhysicsSource_X = 0] = "CubismPhysicsSource_X", s[s.CubismPhysicsSource_Y = 1] = "CubismPhysicsSource_Y", s[s.CubismPhysicsSource_Angle = 2] = "CubismPhysicsSource_Angle", s))(xt || {});
class ql {
  constructor() {
    this.gravity = new M(0, 0), this.wind = new M(0, 0);
  }
  // 風
}
class Fi {
  // 適用先の種類
}
class _i {
  // デフォルト値
}
class ua {
  constructor() {
    this.initialPosition = new M(0, 0), this.position = new M(0, 0), this.lastPosition = new M(0, 0), this.lastGravity = new M(0, 0), this.force = new M(0, 0), this.velocity = new M(0, 0);
  }
  // 現在の速度
}
class ha {
  constructor() {
    this.normalizationPosition = new _i(), this.normalizationAngle = new _i();
  }
  // 正規化された角度
}
class ca {
  constructor() {
    this.source = new Fi();
  }
  // 正規化されたパラメータ値の取得関数
}
class da {
  constructor() {
    this.destination = new Fi(), this.translationScale = new M(0, 0);
  }
  // 物理演算のスケール値の取得関数
}
class ga {
  constructor() {
    this.settings = new S(), this.inputs = new S(), this.outputs = new S(), this.particles = new S(), this.gravity = new M(0, 0), this.wind = new M(0, 0), this.fps = 0;
  }
  //物理演算動作FPS
}
var Gs;
((s) => {
  s.CubismPhysicsInput = ca, s.CubismPhysicsNormalization = _i, s.CubismPhysicsOutput = da, s.CubismPhysicsParameter = Fi, s.CubismPhysicsParticle = ua, s.CubismPhysicsRig = ga, s.CubismPhysicsSource = xt, s.CubismPhysicsSubRig = ha, s.CubismPhysicsTargetType = Ve, s.PhysicsJsonEffectiveForces = ql;
})(Gs || (Gs = {}));
const Qt = "Position", ri = "X", ai = "Y", ni = "Angle", js = "Type", Hs = "Id", dt = "Meta", xe = "EffectiveForces", Jl = "TotalInputCount", Kl = "TotalOutputCount", Zl = "PhysicsSettingCount", Xs = "Gravity", Ws = "Wind", Ql = "VertexCount", tu = "Fps", T = "PhysicsSettings", Tt = "Normalization", $s = "Minimum", Ys = "Maximum", qs = "Default", Js = "Reflect", Ks = "Weight", te = "Input", eu = "Source", bt = "Output", iu = "Scale", su = "VertexIndex", ru = "Destination", Pt = "Vertices", au = "Mobility", nu = "Delay", ou = "Radius", lu = "Acceleration";
class pa {
  /**
   * コンストラクタ
   * @param buffer physics3.jsonが読み込まれているバッファ
   * @param size バッファのサイズ
   */
  constructor(t, e) {
    this._json = U.create(t, e);
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    U.delete(this._json);
  }
  /**
   * 重力の取得
   * @return 重力
   */
  getGravity() {
    const t = new M(0, 0);
    return t.x = this._json.getRoot().getValueByString(dt).getValueByString(xe).getValueByString(Xs).getValueByString(ri).toFloat(), t.y = this._json.getRoot().getValueByString(dt).getValueByString(xe).getValueByString(Xs).getValueByString(ai).toFloat(), t;
  }
  /**
   * 風の取得
   * @return 風
   */
  getWind() {
    const t = new M(0, 0);
    return t.x = this._json.getRoot().getValueByString(dt).getValueByString(xe).getValueByString(Ws).getValueByString(ri).toFloat(), t.y = this._json.getRoot().getValueByString(dt).getValueByString(xe).getValueByString(Ws).getValueByString(ai).toFloat(), t;
  }
  /**
   * 物理演算設定FPSの取得
   * @return 物理演算設定FPS
   */
  getFps() {
    return this._json.getRoot().getValueByString(dt).getValueByString(tu).toFloat(0);
  }
  /**
   * 物理店の管理の個数の取得
   * @return 物理店の管理の個数
   */
  getSubRigCount() {
    return this._json.getRoot().getValueByString(dt).getValueByString(Zl).toInt();
  }
  /**
   * 入力の総合計の取得
   * @return 入力の総合計
   */
  getTotalInputCount() {
    return this._json.getRoot().getValueByString(dt).getValueByString(Jl).toInt();
  }
  /**
   * 出力の総合計の取得
   * @return 出力の総合計
   */
  getTotalOutputCount() {
    return this._json.getRoot().getValueByString(dt).getValueByString(Kl).toInt();
  }
  /**
   * 物理点の個数の取得
   * @return 物理点の個数
   */
  getVertexCount() {
    return this._json.getRoot().getValueByString(dt).getValueByString(Ql).toInt();
  }
  /**
   * 正規化された位置の最小値の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 正規化された位置の最小値
   */
  getNormalizationPositionMinimumValue(t) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(Tt).getValueByString(Qt).getValueByString($s).toFloat();
  }
  /**
   * 正規化された位置の最大値の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 正規化された位置の最大値
   */
  getNormalizationPositionMaximumValue(t) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(Tt).getValueByString(Qt).getValueByString(Ys).toFloat();
  }
  /**
   * 正規化された位置のデフォルト値の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 正規化された位置のデフォルト値
   */
  getNormalizationPositionDefaultValue(t) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(Tt).getValueByString(Qt).getValueByString(qs).toFloat();
  }
  /**
   * 正規化された角度の最小値の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 正規化された角度の最小値
   */
  getNormalizationAngleMinimumValue(t) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(Tt).getValueByString(ni).getValueByString($s).toFloat();
  }
  /**
   * 正規化された角度の最大値の取得
   * @param physicsSettingIndex
   * @return 正規化された角度の最大値
   */
  getNormalizationAngleMaximumValue(t) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(Tt).getValueByString(ni).getValueByString(Ys).toFloat();
  }
  /**
   * 正規化された角度のデフォルト値の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 正規化された角度のデフォルト値
   */
  getNormalizationAngleDefaultValue(t) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(Tt).getValueByString(ni).getValueByString(qs).toFloat();
  }
  /**
   * 入力の個数の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 入力の個数
   */
  getInputCount(t) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(te).getVector().getSize();
  }
  /**
   * 入力の重みの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param inputIndex 入力のインデックス
   * @return 入力の重み
   */
  getInputWeight(t, e) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(te).getValueByIndex(e).getValueByString(Ks).toFloat();
  }
  /**
   * 入力の反転の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param inputIndex 入力のインデックス
   * @return 入力の反転
   */
  getInputReflect(t, e) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(te).getValueByIndex(e).getValueByString(Js).toBoolean();
  }
  /**
   * 入力の種類の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param inputIndex 入力のインデックス
   * @return 入力の種類
   */
  getInputType(t, e) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(te).getValueByIndex(e).getValueByString(js).getRawString();
  }
  /**
   * 入力元のIDの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param inputIndex 入力のインデックス
   * @return 入力元のID
   */
  getInputSourceId(t, e) {
    return R.getIdManager().getId(
      this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(te).getValueByIndex(e).getValueByString(eu).getValueByString(Hs).getRawString()
    );
  }
  /**
   * 出力の個数の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 出力の個数
   */
  getOutputCount(t) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(bt).getVector().getSize();
  }
  /**
   * 出力の物理点のインデックスの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力の物理点のインデックス
   */
  getOutputVertexIndex(t, e) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(bt).getValueByIndex(e).getValueByString(su).toInt();
  }
  /**
   * 出力の角度のスケールを取得する
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力の角度のスケール
   */
  getOutputAngleScale(t, e) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(bt).getValueByIndex(e).getValueByString(iu).toFloat();
  }
  /**
   * 出力の重みの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力の重み
   */
  getOutputWeight(t, e) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(bt).getValueByIndex(e).getValueByString(Ks).toFloat();
  }
  /**
   * 出力先のIDの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力先のID
   */
  getOutputDestinationId(t, e) {
    return R.getIdManager().getId(
      this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(bt).getValueByIndex(e).getValueByString(ru).getValueByString(Hs).getRawString()
    );
  }
  /**
   * 出力の種類の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力の種類
   */
  getOutputType(t, e) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(bt).getValueByIndex(e).getValueByString(js).getRawString();
  }
  /**
   * 出力の反転の取得
   * @param physicsSettingIndex 物理演算のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力の反転
   */
  getOutputReflect(t, e) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(bt).getValueByIndex(e).getValueByString(Js).toBoolean();
  }
  /**
   * 物理点の個数の取得
   * @param physicsSettingIndex 物理演算男設定のインデックス
   * @return 物理点の個数
   */
  getParticleCount(t) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(Pt).getVector().getSize();
  }
  /**
   * 物理点の動きやすさの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param vertexIndex 物理点のインデックス
   * @return 物理点の動きやすさ
   */
  getParticleMobility(t, e) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(Pt).getValueByIndex(e).getValueByString(au).toFloat();
  }
  /**
   * 物理点の遅れの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param vertexIndex 物理点のインデックス
   * @return 物理点の遅れ
   */
  getParticleDelay(t, e) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(Pt).getValueByIndex(e).getValueByString(nu).toFloat();
  }
  /**
   * 物理点の加速度の取得
   * @param physicsSettingIndex 物理演算の設定
   * @param vertexIndex 物理点のインデックス
   * @return 物理点の加速度
   */
  getParticleAcceleration(t, e) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(Pt).getValueByIndex(e).getValueByString(lu).toFloat();
  }
  /**
   * 物理点の距離の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param vertexIndex 物理点のインデックス
   * @return 物理点の距離
   */
  getParticleRadius(t, e) {
    return this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(Pt).getValueByIndex(e).getValueByString(ou).toFloat();
  }
  /**
   * 物理点の位置の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param vertexInde 物理点のインデックス
   * @return 物理点の位置
   */
  getParticlePosition(t, e) {
    const i = new M(0, 0);
    return i.x = this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(Pt).getValueByIndex(e).getValueByString(Qt).getValueByString(ri).toFloat(), i.y = this._json.getRoot().getValueByString(T).getValueByIndex(t).getValueByString(Pt).getValueByIndex(e).getValueByString(Qt).getValueByString(ai).toFloat(), i;
  }
  // physics3.jsonデータ
}
var Zs;
((s) => {
  s.CubismPhysicsJson = pa;
})(Zs || (Zs = {}));
const Qs = "X", tr = "Y", er = "Angle", uu = 5, yi = 100, ir = 1e-3, hu = 5;
class Ye {
  /**
   * インスタンスの作成
   * @param buffer    physics3.jsonが読み込まれているバッファ
   * @param size      バッファのサイズ
   * @return 作成されたインスタンス
   */
  static create(t, e) {
    const i = new Ye();
    return i.parse(t, e), i._physicsRig.gravity.y = 0, i;
  }
  /**
   * インスタンスを破棄する
   * @param physics 破棄するインスタンス
   */
  static delete(t) {
    t != null && (t.release(), t = null);
  }
  /**
   * physics3.jsonをパースする。
   * @param physicsJson physics3.jsonが読み込まれているバッファ
   * @param size バッファのサイズ
   */
  parse(t, e) {
    this._physicsRig = new ga();
    let i = new pa(t, e);
    this._physicsRig.gravity = i.getGravity(), this._physicsRig.wind = i.getWind(), this._physicsRig.subRigCount = i.getSubRigCount(), this._physicsRig.fps = i.getFps(), this._physicsRig.settings.updateSize(
      this._physicsRig.subRigCount,
      ha,
      !0
    ), this._physicsRig.inputs.updateSize(
      i.getTotalInputCount(),
      ca,
      !0
    ), this._physicsRig.outputs.updateSize(
      i.getTotalOutputCount(),
      da,
      !0
    ), this._physicsRig.particles.updateSize(
      i.getVertexCount(),
      ua,
      !0
    ), this._currentRigOutputs.clear(), this._previousRigOutputs.clear();
    let r = 0, a = 0, n = 0;
    for (let o = 0; o < this._physicsRig.settings.getSize(); ++o) {
      this._physicsRig.settings.at(o).normalizationPosition.minimum = i.getNormalizationPositionMinimumValue(o), this._physicsRig.settings.at(o).normalizationPosition.maximum = i.getNormalizationPositionMaximumValue(o), this._physicsRig.settings.at(o).normalizationPosition.defalut = i.getNormalizationPositionDefaultValue(o), this._physicsRig.settings.at(o).normalizationAngle.minimum = i.getNormalizationAngleMinimumValue(o), this._physicsRig.settings.at(o).normalizationAngle.maximum = i.getNormalizationAngleMaximumValue(o), this._physicsRig.settings.at(o).normalizationAngle.defalut = i.getNormalizationAngleDefaultValue(o), this._physicsRig.settings.at(o).inputCount = i.getInputCount(o), this._physicsRig.settings.at(o).baseInputIndex = r;
      for (let u = 0; u < this._physicsRig.settings.at(o).inputCount; ++u)
        this._physicsRig.inputs.at(r + u).sourceParameterIndex = -1, this._physicsRig.inputs.at(r + u).weight = i.getInputWeight(
          o,
          u
        ), this._physicsRig.inputs.at(r + u).reflect = i.getInputReflect(o, u), i.getInputType(o, u) == Qs ? (this._physicsRig.inputs.at(r + u).type = xt.CubismPhysicsSource_X, this._physicsRig.inputs.at(
          r + u
        ).getNormalizedParameterValue = du) : i.getInputType(o, u) == tr ? (this._physicsRig.inputs.at(r + u).type = xt.CubismPhysicsSource_Y, this._physicsRig.inputs.at(
          r + u
        ).getNormalizedParameterValue = gu) : i.getInputType(o, u) == er && (this._physicsRig.inputs.at(r + u).type = xt.CubismPhysicsSource_Angle, this._physicsRig.inputs.at(
          r + u
        ).getNormalizedParameterValue = pu), this._physicsRig.inputs.at(r + u).source.targetType = Ve.CubismPhysicsTargetType_Parameter, this._physicsRig.inputs.at(r + u).source.id = i.getInputSourceId(o, u);
      r += this._physicsRig.settings.at(o).inputCount, this._physicsRig.settings.at(o).outputCount = i.getOutputCount(o), this._physicsRig.settings.at(o).baseOutputIndex = a;
      const l = new sr();
      l.outputs.resize(
        this._physicsRig.settings.at(o).outputCount
      );
      const h = new sr();
      h.outputs.resize(
        this._physicsRig.settings.at(o).outputCount
      );
      for (let u = 0; u < this._physicsRig.settings.at(o).outputCount; ++u)
        l.outputs.set(u, 0), h.outputs.set(u, 0), this._physicsRig.outputs.at(a + u).destinationParameterIndex = -1, this._physicsRig.outputs.at(a + u).vertexIndex = i.getOutputVertexIndex(o, u), this._physicsRig.outputs.at(a + u).angleScale = i.getOutputAngleScale(o, u), this._physicsRig.outputs.at(a + u).weight = i.getOutputWeight(o, u), this._physicsRig.outputs.at(a + u).destination.targetType = Ve.CubismPhysicsTargetType_Parameter, this._physicsRig.outputs.at(a + u).destination.id = i.getOutputDestinationId(o, u), i.getOutputType(o, u) == Qs ? (this._physicsRig.outputs.at(a + u).type = xt.CubismPhysicsSource_X, this._physicsRig.outputs.at(a + u).getValue = mu, this._physicsRig.outputs.at(a + u).getScale = Cu) : i.getOutputType(o, u) == tr ? (this._physicsRig.outputs.at(a + u).type = xt.CubismPhysicsSource_Y, this._physicsRig.outputs.at(a + u).getValue = fu, this._physicsRig.outputs.at(a + u).getScale = vu) : i.getOutputType(o, u) == er && (this._physicsRig.outputs.at(a + u).type = xt.CubismPhysicsSource_Angle, this._physicsRig.outputs.at(a + u).getValue = _u, this._physicsRig.outputs.at(a + u).getScale = Mu), this._physicsRig.outputs.at(a + u).reflect = i.getOutputReflect(o, u);
      this._currentRigOutputs.pushBack(l), this._previousRigOutputs.pushBack(h), a += this._physicsRig.settings.at(o).outputCount, this._physicsRig.settings.at(o).particleCount = i.getParticleCount(o), this._physicsRig.settings.at(o).baseParticleIndex = n;
      for (let u = 0; u < this._physicsRig.settings.at(o).particleCount; ++u)
        this._physicsRig.particles.at(n + u).mobility = i.getParticleMobility(o, u), this._physicsRig.particles.at(n + u).delay = i.getParticleDelay(o, u), this._physicsRig.particles.at(n + u).acceleration = i.getParticleAcceleration(o, u), this._physicsRig.particles.at(n + u).radius = i.getParticleRadius(o, u), this._physicsRig.particles.at(n + u).position = i.getParticlePosition(o, u);
      n += this._physicsRig.settings.at(o).particleCount;
    }
    this.initialize(), i.release(), i = void 0, i = null;
  }
  /**
   * 現在のパラメータ値で物理演算が安定化する状態を演算する。
   * @param model 物理演算の結果を適用するモデル
   */
  stabilization(t) {
    var e, i, r, a;
    let n, o, l, h;
    const u = new M();
    let c, g, d, m;
    const f = t.getModel().parameters.values, _ = t.getModel().parameters.maximumValues, C = t.getModel().parameters.minimumValues, A = t.getModel().parameters.defaultValues;
    ((i = (e = this._parameterCaches) == null ? void 0 : e.length) != null ? i : 0) < t.getParameterCount() && (this._parameterCaches = new Float32Array(t.getParameterCount())), ((a = (r = this._parameterInputCaches) == null ? void 0 : r.length) != null ? a : 0) < t.getParameterCount() && (this._parameterInputCaches = new Float32Array(t.getParameterCount()));
    for (let x = 0; x < t.getParameterCount(); ++x)
      this._parameterCaches[x] = f[x], this._parameterInputCaches[x] = f[x];
    for (let x = 0; x < this._physicsRig.subRigCount; ++x) {
      n = { angle: 0 }, u.x = 0, u.y = 0, c = this._physicsRig.settings.at(x), g = this._physicsRig.inputs.get(
        c.baseInputIndex
      ), d = this._physicsRig.outputs.get(
        c.baseOutputIndex
      ), m = this._physicsRig.particles.get(
        c.baseParticleIndex
      );
      for (let y = 0; y < c.inputCount; ++y)
        o = g[y].weight / yi, g[y].sourceParameterIndex == -1 && (g[y].sourceParameterIndex = t.getParameterIndex(
          g[y].source.id
        )), g[y].getNormalizedParameterValue(
          u,
          n,
          f[g[y].sourceParameterIndex],
          C[g[y].sourceParameterIndex],
          _[g[y].sourceParameterIndex],
          A[g[y].sourceParameterIndex],
          c.normalizationPosition,
          c.normalizationAngle,
          g[y].reflect,
          o
        ), this._parameterCaches[g[y].sourceParameterIndex] = f[g[y].sourceParameterIndex];
      l = w.degreesToRadian(-n.angle), u.x = u.x * w.cos(l) - u.y * w.sin(l), u.y = u.x * w.sin(l) + u.y * w.cos(l), bu(
        m,
        c.particleCount,
        u,
        n.angle,
        this._options.wind,
        ir * c.normalizationPosition.maximum
      );
      for (let y = 0; y < c.outputCount; ++y) {
        const F = d[y].vertexIndex;
        if (d[y].destinationParameterIndex == -1 && (d[y].destinationParameterIndex = t.getParameterIndex(
          d[y].destination.id
        )), F < 1 || F >= c.particleCount)
          continue;
        let P = new M();
        P = m[F].position.substract(
          m[F - 1].position
        ), h = d[y].getValue(
          P,
          m,
          F,
          d[y].reflect,
          this._options.gravity
        ), this._currentRigOutputs.at(x).outputs.set(y, h), this._previousRigOutputs.at(x).outputs.set(y, h);
        const I = d[y].destinationParameterIndex, b = !Float32Array.prototype.slice && "subarray" in Float32Array.prototype ? JSON.parse(
          JSON.stringify(
            f.subarray(I)
          )
        ) : f.slice(I);
        oi(
          b,
          C[I],
          _[I],
          h,
          d[y]
        );
        for (let z = I, G = 0; z < this._parameterCaches.length; z++, G++)
          f[z] = this._parameterCaches[z] = b[G];
      }
    }
  }
  /**
   * 物理演算の評価
   *
   * Pendulum interpolation weights
   *
   * 振り子の計算結果は保存され、パラメータへの出力は保存された前回の結果で補間されます。
   * The result of the pendulum calculation is saved and
   * the output to the parameters is interpolated with the saved previous result of the pendulum calculation.
   *
   * 図で示すと[1]と[2]で補間されます。
   * The figure shows the interpolation between [1] and [2].
   *
   * 補間の重みは最新の振り子計算タイミングと次回のタイミングの間で見た現在時間で決定する。
   * The weight of the interpolation are determined by the current time seen between
   * the latest pendulum calculation timing and the next timing.
   *
   * 図で示すと[2]と[4]の間でみた(3)の位置の重みになる。
   * Figure shows the weight of position (3) as seen between [2] and [4].
   *
   * 解釈として振り子計算のタイミングと重み計算のタイミングがズレる。
   * As an interpretation, the pendulum calculation and weights are misaligned.
   *
   * physics3.jsonにFPS情報が存在しない場合は常に前の振り子状態で設定される。
   * If there is no FPS information in physics3.json, it is always set in the previous pendulum state.
   *
   * この仕様は補間範囲を逸脱したことが原因の震えたような見た目を回避を目的にしている。
   * The purpose of this specification is to avoid the quivering appearance caused by deviations from the interpolation range.
   *
   * ------------ time -------------->
   *
   *                 |+++++|------| <- weight
   * ==[1]====#=====[2]---(3)----(4)
   *          ^ output contents
   *
   * 1:_previousRigOutputs
   * 2:_currentRigOutputs
   * 3:_currentRemainTime (now rendering)
   * 4:next particles timing
   * @param model 物理演算の結果を適用するモデル
   * @param deltaTimeSeconds デルタ時間[秒]
   */
  evaluate(t, e) {
    var i, r, a, n;
    let o, l, h, u;
    const c = new M();
    let g, d, m, f;
    if (0 >= e)
      return;
    const _ = t.getModel().parameters.values, C = t.getModel().parameters.maximumValues, A = t.getModel().parameters.minimumValues, x = t.getModel().parameters.defaultValues;
    let y;
    if (this._currentRemainTime += e, this._currentRemainTime > hu && (this._currentRemainTime = 0), ((r = (i = this._parameterCaches) == null ? void 0 : i.length) != null ? r : 0) < t.getParameterCount() && (this._parameterCaches = new Float32Array(t.getParameterCount())), ((n = (a = this._parameterInputCaches) == null ? void 0 : a.length) != null ? n : 0) < t.getParameterCount()) {
      this._parameterInputCaches = new Float32Array(t.getParameterCount());
      for (let P = 0; P < t.getParameterCount(); ++P)
        this._parameterInputCaches[P] = _[P];
    }
    for (this._physicsRig.fps > 0 ? y = 1 / this._physicsRig.fps : y = e; this._currentRemainTime >= y; ) {
      for (let I = 0; I < this._physicsRig.subRigCount; ++I) {
        g = this._physicsRig.settings.at(I), m = this._physicsRig.outputs.get(
          g.baseOutputIndex
        );
        for (let b = 0; b < g.outputCount; ++b)
          this._previousRigOutputs.at(I).outputs.set(
            b,
            this._currentRigOutputs.at(I).outputs.at(b)
          );
      }
      const P = y / this._currentRemainTime;
      for (let I = 0; I < t.getParameterCount(); ++I)
        this._parameterCaches[I] = this._parameterInputCaches[I] * (1 - P) + _[I] * P, this._parameterInputCaches[I] = this._parameterCaches[I];
      for (let I = 0; I < this._physicsRig.subRigCount; ++I) {
        o = { angle: 0 }, c.x = 0, c.y = 0, g = this._physicsRig.settings.at(I), d = this._physicsRig.inputs.get(
          g.baseInputIndex
        ), m = this._physicsRig.outputs.get(
          g.baseOutputIndex
        ), f = this._physicsRig.particles.get(
          g.baseParticleIndex
        );
        for (let b = 0; b < g.inputCount; ++b)
          l = d[b].weight / yi, d[b].sourceParameterIndex == -1 && (d[b].sourceParameterIndex = t.getParameterIndex(
            d[b].source.id
          )), d[b].getNormalizedParameterValue(
            c,
            o,
            this._parameterCaches[d[b].sourceParameterIndex],
            A[d[b].sourceParameterIndex],
            C[d[b].sourceParameterIndex],
            x[d[b].sourceParameterIndex],
            g.normalizationPosition,
            g.normalizationAngle,
            d[b].reflect,
            l
          );
        h = w.degreesToRadian(-o.angle), c.x = c.x * w.cos(h) - c.y * w.sin(h), c.y = c.x * w.sin(h) + c.y * w.cos(h), Su(
          f,
          g.particleCount,
          c,
          o.angle,
          this._options.wind,
          ir * g.normalizationPosition.maximum,
          y,
          uu
        );
        for (let b = 0; b < g.outputCount; ++b) {
          const z = m[b].vertexIndex;
          if (m[b].destinationParameterIndex == -1 && (m[b].destinationParameterIndex = t.getParameterIndex(m[b].destination.id)), z < 1 || z >= g.particleCount)
            continue;
          const G = new M();
          G.x = f[z].position.x - f[z - 1].position.x, G.y = f[z].position.y - f[z - 1].position.y, u = m[b].getValue(
            G,
            f,
            z,
            m[b].reflect,
            this._options.gravity
          ), this._currentRigOutputs.at(I).outputs.set(b, u);
          const _t = m[b].destinationParameterIndex, Yt = !Float32Array.prototype.slice && "subarray" in Float32Array.prototype ? JSON.parse(
            JSON.stringify(
              this._parameterCaches.subarray(_t)
            )
          ) : this._parameterCaches.slice(_t);
          oi(
            Yt,
            A[_t],
            C[_t],
            u,
            m[b]
          );
          for (let qt = _t, Ri = 0; qt < this._parameterCaches.length; qt++, Ri++)
            this._parameterCaches[qt] = Yt[Ri];
        }
      }
      this._currentRemainTime -= y;
    }
    const F = this._currentRemainTime / y;
    this.interpolate(t, F);
  }
  /**
   * 物理演算結果の適用
   * 振り子演算の最新の結果と一つ前の結果から指定した重みで適用する。
   * @param model 物理演算の結果を適用するモデル
   * @param weight 最新結果の重み
   */
  interpolate(t, e) {
    let i, r;
    const a = t.getModel().parameters.values, n = t.getModel().parameters.maximumValues, o = t.getModel().parameters.minimumValues;
    for (let l = 0; l < this._physicsRig.subRigCount; ++l) {
      r = this._physicsRig.settings.at(l), i = this._physicsRig.outputs.get(
        r.baseOutputIndex
      );
      for (let h = 0; h < r.outputCount; ++h) {
        if (i[h].destinationParameterIndex == -1)
          continue;
        const u = i[h].destinationParameterIndex, c = !Float32Array.prototype.slice && "subarray" in Float32Array.prototype ? JSON.parse(
          JSON.stringify(
            a.subarray(u)
          )
        ) : a.slice(u);
        oi(
          c,
          o[u],
          n[u],
          this._previousRigOutputs.at(l).outputs.at(h) * (1 - e) + this._currentRigOutputs.at(l).outputs.at(h) * e,
          i[h]
        );
        for (let g = u, d = 0; g < a.length; g++, d++)
          a[g] = c[d];
      }
    }
  }
  /**
   * オプションの設定
   * @param options オプション
   */
  setOptions(t) {
    this._options = t;
  }
  /**
   * オプションの取得
   * @return オプション
   */
  getOption() {
    return this._options;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._physicsRig = null, this._options = new ma(), this._options.gravity.y = -1, this._options.gravity.x = 0, this._options.wind.x = 0, this._options.wind.y = 0, this._currentRigOutputs = new S(), this._previousRigOutputs = new S(), this._currentRemainTime = 0, this._parameterCaches = null, this._parameterInputCaches = null;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._physicsRig = void 0, this._physicsRig = null;
  }
  /**
   * 初期化する
   */
  initialize() {
    let t, e, i;
    for (let r = 0; r < this._physicsRig.subRigCount; ++r) {
      e = this._physicsRig.settings.at(r), t = this._physicsRig.particles.get(e.baseParticleIndex), t[0].initialPosition = new M(0, 0), t[0].lastPosition = new M(
        t[0].initialPosition.x,
        t[0].initialPosition.y
      ), t[0].lastGravity = new M(0, -1), t[0].lastGravity.y *= -1, t[0].velocity = new M(0, 0), t[0].force = new M(0, 0);
      for (let a = 1; a < e.particleCount; ++a)
        i = new M(0, 0), i.y = t[a].radius, t[a].initialPosition = new M(
          t[a - 1].initialPosition.x + i.x,
          t[a - 1].initialPosition.y + i.y
        ), t[a].position = new M(
          t[a].initialPosition.x,
          t[a].initialPosition.y
        ), t[a].lastPosition = new M(
          t[a].initialPosition.x,
          t[a].initialPosition.y
        ), t[a].lastGravity = new M(0, -1), t[a].lastGravity.y *= -1, t[a].velocity = new M(0, 0), t[a].force = new M(0, 0);
    }
  }
  ///< UpdateParticlesが動くときの入力をキャッシュ
}
class ma {
  constructor() {
    this.gravity = new M(0, 0), this.wind = new M(0, 0);
  }
  // 風の方向
}
class sr {
  constructor() {
    this.outputs = new S(0);
  }
  // 物理演算出力結果
}
function cu(s) {
  let t = 0;
  return s > 0 ? t = 1 : s < 0 && (t = -1), t;
}
function du(s, t, e, i, r, a, n, o, l, h) {
  s.x += Ei(
    e,
    i,
    r,
    a,
    n.minimum,
    n.maximum,
    n.defalut,
    l
  ) * h;
}
function gu(s, t, e, i, r, a, n, o, l, h) {
  s.y += Ei(
    e,
    i,
    r,
    a,
    n.minimum,
    n.maximum,
    n.defalut,
    l
  ) * h;
}
function pu(s, t, e, i, r, a, n, o, l, h) {
  t.angle += Ei(
    e,
    i,
    r,
    a,
    o.minimum,
    o.maximum,
    o.defalut,
    l
  ) * h;
}
function mu(s, t, e, i, r) {
  let a = s.x;
  return i && (a *= -1), a;
}
function fu(s, t, e, i, r) {
  let a = s.y;
  return i && (a *= -1), a;
}
function _u(s, t, e, i, r) {
  let a;
  return e >= 2 ? r = t[e - 1].position.substract(
    t[e - 2].position
  ) : r = r.multiplyByScaler(-1), a = w.directionToRadian(r, s), i && (a *= -1), a;
}
function yu(s, t) {
  const e = w.max(s, t), i = w.min(s, t);
  return w.abs(e - i);
}
function xu(s, t) {
  return w.min(s, t) + yu(s, t) / 2;
}
function Cu(s, t) {
  return JSON.parse(JSON.stringify(s.x));
}
function vu(s, t) {
  return JSON.parse(JSON.stringify(s.y));
}
function Mu(s, t) {
  return JSON.parse(JSON.stringify(t));
}
function Su(s, t, e, i, r, a, n, o) {
  let l, h, u = new M(0, 0), c = new M(0, 0), g = new M(0, 0), d = new M(0, 0);
  s[0].position = new M(
    e.x,
    e.y
  );
  const m = w.degreesToRadian(i), f = w.radianToDirection(m);
  f.normalize();
  for (let _ = 1; _ < t; ++_)
    s[_].force = f.multiplyByScaler(s[_].acceleration).add(r), s[_].lastPosition = new M(
      s[_].position.x,
      s[_].position.y
    ), l = s[_].delay * n * 30, u = s[_].position.substract(s[_ - 1].position), h = w.directionToRadian(s[_].lastGravity, f) / o, u.x = w.cos(h) * u.x - u.y * w.sin(h), u.y = w.sin(h) * u.x + u.y * w.cos(h), s[_].position = s[_ - 1].position.add(u), c = s[_].velocity.multiplyByScaler(l), g = s[_].force.multiplyByScaler(l).multiplyByScaler(l), s[_].position = s[_].position.add(c).add(g), d = s[_].position.substract(s[_ - 1].position), d.normalize(), s[_].position = s[_ - 1].position.add(
      d.multiplyByScaler(s[_].radius)
    ), w.abs(s[_].position.x) < a && (s[_].position.x = 0), l != 0 && (s[_].velocity = s[_].position.substract(s[_].lastPosition), s[_].velocity = s[_].velocity.divisionByScalar(l), s[_].velocity = s[_].velocity.multiplyByScaler(
      s[_].mobility
    )), s[_].force = new M(0, 0), s[_].lastGravity = new M(
      f.x,
      f.y
    );
}
function bu(s, t, e, i, r, a) {
  let n = new M(0, 0);
  s[0].position = new M(
    e.x,
    e.y
  );
  const o = w.degreesToRadian(i), l = w.radianToDirection(o);
  l.normalize();
  for (let h = 1; h < t; ++h)
    s[h].force = l.multiplyByScaler(s[h].acceleration).add(r), s[h].lastPosition = new M(
      s[h].position.x,
      s[h].position.y
    ), s[h].velocity = new M(0, 0), n = s[h].force, n.normalize(), n = n.multiplyByScaler(s[h].radius), s[h].position = s[h - 1].position.add(n), w.abs(s[h].position.x) < a && (s[h].position.x = 0), s[h].force = new M(0, 0), s[h].lastGravity = new M(
      l.x,
      l.y
    );
}
function oi(s, t, e, i, r) {
  let a;
  const n = r.getScale(
    r.translationScale,
    r.angleScale
  );
  a = i * n, a < t ? (a < r.valueBelowMinimum && (r.valueBelowMinimum = a), a = t) : a > e && (a > r.valueExceededMaximum && (r.valueExceededMaximum = a), a = e);
  const o = r.weight / yi;
  o >= 1 || (a = s[0] * (1 - o) + a * o), s[0] = a;
}
function Ei(s, t, e, i, r, a, n, o) {
  let l = 0;
  const h = w.max(e, t);
  h < s && (s = h);
  const u = w.min(e, t);
  u > s && (s = u);
  const c = w.min(
    r,
    a
  ), g = w.max(
    r,
    a
  ), d = n, m = xu(u, h), f = s - m;
  switch (cu(f)) {
    case 1: {
      const _ = g - d, C = h - m;
      C != 0 && (l = f * (_ / C), l += d);
      break;
    }
    case -1: {
      const _ = c - d, C = u - m;
      C != 0 && (l = f * (_ / C), l += d);
      break;
    }
    case 0: {
      l = d;
      break;
    }
  }
  return o ? l : l * -1;
}
var rr;
((s) => {
  s.CubismPhysics = Ye, s.Options = ma;
})(rr || (rr = {}));
J.registerRuntime({
  version: 4,
  ready: jl,
  test(s) {
    return s instanceof jt || jt.isValidJSON(s);
  },
  isValidMoc(s) {
    if (s.byteLength < 4)
      return !1;
    const t = new Int8Array(s, 0, 4);
    return String.fromCharCode(...t) === "MOC3";
  },
  createModelSettings(s) {
    return new jt(s);
  },
  createCoreModel(s, t) {
    const e = $e.create(s, !!t?.checkMocConsistency);
    try {
      const i = e.createModel();
      return i.__moc = e, i;
    } catch (i) {
      try {
        e.release();
      } catch (r) {
        B.warn(
          "CubismFactory",
          "Failed to release moc after core model creation failed.",
          r
        );
      }
      throw i;
    }
  },
  createInternalModel(s, t, e) {
    const i = new Ul(s, t, e), r = s;
    return r.__moc && (i.__moc = r.__moc, delete r.__moc, i.once("destroy", Pu)), i;
  },
  createPhysics(s, t) {
    if (!(t instanceof ArrayBuffer))
      throw new TypeError("Cubism physics data must be an ArrayBuffer.");
    return Ye.create(t, t.byteLength);
  },
  createPose(s, t) {
    if (!(t instanceof ArrayBuffer))
      throw new TypeError("Cubism pose data must be an ArrayBuffer.");
    return We.create(t, t.byteLength);
  }
});
function Pu() {
  const s = this.__moc;
  s?.deleteModel(this.coreModel), s?.release();
}
export {
  Se as Constant,
  Oo as CubismExpressionManager,
  R as CubismFramework,
  Ul as CubismInternalModel,
  jt as CubismModelSettings,
  al as CubismMotionManager,
  cl as CubismParallelMotionManager,
  Cr as ExpressionManager,
  Vr as FileLoader,
  Gn as FocusController,
  oo as InternalModel,
  ht as LOGICAL_HEIGHT,
  Qe as LOGICAL_WIDTH,
  Ji as Live2DCubismFramework,
  J as Live2DFactory,
  Et as Live2DLoader,
  Io as Live2DModel,
  Vu as Live2DPlugin,
  Co as Live2DTransform,
  wt as LogLevel,
  Dn as MBToByte,
  ke as ModelSettings,
  Mr as MotionManager,
  Yn as MotionPreloadStrategy,
  pt as MotionPriority,
  vr as MotionState,
  Fu as Option,
  D as SoundManager,
  Eu as VERSION,
  Gt as VOLUME,
  uo as XHRLoader,
  kn as applyMixins,
  gi as clamp,
  Y as config,
  Gl as configureCubismSDK,
  Zt as copyArray,
  Kt as copyProperty,
  yr as csmDelete,
  jl as cubismReady,
  Zi as folderName,
  B as logger,
  ao as normalizeHitAreaDefs,
  Ru as rand,
  Lu as reconfigureCubismSDK,
  Nn as remove,
  xr as resolveURL,
  oa as startUpCubism,
  Vn as strtod
};
