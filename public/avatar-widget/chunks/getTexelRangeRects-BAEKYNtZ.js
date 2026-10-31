import { w as _, u as U, E as I, a as h } from "./widget-BbLQYH9_.js";
import { g, a as y, b as p } from "./CanvasPool-Cchv8oVd.js";
import { S as d } from "./RenderTargetSystem-CzxsPppb.js";
const x = {
  name: "local-uniform-bit",
  vertex: {
    header: (
      /* wgsl */
      `

            struct LocalUniforms {
                uTransformMatrix:mat3x3<f32>,
                uColor:vec4<f32>,
                uRound:f32,
            }

            @group(1) @binding(0) var<uniform> localUniforms : LocalUniforms;
        `
    ),
    main: (
      /* wgsl */
      `
            vColor *= localUniforms.uColor;
            modelMatrix *= localUniforms.uTransformMatrix;
        `
    ),
    end: (
      /* wgsl */
      `
            if(localUniforms.uRound == 1)
            {
                vPosition = vec4(roundPixels(vPosition.xy, globalUniforms.uResolution), vPosition.zw);
            }
        `
    )
  }
}, C = {
  ...x,
  vertex: {
    ...x.vertex,
    // replace the group!
    header: x.vertex.header.replace("group(1)", "group(2)")
  }
}, D = {
  name: "local-uniform-bit",
  vertex: {
    header: (
      /* glsl */
      `

            uniform mat3 uTransformMatrix;
            uniform vec4 uColor;
            uniform float uRound;
        `
    ),
    main: (
      /* glsl */
      `
            vColor *= uColor;
            modelMatrix = uTransformMatrix;
        `
    ),
    end: (
      /* glsl */
      `
            if(uRound == 1.)
            {
                gl_Position.xy = roundPixels(gl_Position.xy, uResolution);
            }
        `
    )
  }
}, O = {
  name: "texture-bit",
  vertex: {
    header: (
      /* wgsl */
      `

        struct TextureUniforms {
            uTextureMatrix:mat3x3<f32>,
        }

        @group(2) @binding(2) var<uniform> textureUniforms : TextureUniforms;
        `
    ),
    main: (
      /* wgsl */
      `
            uv = (textureUniforms.uTextureMatrix * vec3(uv, 1.0)).xy;
        `
    )
  },
  fragment: {
    header: (
      /* wgsl */
      `
            @group(2) @binding(0) var uTexture: texture_2d<f32>;
            @group(2) @binding(1) var uSampler: sampler;


        `
    ),
    main: (
      /* wgsl */
      `
            outColor = textureSample(uTexture, uSampler, vUV);
        `
    )
  }
}, A = {
  name: "texture-bit",
  vertex: {
    header: (
      /* glsl */
      `
            uniform mat3 uTextureMatrix;
        `
    ),
    main: (
      /* glsl */
      `
            uv = (uTextureMatrix * vec3(uv, 1.0)).xy;
        `
    )
  },
  fragment: {
    header: (
      /* glsl */
      `
        uniform sampler2D uTexture;


        `
    ),
    main: (
      /* glsl */
      `
            outColor = texture(uTexture, vUV);
        `
    )
  }
};
function B(e, t) {
  for (const a in e.attributes) {
    const s = e.attributes[a], r = t[a];
    r ? (s.format ?? (s.format = r.format), s.offset ?? (s.offset = r.offset), s.instance ?? (s.instance = r.instance)) : s.format || _(`Attribute ${a} is not present in the shader, but is present in the geometry. Unable to infer attribute details.`);
  }
  S(e);
}
function S(e) {
  const { buffers: t, attributes: a } = e, s = {}, r = {};
  for (const o in t) {
    const f = t[o];
    s[f.uid] = 0, r[f.uid] = 0;
  }
  for (const o in a) {
    const f = a[o];
    s[f.buffer.uid] += g(f.format).stride;
  }
  for (const o in a) {
    const f = a[o];
    f.stride ?? (f.stride = s[f.buffer.uid]), f.start ?? (f.start = r[f.buffer.uid]), r[f.buffer.uid] += g(f.format).stride;
  }
}
const m = [];
m[d.NONE] = void 0;
m[d.DISABLED] = {
  stencilWriteMask: 0,
  stencilReadMask: 0
};
m[d.RENDERING_MASK_ADD] = {
  stencilFront: {
    compare: "equal",
    passOp: "increment-clamp"
  },
  stencilBack: {
    compare: "equal",
    passOp: "increment-clamp"
  }
};
m[d.RENDERING_MASK_REMOVE] = {
  stencilFront: {
    compare: "equal",
    passOp: "decrement-clamp"
  },
  stencilBack: {
    compare: "equal",
    passOp: "decrement-clamp"
  }
};
m[d.MASK_ACTIVE] = {
  stencilWriteMask: 0,
  stencilFront: {
    compare: "equal",
    passOp: "keep"
  },
  stencilBack: {
    compare: "equal",
    passOp: "keep"
  }
};
m[d.INVERSE_MASK_ACTIVE] = {
  stencilWriteMask: 0,
  stencilFront: {
    compare: "not-equal",
    passOp: "keep"
  },
  stencilBack: {
    compare: "not-equal",
    passOp: "keep"
  }
};
class k {
  constructor(t) {
    this._syncFunctionHash = /* @__PURE__ */ Object.create(null), this._adaptor = t, this._systemCheck();
  }
  /**
   * Overridable function by `pixi.js/unsafe-eval` to silence
   * throwing an error if platform doesn't support unsafe-evals.
   * @private
   */
  _systemCheck() {
    if (!U())
      throw new Error("Current environment does not allow unsafe-eval, please use pixi.js/unsafe-eval module to enable support.");
  }
  ensureUniformGroup(t) {
    const a = this.getUniformGroupData(t);
    t.buffer || (t.buffer = new y({
      data: new Float32Array(a.layout.size / 4),
      usage: p.UNIFORM | p.COPY_DST
    }));
  }
  getUniformGroupData(t) {
    return this._syncFunctionHash[t._signature] || this._initUniformGroup(t);
  }
  _initUniformGroup(t) {
    const a = t._signature;
    let s = this._syncFunctionHash[a];
    if (!s) {
      const r = Object.keys(t.uniformStructures).map((n) => t.uniformStructures[n]), o = this._adaptor.createUboElements(r), f = this._generateUboSync(o.uboElements);
      s = this._syncFunctionHash[a] = {
        layout: o,
        syncFunction: f
      };
    }
    return this._syncFunctionHash[a];
  }
  _generateUboSync(t) {
    return this._adaptor.generateUboSync(t);
  }
  syncUniformGroup(t, a, s) {
    const r = this.getUniformGroupData(t);
    t.buffer || (t.buffer = new y({
      data: new Float32Array(r.layout.size / 4),
      usage: p.UNIFORM | p.COPY_DST
    }));
    let o = null;
    return a || (a = t.buffer.data, o = t.buffer.dataInt32), s || (s = 0), r.syncFunction(t.uniforms, a, o, s), !0;
  }
  updateUniformGroup(t) {
    if (t.isStatic && !t._dirtyId) return !1;
    t._dirtyId = 0;
    const a = this.syncUniformGroup(t);
    return t.buffer.update(), a;
  }
  destroy() {
    this._syncFunctionHash = null;
  }
}
const b = [
  // uploading pixi matrix object to mat3
  {
    type: "mat3x3<f32>",
    test: (e) => e.value.a !== void 0,
    ubo: `
            var matrix = uv[name].toArray(true);
            data[offset] = matrix[0];
            data[offset + 1] = matrix[1];
            data[offset + 2] = matrix[2];
            data[offset + 4] = matrix[3];
            data[offset + 5] = matrix[4];
            data[offset + 6] = matrix[5];
            data[offset + 8] = matrix[6];
            data[offset + 9] = matrix[7];
            data[offset + 10] = matrix[8];
        `,
    uniform: `
            gl.uniformMatrix3fv(ud[name].location, false, uv[name].toArray(true));
        `
  },
  // uploading a pixi rectangle as a vec4
  {
    type: "vec4<f32>",
    test: (e) => e.type === "vec4<f32>" && e.size === 1 && e.value.width !== void 0,
    ubo: `
            v = uv[name];
            data[offset] = v.x;
            data[offset + 1] = v.y;
            data[offset + 2] = v.width;
            data[offset + 3] = v.height;
        `,
    uniform: `
            cv = ud[name].value;
            v = uv[name];
            if (cv[0] !== v.x || cv[1] !== v.y || cv[2] !== v.width || cv[3] !== v.height) {
                cv[0] = v.x;
                cv[1] = v.y;
                cv[2] = v.width;
                cv[3] = v.height;
                gl.uniform4f(ud[name].location, v.x, v.y, v.width, v.height);
            }
        `
  },
  // uploading a pixi point as a vec2
  {
    type: "vec2<f32>",
    test: (e) => e.type === "vec2<f32>" && e.size === 1 && e.value.x !== void 0,
    ubo: `
            v = uv[name];
            data[offset] = v.x;
            data[offset + 1] = v.y;
        `,
    uniform: `
            cv = ud[name].value;
            v = uv[name];
            if (cv[0] !== v.x || cv[1] !== v.y) {
                cv[0] = v.x;
                cv[1] = v.y;
                gl.uniform2f(ud[name].location, v.x, v.y);
            }
        `
  },
  // uploading a pixi color as a vec4
  {
    type: "vec4<f32>",
    test: (e) => e.type === "vec4<f32>" && e.size === 1 && e.value.red !== void 0,
    ubo: `
            v = uv[name];
            data[offset] = v.red;
            data[offset + 1] = v.green;
            data[offset + 2] = v.blue;
            data[offset + 3] = v.alpha;
        `,
    uniform: `
            cv = ud[name].value;
            v = uv[name];
            if (cv[0] !== v.red || cv[1] !== v.green || cv[2] !== v.blue || cv[3] !== v.alpha) {
                cv[0] = v.red;
                cv[1] = v.green;
                cv[2] = v.blue;
                cv[3] = v.alpha;
                gl.uniform4f(ud[name].location, v.red, v.green, v.blue, v.alpha);
            }
        `
  },
  // uploading a pixi color as a vec3
  {
    type: "vec3<f32>",
    test: (e) => e.type === "vec3<f32>" && e.size === 1 && e.value.red !== void 0,
    ubo: `
            v = uv[name];
            data[offset] = v.red;
            data[offset + 1] = v.green;
            data[offset + 2] = v.blue;
        `,
    uniform: `
            cv = ud[name].value;
            v = uv[name];
            if (cv[0] !== v.red || cv[1] !== v.green || cv[2] !== v.blue) {
                cv[0] = v.red;
                cv[1] = v.green;
                cv[2] = v.blue;
                gl.uniform3f(ud[name].location, v.red, v.green, v.blue);
            }
        `
  }
];
function w(e, t, a) {
  const s = [`
        var v = null;
        var v2 = null;
        var t = 0;
        var index = 0;
        var name = null;
        var arrayOffset = null;
    `];
  let r = 0;
  for (let f = 0; f < e.length; f++) {
    const n = e[f], v = n.data.name;
    let u = !1, i = 0;
    for (let c = 0; c < b.length; c++)
      if (b[c].test(n.data)) {
        i = n.offset / 4, s.push(
          `name = "${v}";`,
          `offset += ${i - r};`,
          b[c].ubo
        ), u = !0;
        break;
      }
    if (!u)
      if (n.data.size > 1)
        i = n.offset / 4, s.push(a(n, i - r));
      else {
        const c = t[n.data.type];
        i = n.offset / 4, s.push(
          /* wgsl */
          `
                    v = uv.${v};
                    offset += ${i - r};
                    ${c};
                `
        );
      }
    r = i;
  }
  const o = s.join(`
`);
  return new Function(
    "uv",
    "data",
    "dataInt32",
    "offset",
    o
  );
}
function l(e, t) {
  return `
        for (let i = 0; i < ${e * t}; i++) {
            data[offset + (((i / ${e})|0) * 4) + (i % ${e})] = v[i];
        }
    `;
}
const M = {
  f32: `
        data[offset] = v;`,
  i32: `
        dataInt32[offset] = v;`,
  u32: `
        dataInt32[offset] = v;`,
  "vec2<f32>": `
        data[offset] = v[0];
        data[offset + 1] = v[1];`,
  "vec3<f32>": `
        data[offset] = v[0];
        data[offset + 1] = v[1];
        data[offset + 2] = v[2];`,
  "vec4<f32>": `
        data[offset] = v[0];
        data[offset + 1] = v[1];
        data[offset + 2] = v[2];
        data[offset + 3] = v[3];`,
  "vec2<i32>": `
        dataInt32[offset] = v[0];
        dataInt32[offset + 1] = v[1];`,
  "vec3<i32>": `
        dataInt32[offset] = v[0];
        dataInt32[offset + 1] = v[1];
        dataInt32[offset + 2] = v[2];`,
  "vec4<i32>": `
        dataInt32[offset] = v[0];
        dataInt32[offset + 1] = v[1];
        dataInt32[offset + 2] = v[2];
        dataInt32[offset + 3] = v[3];`,
  "vec2<u32>": `
        dataInt32[offset] = v[0];
        dataInt32[offset + 1] = v[1];`,
  "vec3<u32>": `
        dataInt32[offset] = v[0];
        dataInt32[offset + 1] = v[1];
        dataInt32[offset + 2] = v[2];`,
  "vec4<u32>": `
        dataInt32[offset] = v[0];
        dataInt32[offset + 1] = v[1];
        dataInt32[offset + 2] = v[2];
        dataInt32[offset + 3] = v[3];`,
  "mat2x2<f32>": `
        data[offset] = v[0];
        data[offset + 1] = v[1];
        data[offset + 4] = v[2];
        data[offset + 5] = v[3];`,
  "mat3x3<f32>": `
        data[offset] = v[0];
        data[offset + 1] = v[1];
        data[offset + 2] = v[2];
        data[offset + 4] = v[3];
        data[offset + 5] = v[4];
        data[offset + 6] = v[5];
        data[offset + 8] = v[6];
        data[offset + 9] = v[7];
        data[offset + 10] = v[8];`,
  "mat4x4<f32>": `
        for (let i = 0; i < 16; i++) {
            data[offset + i] = v[i];
        }`,
  "mat3x2<f32>": l(3, 2),
  "mat4x2<f32>": l(4, 2),
  "mat2x3<f32>": l(2, 3),
  "mat4x3<f32>": l(4, 3),
  "mat2x4<f32>": l(2, 4),
  "mat3x4<f32>": l(3, 4)
}, P = {
  ...M,
  "mat2x2<f32>": `
        data[offset] = v[0];
        data[offset + 1] = v[1];
        data[offset + 2] = v[2];
        data[offset + 3] = v[3];
    `
};
class L extends I {
  /**
   * Create a new Buffer Resource.
   * @param options - The options for the buffer resource
   * @param options.buffer - The underlying buffer that this resource is using
   * @param options.offset - The offset of the buffer this resource is using.
   * If not provided, then it will use the offset of the buffer.
   * @param options.size - The size of the buffer this resource is using.
   * If not provided, then it will use the size of the buffer.
   */
  constructor({ buffer: t, offset: a, size: s }) {
    super(), this.uid = h("buffer"), this._resourceType = "bufferResource", this._resourceId = h("resource"), this._bufferResource = !0, this.destroyed = !1, this.buffer = t, this.offset = a | 0, this.size = s, this.buffer.on("change", this.onBufferChange, this);
  }
  /**
   * The GC tracks the underlying buffer, not this resource — a GC stamp here (see
   * BindGroup._touch) must land on the buffer, or the GC collects it while cached
   * bind groups still reference it.
   * @internal
   */
  get _gcLastUsed() {
    return this.buffer?._gcLastUsed ?? -1;
  }
  set _gcLastUsed(t) {
    this.buffer && (this.buffer._gcLastUsed = t);
  }
  onBufferChange() {
    this._resourceId = h("resource"), this.emit("change", this);
  }
  /**
   * Destroys this resource. Make sure the underlying buffer is not used anywhere else
   * if you want to destroy it as well, or code will explode
   * @param destroyBuffer - Should the underlying buffer be destroyed as well?
   */
  destroy(t = !1) {
    this.destroyed = !0, t && this.buffer.destroy(), this.emit("change", this), this.buffer = null, this.removeAllListeners();
  }
}
function N(e, t, a, s, r) {
  if (e = Math.max(0, e), t = Math.min(t, a * s), e >= t) return 0;
  const o = Math.floor(e / a), f = e - o * a, n = Math.floor(t / a), v = t - n * a;
  if (o === n)
    return r[0].set(f, o, v - f, 1), 1;
  let u = 0, i = o;
  return f > 0 && (r[u++].set(f, o, a - f, 1), i++), n > i && r[u++].set(0, i, a, n - i), v > 0 && r[u++].set(0, n, v, 1), u;
}
export {
  L as B,
  m as G,
  k as U,
  x as a,
  M as b,
  w as c,
  b as d,
  B as e,
  D as f,
  N as g,
  A as h,
  C as l,
  O as t,
  P as u
};
