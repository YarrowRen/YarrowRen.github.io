import { a as Ve, d as v, G as Le, w as A, f as c, X as Mt, M as R, T as C, h as ie, B as Y, Y as Bt, n as ae, Z as P, _ as Oe, $ as At, K as $, a0 as _e, a1 as We, a2 as $e, a3 as je, a4 as Ne, l as K, C as te, D as oe, J as F, R as H, a5 as Pt, P as Gt, k as be, a6 as ve, E as Ut, j as re, v as It, a7 as Dt, a8 as Et, o as zt } from "./widget-Be8mMeV5.js";
import { i as Ft, f as Ht, a as ye, b as W, G as Ye, j as Ke, U as le, e as Vt, F as Lt, S as Ot, R as Q, B as Wt, C as Se } from "./CanvasPool-CuTM4B60.js";
class Te {
  constructor(e) {
    typeof e == "number" ? this.rawBinaryData = new ArrayBuffer(e) : e instanceof Uint8Array ? this.rawBinaryData = e.buffer : this.rawBinaryData = e, this.uint32View = new Uint32Array(this.rawBinaryData), this.float32View = new Float32Array(this.rawBinaryData), this.size = this.rawBinaryData.byteLength;
  }
  /** View on the raw binary data as a `Int8Array`. */
  get int8View() {
    return this._int8View || (this._int8View = new Int8Array(this.rawBinaryData)), this._int8View;
  }
  /** View on the raw binary data as a `Uint8Array`. */
  get uint8View() {
    return this._uint8View || (this._uint8View = new Uint8Array(this.rawBinaryData)), this._uint8View;
  }
  /**  View on the raw binary data as a `Int16Array`. */
  get int16View() {
    return this._int16View || (this._int16View = new Int16Array(this.rawBinaryData)), this._int16View;
  }
  /** View on the raw binary data as a `Int32Array`. */
  get int32View() {
    return this._int32View || (this._int32View = new Int32Array(this.rawBinaryData)), this._int32View;
  }
  /** View on the raw binary data as a `Float64Array`. */
  get float64View() {
    return this._float64Array || (this._float64Array = new Float64Array(this.rawBinaryData)), this._float64Array;
  }
  /** View on the raw binary data as a `BigUint64Array`. */
  get bigUint64View() {
    return this._bigUint64Array || (this._bigUint64Array = new BigUint64Array(this.rawBinaryData)), this._bigUint64Array;
  }
  /**
   * Returns the view of the given type.
   * @param type - One of `int8`, `uint8`, `int16`,
   *    `uint16`, `int32`, `uint32`, and `float32`.
   * @returns - typed array of given type
   */
  view(e) {
    return this[`${e}View`];
  }
  /** Destroys all buffer references. Do not use after calling this. */
  destroy() {
    this.rawBinaryData = null, this.uint32View = null, this.float32View = null, this.uint16View = null, this._int8View = null, this._uint8View = null, this._int16View = null, this._int32View = null, this._float64Array = null, this._bigUint64Array = null;
  }
  /**
   * Returns the size of the given type in bytes.
   * @param type - One of `int8`, `uint8`, `int16`,
   *   `uint16`, `int32`, `uint32`, and `float32`.
   * @returns - size of the type in bytes
   */
  static sizeOf(e) {
    switch (e) {
      case "int8":
      case "uint8":
        return 1;
      case "int16":
      case "uint16":
        return 2;
      case "int32":
      case "uint32":
      case "float32":
        return 4;
      default:
        throw new Error(`${e} isn't a valid view type`);
    }
  }
}
function Ce(n, e, t, r) {
  if (t ?? (t = 0), r ?? (r = Math.min(n.byteLength - t, e.byteLength)), !(t & 7) && !(r & 7)) {
    const s = r / 8;
    new Float64Array(e, 0, s).set(new Float64Array(n, t, s));
  } else if (!(t & 3) && !(r & 3)) {
    const s = r / 4;
    new Float32Array(e, 0, s).set(new Float32Array(n, t, s));
  } else
    new Uint8Array(e).set(new Uint8Array(n, t, r));
}
const $t = {
  normal: "normal-npm",
  add: "add-npm",
  screen: "screen-npm"
};
var k = /* @__PURE__ */ ((n) => (n[n.DISABLED = 0] = "DISABLED", n[n.RENDERING_MASK_ADD = 1] = "RENDERING_MASK_ADD", n[n.MASK_ACTIVE = 2] = "MASK_ACTIVE", n[n.INVERSE_MASK_ACTIVE = 3] = "INVERSE_MASK_ACTIVE", n[n.RENDERING_MASK_REMOVE = 4] = "RENDERING_MASK_REMOVE", n[n.NONE = 5] = "NONE", n))(k || {});
function ke(n, e) {
  return e.alphaMode === "no-premultiply-alpha" && $t[n] || n;
}
const jt = [
  "precision mediump float;",
  "void main(void){",
  "float test = 0.1;",
  "%forloop%",
  "gl_FragColor = vec4(0.0);",
  "}"
].join(`
`);
function Nt(n) {
  let e = "";
  for (let t = 0; t < n; ++t)
    t > 0 && (e += `
else `), t < n - 1 && (e += `if(test == ${t}.0){}`);
  return e;
}
function Yt(n, e) {
  if (n === 0)
    throw new Error("Invalid value of `0` passed to `checkMaxIfStatementsInShader`");
  const t = e.createShader(e.FRAGMENT_SHADER);
  try {
    for (; ; ) {
      const r = jt.replace(/%forloop%/gi, Nt(n));
      if (e.shaderSource(t, r), e.compileShader(t), !e.getShaderParameter(t, e.COMPILE_STATUS))
        n = n / 2 | 0;
      else
        break;
    }
  } finally {
    e.deleteShader(t);
  }
  return n;
}
let I = null;
function Kt() {
  if (I) return I;
  const n = Ft();
  return I = n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS), I = Yt(
    I,
    n
  ), n.getExtension("WEBGL_lose_context")?.loseContext(), I;
}
class qt {
  constructor() {
    this.ids = /* @__PURE__ */ Object.create(null), this.textures = [], this.count = 0;
  }
  /** Clear the textures and their locations. */
  clear() {
    for (let e = 0; e < this.count; e++) {
      const t = this.textures[e];
      this.textures[e] = null, this.ids[t.uid] = null;
    }
    this.count = 0;
  }
}
class Qt {
  constructor() {
    this.renderPipeId = "batch", this.action = "startBatch", this.start = 0, this.size = 0, this.textures = new qt(), this.blendMode = "normal", this.topology = "triangle-strip", this.canBundle = !0;
  }
  destroy() {
    this.textures = null, this.gpuBindGroup = null, this.bindGroup = null, this.batcher = null, this.elements = null;
  }
}
const V = [];
let q = 0;
Le.register({
  clear: () => {
    if (V.length > 0)
      for (const n of V)
        n && n.destroy();
    V.length = 0, q = 0;
  }
});
function we() {
  return q > 0 ? V[--q] : new Qt();
}
function Re(n) {
  n.elements = null, V[q++] = n;
}
let E = 0;
const qe = class Qe {
  constructor(e) {
    this.uid = Ve("batcher"), this.dirty = !0, this.batchIndex = 0, this.batches = [], this._elements = [], e = { ...Qe.defaultOptions, ...e }, e.maxTextures || (v("v8.8.0", "maxTextures is a required option for Batcher now, please pass it in the options"), e.maxTextures = Kt());
    const { maxTextures: t, attributesInitialSize: r, indicesInitialSize: s } = e;
    this.attributeBuffer = new Te(r * 4), this.indexBuffer = new Uint16Array(s), this.maxTextures = t;
  }
  begin() {
    this.elementSize = 0, this.elementStart = 0, this.indexSize = 0, this.attributeSize = 0;
    for (let e = 0; e < this.batchIndex; e++)
      Re(this.batches[e]);
    this.batchIndex = 0, this._batchIndexStart = 0, this._batchIndexSize = 0, this.dirty = !0;
  }
  add(e) {
    this._elements[this.elementSize++] = e, e._indexStart = this.indexSize, e._attributeStart = this.attributeSize, e._batcher = this, this.indexSize += e.indexSize, this.attributeSize += e.attributeSize * this.vertexSize;
  }
  checkAndUpdateTexture(e, t) {
    const r = e._batch.textures.ids[t._source.uid];
    return !r && r !== 0 ? !1 : (e._textureId = r, e.texture = t, !0);
  }
  updateElement(e) {
    this.dirty = !0;
    const t = this.attributeBuffer;
    e.packAsQuad ? this.packQuadAttributes(
      e,
      t.float32View,
      t.uint32View,
      e._attributeStart,
      e._textureId
    ) : this.packAttributes(
      e,
      t.float32View,
      t.uint32View,
      e._attributeStart,
      e._textureId
    );
  }
  /**
   * breaks the batcher. This happens when a batch gets too big,
   * or we need to switch to a different type of rendering (a filter for example)
   * @param instructionSet
   */
  break(e) {
    const t = this._elements;
    if (!t[this.elementStart]) return;
    let r = we(), s = r.textures;
    s.clear();
    const i = t[this.elementStart];
    let a = ke(i.blendMode, i.texture._source), o = i.topology;
    this.attributeSize * 4 > this.attributeBuffer.size && this._resizeAttributeBuffer(this.attributeSize * 4), this.indexSize > this.indexBuffer.length && this._resizeIndexBuffer(this.indexSize);
    const l = this.attributeBuffer.float32View, h = this.attributeBuffer.uint32View, u = this.indexBuffer;
    let m = this._batchIndexSize, f = this._batchIndexStart, p = "startBatch", g = [];
    const y = this.maxTextures;
    for (let _ = this.elementStart; _ < this.elementSize; ++_) {
      const d = t[_];
      t[_] = null;
      const x = d.texture._source, b = ke(d.blendMode, x), S = a !== b || o !== d.topology;
      if (x._batchTick === E && !S) {
        d._textureId = x._textureBindLocation, m += d.indexSize, d.packAsQuad ? (this.packQuadAttributes(
          d,
          l,
          h,
          d._attributeStart,
          d._textureId
        ), this.packQuadIndex(
          u,
          d._indexStart,
          d._attributeStart / this.vertexSize
        )) : (this.packAttributes(
          d,
          l,
          h,
          d._attributeStart,
          d._textureId
        ), this.packIndex(
          d,
          u,
          d._indexStart,
          d._attributeStart / this.vertexSize
        )), d._batch = r, g.push(d);
        continue;
      }
      x._batchTick = E, (s.count >= y || S) && (this._finishBatch(
        r,
        f,
        m - f,
        s,
        a,
        o,
        e,
        p,
        g
      ), p = "renderBatch", f = m, a = b, o = d.topology, r = we(), s = r.textures, s.clear(), g = [], ++E), d._textureId = x._textureBindLocation = s.count, s.ids[x.uid] = s.count, s.textures[s.count++] = x, d._batch = r, g.push(d), m += d.indexSize, d.packAsQuad ? (this.packQuadAttributes(
        d,
        l,
        h,
        d._attributeStart,
        d._textureId
      ), this.packQuadIndex(
        u,
        d._indexStart,
        d._attributeStart / this.vertexSize
      )) : (this.packAttributes(
        d,
        l,
        h,
        d._attributeStart,
        d._textureId
      ), this.packIndex(
        d,
        u,
        d._indexStart,
        d._attributeStart / this.vertexSize
      ));
    }
    s.count > 0 && (this._finishBatch(
      r,
      f,
      m - f,
      s,
      a,
      o,
      e,
      p,
      g
    ), f = m, ++E), this.elementStart = this.elementSize, this._batchIndexStart = f, this._batchIndexSize = m;
  }
  _finishBatch(e, t, r, s, i, a, o, l, h) {
    e.gpuBindGroup = null, e.bindGroup = null, e.action = l, e.batcher = this, e.textures = s, e.blendMode = i, e.topology = a, e.start = t, e.size = r, e.elements = h, ++E, this.batches[this.batchIndex++] = e, o.add(e);
  }
  finish(e) {
    this.break(e);
  }
  /**
   * Resizes the attribute buffer to the given size (1 = 1 float32)
   * @param size - the size in vertices to ensure (not bytes!)
   */
  ensureAttributeBuffer(e) {
    e * 4 <= this.attributeBuffer.size || this._resizeAttributeBuffer(e * 4);
  }
  /**
   * Resizes the index buffer to the given size (1 = 1 float32)
   * @param size - the size in vertices to ensure (not bytes!)
   */
  ensureIndexBuffer(e) {
    e <= this.indexBuffer.length || this._resizeIndexBuffer(e);
  }
  _resizeAttributeBuffer(e) {
    const t = Math.max(e, this.attributeBuffer.size * 2), r = new Te(t);
    Ce(this.attributeBuffer.rawBinaryData, r.rawBinaryData), this.attributeBuffer = r;
  }
  _resizeIndexBuffer(e) {
    const t = this.indexBuffer;
    let r = Math.max(e, t.length * 1.5);
    r += r % 2;
    const s = r > 65535 ? new Uint32Array(r) : new Uint16Array(r);
    if (s.BYTES_PER_ELEMENT !== t.BYTES_PER_ELEMENT)
      for (let i = 0; i < t.length; i++)
        s[i] = t[i];
    else
      Ce(t.buffer, s.buffer);
    this.indexBuffer = s;
  }
  packQuadIndex(e, t, r) {
    e[t] = r + 0, e[t + 1] = r + 1, e[t + 2] = r + 2, e[t + 3] = r + 0, e[t + 4] = r + 2, e[t + 5] = r + 3;
  }
  packIndex(e, t, r, s) {
    const i = e.indices, a = e.indexSize, o = e.indexOffset, l = e.attributeOffset;
    for (let h = 0; h < a; h++)
      t[r++] = s + i[h + o] - l;
  }
  /**
   * Destroys the batch and its resources.
   * @param options - destruction options
   * @param options.shader - whether to destroy the associated shader
   */
  destroy(e = {}) {
    if (this.batches !== null) {
      for (let t = 0; t < this.batchIndex; t++)
        Re(this.batches[t]);
      this.batches = null, this.geometry.destroy(!0), this.geometry = null, e.shader && (this.shader?.destroy(), this.shader = null);
      for (let t = 0; t < this._elements.length; t++)
        this._elements[t] && (this._elements[t]._batch = null);
      this._elements = null, this.indexBuffer = null, this.attributeBuffer.destroy(), this.attributeBuffer = null;
    }
  }
};
qe.defaultOptions = {
  maxTextures: null,
  attributesInitialSize: 4,
  indicesInitialSize: 6
};
let Xt = qe;
const Jt = new Float32Array(1), Zt = new Uint32Array(1);
class er extends Ht {
  constructor() {
    const t = new ye({
      data: Jt,
      label: "attribute-batch-buffer",
      usage: W.VERTEX | W.COPY_DST,
      shrinkToFit: !1
    }), r = new ye({
      data: Zt,
      label: "index-batch-buffer",
      usage: W.INDEX | W.COPY_DST,
      // | BufferUsage.STATIC,
      shrinkToFit: !1
    }), s = 24;
    super({
      attributes: {
        aPosition: {
          buffer: t,
          format: "float32x2",
          stride: s,
          offset: 0
        },
        aUV: {
          buffer: t,
          format: "float32x2",
          stride: s,
          offset: 8
        },
        aColor: {
          buffer: t,
          format: "unorm8x4",
          stride: s,
          offset: 16
        },
        aTextureIdAndRound: {
          buffer: t,
          format: "uint16x2",
          stride: s,
          offset: 20
        }
      },
      indexBuffer: r
    });
  }
}
function Me(n, e, t) {
  if (n)
    for (const r in n) {
      const s = r.toLocaleLowerCase(), i = e[s];
      if (i) {
        let a = n[r];
        r === "header" && (a = a.replace(/@in\s+[^;]+;\s*/g, "").replace(/@out\s+[^;]+;\s*/g, "")), t && i.push(`//----${t}----//`), i.push(a);
      } else
        A(`${r} placement hook does not exist in shader`);
    }
}
const tr = /\{\{(.*?)\}\}/g;
function Be(n) {
  const e = {};
  return (n.match(tr)?.map((r) => r.replace(/[{()}]/g, "")) ?? []).forEach((r) => {
    e[r] = [];
  }), e;
}
function Ae(n, e) {
  let t;
  const r = /@in\s+([^;]+);/g;
  for (; (t = r.exec(n)) !== null; )
    e.push(t[1]);
}
function Pe(n, e, t = !1) {
  const r = [];
  Ae(e, r), n.forEach((o) => {
    o.header && Ae(o.header, r);
  });
  const s = r;
  t && s.sort();
  const i = s.map((o, l) => `       @location(${l}) ${o},`).join(`
`);
  let a = e.replace(/@in\s+[^;]+;\s*/g, "");
  return a = a.replace("{{in}}", `
${i}
`), a;
}
function Ge(n, e) {
  let t;
  const r = /@out\s+([^;]+);/g;
  for (; (t = r.exec(n)) !== null; )
    e.push(t[1]);
}
function rr(n) {
  const t = /\b(\w+)\s*:/g.exec(n);
  return t ? t[1] : "";
}
function sr(n) {
  const e = /@.*?\s+/g;
  return n.replace(e, "");
}
function nr(n, e) {
  const t = [];
  Ge(e, t), n.forEach((l) => {
    l.header && Ge(l.header, t);
  });
  let r = 0;
  const s = t.sort().map((l) => l.indexOf("builtin") > -1 ? l : `@location(${r++}) ${l}`).join(`,
`), i = t.sort().map((l) => `       var ${sr(l)};`).join(`
`), a = `return VSOutput(
            ${t.sort().map((l) => ` ${rr(l)}`).join(`,
`)});`;
  let o = e.replace(/@out\s+[^;]+;\s*/g, "");
  return o = o.replace("{{struct}}", `
${s}
`), o = o.replace("{{start}}", `
${i}
`), o = o.replace("{{return}}", `
${a}
`), o;
}
function Ue(n, e) {
  let t = n;
  for (const r in e) {
    const s = e[r];
    s.join(`
`).length ? t = t.replace(`{{${r}}}`, `//-----${r} START-----//
${s.join(`
`)}
//----${r} FINISH----//`) : t = t.replace(`{{${r}}}`, "");
  }
  return t;
}
const w = /* @__PURE__ */ Object.create(null), X = /* @__PURE__ */ new Map();
let ir = 0;
function ar({
  template: n,
  bits: e
}) {
  const t = Xe(n, e);
  if (w[t]) return w[t];
  const { vertex: r, fragment: s } = lr(n, e);
  return w[t] = Je(r, s, e), w[t];
}
function or({
  template: n,
  bits: e
}) {
  const t = Xe(n, e);
  return w[t] || (w[t] = Je(n.vertex, n.fragment, e)), w[t];
}
function lr(n, e) {
  const t = e.map((a) => a.vertex).filter((a) => !!a), r = e.map((a) => a.fragment).filter((a) => !!a);
  let s = Pe(t, n.vertex, !0);
  s = nr(t, s);
  const i = Pe(r, n.fragment, !0);
  return {
    vertex: s,
    fragment: i
  };
}
function Xe(n, e) {
  return e.map((t) => (X.has(t) || X.set(t, ir++), X.get(t))).sort((t, r) => t - r).join("-") + n.vertex + n.fragment;
}
function Je(n, e, t) {
  const r = Be(n), s = Be(e);
  return t.forEach((i) => {
    Me(i.vertex, r, i.name), Me(i.fragment, s, i.name);
  }), {
    vertex: Ue(n, r),
    fragment: Ue(e, s)
  };
}
const ur = (
  /* wgsl */
  `
    @in aPosition: vec2<f32>;
    @in aUV: vec2<f32>;

    @out @builtin(position) vPosition: vec4<f32>;
    @out vUV : vec2<f32>;
    @out vColor : vec4<f32>;

    {{header}}

    struct VSOutput {
        {{struct}}
    };

    @vertex
    fn main( {{in}} ) -> VSOutput {

        var worldTransformMatrix = globalUniforms.uWorldTransformMatrix;
        var modelMatrix = mat3x3<f32>(
            1.0, 0.0, 0.0,
            0.0, 1.0, 0.0,
            0.0, 0.0, 1.0
          );
        var position = aPosition;
        var uv = aUV;

        {{start}}

        vColor = vec4<f32>(1., 1., 1., 1.);

        {{main}}

        vUV = uv;

        var modelViewProjectionMatrix = globalUniforms.uProjectionMatrix * worldTransformMatrix * modelMatrix;

        vPosition =  vec4<f32>((modelViewProjectionMatrix *  vec3<f32>(position, 1.0)).xy, 0.0, 1.0);

        vColor *= globalUniforms.uWorldColorAlpha;

        {{end}}

        {{return}}
    };
`
), cr = (
  /* wgsl */
  `
    @in vUV : vec2<f32>;
    @in vColor : vec4<f32>;

    {{header}}

    @fragment
    fn main(
        {{in}}
      ) -> @location(0) vec4<f32> {

        {{start}}

        var outColor:vec4<f32>;

        {{main}}

        var finalColor:vec4<f32> = outColor * vColor;

        {{end}}

        return finalColor;
      };
`
), hr = (
  /* glsl */
  `
    in vec2 aPosition;
    in vec2 aUV;

    out vec4 vColor;
    out vec2 vUV;

    {{header}}

    void main(void){

        mat3 worldTransformMatrix = uWorldTransformMatrix;
        mat3 modelMatrix = mat3(
            1.0, 0.0, 0.0,
            0.0, 1.0, 0.0,
            0.0, 0.0, 1.0
          );
        vec2 position = aPosition;
        vec2 uv = aUV;

        {{start}}

        vColor = vec4(1.);

        {{main}}

        vUV = uv;

        mat3 modelViewProjectionMatrix = uProjectionMatrix * worldTransformMatrix * modelMatrix;

        gl_Position = vec4((modelViewProjectionMatrix * vec3(position, 1.0)).xy, 0.0, 1.0);

        vColor *= uWorldColorAlpha;

        {{end}}
    }
`
), dr = (
  /* glsl */
  `

    in vec4 vColor;
    in vec2 vUV;

    out vec4 finalColor;

    {{header}}

    void main(void) {

        {{start}}

        vec4 outColor;

        {{main}}

        finalColor = outColor * vColor;

        {{end}}
    }
`
), fr = {
  name: "global-uniforms-bit",
  vertex: {
    header: (
      /* wgsl */
      `
        struct GlobalUniforms {
            uProjectionMatrix:mat3x3<f32>,
            uWorldTransformMatrix:mat3x3<f32>,
            uWorldColorAlpha: vec4<f32>,
            uResolution: vec2<f32>,
        }

        @group(0) @binding(0) var<uniform> globalUniforms : GlobalUniforms;
        `
    )
  }
}, pr = {
  name: "global-uniforms-bit",
  vertex: {
    header: (
      /* glsl */
      `
          uniform mat3 uProjectionMatrix;
          uniform mat3 uWorldTransformMatrix;
          uniform vec4 uWorldColorAlpha;
          uniform vec2 uResolution;
        `
    )
  }
};
function mr({ bits: n, name: e }) {
  const t = ar({
    template: {
      fragment: cr,
      vertex: ur
    },
    bits: [
      fr,
      ...n
    ]
  });
  return Ke.from({
    name: e,
    vertex: {
      source: t.vertex,
      entryPoint: "main"
    },
    fragment: {
      source: t.fragment,
      entryPoint: "main"
    }
  });
}
function gr({ bits: n, name: e }) {
  return new Ye({
    name: e,
    ...or({
      template: {
        vertex: hr,
        fragment: dr
      },
      bits: [
        pr,
        ...n
      ]
    })
  });
}
const xr = {
  name: "color-bit",
  vertex: {
    header: (
      /* wgsl */
      `
            @in aColor: vec4<f32>;
        `
    ),
    main: (
      /* wgsl */
      `
            vColor *= vec4<f32>(aColor.rgb * aColor.a, aColor.a);
        `
    )
  }
}, _r = {
  name: "color-bit",
  vertex: {
    header: (
      /* glsl */
      `
            in vec4 aColor;
        `
    ),
    main: (
      /* glsl */
      `
            vColor *= vec4(aColor.rgb * aColor.a, aColor.a);
        `
    )
  }
}, J = {};
function br(n) {
  const e = [];
  if (n === 1)
    e.push("@group(1) @binding(0) var textureSource1: texture_2d<f32>;"), e.push("@group(1) @binding(1) var textureSampler1: sampler;");
  else {
    let t = 0;
    for (let r = 0; r < n; r++)
      e.push(`@group(1) @binding(${t++}) var textureSource${r + 1}: texture_2d<f32>;`), e.push(`@group(1) @binding(${t++}) var textureSampler${r + 1}: sampler;`);
  }
  return e.join(`
`);
}
function vr(n) {
  const e = [];
  if (n === 1)
    e.push("outColor = textureSampleGrad(textureSource1, textureSampler1, vUV, uvDx, uvDy);");
  else {
    e.push("switch vTextureId {");
    for (let t = 0; t < n; t++)
      t === n - 1 ? e.push("  default:{") : e.push(`  case ${t}:{`), e.push(`      outColor = textureSampleGrad(textureSource${t + 1}, textureSampler${t + 1}, vUV, uvDx, uvDy);`), e.push("      break;}");
    e.push("}");
  }
  return e.join(`
`);
}
function yr(n) {
  return J[n] || (J[n] = {
    name: "texture-batch-bit",
    vertex: {
      header: `
                @in aTextureIdAndRound: vec2<u32>;
                @out @interpolate(flat) vTextureId : u32;
            `,
      main: `
                vTextureId = aTextureIdAndRound.y;
            `,
      end: `
                if(aTextureIdAndRound.x == 1)
                {
                    vPosition = vec4<f32>(roundPixels(vPosition.xy, globalUniforms.uResolution), vPosition.zw);
                }
            `
    },
    fragment: {
      header: `
                @in @interpolate(flat) vTextureId: u32;

                ${br(n)}
            `,
      main: `
                var uvDx = dpdx(vUV);
                var uvDy = dpdy(vUV);

                ${vr(n)}
            `
    }
  }), J[n];
}
const Z = {};
function Sr(n) {
  const e = [];
  for (let t = 0; t < n; t++)
    t > 0 && e.push("else"), t < n - 1 && e.push(`if(vTextureId < ${t}.5)`), e.push("{"), e.push(`	outColor = texture(uTextures[${t}], vUV);`), e.push("}");
  return e.join(`
`);
}
function Tr(n) {
  return Z[n] || (Z[n] = {
    name: "texture-batch-bit",
    vertex: {
      header: `
                in vec2 aTextureIdAndRound;
                out float vTextureId;

            `,
      main: `
                vTextureId = aTextureIdAndRound.y;
            `,
      end: `
                if(aTextureIdAndRound.x == 1.)
                {
                    gl_Position.xy = roundPixels(gl_Position.xy, uResolution);
                }
            `
    },
    fragment: {
      header: `
                in float vTextureId;

                uniform sampler2D uTextures[${n}];

            `,
      main: `

                ${Sr(n)}
            `
    }
  }), Z[n];
}
const Cr = {
  name: "round-pixels-bit",
  vertex: {
    header: (
      /* wgsl */
      `
            fn roundPixels(position: vec2<f32>, targetSize: vec2<f32>) -> vec2<f32>
            {
                return (floor(((position * 0.5 + 0.5) * targetSize) + 0.5) / targetSize) * 2.0 - 1.0;
            }
        `
    )
  }
}, kr = {
  name: "round-pixels-bit",
  vertex: {
    header: (
      /* glsl */
      `
            vec2 roundPixels(vec2 position, vec2 targetSize)
            {
                return (floor(((position * 0.5 + 0.5) * targetSize) + 0.5) / targetSize) * 2.0 - 1.0;
            }
        `
    )
  }
}, Ie = {};
function wr(n) {
  let e = Ie[n];
  if (e) return e;
  const t = new Int32Array(n);
  for (let r = 0; r < n; r++)
    t[r] = r;
  return e = Ie[n] = new le({
    uTextures: { value: t, type: "i32", size: n }
  }, { isStatic: !0 }), e;
}
class De extends Vt {
  constructor(e) {
    const t = gr({
      name: "batch",
      bits: [
        _r,
        Tr(e),
        kr
      ]
    }), r = mr({
      name: "batch",
      bits: [
        xr,
        yr(e),
        Cr
      ]
    });
    super({
      glProgram: t,
      gpuProgram: r,
      resources: {
        batchSamplers: wr(e)
      }
    }), this.maxTextures = e;
  }
}
let z = null;
const Ze = class et extends Xt {
  constructor(e) {
    super(e), this.geometry = new er(), this.name = et.extension.name, this.vertexSize = 6, z ?? (z = new De(e.maxTextures)), this.shader = z;
  }
  /**
   * Packs the attributes of a DefaultBatchableMeshElement into the provided views.
   * @param element - The DefaultBatchableMeshElement to pack.
   * @param float32View - The Float32Array view to pack into.
   * @param uint32View - The Uint32Array view to pack into.
   * @param index - The starting index in the views.
   * @param textureId - The texture ID to use.
   */
  packAttributes(e, t, r, s, i) {
    const a = i << 16 | e.roundPixels & 65535, o = e.transform, l = o.a, h = o.b, u = o.c, m = o.d, f = o.tx, p = o.ty, { positions: g, uvs: y } = e, _ = e.color, d = e.attributeOffset, T = d + e.attributeSize;
    for (let x = d; x < T; x++) {
      const b = x * 2, S = g[b], O = g[b + 1];
      t[s++] = l * S + u * O + f, t[s++] = m * O + h * S + p, t[s++] = y[b], t[s++] = y[b + 1], r[s++] = _, r[s++] = a;
    }
  }
  /**
   * Packs the attributes of a DefaultBatchableQuadElement into the provided views.
   * @param element - The DefaultBatchableQuadElement to pack.
   * @param float32View - The Float32Array view to pack into.
   * @param uint32View - The Uint32Array view to pack into.
   * @param index - The starting index in the views.
   * @param textureId - The texture ID to use.
   */
  packQuadAttributes(e, t, r, s, i) {
    const a = e.texture, o = e.transform, l = o.a, h = o.b, u = o.c, m = o.d, f = o.tx, p = o.ty, g = e.bounds, y = g.maxX, _ = g.minX, d = g.maxY, T = g.minY, x = a.uvs, b = e.color, S = i << 16 | e.roundPixels & 65535;
    t[s + 0] = l * _ + u * T + f, t[s + 1] = m * T + h * _ + p, t[s + 2] = x.x0, t[s + 3] = x.y0, r[s + 4] = b, r[s + 5] = S, t[s + 6] = l * y + u * T + f, t[s + 7] = m * T + h * y + p, t[s + 8] = x.x1, t[s + 9] = x.y1, r[s + 10] = b, r[s + 11] = S, t[s + 12] = l * y + u * d + f, t[s + 13] = m * d + h * y + p, t[s + 14] = x.x2, t[s + 15] = x.y2, r[s + 16] = b, r[s + 17] = S, t[s + 18] = l * _ + u * d + f, t[s + 19] = m * d + h * _ + p, t[s + 20] = x.x3, t[s + 21] = x.y3, r[s + 22] = b, r[s + 23] = S;
  }
  /**
   * Updates the maximum number of textures that can be used in the shader.
   * @param maxTextures - The maximum number of textures that can be used in the shader.
   * @internal
   */
  _updateMaxTextures(e) {
    this.shader.maxTextures !== e && (z = new De(e), this.shader = z);
  }
  destroy() {
    this.shader = null, super.destroy();
  }
};
Ze.extension = {
  type: [
    c.Batcher
  ],
  name: "default"
};
let tt = Ze;
class es {
  constructor(e) {
    this.items = /* @__PURE__ */ Object.create(null);
    const { renderer: t, type: r, onUnload: s, priority: i, name: a } = e;
    this._renderer = t, t.gc.addResourceHash(this, "items", r, i ?? 0), this._onUnload = s, this.name = a;
  }
  /**
   * Add an item to the hash. No-op if already added.
   * @param item
   * @returns true if the item was added, false if it was already in the hash
   */
  add(e) {
    return this.items[e.uid] ? !1 : (this.items[e.uid] = e, e.once("unload", this.remove, this), e._gcLastUsed = this._renderer.gc.now, !0);
  }
  remove(e, ...t) {
    if (!this.items[e.uid]) return;
    const r = e._gpuData[this._renderer.uid];
    r && (this._onUnload?.(e, ...t), e.off("unload", this.remove, this), r.destroy(), e._gpuData[this._renderer.uid] = null, this.items[e.uid] = null);
  }
  removeAll(...e) {
    Object.values(this.items).forEach((t) => t && this.remove(t, ...e));
  }
  destroy(...e) {
    this.removeAll(...e), this.items = /* @__PURE__ */ Object.create(null), this._renderer = null, this._onUnload = null;
  }
}
var Rr = `in vec2 vMaskCoord;
in vec2 vTextureCoord;

uniform sampler2D uTexture;
uniform sampler2D uMaskTexture;

uniform float uAlpha;
uniform vec4 uMaskClamp;
uniform float uInverse;
uniform float uChannel;

out vec4 finalColor;

void main(void)
{
    float clip = step(3.5,
        step(uMaskClamp.x, vMaskCoord.x) +
        step(uMaskClamp.y, vMaskCoord.y) +
        step(vMaskCoord.x, uMaskClamp.z) +
        step(vMaskCoord.y, uMaskClamp.w));

    // TODO look into why this is needed
    float npmAlpha = uAlpha;
    vec4 original = texture(uTexture, vTextureCoord);
    vec4 masky = texture(uMaskTexture, vMaskCoord);

    float a;
    if (uChannel == 1.0) {
        a = masky.a * npmAlpha * clip;
    } else {
        float alphaMul = 1.0 - npmAlpha * (1.0 - masky.a);
        a = alphaMul * masky.r * npmAlpha * clip;
    }

    if (uInverse == 1.0) {
        a = 1.0 - a;
    }

    finalColor = original * a;
}
`, Mr = `in vec2 aPosition;

out vec2 vTextureCoord;
out vec2 vMaskCoord;


uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;
uniform mat3 uFilterMatrix;

vec4 filterVertexPosition(  vec2 aPosition )
{
    vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;
       
    position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
    position.y = position.y * (2.0*uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;

    return vec4(position, 0.0, 1.0);
}

vec2 filterTextureCoord(  vec2 aPosition )
{
    return aPosition * (uOutputFrame.zw * uInputSize.zw);
}

vec2 getFilterCoord( vec2 aPosition )
{
    return  ( uFilterMatrix * vec3( filterTextureCoord(aPosition), 1.0)  ).xy;
}   

void main(void)
{
    gl_Position = filterVertexPosition(aPosition);
    vTextureCoord = filterTextureCoord(aPosition);
    vMaskCoord = getFilterCoord(aPosition);
}
`, Ee = `struct GlobalFilterUniforms {
  uInputSize:vec4<f32>,
  uInputPixel:vec4<f32>,
  uInputClamp:vec4<f32>,
  uOutputFrame:vec4<f32>,
  uGlobalFrame:vec4<f32>,
  uOutputTexture:vec4<f32>,
};

struct MaskUniforms {
  uFilterMatrix:mat3x3<f32>,
  uMaskClamp:vec4<f32>,
  uAlpha:f32,
  uInverse:f32,
  uChannel:f32,
};

@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;
@group(0) @binding(1) var uTexture: texture_2d<f32>;
@group(0) @binding(2) var uSampler : sampler;

@group(1) @binding(0) var<uniform> filterUniforms : MaskUniforms;
@group(1) @binding(1) var uMaskTexture: texture_2d<f32>;

struct VSOutput {
    @builtin(position) position: vec4<f32>,
    @location(0) uv : vec2<f32>,
    @location(1) filterUv : vec2<f32>,
};

fn filterVertexPosition(aPosition:vec2<f32>) -> vec4<f32>
{
    var position = aPosition * gfu.uOutputFrame.zw + gfu.uOutputFrame.xy;

    position.x = position.x * (2.0 / gfu.uOutputTexture.x) - 1.0;
    position.y = position.y * (2.0*gfu.uOutputTexture.z / gfu.uOutputTexture.y) - gfu.uOutputTexture.z;

    return vec4(position, 0.0, 1.0);
}

fn filterTextureCoord( aPosition:vec2<f32> ) -> vec2<f32>
{
    return aPosition * (gfu.uOutputFrame.zw * gfu.uInputSize.zw);
}

fn globalTextureCoord( aPosition:vec2<f32> ) -> vec2<f32>
{
  return  (aPosition.xy / gfu.uGlobalFrame.zw) + (gfu.uGlobalFrame.xy / gfu.uGlobalFrame.zw);
}

fn getFilterCoord(aPosition:vec2<f32> ) -> vec2<f32>
{
  return ( filterUniforms.uFilterMatrix * vec3( filterTextureCoord(aPosition), 1.0)  ).xy;
}

fn getSize() -> vec2<f32>
{
  return gfu.uGlobalFrame.zw;
}

@vertex
fn mainVertex(
  @location(0) aPosition : vec2<f32>,
) -> VSOutput {
  return VSOutput(
   filterVertexPosition(aPosition),
   filterTextureCoord(aPosition),
   getFilterCoord(aPosition)
  );
}

@fragment
fn mainFragment(
  @location(0) uv: vec2<f32>,
  @location(1) filterUv: vec2<f32>,
  @builtin(position) position: vec4<f32>
) -> @location(0) vec4<f32> {

    var maskClamp = filterUniforms.uMaskClamp;
    var uAlpha = filterUniforms.uAlpha;

    var clip = step(3.5,
      step(maskClamp.x, filterUv.x) +
      step(maskClamp.y, filterUv.y) +
      step(filterUv.x, maskClamp.z) +
      step(filterUv.y, maskClamp.w));

    var mask = textureSample(uMaskTexture, uSampler, filterUv);
    var source = textureSample(uTexture, uSampler, uv);

    var a: f32;
    if (filterUniforms.uChannel == 1.0) {
        a = mask.a * uAlpha * clip;
    } else {
        var alphaMul = 1.0 - uAlpha * (1.0 - mask.a);
        a = alphaMul * mask.r * uAlpha * clip;
    }

    if (filterUniforms.uInverse == 1.0) {
        a = 1.0 - a;
    }

    return source * a;
}
`;
class Br extends Lt {
  constructor(e) {
    const { sprite: t, ...r } = e, s = new Mt(t.texture), i = new le({
      uFilterMatrix: { value: new R(), type: "mat3x3<f32>" },
      uMaskClamp: { value: s.uClampFrame, type: "vec4<f32>" },
      uAlpha: { value: 1, type: "f32" },
      uInverse: { value: e.inverse ? 1 : 0, type: "f32" },
      uChannel: { value: e.channel === "alpha" ? 1 : 0, type: "f32" }
    }), a = Ke.from({
      vertex: {
        source: Ee,
        entryPoint: "mainVertex"
      },
      fragment: {
        source: Ee,
        entryPoint: "mainFragment"
      }
    }), o = Ye.from({
      vertex: Mr,
      fragment: Rr,
      name: "mask-filter"
    });
    super({
      ...r,
      gpuProgram: a,
      glProgram: o,
      clipToViewport: !1,
      resources: {
        filterUniforms: i,
        uMaskTexture: t.texture.source
      }
    }), this.sprite = t, this._textureMatrix = s;
  }
  /**
   * Rebinds the filter to a new mask sprite, moving the texture-matrix `update`
   * listener and the bind group's `change` subscription over to the new sprite's
   * texture. `apply` refreshes the same bindings on every use — this method exists
   * to release the previous sprite's texture immediately, without waiting for
   * (or requiring) another `apply`.
   * @param sprite - the sprite to mask with from now on.
   */
  setSprite(e) {
    this.sprite = e;
    const t = this._getSafeTexture();
    this._textureMatrix.texture = t, this.resources.uMaskTexture = t.source;
  }
  set inverse(e) {
    this.resources.filterUniforms.uniforms.uInverse = e ? 1 : 0;
  }
  get inverse() {
    return this.resources.filterUniforms.uniforms.uInverse === 1;
  }
  set channel(e) {
    this.resources.filterUniforms.uniforms.uChannel = e === "alpha" ? 1 : 0;
  }
  get channel() {
    return this.resources.filterUniforms.uniforms.uChannel === 1 ? "alpha" : "red";
  }
  apply(e, t, r, s) {
    const i = this._getSafeTexture();
    this._textureMatrix.texture = i, e.calculateSpriteMatrix(
      this.resources.filterUniforms.uniforms.uFilterMatrix,
      this.sprite
    ).prepend(this._textureMatrix.mapCoord), this.resources.uMaskTexture = i.source, e.applyFilter(this, t, r, s);
  }
  /**
   * The sprite's texture, or `Texture.EMPTY` when that texture has been destroyed —
   * a destroyed texture has no source left to sample, so the mask degrades to empty
   * rather than crashing the render.
   */
  _getSafeTexture() {
    const e = this.sprite.texture;
    return e.destroyed || !e.source || e.source.destroyed ? (A("[MaskFilter] The mask texture was destroyed while the mask is still in use. Remove the mask before destroying its texture."), C.EMPTY) : e;
  }
  destroy(e = !1) {
    this._textureMatrix.destroy(), super.destroy(e);
  }
}
function Ar(n, e, t) {
  const r = (n >> 24 & 255) / 255;
  e[t++] = (n & 255) / 255 * r, e[t++] = (n >> 8 & 255) / 255 * r, e[t++] = (n >> 16 & 255) / 255 * r, e[t++] = r;
}
class rt {
  constructor() {
    this.batcherName = "default", this.topology = "triangle-list", this.attributeSize = 4, this.indexSize = 6, this.packAsQuad = !0, this.roundPixels = 0, this._attributeStart = 0, this._batcher = null, this._batch = null;
  }
  get blendMode() {
    return this.renderable.groupBlendMode;
  }
  get color() {
    return this.renderable.groupColorAlpha;
  }
  reset() {
    this.renderable = null, this.texture = null, this._batcher = null, this._batch = null, this.bounds = null;
  }
  destroy() {
    this.reset();
  }
}
const ue = class st {
  constructor(e, t) {
    this.state = Ot.for2d(), this._batchersByInstructionSet = /* @__PURE__ */ Object.create(null), this._activeBatches = /* @__PURE__ */ Object.create(null), this.renderer = e, this._adaptor = t, this._adaptor.init?.(this);
  }
  static getBatcher(e, t) {
    return new this._availableBatchers[e]({ maxTextures: t });
  }
  buildStart(e) {
    let t = this._batchersByInstructionSet[e.uid];
    t || (t = this._batchersByInstructionSet[e.uid] = /* @__PURE__ */ Object.create(null), t.default || (t.default = new tt({
      maxTextures: this.renderer.limits.maxBatchableTextures
    }))), this._activeBatches = t, this._activeBatch = this._activeBatches.default;
    for (const r in this._activeBatches)
      this._activeBatches[r].begin();
  }
  addToBatch(e, t) {
    if (this._activeBatch.name !== e.batcherName) {
      this._activeBatch.break(t);
      let r = this._activeBatches[e.batcherName];
      r || (r = this._activeBatches[e.batcherName] = st.getBatcher(e.batcherName, this.renderer.limits.maxBatchableTextures), r.begin()), this._activeBatch = r;
    }
    this._activeBatch.add(e);
  }
  break(e) {
    this._activeBatch.break(e);
  }
  buildEnd(e) {
    this._activeBatch.break(e);
    const t = this._activeBatches;
    for (const r in t) {
      const s = t[r], i = s.geometry;
      i.indexBuffer.setDataWithSize(s.indexBuffer, s.indexSize, !0), i.buffers[0].setDataWithSize(s.attributeBuffer.float32View, s.attributeSize, !1);
    }
  }
  upload(e) {
    const t = this._batchersByInstructionSet[e.uid];
    for (const r in t) {
      const s = t[r], i = s.geometry;
      s.dirty && (s.dirty = !1, i.buffers[0].update(s.attributeSize * 4));
    }
  }
  execute(e) {
    if (e.action === "startBatch") {
      const t = e.batcher, r = t.geometry, s = t.shader;
      this._adaptor.start(this, r, s);
    }
    this._adaptor.execute(this, e);
  }
  /**
   * Releases all batchers cached for the given InstructionSet. Called from
   * `InstructionSet.destroy()` so that batchers (and their GPU geometry / attribute
   * buffers / referenced textures) do not leak when the owning RenderGroup is destroyed.
   * @param instructionSet - the instruction set being destroyed
   */
  destroyInstructionSet(e) {
    const t = this._batchersByInstructionSet[e.uid];
    if (t) {
      for (const r in t)
        t[r].destroy();
      delete this._batchersByInstructionSet[e.uid], this._activeBatches === t && (this._activeBatches = /* @__PURE__ */ Object.create(null), this._activeBatch = null);
    }
  }
  destroy() {
    this.state = null, this.renderer = null, this._adaptor = null;
    for (const e in this._activeBatches)
      this._activeBatches[e].destroy();
    this._activeBatches = null;
  }
};
ue.extension = {
  type: [
    c.WebGLPipes,
    c.WebGPUPipes,
    c.CanvasPipes
  ],
  name: "batch"
};
ue._availableBatchers = /* @__PURE__ */ Object.create(null);
let nt = ue;
ie.handleByMap(c.Batcher, nt._availableBatchers);
ie.add(tt);
const Pr = new ae();
class Gr extends Oe {
  constructor() {
    super(), this._placeholderSprite = new At(C.EMPTY), this.filters = [new Br({
      sprite: this._placeholderSprite,
      inverse: !1,
      resolution: "inherit",
      antialias: "inherit"
    })];
  }
  get sprite() {
    return this.filters[0].sprite;
  }
  set sprite(e) {
    this.filters[0].setSprite(e);
  }
  get inverse() {
    return this.filters[0].inverse;
  }
  set inverse(e) {
    this.filters[0].inverse = e;
  }
  get channel() {
    return this.filters[0].channel;
  }
  set channel(e) {
    this.filters[0].channel = e;
  }
  /**
   * Called by {@link BigPool} when the pipe returns the effect: parks the filter
   * on the empty placeholder so a pooled effect keeps no bindings to the last
   * mask it applied. Without this, the pooled filter pins the mask sprite and
   * its texture for as long as the effect sits in the pool, and destroying that
   * texture's source hits a bind group subscription the user cannot release.
   */
  reset() {
    this._placeholderSprite.texture = C.EMPTY, this.sprite = this._placeholderSprite;
  }
}
class it {
  constructor(e) {
    this._activeMaskStage = [], this._usedEffects = [], this._renderer = e, e.runners.postrender.add(this);
  }
  push(e, t, r) {
    const s = this._renderer;
    if (s.renderPipes.batch.break(r), r.add({
      renderPipeId: "alphaMask",
      action: "pushMaskBegin",
      mask: e,
      inverse: t._maskOptions.inverse,
      canBundle: !1,
      maskedContainer: t
    }), e.inverse = t._maskOptions.inverse, e.channel = t._maskOptions.channel ?? "red", e.renderMaskToTexture) {
      const i = e.mask;
      i.includeInBuild = !0, i.collectRenderables(
        r,
        s,
        null
      ), i.includeInBuild = !1;
    }
    s.renderPipes.batch.break(r), r.add({
      renderPipeId: "alphaMask",
      action: "pushMaskEnd",
      mask: e,
      maskedContainer: t,
      inverse: t._maskOptions.inverse,
      canBundle: !1
    });
  }
  pop(e, t, r) {
    this._renderer.renderPipes.batch.break(r), r.add({
      renderPipeId: "alphaMask",
      action: "popMaskEnd",
      mask: e,
      inverse: t._maskOptions.inverse,
      canBundle: !1
    });
  }
  execute(e) {
    const t = this._renderer, r = e.mask.renderMaskToTexture;
    if (e.action === "pushMaskBegin") {
      const s = Y.get(Gr);
      if (s.inverse = e.inverse, s.channel = e.mask.channel, r) {
        e.mask.mask.measurable = !0;
        const i = Bt(e.mask.mask, !0, Pr);
        e.mask.mask.measurable = !1, i.ceil();
        const a = t.renderTarget.renderTarget.colorTexture.source, o = P.getOptimalTexture({
          width: i.width,
          height: i.height,
          resolution: a._resolution,
          antialias: a.antialias
        });
        t.renderTarget.push({ target: o, clear: !0 }), t.globalUniforms.push({
          offset: i,
          worldColor: 4294967295
        });
        const l = s.sprite;
        l.texture = o, l.worldTransform.tx = i.minX, l.worldTransform.ty = i.minY, this._activeMaskStage.push({
          filterEffect: s,
          maskedContainer: e.maskedContainer,
          filterTexture: o
        });
      } else
        s.sprite = e.mask.mask, this._activeMaskStage.push({
          filterEffect: s,
          maskedContainer: e.maskedContainer
        });
    } else if (e.action === "pushMaskEnd") {
      const s = this._activeMaskStage[this._activeMaskStage.length - 1];
      r && (t.type === Q.WEBGL && t.renderTarget.finishRenderPass(), t.renderTarget.pop(), t.globalUniforms.pop()), t.filter.push({
        renderPipeId: "filter",
        action: "pushFilter",
        container: s.maskedContainer,
        filterEffect: s.filterEffect,
        canBundle: !1
      });
    } else if (e.action === "popMaskEnd") {
      t.filter.pop();
      const s = this._activeMaskStage.pop();
      r && P.returnTexture(s.filterTexture), this._usedEffects.push(s.filterEffect);
    }
  }
  postrender() {
    const e = this._usedEffects;
    for (let t = 0; t < e.length; t++)
      Y.return(e[t]);
    e.length = 0;
  }
  destroy() {
    this.postrender(), this._renderer.runners.postrender.remove(this), this._renderer = null, this._activeMaskStage = null, this._usedEffects = null;
  }
}
it.extension = {
  type: [
    c.WebGLPipes,
    c.WebGPUPipes,
    c.CanvasPipes
  ],
  name: "alphaMask"
};
class at {
  constructor(e) {
    this._colorStack = [], this._colorStackIndex = 0, this._currentColor = 0, this._renderer = e;
  }
  buildStart() {
    this._colorStack[0] = 15, this._colorStackIndex = 1, this._currentColor = 15;
  }
  push(e, t, r) {
    this._renderer.renderPipes.batch.break(r);
    const i = this._colorStack;
    i[this._colorStackIndex] = i[this._colorStackIndex - 1] & e.mask;
    const a = this._colorStack[this._colorStackIndex];
    a !== this._currentColor && (this._currentColor = a, r.add({
      renderPipeId: "colorMask",
      colorMask: a,
      canBundle: !1
    })), this._colorStackIndex++;
  }
  pop(e, t, r) {
    this._renderer.renderPipes.batch.break(r);
    const i = this._colorStack;
    this._colorStackIndex--;
    const a = i[this._colorStackIndex - 1];
    a !== this._currentColor && (this._currentColor = a, r.add({
      renderPipeId: "colorMask",
      colorMask: a,
      canBundle: !1
    }));
  }
  execute(e) {
    this._renderer.colorMask.setMask(e.colorMask);
  }
  destroy() {
    this._renderer = null, this._colorStack = null;
  }
}
at.extension = {
  type: [
    c.WebGLPipes,
    c.WebGPUPipes
  ],
  name: "colorMask"
};
class ot {
  constructor(e) {
    this._maskHash = /* @__PURE__ */ new WeakMap(), this._renderer = e;
  }
  push(e, t, r) {
    const s = e, i = this._renderer;
    i.renderPipes.batch.break(r), i.renderPipes.blendMode.setBlendMode(s.mask, "none", r), r.add({
      renderPipeId: "stencilMask",
      action: "pushMaskBegin",
      mask: e,
      inverse: t._maskOptions.inverse,
      canBundle: !1
    });
    const a = s.mask;
    a.includeInBuild = !0, this._maskHash.has(s) || this._maskHash.set(s, {
      instructionsStart: 0,
      instructionsLength: 0
    });
    const o = this._maskHash.get(s);
    o.instructionsStart = r.instructionSize, a.collectRenderables(
      r,
      i,
      null
    ), a.includeInBuild = !1, i.renderPipes.batch.break(r), r.add({
      renderPipeId: "stencilMask",
      action: "pushMaskEnd",
      mask: e,
      inverse: t._maskOptions.inverse,
      canBundle: !1
    });
    const l = r.instructionSize - o.instructionsStart - 1;
    o.instructionsLength = l;
  }
  pop(e, t, r) {
    const s = e, i = this._renderer;
    i.renderPipes.batch.break(r), i.renderPipes.blendMode.setBlendMode(s.mask, "none", r), r.add({
      renderPipeId: "stencilMask",
      action: "popMaskBegin",
      inverse: t._maskOptions.inverse,
      canBundle: !1
    });
    const a = this._maskHash.get(e);
    for (let o = 0; o < a.instructionsLength; o++)
      r.instructions[r.instructionSize++] = r.instructions[a.instructionsStart++];
    r.add({
      renderPipeId: "stencilMask",
      action: "popMaskEnd",
      canBundle: !1
    });
  }
  execute(e) {
    const r = this._renderer, s = r.renderTarget.getGpuRenderTarget(r.renderTarget.renderTarget);
    let i = s.maskStackIndex;
    e.action === "pushMaskBegin" ? (r.renderTarget.ensureDepthStencil(), r.stencil.setStencilMode(k.RENDERING_MASK_ADD, i), i++, r.colorMask.setMask(0)) : e.action === "pushMaskEnd" ? (e.inverse ? r.stencil.setStencilMode(k.INVERSE_MASK_ACTIVE, i) : r.stencil.setStencilMode(k.MASK_ACTIVE, i), r.colorMask.setMask(15)) : e.action === "popMaskBegin" ? (r.colorMask.setMask(0), i !== 0 ? r.stencil.setStencilMode(k.RENDERING_MASK_REMOVE, i) : (r.renderTarget.clear(null, $.STENCIL), r.stencil.setStencilMode(k.DISABLED, i)), i--) : e.action === "popMaskEnd" && (e.inverse ? r.stencil.setStencilMode(k.INVERSE_MASK_ACTIVE, i) : r.stencil.setStencilMode(k.MASK_ACTIVE, i), r.colorMask.setMask(15)), s.maskStackIndex = i;
  }
  destroy() {
    this._renderer = null, this._maskHash = null;
  }
}
ot.extension = {
  type: [
    c.WebGLPipes,
    c.WebGPUPipes
  ],
  name: "stencilMask"
};
class lt {
  constructor(e) {
    this._renderer = e;
  }
  updateRenderable() {
  }
  destroyRenderable() {
  }
  validateRenderable() {
    return !1;
  }
  addRenderable(e, t) {
    this._renderer.renderPipes.batch.break(t), t.add(e);
  }
  execute(e) {
    e.isRenderable && e.render(this._renderer);
  }
  destroy() {
    this._renderer = null;
  }
}
lt.extension = {
  type: [
    c.WebGLPipes,
    c.WebGPUPipes,
    c.CanvasPipes
  ],
  name: "customRender"
};
function se(n, e) {
  const t = n.instructionSet, r = t.instructions;
  for (let s = 0; s < t.instructionSize; s++) {
    const i = r[s];
    e[i.renderPipeId].execute(i);
  }
}
class ut {
  constructor(e) {
    this._renderer = e;
  }
  addRenderGroup(e, t) {
    e.isCachedAsTexture ? this._addRenderableCacheAsTexture(e, t) : this._addRenderableDirect(e, t);
  }
  execute(e) {
    e.isRenderable && (e.isCachedAsTexture ? this._executeCacheAsTexture(e) : this._executeDirect(e));
  }
  destroy() {
    this._renderer = null;
  }
  _addRenderableDirect(e, t) {
    this._renderer.renderPipes.batch.break(t), e._batchableRenderGroup && (Y.return(e._batchableRenderGroup), e._batchableRenderGroup = null), t.add(e);
  }
  _addRenderableCacheAsTexture(e, t) {
    const r = e._batchableRenderGroup ?? (e._batchableRenderGroup = Y.get(rt));
    r.renderable = e.root, r.transform = e.root.relativeGroupTransform, r.texture = e.texture, r.bounds = e._textureBounds, t.add(e), this._renderer.renderPipes.blendMode.pushBlendMode(e, e.root.groupBlendMode, t), this._renderer.renderPipes.batch.addToBatch(r, t), this._renderer.renderPipes.blendMode.popBlendMode(t);
  }
  _executeCacheAsTexture(e) {
    if (e.textureNeedsUpdate) {
      e.textureNeedsUpdate = !1;
      const t = new R().translate(
        -e._textureBounds.x,
        -e._textureBounds.y
      );
      this._renderer.renderTarget.push({
        target: e.texture,
        clear: !0,
        frame: e.texture.frame
      }), this._renderer.globalUniforms.push({
        worldTransformMatrix: t,
        worldColor: 4294967295,
        offset: { x: 0, y: 0 }
      }), se(e, this._renderer.renderPipes), this._renderer.renderTarget.finishRenderPass(), this._renderer.renderTarget.pop(), this._renderer.globalUniforms.pop();
    }
    e._batchableRenderGroup._batcher.updateElement(e._batchableRenderGroup), e._batchableRenderGroup._batcher.geometry.buffers[0].update();
  }
  _executeDirect(e) {
    this._renderer.globalUniforms.push({
      worldTransformMatrix: e.inverseParentTextureTransform,
      worldColor: e.worldColorAlpha
    }), se(e, this._renderer.renderPipes), this._renderer.globalUniforms.pop();
  }
}
ut.extension = {
  type: [
    c.WebGLPipes,
    c.WebGPUPipes,
    c.CanvasPipes
  ],
  name: "renderGroup"
};
class ct {
  constructor(e) {
    this._renderer = e;
  }
  addRenderable(e, t) {
    const r = this._getGpuSprite(e);
    e.didViewUpdate && this._updateBatchableSprite(e, r), this._renderer.renderPipes.batch.addToBatch(r, t);
  }
  updateRenderable(e) {
    const t = this._getGpuSprite(e);
    e.didViewUpdate && this._updateBatchableSprite(e, t), t._batcher.updateElement(t);
  }
  validateRenderable(e) {
    const t = this._getGpuSprite(e);
    return !t._batcher.checkAndUpdateTexture(
      t,
      e._texture
    );
  }
  _updateBatchableSprite(e, t) {
    t.bounds = e.visualBounds, t.texture = e._texture;
  }
  _getGpuSprite(e) {
    return e._gpuData[this._renderer.uid] || this._initGPUSprite(e);
  }
  _initGPUSprite(e) {
    const t = new rt();
    return t.renderable = e, t.transform = e.groupTransform, t.texture = e._texture, t.bounds = e.visualBounds, t.roundPixels = this._renderer._roundPixels | e._roundPixels, e._gpuData[this._renderer.uid] = t, t;
  }
  destroy() {
    this._renderer = null;
  }
}
ct.extension = {
  type: [
    c.WebGLPipes,
    c.WebGPUPipes,
    c.CanvasPipes
  ],
  name: "sprite"
};
const L = {};
ie.handle(c.BlendMode, (n) => {
  if (!n.name)
    throw new Error("BlendMode extension must have a name property");
  L[n.name] = n.ref;
}, (n) => {
  delete L[n.name];
});
class ht {
  constructor(e) {
    this._blendModeStack = [], this._isAdvanced = !1, this._filterHash = /* @__PURE__ */ Object.create(null), this._renderer = e, this._renderer.runners.prerender.add(this);
  }
  prerender() {
    this._activeBlendMode = "normal", this._isAdvanced = !1;
  }
  /**
   * Push a blend mode onto the internal stack and apply it to the instruction set if needed.
   * @param renderable - The renderable or {@link RenderGroup} associated with the change.
   * @param blendMode - The blend mode to activate.
   * @param instructionSet - The instruction set being built.
   */
  pushBlendMode(e, t, r) {
    this._blendModeStack.push(t), this.setBlendMode(e, t, r);
  }
  /**
   * Pop the last blend mode from the stack and apply the new top-of-stack mode.
   * @param instructionSet - The instruction set being built.
   */
  popBlendMode(e) {
    this._blendModeStack.pop();
    const t = this._blendModeStack[this._activeBlendMode.length - 1] ?? "normal";
    this.setBlendMode(null, t, e);
  }
  /**
   * Ensure a blend mode switch is added to the instruction set when the mode changes.
   * If an advanced blend mode is active, subsequent renderables will be collected so they can be
   * rendered within a single filter pass.
   * @param renderable - The renderable or {@link RenderGroup} to associate with the change, or null when unwinding.
   * @param blendMode - The target blend mode.
   * @param instructionSet - The instruction set being built.
   */
  setBlendMode(e, t, r) {
    const s = e instanceof _e;
    if (this._activeBlendMode === t) {
      this._isAdvanced && e && !s && this._renderableList?.push(e);
      return;
    }
    this._isAdvanced && this._endAdvancedBlendMode(r), this._activeBlendMode = t, e && (this._isAdvanced = !!L[t], this._isAdvanced && this._beginAdvancedBlendMode(e, r));
  }
  _beginAdvancedBlendMode(e, t) {
    this._renderer.renderPipes.batch.break(t);
    const r = this._activeBlendMode;
    if (!L[r]) {
      A(`Unable to assign BlendMode: '${r}'. You may want to include: import 'pixi.js/advanced-blend-modes'`);
      return;
    }
    const s = this._ensureFilterEffect(r), i = e instanceof _e, a = {
      renderPipeId: "filter",
      action: "pushFilter",
      filterEffect: s,
      renderables: i ? null : [e],
      container: i ? e.root : null,
      canBundle: !1
    };
    this._renderableList = a.renderables, t.add(a);
  }
  _ensureFilterEffect(e) {
    let t = this._filterHash[e];
    return t || (t = this._filterHash[e] = new Oe(), t.filters = [new L[e]()]), t;
  }
  _endAdvancedBlendMode(e) {
    this._isAdvanced = !1, this._renderableList = null, this._renderer.renderPipes.batch.break(e), e.add({
      renderPipeId: "filter",
      action: "popFilter",
      canBundle: !1
    });
  }
  /**
   * called when the instruction build process is starting this will reset internally to the default blend mode
   * @internal
   */
  buildStart() {
    this._isAdvanced = !1;
  }
  /**
   * called when the instruction build process is finished, ensuring that if there is an advanced blend mode
   * active, we add the final render instructions added to the instruction set
   * @param instructionSet - The instruction set we are adding to
   * @internal
   */
  buildEnd(e) {
    this._isAdvanced && this._endAdvancedBlendMode(e);
  }
  /** @internal */
  destroy() {
    this._renderer = null, this._renderableList = null;
    for (const e in this._filterHash)
      this._filterHash[e].destroy();
    this._filterHash = null;
  }
}
ht.extension = {
  type: [
    c.WebGLPipes,
    c.WebGPUPipes,
    c.CanvasPipes
  ],
  name: "blendMode"
};
function ne(n, e) {
  e || (e = 0);
  for (let t = e; t < n.length && n[t]; t++)
    n[t] = null;
}
const Ur = new K(), ze = $e | je | Ne;
function dt(n, e = !1) {
  Ir(n);
  const t = n.childrenToUpdate, r = n.updateTick++;
  for (const s in t) {
    const i = Number(s), a = t[s], o = a.list, l = a.index;
    for (let h = 0; h < l; h++) {
      const u = o[h];
      u.parentRenderGroup === n && u.relativeRenderGroupDepth === i && ft(u, r, 0);
    }
    ne(o, l), a.index = 0;
  }
  if (e)
    for (let s = 0; s < n.renderGroupChildren.length; s++)
      dt(n.renderGroupChildren[s], e);
}
function Ir(n) {
  const e = n.root;
  let t;
  if (n.renderGroupParent) {
    const r = n.renderGroupParent;
    n.worldTransform.appendFrom(
      e.relativeGroupTransform,
      r.worldTransform
    ), n.worldColor = We(
      e.groupColor,
      r.worldColor
    ), t = e.groupAlpha * r.worldAlpha;
  } else
    n.worldTransform.copyFrom(e.localTransform), n.worldColor = e.localColor, t = e.localAlpha;
  t = t < 0 ? 0 : t > 1 ? 1 : t, n.worldAlpha = t, n.worldColorAlpha = n.worldColor + ((t * 255 | 0) << 24);
}
function ft(n, e, t) {
  if (e === n.updateTick) return;
  n.updateTick = e, n.didChange = !1;
  const r = n.localTransform;
  n.updateLocalTransform();
  const s = n.parent;
  if (s && !s.renderGroup ? (t |= n._updateFlags, n.relativeGroupTransform.appendFrom(
    r,
    s.relativeGroupTransform
  ), t & ze && Fe(n, s, t)) : (t = n._updateFlags, n.relativeGroupTransform.copyFrom(r), t & ze && Fe(n, Ur, t)), !n.renderGroup) {
    const i = n.children, a = i.length;
    for (let h = 0; h < a; h++)
      ft(i[h], e, t);
    const o = n.parentRenderGroup, l = n;
    l.renderPipeId && !o.structureDidChange && o.updateRenderable(l);
  }
}
function Fe(n, e, t) {
  if (t & je) {
    n.groupColor = We(
      n.localColor,
      e.groupColor
    );
    let r = n.localAlpha * e.groupAlpha;
    r = r < 0 ? 0 : r > 1 ? 1 : r, n.groupAlpha = r, n.groupColorAlpha = n.groupColor + ((r * 255 | 0) << 24);
  }
  t & Ne && (n.groupBlendMode = n.localBlendMode === "inherit" ? e.groupBlendMode : n.localBlendMode), t & $e && (n.globalDisplayStatus = n.localDisplayStatus & e.globalDisplayStatus), n._updateFlags = 0;
}
function Dr(n, e) {
  const { list: t } = n.childrenRenderablesToUpdate;
  let r = !1;
  for (let s = 0; s < n.childrenRenderablesToUpdate.index; s++) {
    const i = t[s];
    if (r = e[i.renderPipeId].validateRenderable(i), r)
      break;
  }
  return n.structureDidChange = r, r;
}
const Er = new R();
class pt {
  constructor(e) {
    this._renderer = e;
  }
  render({ container: e, transform: t }) {
    const r = e.parent, s = e.renderGroup.renderGroupParent;
    e.parent = null, e.renderGroup.renderGroupParent = null;
    const i = this._renderer, a = Er;
    t && (a.copyFrom(e.renderGroup.localTransform), e.renderGroup.localTransform.copyFrom(t));
    const o = i.renderPipes;
    this._updateCachedRenderGroups(e.renderGroup, null), this._updateRenderGroups(e.renderGroup), i.globalUniforms.start({
      worldTransformMatrix: t ? e.renderGroup.localTransform : e.renderGroup.worldTransform,
      worldColor: e.renderGroup.worldColorAlpha
    }), se(e.renderGroup, o), o.uniformBatch && o.uniformBatch.renderEnd(), t && e.renderGroup.localTransform.copyFrom(a), e.parent = r, e.renderGroup.renderGroupParent = s;
  }
  destroy() {
    this._renderer = null;
  }
  _updateCachedRenderGroups(e, t) {
    if (e._parentCacheAsTextureRenderGroup = t, e.isCachedAsTexture) {
      if (!e.textureNeedsUpdate) return;
      t = e;
    }
    for (let r = e.renderGroupChildren.length - 1; r >= 0; r--)
      this._updateCachedRenderGroups(e.renderGroupChildren[r], t);
    if (e.invalidateMatrices(), e.isCachedAsTexture) {
      if (e.textureNeedsUpdate) {
        const r = e.root.getLocalBounds(), s = this._renderer, i = e.textureOptions.resolution || s.view.resolution, a = e.textureOptions.antialias ?? s.view.antialias, o = e.textureOptions.scaleMode ?? "linear", l = e.texture;
        r.ceil(), e.texture && P.returnTexture(e.texture);
        const h = P.getOptimalTexture({
          width: r.width,
          height: r.height,
          resolution: i,
          antialias: a,
          scaleMode: o
        });
        e.texture = h, e._textureBounds || (e._textureBounds = new ae()), e._textureBounds.copyFrom(r), l !== e.texture && e.renderGroupParent && (e.renderGroupParent.structureDidChange = !0);
      }
    } else e.texture && (P.returnTexture(e.texture), e.texture = null);
  }
  _updateRenderGroups(e) {
    const t = this._renderer, r = t.renderPipes;
    if (e.runOnRender(t), e.instructionSet.renderPipes = r, e.structureDidChange ? ne(e.childrenRenderablesToUpdate.list, 0) : Dr(e, r), dt(e), e.structureDidChange ? (e.structureDidChange = !1, this._buildInstructions(e, t)) : this._updateRenderables(e), e.childrenRenderablesToUpdate.index = 0, t.renderPipes.batch.upload(e.instructionSet), !(e.isCachedAsTexture && !e.textureNeedsUpdate))
      for (let s = 0; s < e.renderGroupChildren.length; s++)
        this._updateRenderGroups(e.renderGroupChildren[s]);
  }
  _updateRenderables(e) {
    const { list: t, index: r } = e.childrenRenderablesToUpdate;
    for (let s = 0; s < r; s++) {
      const i = t[s];
      i.didViewUpdate && e.updateRenderable(i);
    }
    ne(t, r);
  }
  _buildInstructions(e, t) {
    const r = e.root, s = e.instructionSet;
    s.reset();
    const i = t.renderPipes ? t : t.batch.renderer, a = i.renderPipes;
    a.batch.buildStart(s), a.blendMode.buildStart(), a.colorMask.buildStart(), r.sortableChildren && r.sortChildren(), r.collectRenderablesWithEffects(s, i, null), a.batch.buildEnd(s), a.blendMode.buildEnd(s);
  }
}
pt.extension = {
  type: [
    c.WebGLSystem,
    c.WebGPUSystem,
    c.CanvasSystem
  ],
  name: "renderGroup"
};
const ce = class mt {
  constructor() {
    this.clearBeforeRender = !0, this._backgroundColor = new te(0), this.color = this._backgroundColor, this.alpha = 1;
  }
  /**
   * initiates the background system
   * @param options - the options for the background colors
   */
  init(e) {
    e = { ...mt.defaultOptions, ...e }, this.clearBeforeRender = e.clearBeforeRender, this.color = e.background || e.backgroundColor || this._backgroundColor, this.alpha = e.backgroundAlpha, this._backgroundColor.setAlpha(e.backgroundAlpha);
  }
  /** The background color to fill if not transparent */
  get color() {
    return this._backgroundColor;
  }
  set color(e) {
    te.shared.setValue(e).alpha < 1 && this._backgroundColor.alpha === 1 && A(
      "Cannot set a transparent background on an opaque canvas. To enable transparency, set backgroundAlpha < 1 when initializing your Application."
    ), this._backgroundColor.setValue(e);
  }
  /** The background color alpha. Setting this to 0 will make the canvas transparent. */
  get alpha() {
    return this._backgroundColor.alpha;
  }
  set alpha(e) {
    this._backgroundColor.setAlpha(e);
  }
  /** The background color as an [R, G, B, A] array. */
  get colorRgba() {
    return this._backgroundColor.toArray();
  }
  /**
   * destroys the background system
   * @internal
   */
  destroy() {
  }
};
ce.extension = {
  type: [
    c.WebGLSystem,
    c.WebGPUSystem,
    c.CanvasSystem
  ],
  name: "background",
  priority: 0
};
ce.defaultOptions = {
  /**
   * {@link WebGLOptions.backgroundAlpha}
   * @default 1
   */
  backgroundAlpha: 1,
  /**
   * {@link WebGLOptions.backgroundColor}
   * @default 0x000000
   */
  backgroundColor: 0,
  /**
   * {@link WebGLOptions.clearBeforeRender}
   * @default true
   */
  clearBeforeRender: !0
};
let zr = ce;
const ee = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp"
}, he = class gt {
  /** @param renderer - The renderer this System works for. */
  constructor(e) {
    this._renderer = e;
  }
  _normalizeOptions(e, t = {}) {
    return e instanceof K || e instanceof C ? {
      target: e,
      ...t
    } : {
      ...t,
      ...e
    };
  }
  /**
   * Creates an IImage from a display object or texture.
   * @param options - Options for creating the image, or the target to extract
   * @returns Promise that resolves with the generated IImage
   * @example
   * ```ts
   * // Basic usage with a sprite
   * const sprite = new Sprite(texture);
   * const image = await renderer.extract.image(sprite);
   * document.body.appendChild(image);
   *
   * // Advanced usage with options
   * const image = await renderer.extract.image({
   *     target: container,
   *     format: 'webp',
   *     quality: 0.8,
   *     frame: new Rectangle(0, 0, 100, 100),
   *     resolution: 2,
   *     clearColor: '#ff0000',
   *     antialias: true
   * });
   *
   * // Extract directly from a texture
   * const texture = Texture.from('myTexture.png');
   * const image = await renderer.extract.image(texture);
   * ```
   * @see {@link ExtractImageOptions} For detailed options
   * @see {@link ExtractSystem.base64} For base64 string output
   * @see {@link ExtractSystem.canvas} For canvas output
   * @see {@link ImageLike} For the image interface
   * @category rendering
   */
  async image(e) {
    const t = oe.get().createImage();
    return t.src = await this.base64(e), t;
  }
  /**
   * Converts the target into a base64 encoded string.
   *
   * This method works by first creating
   * a canvas using `Extract.canvas` and then converting it to a base64 string.
   * @param options - The options for creating the base64 string, or the target to extract
   * @returns Promise that resolves with the base64 encoded string
   * @example
   * ```ts
   * // Basic usage with a sprite
   * const sprite = new Sprite(texture);
   * const base64 = await renderer.extract.base64(sprite);
   * console.log(base64); // data:image/png;base64,...
   *
   * // Advanced usage with options
   * const base64 = await renderer.extract.base64({
   *     target: container,
   *     format: 'webp',
   *     quality: 0.8,
   *     frame: new Rectangle(0, 0, 100, 100),
   *     resolution: 2
   * });
   * ```
   * @throws Will throw an error if the platform doesn't support any of:
   * - ICanvas.toDataURL
   * - ICanvas.toBlob
   * - ICanvas.convertToBlob
   * @see {@link ExtractImageOptions} For detailed options
   * @see {@link ExtractSystem.canvas} For canvas output
   * @see {@link ExtractSystem.image} For HTMLImage output
   * @category rendering
   */
  async base64(e) {
    e = this._normalizeOptions(
      e,
      gt.defaultImageOptions
    );
    const { format: t, quality: r } = e, s = this.canvas(e);
    if (s.toBlob !== void 0)
      return new Promise((i, a) => {
        s.toBlob((o) => {
          if (!o) {
            a(new Error("ICanvas.toBlob failed!"));
            return;
          }
          const l = new FileReader();
          l.onload = () => i(l.result), l.onerror = a, l.readAsDataURL(o);
        }, ee[t], r);
      });
    if (s.toDataURL !== void 0)
      return s.toDataURL(ee[t], r);
    if (s.convertToBlob !== void 0) {
      const i = await s.convertToBlob({ type: ee[t], quality: r });
      return new Promise((a, o) => {
        const l = new FileReader();
        l.onload = () => a(l.result), l.onerror = o, l.readAsDataURL(i);
      });
    }
    throw new Error("Extract.base64() requires ICanvas.toDataURL, ICanvas.toBlob, or ICanvas.convertToBlob to be implemented");
  }
  /**
   * Creates a Canvas element, renders the target to it and returns it.
   * This method is useful for creating static images or when you need direct canvas access.
   * @param options - The options for creating the canvas, or the target to extract
   * @returns A Canvas element with the texture rendered on
   * @example
   * ```ts
   * // Basic canvas extraction from a sprite
   * const sprite = new Sprite(texture);
   * const canvas = renderer.extract.canvas(sprite);
   * document.body.appendChild(canvas);
   *
   * // Extract with custom region
   * const canvas = renderer.extract.canvas({
   *     target: container,
   *     frame: new Rectangle(0, 0, 100, 100)
   * });
   *
   * // Extract with high resolution
   * const canvas = renderer.extract.canvas({
   *     target: sprite,
   *     resolution: 2,
   *     clearColor: '#ff0000'
   * });
   *
   * // Extract directly from a texture
   * const texture = Texture.from('myTexture.png');
   * const canvas = renderer.extract.canvas(texture);
   *
   * // Extract with anti-aliasing
   * const canvas = renderer.extract.canvas({
   *     target: graphics,
   *     antialias: true
   * });
   * ```
   * @see {@link ExtractOptions} For detailed options
   * @see {@link ExtractSystem.image} For HTMLImage output
   * @see {@link ExtractSystem.pixels} For raw pixel data
   * @category rendering
   */
  canvas(e) {
    e = this._normalizeOptions(e);
    const t = e.target, r = this._renderer;
    if (t instanceof C)
      return r.texture.generateCanvas(t);
    const s = r.textureGenerator.generateTexture(e), i = r.texture.generateCanvas(s);
    return s.destroy(!0), i;
  }
  /**
   * Returns a one-dimensional array containing the pixel data of the entire texture in RGBA order,
   * with integer values between 0 and 255 (inclusive).
   * > [!NOE] The returned array is a flat Uint8Array where every 4 values represent RGBA
   * @param options - The options for extracting the image, or the target to extract
   * @returns One-dimensional Uint8Array containing the pixel data in RGBA format
   * @example
   * ```ts
   * // Basic pixel extraction
   * const sprite = new Sprite(texture);
   * const pixels = renderer.extract.pixels(sprite);
   * console.log(pixels[0], pixels[1], pixels[2], pixels[3]); // R,G,B,A values
   *
   * // Extract with custom region
   * const pixels = renderer.extract.pixels({
   *     target: sprite,
   *     frame: new Rectangle(0, 0, 100, 100)
   * });
   *
   * // Extract with high resolution
   * const pixels = renderer.extract.pixels({
   *     target: sprite,
   *     resolution: 2
   * });
   * ```
   * @see {@link ExtractOptions} For detailed options
   * @see {@link ExtractSystem.canvas} For canvas output
   * @see {@link ExtractSystem.image} For image output
   * @category rendering
   */
  pixels(e) {
    e = this._normalizeOptions(e);
    const t = e.target, r = this._renderer, s = t instanceof C ? t : r.textureGenerator.generateTexture(e), i = r.texture.getPixels(s);
    return t instanceof K && s.destroy(!0), i;
  }
  /**
   * Creates a texture from a display object or existing texture.
   *
   * This is useful for creating
   * reusable textures from rendered content or making copies of existing textures.
   * > [!NOTE] The returned texture should be destroyed when no longer needed
   * @param options - The options for creating the texture, or the target to extract
   * @returns A new texture containing the extracted content
   * @example
   * ```ts
   * // Basic texture extraction from a sprite
   * const sprite = new Sprite(texture);
   * const extractedTexture = renderer.extract.texture(sprite);
   *
   * // Extract with custom region
   * const regionTexture = renderer.extract.texture({
   *     target: container,
   *     frame: new Rectangle(0, 0, 100, 100)
   * });
   *
   * // Extract with high resolution
   * const hiResTexture = renderer.extract.texture({
   *     target: sprite,
   *     resolution: 2,
   *     clearColor: '#ff0000'
   * });
   *
   * // Create a new sprite from extracted texture
   * const newSprite = new Sprite(
   *     renderer.extract.texture({
   *         target: graphics,
   *         antialias: true
   *     })
   * );
   *
   * // Clean up when done
   * extractedTexture.destroy(true);
   * ```
   * @see {@link ExtractOptions} For detailed options
   * @see {@link Texture} For texture management
   * @see {@link GenerateTextureSystem} For texture generation
   * @category rendering
   */
  texture(e) {
    return e = this._normalizeOptions(e), e.target instanceof C ? e.target : this._renderer.textureGenerator.generateTexture(e);
  }
  /**
   * Extracts and downloads content from the renderer as an image file.
   * This is a convenient way to save screenshots or export rendered content.
   * > [!NOTE] The download will use PNG format regardless of the filename extension
   * @param options - The options for downloading and extracting the image, or the target to extract
   * @example
   * ```ts
   * // Basic download with default filename
   * const sprite = new Sprite(texture);
   * renderer.extract.download(sprite); // Downloads as 'image.png'
   *
   * // Download with custom filename
   * renderer.extract.download({
   *     target: sprite,
   *     filename: 'screenshot.png'
   * });
   *
   * // Download with custom region
   * renderer.extract.download({
   *     target: container,
   *     filename: 'region.png',
   *     frame: new Rectangle(0, 0, 100, 100)
   * });
   *
   * // Download with high resolution and background
   * renderer.extract.download({
   *     target: stage,
   *     filename: 'hd-screenshot.png',
   *     resolution: 2,
   *     clearColor: '#ff0000'
   * });
   *
   * // Download with anti-aliasing
   * renderer.extract.download({
   *     target: graphics,
   *     filename: 'smooth.png',
   *     antialias: true
   * });
   * ```
   * @see {@link ExtractDownloadOptions} For detailed options
   * @see {@link ExtractSystem.image} For creating images without download
   * @see {@link ExtractSystem.canvas} For canvas output
   * @category rendering
   */
  download(e) {
    e = this._normalizeOptions(e);
    const t = this.canvas(e), r = document.createElement("a");
    r.download = e.filename ?? "image.png", r.href = t.toDataURL("image/png"), document.body.appendChild(r), r.click(), document.body.removeChild(r);
  }
  /**
   * Logs the target to the console as an image. This is a useful way to debug what's happening in the renderer.
   * The image will be displayed in the browser's console using CSS background images.
   * @param options - The options for logging the image, or the target to log
   * @param options.width - The width of the logged image preview in the console (in pixels)
   * @example
   * ```ts
   * // Basic usage
   * const sprite = new Sprite(texture);
   * renderer.extract.log(sprite);
   * ```
   * @see {@link ExtractSystem.canvas} For getting raw canvas output
   * @see {@link ExtractSystem.pixels} For raw pixel data
   * @category rendering
   * @advanced
   */
  log(e) {
    const t = e.width ?? 200;
    e = this._normalizeOptions(e);
    const r = this.canvas(e), s = r.toDataURL();
    console.log(`[Pixi Texture] ${r.width}px ${r.height}px`);
    const i = [
      "font-size: 1px;",
      `padding: ${t}px 300px;`,
      `background: url(${s}) no-repeat;`,
      "background-size: contain;"
    ].join(" ");
    console.log("%c ", i);
  }
  destroy() {
    this._renderer = null;
  }
};
he.extension = {
  type: [
    c.WebGLSystem,
    c.WebGPUSystem,
    c.CanvasSystem
  ],
  name: "extract"
};
he.defaultImageOptions = {
  format: "png",
  quality: 1
};
let Fr = he;
class de extends C {
  /**
   * Creates a RenderTexture. Pass `dynamic: true` in options to allow resizing after creation.
   * @param options - Options for the RenderTexture, including width, height, textureOptions, and dynamic.
   * @returns A new RenderTexture instance.
   * @example
   * const textureOptions = { defaultAnchor: { x: 0.5, y: 0.5 } };
   * const rt = RenderTexture.create({ width: 100, height: 100, dynamic: true, textureOptions });
   * rt.resize(500, 500);
   */
  static create(e) {
    const { dynamic: t, textureOptions: r, ...s } = e;
    return new de({
      ...r,
      source: new F(s),
      dynamic: t ?? !1
    });
  }
  /**
   * Resizes the render texture.
   * @param width - The new width of the render texture.
   * @param height - The new height of the render texture.
   * @param resolution - The new resolution of the render texture.
   * @returns This texture.
   */
  resize(e, t, r) {
    return this.source.resize(e, t, r), this;
  }
}
const Hr = new H(), Vr = new ae(), Lr = [0, 0, 0, 0];
class xt {
  constructor(e) {
    this._renderer = e;
  }
  /**
   * Creates a texture from a display object that can be used for creating sprites and other textures.
   * This is particularly useful for optimizing performance when a complex container needs to be reused.
   * @param options - Generate texture options or a container to convert to texture
   * @returns A new RenderTexture containing the rendered display object
   * @example
   * ```ts
   * // Basic usage with a container
   * const container = new Container();
   * container.addChild(
   *     new Graphics()
   *         .circle(0, 0, 50)
   *         .fill('red')
   * );
   *
   * const texture = renderer.textureGenerator.generateTexture(container);
   *
   * // Advanced usage with options
   * const texture = renderer.textureGenerator.generateTexture({
   *     target: container,
   *     frame: new Rectangle(0, 0, 100, 100), // Specific region
   *     resolution: 2,                        // High DPI
   *     clearColor: '#ff0000',               // Red background
   *     antialias: true                      // Smooth edges
   * });
   *
   * // Create a sprite from the generated texture
   * const sprite = new Sprite(texture);
   *
   * // Clean up when done
   * texture.destroy(true);
   * ```
   * @see {@link GenerateTextureOptions} For detailed texture generation options
   * @see {@link RenderTexture} For the type of texture created
   * @category rendering
   */
  generateTexture(e) {
    e instanceof K && (e = {
      target: e,
      frame: void 0,
      textureSourceOptions: {},
      resolution: void 0
    });
    const t = e.resolution || this._renderer.resolution, r = e.antialias || this._renderer.view.antialias, s = e.target;
    let i = e.clearColor;
    i ? i = Array.isArray(i) && i.length === 4 ? i : te.shared.setValue(i).toArray() : i = Lr;
    const a = e.frame?.copyTo(Hr) || Pt(s, Vr).rectangle, o = e.defaultAnchor && {
      defaultAnchor: e.defaultAnchor
    };
    a.width = Math.max(a.width, 1 / t) | 0, a.height = Math.max(a.height, 1 / t) | 0;
    const l = de.create({
      ...e.textureSourceOptions,
      width: a.width,
      height: a.height,
      resolution: t,
      antialias: r,
      textureOptions: o
    }), h = R.shared.translate(-a.x, -a.y);
    return this._renderer.render({
      container: s,
      transform: h,
      target: l,
      clearColor: i
    }), l.source.updateMipmaps(), l;
  }
  destroy() {
    this._renderer = null;
  }
}
xt.extension = {
  type: [
    c.WebGLSystem,
    c.WebGPUSystem,
    c.CanvasSystem
  ],
  name: "textureGenerator"
};
function Or(n) {
  let e = !1;
  for (const r in n)
    if (n[r] == null) {
      e = !0;
      break;
    }
  if (!e) return n;
  const t = /* @__PURE__ */ Object.create(null);
  for (const r in n) {
    const s = n[r];
    s && (t[r] = s);
  }
  return t;
}
function Wr(n) {
  let e = 0;
  for (let t = 0; t < n.length; t++)
    n[t] == null ? e++ : n[t - e] = n[t];
  return n.length -= e, n;
}
const fe = class _t {
  /**
   * Creates a new GCSystem instance.
   * @param renderer - The renderer this garbage collection system works for
   */
  constructor(e) {
    this._managedResources = [], this._managedResourceHashes = [], this._managedCollections = [], this._ready = !1, this._running = !1, this._renderer = e;
  }
  /**
   * Initializes the garbage collection system with the provided options.
   * @param options - Configuration options
   */
  init(e) {
    e = { ..._t.defaultOptions, ...e }, this.maxUnusedTime = e.gcMaxUnusedTime, this._frequency = e.gcFrequency, this.enabled = e.gcActive, this.now = performance.now();
  }
  /**
   * Gets whether the garbage collection system is currently enabled.
   * @returns True if GC is enabled, false otherwise
   */
  get enabled() {
    return !!this._handler;
  }
  /**
   * Enables or disables the garbage collection system.
   * When enabled, schedules periodic cleanup of resources.
   * When disabled, cancels all scheduled cleanups.
   */
  set enabled(e) {
    this.enabled !== e && (e ? (this._handler = this._renderer.scheduler.repeat(
      () => {
        this._ready = !0;
      },
      this._frequency,
      !1
    ), this._collectionsHandler = this._renderer.scheduler.repeat(
      () => {
        for (const t of this._managedCollections) {
          const { context: r, collection: s, type: i } = t;
          i === "hash" ? r[s] = Or(r[s]) : r[s] = Wr(r[s]);
        }
      },
      this._frequency
    )) : (this._renderer.scheduler.cancel(this._handler), this._renderer.scheduler.cancel(this._collectionsHandler), this._handler = 0, this._collectionsHandler = 0));
  }
  /**
   * Called before rendering. Updates the current timestamp.
   * @param options - The render options
   * @param options.container - The container to render
   */
  prerender({ container: e }) {
    this.now = performance.now(), e.renderGroup.gcTick = this._renderer.tick++, this._updateInstructionGCTick(e.renderGroup, e.renderGroup.gcTick);
  }
  /** Performs garbage collection after rendering. */
  postrender() {
    !this._ready || !this.enabled || (this.run(), this._ready = !1);
  }
  /**
   * Updates the GC tick counter for a render group and its children.
   * @param renderGroup - The render group to update
   * @param gcTick - The new tick value
   */
  _updateInstructionGCTick(e, t) {
    e.instructionSet.gcTick = t, e.gcTick = t;
    for (const r of e.renderGroupChildren)
      this._updateInstructionGCTick(r, t);
  }
  /**
   * Registers a collection for garbage collection tracking.
   * @param context - The object containing the collection
   * @param collection - The property name on context that holds the collection
   * @param type - The type of collection to track ('hash' or 'array')
   */
  addCollection(e, t, r) {
    this._managedCollections.push({
      context: e,
      collection: t,
      type: r
    });
  }
  /**
   * Registers a resource for garbage collection tracking.
   * @param resource - The resource to track
   * @param type - The type of resource to track
   */
  addResource(e, t) {
    if (e._gcLastUsed !== -1) {
      e._gcLastUsed = this.now, e._onTouch?.(this.now);
      return;
    }
    const r = this._managedResources.length;
    e._gcData = {
      index: r,
      type: t
    }, e._gcLastUsed = this.now, e._onTouch?.(this.now), e.once("unload", this.removeResource, this), this._managedResources.push(e);
  }
  /**
   * Removes a resource from garbage collection tracking.
   * Call this when manually destroying a resource.
   * @param resource - The resource to stop tracking
   */
  removeResource(e) {
    const t = e._gcData;
    if (!t) return;
    const r = t.index, s = this._managedResources.length - 1;
    if (this._running)
      this._managedResources[r] = null;
    else {
      if (r !== s) {
        const i = this._managedResources[s];
        this._managedResources[r] = i, i._gcData.index = r;
      }
      this._managedResources.length--;
    }
    e._gcData = null, e._gcLastUsed = -1;
  }
  /**
   * Registers a hash-based resource collection for garbage collection tracking.
   * Resources in the hash will be automatically tracked and cleaned up when unused.
   * @param context - The object containing the hash property
   * @param hash - The property name on context that holds the resource hash
   * @param type - The type of resources in the hash ('resource' or 'renderable')
   * @param priority - Processing priority (lower values are processed first)
   */
  addResourceHash(e, t, r, s = 0) {
    this._managedResourceHashes.push({
      context: e,
      hash: t,
      type: r,
      priority: s
    }), this._managedResourceHashes.sort((i, a) => i.priority - a.priority);
  }
  /**
   * Performs garbage collection by cleaning up unused resources.
   * Removes resources that haven't been used for longer than maxUnusedTime.
   */
  run() {
    if (this._running) return;
    const e = performance.now(), t = this._managedResourceHashes, r = this._managedResources;
    this._running = !0;
    try {
      for (const i of t)
        this.runOnHash(i, e);
      const s = r.length;
      for (let i = 0; i < s; i++) {
        const a = r[i];
        a && this.runOnResource(a, e);
      }
    } finally {
      let s = 0;
      for (let i = 0; i < r.length; i++) {
        const a = r[i];
        a && (s !== i && (r[s] = a, a._gcData.index = s), s++);
      }
      r.length = s, this._running = !1;
    }
  }
  updateRenderableGCTick(e, t) {
    const r = e.renderGroup ?? e.parentRenderGroup, s = r?.instructionSet?.gcTick ?? -1;
    (r?.gcTick ?? 0) === s && (e._gcLastUsed = t, e._onTouch?.(t));
  }
  runOnResource(e, t) {
    e._gcData.type === "renderable" && this.updateRenderableGCTick(e, t), !(t - e._gcLastUsed < this.maxUnusedTime || !e.autoGarbageCollect) && (e.off("unload", this.removeResource, this), e.unload(), this.removeResource(e));
  }
  /**
   * Creates a clone of the hash, copying all non-null entries up to (but not including) the stop key.
   * @param hashValue - The original hash to clone from
   * @param stopKey - The key to stop at (exclusive)
   * @returns A new hash object with copied entries
   */
  _createHashClone(e, t) {
    const r = /* @__PURE__ */ Object.create(null);
    for (const s in e) {
      if (s === t) break;
      e[s] !== null && (r[s] = e[s]);
    }
    return r;
  }
  runOnHash(e, t) {
    const { context: r, hash: s, type: i } = e, a = r[s];
    let o = null, l = 0;
    for (const h in a) {
      const u = a[h];
      if (u === null) {
        l++, l === 1e4 && !o && (o = this._createHashClone(a, h));
        continue;
      }
      if (u._gcLastUsed === -1) {
        u._gcLastUsed = t, u._onTouch?.(t), o && (o[h] = u);
        continue;
      }
      if (i === "renderable" && this.updateRenderableGCTick(u, t), !(t - u._gcLastUsed < this.maxUnusedTime) && u.autoGarbageCollect) {
        if (i === "renderable") {
          const f = u, p = f.renderGroup ?? f.parentRenderGroup;
          p && (p.structureDidChange = !0);
        }
        u.unload(), u._gcData = null, u._gcLastUsed = -1, o || (l + 1 !== 1e4 ? (a[h] = null, l++) : o = this._createHashClone(a, h));
      } else o && (o[h] = u);
    }
    o && (r[s] = o);
  }
  /** Cleans up the garbage collection system. Disables GC and removes all tracked resources. */
  destroy() {
    this.enabled = !1, this._managedResources.forEach((e) => {
      e?.off("unload", this.removeResource, this);
    }), this._managedResources.length = 0, this._managedResourceHashes.length = 0, this._managedCollections.length = 0, this._renderer = null;
  }
};
fe.extension = {
  type: [
    c.WebGLSystem,
    c.WebGPUSystem,
    c.CanvasSystem
  ],
  name: "gc",
  priority: 0
};
fe.defaultOptions = {
  /** Enable/disable the garbage collector */
  gcActive: !0,
  /** Time in ms before an unused resource is collected (default 1 minute) */
  gcMaxUnusedTime: 6e4,
  /** How often to run garbage collection in ms (default 30 seconds) */
  gcFrequency: 3e4
};
let $r = fe;
class bt {
  constructor(e) {
    this._stackIndex = 0, this._globalUniformDataStack = [], this._uniformsPool = [], this._activeUniforms = [], this._bindGroupPool = [], this._activeBindGroups = [], this._renderer = e;
  }
  reset() {
    this._stackIndex = 0;
    for (let e = 0; e < this._activeUniforms.length; e++)
      this._uniformsPool.push(this._activeUniforms[e]);
    for (let e = 0; e < this._activeBindGroups.length; e++)
      this._bindGroupPool.push(this._activeBindGroups[e]);
    this._activeUniforms.length = 0, this._activeBindGroups.length = 0;
  }
  start(e) {
    this.reset(), this.push(e);
  }
  bind({
    size: e,
    projectionMatrix: t,
    worldTransformMatrix: r,
    worldColor: s,
    offset: i
  }) {
    const a = this._renderer.renderTarget.renderTarget, o = this._stackIndex ? this._globalUniformDataStack[this._stackIndex - 1] : {
      worldTransformMatrix: new R(),
      worldColor: 4294967295,
      offset: new Gt()
    }, l = {
      projectionMatrix: t || this._renderer.renderTarget.projectionMatrix,
      resolution: e || a.size,
      worldTransformMatrix: r || o.worldTransformMatrix,
      worldColor: s || o.worldColor,
      offset: i || o.offset,
      bindGroup: null
    }, h = this._uniformsPool.pop() || this._createUniforms();
    this._activeUniforms.push(h);
    const u = h.uniforms;
    u.uProjectionMatrix = l.projectionMatrix, u.uResolution = l.resolution, u.uWorldTransformMatrix.copyFrom(l.worldTransformMatrix), u.uWorldTransformMatrix.tx -= l.offset.x, u.uWorldTransformMatrix.ty -= l.offset.y, Ar(
      l.worldColor,
      u.uWorldColorAlpha,
      0
    ), h.update();
    let m;
    this._renderer.renderPipes.uniformBatch ? m = this._renderer.renderPipes.uniformBatch.getUniformBindGroup(h, !1) : (m = this._bindGroupPool.pop() || new Wt(), this._activeBindGroups.push(m), m.setResource(h, 0)), l.bindGroup = m, this._currentGlobalUniformData = l;
  }
  push(e) {
    this.bind(e), this._globalUniformDataStack[this._stackIndex++] = this._currentGlobalUniformData;
  }
  pop() {
    this._currentGlobalUniformData = this._globalUniformDataStack[--this._stackIndex - 1], this._renderer.type === Q.WEBGL && this._currentGlobalUniformData.bindGroup.resources[0].update();
  }
  get bindGroup() {
    return this._currentGlobalUniformData.bindGroup;
  }
  get globalUniformData() {
    return this._currentGlobalUniformData;
  }
  get uniformGroup() {
    return this._currentGlobalUniformData.bindGroup.resources[0];
  }
  _createUniforms() {
    return new le({
      uProjectionMatrix: { value: new R(), type: "mat3x3<f32>" },
      uWorldTransformMatrix: { value: new R(), type: "mat3x3<f32>" },
      // TODO - someone smart - set this to be a unorm8x4 rather than a vec4<f32>
      uWorldColorAlpha: { value: new Float32Array(4), type: "vec4<f32>" },
      uResolution: { value: [0, 0], type: "vec2<f32>" }
    }, {
      isStatic: !0
    });
  }
  destroy() {
    this._renderer = null, this._globalUniformDataStack.length = 0, this._uniformsPool.length = 0, this._activeUniforms.length = 0, this._bindGroupPool.length = 0, this._activeBindGroups.length = 0, this._currentGlobalUniformData = null;
  }
}
bt.extension = {
  type: [
    c.WebGLSystem,
    c.WebGPUSystem,
    c.CanvasSystem
  ],
  name: "globalUniforms"
};
let jr = 1;
class vt {
  constructor() {
    this._tasks = [], this._offset = 0;
  }
  /** Initializes the scheduler system and starts the ticker. */
  init() {
    be.system.add(this._update, this);
  }
  /**
   * Schedules a repeating task.
   * @param func - The function to execute.
   * @param duration - The interval duration in milliseconds.
   * @param useOffset - this will spread out tasks so that they do not all run at the same time
   * @returns The unique identifier for the scheduled task.
   */
  repeat(e, t, r = !0) {
    const s = jr++;
    let i = 0;
    return r && (this._offset += 1e3, i = this._offset), this._tasks.push({
      func: e,
      duration: t,
      start: performance.now(),
      offset: i,
      last: performance.now(),
      repeat: !0,
      id: s
    }), s;
  }
  /**
   * Cancels a scheduled task.
   * @param id - The unique identifier of the task to cancel.
   */
  cancel(e) {
    for (let t = 0; t < this._tasks.length; t++)
      if (this._tasks[t].id === e) {
        this._tasks.splice(t, 1);
        return;
      }
  }
  /**
   * Updates and executes the scheduled tasks.
   * @private
   */
  _update() {
    const e = performance.now();
    for (let t = 0; t < this._tasks.length; t++) {
      const r = this._tasks[t];
      if (e - r.offset - r.last >= r.duration) {
        const s = e - r.start;
        r.func(s), r.last = e;
      }
    }
  }
  /**
   * Destroys the scheduler system and removes all tasks.
   * @internal
   */
  destroy() {
    be.system.remove(this._update, this), this._tasks.length = 0;
  }
}
vt.extension = {
  type: [
    c.WebGLSystem,
    c.WebGPUSystem,
    c.CanvasSystem
  ],
  name: "scheduler",
  priority: 0
};
let He = !1;
function Nr(n) {
  if (!He) {
    if (oe.get().getNavigator().userAgent.toLowerCase().indexOf("chrome") > -1) {
      const e = [
        `%c  %c  %c  %c  %c PixiJS %c v${ve} (${n}) http://www.pixijs.com/

`,
        "background: #E72264; padding:5px 0;",
        "background: #6CA2EA; padding:5px 0;",
        "background: #B5D33D; padding:5px 0;",
        "background: #FED23F; padding:5px 0;",
        "color: #FFFFFF; background: #E72264; padding:5px 0;",
        "color: #E72264; background: #FFFFFF; padding:5px 0;"
      ];
      globalThis.console.log(...e);
    } else globalThis.console && globalThis.console.log(`PixiJS ${ve} - ${n} - http://www.pixijs.com/`);
    He = !0;
  }
}
class pe {
  constructor(e) {
    this._renderer = e;
  }
  /**
   * It all starts here! This initiates every system, passing in the options for any system by name.
   * @param options - the config for the renderer and all its systems
   */
  init(e) {
    if (e.hello) {
      let t = this._renderer.name;
      this._renderer.type === Q.WEBGL && (t += ` ${this._renderer.context.webGLVersion}`), Nr(t);
    }
  }
}
pe.extension = {
  type: [
    c.WebGLSystem,
    c.WebGPUSystem,
    c.CanvasSystem
  ],
  name: "hello",
  priority: -2
};
pe.defaultOptions = {
  /** {@link WebGLOptions.hello} */
  hello: !1
};
const me = class yt {
  /**
   * Creates a new RenderableGCSystem instance.
   * @param renderer - The renderer this garbage collection system works for
   */
  constructor(e) {
    this._renderer = e;
  }
  /**
   * Initializes the garbage collection system with the provided options.
   * @param options - Configuration options for the renderer
   */
  init(e) {
    e = { ...yt.defaultOptions, ...e }, this.maxUnusedTime = e.renderableGCMaxUnusedTime;
  }
  /**
   * Gets whether the garbage collection system is currently enabled.
   * @returns True if GC is enabled, false otherwise
   */
  get enabled() {
    return v("8.15.0", "RenderableGCSystem.enabled is deprecated, please use the GCSystem.enabled instead."), this._renderer.gc.enabled;
  }
  /**
   * Enables or disables the garbage collection system.
   * When enabled, schedules periodic cleanup of resources.
   * When disabled, cancels all scheduled cleanups.
   */
  set enabled(e) {
    v("8.15.0", "RenderableGCSystem.enabled is deprecated, please use the GCSystem.enabled instead."), this._renderer.gc.enabled = e;
  }
  /**
   * Adds a hash table to be managed by the garbage collector.
   * @param context - The object containing the hash table
   * @param hash - The property name of the hash table
   */
  addManagedHash(e, t) {
    v("8.15.0", "RenderableGCSystem.addManagedHash is deprecated, please use the GCSystem.addCollection instead."), this._renderer.gc.addCollection(e, t, "hash");
  }
  /**
   * Adds an array to be managed by the garbage collector.
   * @param context - The object containing the array
   * @param hash - The property name of the array
   */
  addManagedArray(e, t) {
    v("8.15.0", "RenderableGCSystem.addManagedArray is deprecated, please use the GCSystem.addCollection instead."), this._renderer.gc.addCollection(e, t, "array");
  }
  /**
   * Starts tracking a renderable for garbage collection.
   * @param _renderable - The renderable to track
   * @deprecated since 8.15.0
   */
  addRenderable(e) {
    v("8.15.0", "RenderableGCSystem.addRenderable is deprecated, please use the GCSystem instead."), this._renderer.gc.addResource(e, "renderable");
  }
  /**
   * Performs garbage collection by cleaning up unused renderables.
   * Removes renderables that haven't been used for longer than maxUnusedTime.
   */
  run() {
    v("8.15.0", "RenderableGCSystem.run is deprecated, please use the GCSystem instead."), this._renderer.gc.run();
  }
  /** Cleans up the garbage collection system. Disables GC and removes all tracked resources. */
  destroy() {
    this._renderer = null;
  }
};
me.extension = {
  type: [
    c.WebGLSystem,
    c.WebGPUSystem,
    c.CanvasSystem
  ],
  name: "renderableGC",
  priority: 0
};
me.defaultOptions = {
  /** Enable/disable the garbage collector */
  renderableGCActive: !0,
  /** Time in ms before an unused resource is collected (default 1 minute) */
  renderableGCMaxUnusedTime: 6e4,
  /** How often to run garbage collection in ms (default 30 seconds) */
  renderableGCFrequency: 3e4
};
let Yr = me;
const ge = class j {
  /**
   * Frame count since started.
   * @readonly
   * @deprecated since 8.15.0
   */
  get count() {
    return this._renderer.tick;
  }
  /**
   * Frame count since last garbage collection.
   * @readonly
   * @deprecated since 8.15.0
   */
  get checkCount() {
    return this._checkCount;
  }
  set checkCount(e) {
    v("8.15.0", "TextureGCSystem.run is deprecated, please use the GCSystem instead."), this._checkCount = e;
  }
  /**
   * Maximum idle frames before a texture is destroyed by garbage collection.
   * @see TextureGCSystem.defaultMaxIdle
   * @deprecated since 8.15.0
   */
  get maxIdle() {
    return this._renderer.gc.maxUnusedTime / 1e3 * 60;
  }
  set maxIdle(e) {
    v("8.15.0", "TextureGCSystem.run is deprecated, please use the GCSystem instead."), this._renderer.gc.maxUnusedTime = e / 60 * 1e3;
  }
  /**
   * Frames between two garbage collections.
   * @see TextureGCSystem.defaultCheckCountMax
   * @deprecated since 8.15.0
   */
  // eslint-disable-next-line dot-notation
  get checkCountMax() {
    return Math.floor(this._renderer.gc._frequency / 1e3);
  }
  set checkCountMax(e) {
    v("8.15.0", "TextureGCSystem.run is deprecated, please use the GCSystem instead.");
  }
  /**
   * Current garbage collection mode.
   * @see TextureGCSystem.defaultMode
   * @deprecated since 8.15.0
   */
  get active() {
    return this._renderer.gc.enabled;
  }
  set active(e) {
    v("8.15.0", "TextureGCSystem.run is deprecated, please use the GCSystem instead."), this._renderer.gc.enabled = e;
  }
  /** @param renderer - The renderer this System works for. */
  constructor(e) {
    this._renderer = e, this._checkCount = 0;
  }
  init(e) {
    e.textureGCActive !== j.defaultOptions.textureGCActive && (this.active = e.textureGCActive), e.textureGCMaxIdle !== j.defaultOptions.textureGCMaxIdle && (this.maxIdle = e.textureGCMaxIdle), e.textureGCCheckCountMax !== j.defaultOptions.textureGCCheckCountMax && (this.checkCountMax = e.textureGCCheckCountMax);
  }
  /**
   * Checks to see when the last time a texture was used.
   * If the texture has not been used for a specified amount of time, it will be removed from the GPU.
   * @deprecated since 8.15.0
   */
  run() {
    v("8.15.0", "TextureGCSystem.run is deprecated, please use the GCSystem instead."), this._renderer.gc.run();
  }
  destroy() {
    this._renderer = null;
  }
};
ge.extension = {
  type: [
    c.WebGLSystem,
    c.WebGPUSystem
  ],
  name: "textureGC"
};
ge.defaultOptions = {
  /**
   * If set to true, this will enable the garbage collector on the GPU.
   * @default true
   */
  textureGCActive: !0,
  /**
   * @deprecated since 8.3.0
   * @see {@link TextureGCSystemOptions.textureGCMaxIdle}
   */
  textureGCAMaxIdle: null,
  /**
   * The maximum idle frames before a texture is destroyed by garbage collection.
   * @default 60 * 60
   */
  textureGCMaxIdle: 3600,
  /**
   * Frames between two garbage collections.
   * @default 600
   */
  textureGCCheckCountMax: 600
};
let Kr = ge;
const St = class Tt extends Ut {
  /**
   * @param options - Options for creating a render target, or a WebGPU-flavored descriptor.
   */
  constructor(e = {}) {
    super(), this.uid = Ve("renderTarget"), this.colorAttachments = [], this.dirtyId = 0, this.isRoot = !1, this._size = new Float32Array(2), this._managedColorTextures = !1, this._depth = !1, this._stencil = !1, this._colorTextures = null;
    const t = "colorAttachments" in e ? e : this._normalizeOptions(e);
    if (this.isRoot = t.isRoot ?? !1, this.label = t.label, this.colorAttachments = t.colorAttachments, this.depthStencilAttachment = t.depthStencilAttachment, this.depthStencilAttachment) {
      const r = this.depthStencilAttachment.texture.format;
      this._depth || (this._depth = r.includes("depth")), this._stencil || (this._stencil = r.includes("stencil"));
    }
    if (this.colorAttachments.length === 0 && !this.depthStencilAttachment)
      throw new Error("[RenderTarget] no color textures or depth textures were provided. Provide a depthStencilTexture or set depth/stencil to true when using colorTextures: 0.");
    if (this.colorAttachments.length > 0) {
      const r = this.colorTexture;
      this.resize(r.width, r.height, r._resolution);
    }
    this.sizeSource && this.sizeSource.on("resize", this.onSourceResize, this);
  }
  _normalizeOptions(e) {
    const t = { ...Tt.defaultOptions, ...e }, r = [];
    let s;
    if (typeof t.colorTextures == "number") {
      if (t.colorTextures > 0) {
        this._managedColorTextures = !0;
        for (let a = 0; a < t.colorTextures; a++)
          r.push({
            texture: new F({
              width: t.width,
              height: t.height,
              resolution: t.resolution,
              antialias: t.antialias
            }),
            loadOp: "clear",
            storeOp: "store"
          });
      }
    } else
      t.colorTextures.forEach((a) => {
        r.push({
          texture: a.source,
          loadOp: "clear",
          storeOp: "store"
        });
      });
    const i = t.depthStencilTexture === !0;
    if (this._depth = !!(t.depth || i), this._stencil = !!(t.stencil || i), t.depthStencilTexture instanceof C || t.depthStencilTexture instanceof F) {
      if (t.isRoot)
        throw new Error("[RenderTarget] cannot attach a depth-stencil texture to the screen — the canvas owns its own depth/stencil buffers. Render to a texture target instead.");
      s = {
        texture: t.depthStencilTexture.source
      };
    } else (i && !t.isRoot || (t.stencil || t.depth) && r.length === 0) && (s = this._createDepthStencilTexture(t.width, t.height, t.resolution));
    return {
      colorAttachments: r,
      depthStencilAttachment: s,
      isRoot: t.isRoot,
      label: t.label
    };
  }
  get size() {
    const e = this._size;
    return e[0] = this.pixelWidth, e[1] = this.pixelHeight, e;
  }
  get width() {
    return this.sizeSource.width;
  }
  get height() {
    return this.sizeSource.height;
  }
  get pixelWidth() {
    return this.sizeSource.pixelWidth;
  }
  get pixelHeight() {
    return this.sizeSource.pixelHeight;
  }
  get resolution() {
    return this.sizeSource._resolution;
  }
  /**
   * An array of textures that can be written to by the GPU - mostly this has one texture in Pixi, but you could
   * write to multiple if required! (eg deferred lighting).
   * This is a backwards-compatible getter that extracts the textures from `colorAttachments`.
   */
  get colorTextures() {
    return this._colorTextures || (this._colorTextures = this.colorAttachments.map((e) => e.texture)), this._colorTextures;
  }
  /** The stencil and depth buffer will write to this texture in WebGPU. */
  get depthStencilTexture() {
    return this.depthStencilAttachment?.texture ?? null;
  }
  /** Whether this target provides a depth buffer — requested via options or implied by its attachment's format. */
  get depth() {
    return this._depth;
  }
  /** Whether this target provides a stencil buffer — requested via options or implied by its attachment's format. */
  get stencil() {
    return this._stencil;
  }
  get colorTexture() {
    return this.colorAttachments[0]?.texture;
  }
  /**
   * The texture that drives size, resolution, and resize events.
   * For standard targets this is `colorAttachments[0].texture`;
   * for depth-only targets it is `depthStencilAttachment.texture`.
   */
  get sizeSource() {
    return this.colorAttachments[0]?.texture ?? this.depthStencilAttachment?.texture;
  }
  onSourceResize(e) {
    this.resize(e.width, e.height, e._resolution, !0);
  }
  /**
   * This will ensure a depthStencil texture is created for this render target.
   * Most likely called by the mask system to make sure we have stencil buffer added.
   * @internal
   */
  ensureDepthStencilTexture() {
    this._createDepthStencilTexture(this.sizeSource.width, this.sizeSource.height, this.sizeSource._resolution), this._depth = !0, this._stencil = !0;
  }
  resize(e, t, r = this.resolution, s = !1) {
    if (this.dirtyId++, this.colorAttachments.forEach((i, a) => {
      s && a === 0 || i.texture.resize(e, t, r);
    }), this.depthStencilAttachment) {
      if (s && this.colorAttachments.length === 0) return;
      this.depthStencilAttachment.texture.resize(e, t, r);
    }
  }
  destroy() {
    !this.colorAttachments && !this.depthStencilAttachment || (this.emit("destroy", this), this.sizeSource.off("resize", this.onSourceResize, this), this._managedColorTextures && this.colorAttachments.forEach((e) => {
      e.texture.destroy();
    }), this.depthStencilAttachment && (this.depthStencilAttachment.texture.destroy(), delete this.depthStencilAttachment), this.colorAttachments = null, this._colorTextures = null, this.removeAllListeners());
  }
  /**
   * The single recipe for internally-created depth-stencil textures.
   * @param width
   * @param height
   * @param resolution
   */
  _createDepthStencilTexture(e, t, r) {
    return this.depthStencilAttachment ?? (this.depthStencilAttachment = {
      texture: new F({
        width: e,
        height: t,
        resolution: r,
        format: "depth24plus-stencil8",
        autoGenerateMipmaps: !1,
        antialias: !1,
        mipLevelCount: 1
        // sampleCount: handled by the render target system..
      })
    }), this.depthStencilAttachment;
  }
};
St.defaultOptions = {
  /** the width of the RenderTarget */
  width: 0,
  /** the height of the RenderTarget */
  height: 0,
  /** the resolution of the RenderTarget */
  resolution: 1,
  /** an array of textures, or a number indicating how many color textures there should be */
  colorTextures: 1,
  /** should this render target have a stencil buffer? */
  stencil: !1,
  /** should this render target have a depth buffer? */
  depth: !1,
  /** should this render target be antialiased? */
  antialias: !1,
  // save on perf by default!
  /** is this a root element, true if this is gl context owners render target */
  isRoot: !1
};
let N = St;
const D = /* @__PURE__ */ new Map();
Le.register(D);
function Ct(n, e) {
  if (!D.has(n)) {
    const t = new C({
      source: new re({
        resource: n,
        ...e
      })
    }), r = () => {
      D.get(n) === t && D.delete(n);
    };
    t.once("destroy", r), t.source.once("destroy", r), D.set(n, t);
  }
  return D.get(n);
}
const xe = class kt {
  /**
   * Whether CSS dimensions of canvas view should be resized to screen dimensions automatically.
   * This is only supported for HTMLCanvasElement and will be ignored if the canvas is an OffscreenCanvas.
   * @type {boolean}
   */
  get autoDensity() {
    return this.texture.source.autoDensity;
  }
  set autoDensity(e) {
    this.texture.source.autoDensity = e;
  }
  /** The resolution / device pixel ratio of the renderer. */
  get resolution() {
    return this.texture.source._resolution;
  }
  set resolution(e) {
    this.texture.source.resize(
      this.texture.source.width,
      this.texture.source.height,
      e
    );
  }
  constructor(e) {
    this._renderer = e;
  }
  /**
   * initiates the view system
   * @param options - the options for the view
   */
  init(e) {
    e = {
      ...kt.defaultOptions,
      ...e
    }, e.view && (v(It, "ViewSystem.view has been renamed to ViewSystem.canvas"), e.canvas = e.view), this.screen = new H(0, 0, e.width, e.height), this.canvas = e.canvas || oe.get().createCanvas(), this.antialias = !!e.antialias;
    const { depth: t, ...r } = e;
    this.texture = Ct(this.canvas, r), this.renderTarget = new N({
      colorTextures: [this.texture],
      depth: !!t,
      isRoot: !0
    }), this.texture.source.transparent = e.backgroundAlpha < 1, this.texture.source.on("resize", this._updateScreenSize, this), this.resolution = e.resolution, this._updateScreenSize();
  }
  /**
   * Resizes the screen and canvas to the specified dimensions.
   * @param desiredScreenWidth - The new width of the screen.
   * @param desiredScreenHeight - The new height of the screen.
   * @param resolution
   */
  resize(e, t, r) {
    this.texture.source.resize(e, t, r), this.screen.width = this.texture.frame.width, this.screen.height = this.texture.frame.height;
  }
  /**
   * Destroys this System and optionally removes the canvas from the dom.
   * @param {options | false} options - The options for destroying the view, or "false".
   * @example
   * viewSystem.destroy();
   * viewSystem.destroy(true);
   * viewSystem.destroy({ removeView: true });
   */
  destroy(e = !1) {
    (typeof e == "boolean" ? e : e?.removeView) && this.canvas.parentNode && this.canvas.parentNode.removeChild(this.canvas), this.texture.source.off("resize", this._updateScreenSize, this), P.removeScreen(this._renderer.uid), Se.removeScreen(this._renderer.uid), this.texture.destroy();
  }
  /**
   * Tells the texture and canvas pools how big this renderer's screen is, in physical pixels, so they
   * can hand out screen sized resources instead of rounding every request up to a power of two.
   */
  _updateScreenSize() {
    const { pixelWidth: e, pixelHeight: t } = this.texture.source, r = this._renderer.uid;
    P.setScreenSize(r, e, t), Se.setScreenSize(r, e, t);
  }
};
xe.extension = {
  type: [
    c.WebGLSystem,
    c.WebGPUSystem,
    c.CanvasSystem
  ],
  name: "view",
  priority: 0
};
xe.defaultOptions = {
  /**
   * {@link WebGLOptions.width}
   * @default 800
   */
  width: 800,
  /**
   * {@link WebGLOptions.height}
   * @default 600
   */
  height: 600,
  /**
   * {@link WebGLOptions.autoDensity}
   * @default false
   */
  autoDensity: !1,
  /**
   * {@link WebGLOptions.antialias}
   * @default false
   */
  antialias: !1
};
let qr = xe;
const ts = [
  zr,
  bt,
  pe,
  qr,
  pt,
  $r,
  Kr,
  xt,
  Fr,
  Dt,
  Yr,
  vt
], rs = [
  ht,
  nt,
  ct,
  ut,
  it,
  ot,
  at,
  lt
];
function Qr(n, e, t, r, s, i) {
  const a = i ? 1 : -1;
  return n.identity(), n.a = 1 / r * 2, n.d = a * (1 / s * 2), n.tx = -1 - e * n.a, n.ty = -a - t * n.d, n;
}
function Xr(n) {
  if (n.colorAttachments.length === 0) return !1;
  const e = n.colorTexture.resource;
  return globalThis.HTMLCanvasElement && e instanceof HTMLCanvasElement && document.body.contains(e);
}
class ss {
  constructor(e) {
    this.rootViewPort = new H(), this.viewport = new H(), this.onRenderTargetChange = new Et("onRenderTargetChange"), this.projectionMatrix = new R(), this.defaultClearColor = [0, 0, 0, 0], this._renderSurfaceToRenderTargetHash = /* @__PURE__ */ new Map(), this._gpuRenderTargetHash = /* @__PURE__ */ Object.create(null), this._renderTargetStack = [], this._bindState = {
      target: null,
      frame: void 0,
      mipLevel: 0,
      layer: 0,
      flipY: !1
    }, this._bindFrame = new H(), this._renderer = e, e.gc.addCollection(this, "_gpuRenderTargetHash", "hash");
  }
  /** the current active render surface that the render target is created from */
  get renderSurface() {
    return this._bindState.target;
  }
  /** the current mip level being rendered to (for texture subresources) */
  get mipLevel() {
    return this._bindState.mipLevel;
  }
  /** the current array layer being rendered to (for array-backed targets) */
  get layer() {
    return this._bindState.layer;
  }
  /** called when dev wants to finish a render pass */
  finishRenderPass() {
    this.adaptor.finishRenderPass(this.renderTarget);
  }
  /**
   * called when the renderer starts to render a scene: resets the bind stack and binds the
   * root render surface
   * @param options - the {@link BindOptions} for the root binding
   */
  renderStart(e) {
    this._renderTargetStack.length = 0, this.push(e), this.rootViewPort.copyFrom(this.viewport), this.rootRenderTarget = this.renderTarget, this.renderingToScreen = Xr(this.rootRenderTarget), this.adaptor.prerender?.(this.rootRenderTarget);
  }
  postrender() {
    this.adaptor.postrender?.(this.rootRenderTarget);
  }
  bind(e, t = !0, r, s, i = 0, a = 0, o) {
    let l;
    "target" in e ? l = e : (v("8.20.0", "RenderTargetSystem.bind: positional arguments are deprecated, please use an options object instead: bind({ target, clear, clearColor, frame, mipLevel, layer, flipY })"), l = { target: e, clear: t, clearColor: r, frame: s, mipLevel: i, layer: a, flipY: o });
    const h = l.target;
    t = l.clear ?? !0, r = l.clearColor, i = (l.mipLevel ?? 0) | 0, a = (l.layer ?? 0) | 0, o = l.flipY, s = l.frame;
    const u = this.getRenderTarget(h), m = this.renderTarget !== u || !!u.flipY != !!o;
    this.renderTarget = u;
    const f = this.getGpuRenderTarget(u);
    (u.pixelWidth !== f.width || u.pixelHeight !== f.height) && (this.adaptor.resizeGpuRenderTarget(u), f.width = u.pixelWidth, f.height = u.pixelHeight);
    const p = u.colorAttachments[0]?.texture || u.depthStencilAttachment?.texture, g = this.viewport, y = p.dimension === "3d" ? Math.max(p.depth >> i, 1) : p.depthOrArrayLayers;
    if (a < 0 || a >= y)
      throw new Error(`[RenderTargetSystem] layer ${a} is out of bounds (layer count=${y}).`);
    const _ = this._bindState;
    _.target = h, _.frame = s ? this._bindFrame.copyFrom(s) : void 0, _.mipLevel = i, _.layer = a, _.flipY = o;
    const d = Math.max(p.pixelWidth >> i, 1), T = Math.max(p.pixelHeight >> i, 1);
    if (!s && h instanceof C && (s = h.frame), s) {
      const x = p._resolution, b = 1 << Math.max(i, 0), S = s.x * x + 0.5 | 0, O = s.y * x + 0.5 | 0, wt = s.width * x + 0.5 | 0, Rt = s.height * x + 0.5 | 0;
      let M = Math.floor(S / b), B = Math.floor(O / b), G = Math.ceil(wt / b), U = Math.ceil(Rt / b);
      M < 0 && (G += M, M = 0), B < 0 && (U += B, B = 0), M = Math.min(M, d - 1), B = Math.min(B, T - 1), G = Math.min(G, d - M), U = Math.min(U, T - B), G = Math.max(G, 1), U = Math.max(U, 1), g.x = M, g.y = B, g.width = G, g.height = U;
    } else
      g.x = 0, g.y = 0, g.width = d, g.height = T;
    return u.flipY = o, Qr(
      this.projectionMatrix,
      0,
      0,
      g.width / p.resolution,
      g.height / p.resolution,
      !u.isRoot != !!u.flipY
    ), this.adaptor.startRenderPass(u, t, r, g, i, a), m && this.onRenderTargetChange.emit(u), u;
  }
  /**
   * Captures the current binding as a {@link BindOptions} that can be passed back to
   * {@link RenderTargetSystem.bind} to restore it. The capture replays non-destructively:
   * its `clear` is `CLEAR.NONE`, so restoring never wipes the target.
   *
   * ```js
   * const saved = renderer.renderTarget.getBindState();
   *
   * renderer.renderTarget.bind({ target: scratchTexture, clear: true });
   * // ... draw ...
   * renderer.renderTarget.bind(saved);
   *
   * // or compose: the saved binding, but into mip 1
   * renderer.renderTarget.bind({ ...saved, mipLevel: 1 });
   * ```
   *
   * The capture is a snapshot owned by the caller — later binds cannot change it — and holds
   * `target` and `frame` as they were passed, so a Texture bound without an explicit frame
   * replays through its frame fallback. It stays valid for as long as its target does.
   * Pass `out` to reuse one object across captures; every field of it is overwritten.
   * @param out - an optional object to write the bind state into; allocated when omitted
   * @returns the captured bind state (`out` when provided)
   */
  getBindState(e) {
    if (!this.renderTarget)
      throw new Error("[RenderTargetSystem] getBindState is only valid while a render surface is bound");
    const t = this._bindState;
    return e ?? (e = {}), e.target = t.target, e.clear = $.NONE, e.clearColor = void 0, t.frame ? e.frame ? e.frame.copyFrom(t.frame) : e.frame = t.frame.clone() : e.frame = void 0, e.mipLevel = t.mipLevel, e.layer = t.layer, e.flipY = !!t.flipY, e;
  }
  /**
   * Whether pixi inverts the front face for a bind — `true` when a front-facing triangle ends up
   * wound the opposite way on the surface, so the winding/cull has been inverted to compensate.
   *
   * With no arguments, answers for the current bind. With a target, answers for that target as if
   * it were bound with the given `flipY` (defaulting to `false`, exactly as {@link bind} would), so
   * a consumer can choose a projection or a `flipY` before binding.
   *
   * This is the requested `flipY` combined with the backend's inherent orientation, not the raw request:
   *
   * ```text
   * inverted = flipY XOR (isWebGL && !isRoot)
   * ```
   *
   * WebGL's non-root FBOs carry an inherent Y-flip vs the root (the classic render-texture flip), so the
   * same requested `flipY` lands with the opposite winding depending on `isRoot`. WebGPU has no such
   * inherent flip, so there it is simply `flipY`. This is the one spelling of the rule: the winding each
   * backend bakes at bind ({@link GlStateSystem} / {@link PipelineSystem}) comes from here too, so
   * consumers (e.g. 3D pipelines) read the resolved orientation instead of re-deriving it.
   * @param renderTarget - the target to ask about; omit for the current bind
   * @param flipY - the `flipY` the target would be bound with; ignored when `renderTarget` is omitted
   * @returns whether the front face is inverted
   */
  isFrontFaceInverted(e, t) {
    if (!e) {
      if (e = this.renderTarget, !e) return !1;
      t = e.flipY;
    }
    return !!t != (this._renderer.type === Q.WEBGL && !e.isRoot);
  }
  /**
   * The effective front-face orientation of the current bind.
   * @deprecated since 8.21.0, use {@link isFrontFaceInverted} instead
   * @returns whether the current bind's front face is inverted
   */
  get frontFaceInverted() {
    return v(zt, "RenderTargetSystem.frontFaceInverted is deprecated, use isFrontFaceInverted() instead"), this.isFrontFaceInverted();
  }
  clear(e, t = $.ALL, r, s = this.mipLevel, i = this.layer) {
    t && (e && (e = this.getRenderTarget(e)), this.adaptor.clear(
      e || this.renderTarget,
      t,
      r,
      this.viewport,
      s,
      i
    ));
  }
  contextChange() {
    this._gpuRenderTargetHash = /* @__PURE__ */ Object.create(null);
  }
  push(e, t = $.ALL, r, s, i = 0, a = 0, o) {
    let l;
    "target" in e ? l = e : (v("8.20.0", "RenderTargetSystem.push: positional arguments are deprecated, please use an options object instead: push({ target, clear, clearColor, frame, mipLevel, layer, flipY })"), l = { target: e, clear: t, clearColor: r, frame: s, mipLevel: i, layer: a, flipY: o });
    const h = this.bind(l);
    return this._renderTargetStack.push({
      target: l.target,
      clear: !1,
      clearColor: void 0,
      frame: l.frame ? l.frame.clone() : void 0,
      mipLevel: l.mipLevel,
      layer: l.layer,
      flipY: l.flipY
    }), h;
  }
  /**
   * Pops the current render target and restores the previous binding.
   * @returns the render target that was restored
   */
  pop() {
    this._renderTargetStack.pop();
    const e = this._renderTargetStack[this._renderTargetStack.length - 1];
    if (!e)
      throw new Error("[RenderTargetSystem] pop: no previous binding to restore (unbalanced pop)");
    return this.bind(e);
  }
  /**
   * Gets the render target from the provide render surface. Eg if its a texture,
   * it will return the render target for the texture.
   * If its a render target, it will return the same render target.
   * @param renderSurface - the render surface to get the render target for
   * @returns the render target for the render surface
   */
  getRenderTarget(e) {
    return e.isTexture && (e = e.source), this._renderSurfaceToRenderTargetHash.get(e) ?? this._initRenderTarget(e);
  }
  /**
   * Copies a render surface to another texture.
   *
   * NOTE:
   * for sourceRenderSurfaceTexture, The render target must be something that is written too by the renderer
   *
   * The following is not valid:
   * @example
   * const canvas = document.createElement('canvas')
   * canvas.width = 200;
   * canvas.height = 200;
   *
   * const ctx = canvas2.getContext('2d')!
   * ctx.fillStyle = 'red'
   * ctx.fillRect(0, 0, 200, 200);
   *
   * const texture = RenderTexture.create({
   *   width: 200,
   *   height: 200,
   * })
   * const renderTarget = renderer.renderTarget.getRenderTarget(canvas2);
   *
   * renderer.renderTarget.copyToTexture(renderTarget,texture, {x:0,y:0},{width:200,height:200},{x:0,y:0});
   *
   * The best way to copy a canvas is to create a texture from it. Then render with that.
   *
   * Parsing in a RenderTarget canvas context (with a 2d context)
   * @param sourceRenderSurface - the render surface (render target, texture, or canvas) to copy from
   * @param {Texture} destinationTexture - the texture to copy to
   * @param {object} originSrc - the origin of the copy
   * @param {number} originSrc.x - the x origin of the copy
   * @param {number} originSrc.y - the y origin of the copy
   * @param {object} size - the size of the copy
   * @param {number} size.width - the width of the copy
   * @param {number} size.height - the height of the copy
   * @param {object} originDest - the destination origin (top left to paste from!)
   * @param {number} originDest.x - the x origin of the paste
   * @param {number} originDest.y - the y origin of the paste
   */
  copyToTexture(e, t, r, s, i) {
    const a = this.getRenderTarget(e);
    r.x < 0 && (s.width += r.x, i.x -= r.x, r.x = 0), r.y < 0 && (s.height += r.y, i.y -= r.y, r.y = 0);
    const { pixelWidth: o, pixelHeight: l } = a;
    return s.width = Math.min(s.width, o - r.x), s.height = Math.min(s.height, l - r.y), this.adaptor.copyToTexture(
      a,
      t,
      r,
      s,
      i
    );
  }
  /**
   * Copies the depth attachment from one render target to another.
   * Both source and destination must have a depthStencilAttachment.
   *
   * **Important Note:** When using the copied depth buffer in a subsequent render pass,
   * you must ensure you do not clear the depth buffer again. If you need to clear the color
   * buffer of the destination render target, use `clear: CLEAR.COLOR` to preserve the copied depth data.
   * @example
   * ```js
   * renderer.renderTarget.copyDepthTexture(
   *   sourceRT, destRT, { x: 0, y: 0 }, { width: 200, height: 200 }, { x: 0, y: 0 }
   * );
   *
   * // In the subsequent render pass, clear ONLY the color buffer!
   * renderer.render({
   *   target: destRT,
   *   container: myMesh,
   *   clear: CLEAR.COLOR, // Preserves the copied depth
   *   clearColor: [0, 0, 0, 1]
   * });
   * ```
   * @param source - the render surface (render target, depth texture, or canvas) to copy depth from
   * @param destination - the depth/stencil texture to copy depth to
   * @param {object} originSrc - the origin of the copy
   * @param {number} originSrc.x - the x origin of the copy
   * @param {number} originSrc.y - the y origin of the copy
   * @param {object} size - the size of the copy
   * @param {number} size.width - the width of the copy
   * @param {number} size.height - the height of the copy
   * @param {object} originDest - the destination origin (top left to paste from!)
   * @param {number} originDest.x - the x origin of the paste
   * @param {number} originDest.y - the y origin of the paste
   */
  copyDepthTexture(e, t, r, s, i = { x: 0, y: 0 }) {
    const a = this.getRenderTarget(e);
    if (!a.depthStencilAttachment) {
      A("[RenderTargetSystem] copyDepthTexture: the source render target has no depth attachment to copy from");
      return;
    }
    const o = t.source;
    if (!o.format.includes("depth") && !o.format.includes("stencil")) {
      A(`[RenderTargetSystem] copyDepthTexture: the destination texture must have a depth/stencil format (got '${o.format}')`);
      return;
    }
    let l = r.x, h = r.y, u = i.x, m = i.y, f = s.width, p = s.height;
    l < 0 && (f += l, u -= l, l = 0), h < 0 && (p += h, m -= h, h = 0), f = Math.min(f, a.pixelWidth - l), p = Math.min(p, a.pixelHeight - h), f = Math.min(f, o.pixelWidth - u), p = Math.min(p, o.pixelHeight - m), !(f <= 0 || p <= 0) && this.adaptor.copyDepthTexture(
      a,
      t,
      { x: l, y: h },
      { width: f, height: p },
      { x: u, y: m }
    );
  }
  /**
   * ensures that we have a depth stencil buffer available to render to
   * This is used by the mask system to make sure we have a stencil buffer.
   */
  ensureDepthStencil() {
    if (!this.renderTarget.stencil) {
      if (this.renderTarget.depthStencilTexture) {
        A(`[RenderTargetSystem] a stencil mask is being used, but the render target's depthStencilTexture format '${this.renderTarget.depthStencilTexture.format}' has no stencil aspect, so masking cannot work here. Use a 'depth24plus-stencil8' texture instead.`);
        return;
      }
      this.renderTarget._depth = !0, this.renderTarget._stencil = !0, this.adaptor.startRenderPass(this.renderTarget, !1, null, this.viewport, 0, this.layer);
    }
  }
  /** nukes the render target system */
  destroy() {
    this._renderer = null, this._renderSurfaceToRenderTargetHash.forEach((e, t) => {
      e !== t ? this._releaseRenderTarget(t, e) : e.off("destroy", this._onRenderTargetDestroy, this);
    }), this._renderSurfaceToRenderTargetHash.clear();
    for (const e of Object.values(this._gpuRenderTargetHash))
      e && this.adaptor.destroyGpuRenderTarget(e);
    this._gpuRenderTargetHash = /* @__PURE__ */ Object.create(null);
  }
  _initRenderTarget(e) {
    let t = null;
    if (re.test(e) && (e = Ct(e).source), e instanceof N)
      t = e, e.once("destroy", this._onRenderTargetDestroy, this);
    else if (e instanceof F) {
      const r = e.format;
      t = r.includes("depth") || r.includes("stencil") ? new N({ colorTextures: 0, depthStencilTexture: e }) : new N({ colorTextures: [e] }), e.source instanceof re && (t.isRoot = !0), e.once("destroy", this._onRenderSurfaceDestroy, this);
    }
    return this._renderSurfaceToRenderTargetHash.set(e, t), t;
  }
  _onRenderSurfaceDestroy(e) {
    const t = this._renderSurfaceToRenderTargetHash.get(e);
    t && this._releaseRenderTarget(e, t);
  }
  /**
   * A caller-owned render target is tearing itself down. It releases its own attachments,
   * so only the system's references to it and the backend objects built for it go here.
   * @param renderTarget - the render target being destroyed
   */
  _onRenderTargetDestroy(e) {
    this._renderSurfaceToRenderTargetHash.delete(e), this._releaseGpuRenderTarget(e);
  }
  /**
   * Tears down a render target that wraps a texture source, removing every reference the
   * system holds to it so neither the system's own teardown nor the source's `destroy`
   * event can destroy it a second time.
   * @param renderSurface - the texture source the render target wraps
   * @param renderTarget - the render target to release
   */
  _releaseRenderTarget(e, t) {
    t.destroy(), this._renderSurfaceToRenderTargetHash.delete(e), e.off("destroy", this._onRenderSurfaceDestroy, this), this._releaseGpuRenderTarget(t);
  }
  /**
   * Frees the backend objects (framebuffers, renderbuffers, MSAA textures) cached for a render target.
   * @param renderTarget - the render target whose backend counterpart is no longer needed
   */
  _releaseGpuRenderTarget(e) {
    const t = this._gpuRenderTargetHash[e.uid];
    t && (this._gpuRenderTargetHash[e.uid] = null, this.adaptor.destroyGpuRenderTarget(t));
  }
  getGpuRenderTarget(e) {
    return this._gpuRenderTargetHash[e.uid] || (this._gpuRenderTargetHash[e.uid] = this.adaptor.initGpuRenderTarget(e));
  }
  resetState() {
    this.renderTarget = null, this._bindState.target = null;
  }
}
export {
  it as A,
  ht as B,
  lt as C,
  tt as D,
  es as G,
  ss as R,
  k as S,
  ts as a,
  nt as b,
  Ar as c,
  ct as d,
  ut as e,
  Ce as f,
  mr as g,
  xr as h,
  yr as i,
  rs as j,
  Yt as k,
  gr as l,
  _r as m,
  kr as n,
  Tr as o,
  wr as p,
  Cr as r
};
