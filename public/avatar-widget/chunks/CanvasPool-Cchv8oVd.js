import { D as tt, E as S, a as _, w as X, n as dt, d as N, S as ft, o as K, q as Y, s as H, G as pt } from "./widget-BbLQYH9_.js";
const w = /* @__PURE__ */ Object.create(null), U = /* @__PURE__ */ Object.create(null);
function P(i, t) {
  let e = U[i];
  return e === void 0 && (w[t] === void 0 && (w[t] = 1), U[i] = e = w[t]++), e;
}
let x;
function mt() {
  return (!x || x?.isContextLost()) && (x = tt.get().createCanvas().getContext("webgl", {})), x;
}
let v;
function gt() {
  if (!v) {
    v = "mediump";
    const i = mt();
    i && i.getShaderPrecisionFormat && (v = i.getShaderPrecisionFormat(i.FRAGMENT_SHADER, i.HIGH_FLOAT).precision ? "highp" : "mediump");
  }
  return v;
}
function _t(i, t, e) {
  return t ? i : e ? (i = i.replace("out vec4 finalColor;", ""), `

        #ifdef GL_ES // This checks if it is WebGL1
        #define in varying
        #define finalColor gl_FragColor
        #define texture texture2D
        #endif
        ${i}
        `) : `

        #ifdef GL_ES // This checks if it is WebGL1
        #define in attribute
        #define out varying
        #endif
        ${i}
        `;
}
const yt = /\buniform\s+([iu]?sampler\w+)/g, bt = /\bprecision\s+\w+\s+([iu]?sampler\w+)\s*;/g, xt = {
  sampler2D: "lowp",
  samplerCube: "lowp"
};
function vt(i, t, e) {
  const s = e ? t.maxSupportedFragmentPrecision : t.maxSupportedVertexPrecision;
  if (i.substring(0, 9) !== "precision") {
    let n = e ? t.requestedFragmentPrecision : t.requestedVertexPrecision;
    n === "highp" && s !== "highp" && (n = "mediump"), i = `precision ${n} float;
${i}`;
  } else s !== "highp" && i.substring(0, 15) === "precision highp" && (i = i.replace("precision highp", "precision mediump"));
  const r = t.maxSupportedFragmentPrecision === "highp" ? "highp" : "mediump";
  return Et(i, r);
}
function Et(i, t) {
  const e = /* @__PURE__ */ new Set();
  let s = "";
  for (const [, r] of i.matchAll(bt)) e.add(r);
  for (const [, r] of i.matchAll(yt))
    e.has(r) || (e.add(r), s += `precision ${xt[r] ?? t} ${r};
`);
  return s + i;
}
function Tt(i, t) {
  return t ? `#version 300 es
${i}` : i;
}
const St = {}, Pt = {};
function At(i, { name: t = "pixi-program" }, e = !0) {
  t = t.replace(/\s+/g, "-"), t += e ? "-fragment" : "-vertex";
  const s = e ? St : Pt;
  return s[t] ? (s[t]++, t += `-${s[t]}`) : s[t] = 1, i.indexOf("#define SHADER_NAME") !== -1 ? i : `${`#define SHADER_NAME ${t}`}
${i}`;
}
function wt(i, t) {
  return t ? i.replace("#version 300 es", "") : i;
}
const C = {
  // strips any version headers..
  stripVersion: wt,
  // adds precision string if not already present
  ensurePrecision: vt,
  // add some defines if WebGL1 to make it more compatible with WebGL2 shaders
  addProgramDefines: _t,
  // add the program name to the shader
  setProgramName: At,
  // add the version string to the shader header
  insertVersion: Tt
}, y = /* @__PURE__ */ Object.create(null), et = class V {
  /**
   * Creates a shiny new GlProgram. Used by WebGL renderer.
   * @param options - The options for the program.
   */
  constructor(t) {
    t = { ...V.defaultOptions, ...t };
    const e = t.fragment.indexOf("#version 300 es") !== -1, s = {
      stripVersion: e,
      ensurePrecision: {
        requestedFragmentPrecision: t.preferredFragmentPrecision,
        requestedVertexPrecision: t.preferredVertexPrecision,
        maxSupportedVertexPrecision: "highp",
        maxSupportedFragmentPrecision: gt()
      },
      setProgramName: {
        name: t.name
      },
      addProgramDefines: e,
      insertVersion: e
    };
    let r = t.fragment, n = t.vertex;
    Object.keys(C).forEach((a) => {
      const o = s[a];
      r = C[a](r, o, !0), n = C[a](n, o, !1);
    }), this.fragment = r, this.vertex = n, this.transformFeedbackVaryings = t.transformFeedbackVaryings, this._key = P(`${this.vertex}:${this.fragment}`, "gl-program");
  }
  /** destroys the program */
  destroy() {
    this.fragment = null, this.vertex = null, this._attributeData = null, this._uniformData = null, this._uniformBlockData = null, this.transformFeedbackVaryings = null, y[this._cacheKey] = null;
  }
  /**
   * Helper function that creates a program for a given source.
   * It will check the program cache if the program has already been created.
   * If it has that one will be returned, if not a new one will be created and cached.
   * @param options - The options for the program.
   * @returns A program using the same source
   */
  static from(t) {
    const e = `${t.vertex}:${t.fragment}`;
    return y[e] || (y[e] = new V(t), y[e]._cacheKey = e), y[e];
  }
};
et.defaultOptions = {
  preferredVertexPrecision: "highp",
  preferredFragmentPrecision: "mediump"
};
let st = et;
const q = {
  uint8x2: { size: 2, stride: 2, normalised: !1 },
  uint8x4: { size: 4, stride: 4, normalised: !1 },
  sint8x2: { size: 2, stride: 2, normalised: !1 },
  sint8x4: { size: 4, stride: 4, normalised: !1 },
  unorm8x2: { size: 2, stride: 2, normalised: !0 },
  unorm8x4: { size: 4, stride: 4, normalised: !0 },
  snorm8x2: { size: 2, stride: 2, normalised: !0 },
  snorm8x4: { size: 4, stride: 4, normalised: !0 },
  uint16x2: { size: 2, stride: 4, normalised: !1 },
  uint16x4: { size: 4, stride: 8, normalised: !1 },
  sint16x2: { size: 2, stride: 4, normalised: !1 },
  sint16x4: { size: 4, stride: 8, normalised: !1 },
  unorm16x2: { size: 2, stride: 4, normalised: !0 },
  unorm16x4: { size: 4, stride: 8, normalised: !0 },
  snorm16x2: { size: 2, stride: 4, normalised: !0 },
  snorm16x4: { size: 4, stride: 8, normalised: !0 },
  float16x2: { size: 2, stride: 4, normalised: !1 },
  float16x4: { size: 4, stride: 8, normalised: !1 },
  float32: { size: 1, stride: 4, normalised: !1 },
  float32x2: { size: 2, stride: 8, normalised: !1 },
  float32x3: { size: 3, stride: 12, normalised: !1 },
  float32x4: { size: 4, stride: 16, normalised: !1 },
  uint32: { size: 1, stride: 4, normalised: !1 },
  uint32x2: { size: 2, stride: 8, normalised: !1 },
  uint32x3: { size: 3, stride: 12, normalised: !1 },
  uint32x4: { size: 4, stride: 16, normalised: !1 },
  sint32: { size: 1, stride: 4, normalised: !1 },
  sint32x2: { size: 2, stride: 8, normalised: !1 },
  sint32x3: { size: 3, stride: 12, normalised: !1 },
  sint32x4: { size: 4, stride: 16, normalised: !1 }
};
function Ct(i) {
  return q[i] ?? q.float32;
}
const Ft = {
  f32: "float32",
  "vec2<f32>": "float32x2",
  "vec3<f32>": "float32x3",
  "vec4<f32>": "float32x4",
  vec2f: "float32x2",
  vec3f: "float32x3",
  vec4f: "float32x4",
  i32: "sint32",
  "vec2<i32>": "sint32x2",
  "vec3<i32>": "sint32x3",
  "vec4<i32>": "sint32x4",
  vec2i: "sint32x2",
  vec3i: "sint32x3",
  vec4i: "sint32x4",
  u32: "uint32",
  "vec2<u32>": "uint32x2",
  "vec3<u32>": "uint32x3",
  "vec4<u32>": "uint32x4",
  vec2u: "uint32x2",
  vec3u: "uint32x3",
  vec4u: "uint32x4",
  bool: "uint32",
  "vec2<bool>": "uint32x2",
  "vec3<bool>": "uint32x3",
  "vec4<bool>": "uint32x4"
}, Q = /@location\((\d+)\)\s+([a-zA-Z0-9_]+)\s*:\s*([a-zA-Z0-9_<>]+)(?:,|\s|\)|$)/g;
function Z(i, t) {
  let e;
  for (; (e = Q.exec(i)) !== null; ) {
    const s = Ft[e[3]] ?? "float32";
    t[e[2]] = {
      location: parseInt(e[1], 10),
      format: s,
      stride: Ct(s).stride,
      offset: 0,
      instance: !1,
      start: 0
    };
  }
  Q.lastIndex = 0;
}
function Rt(i) {
  return i.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
}
function Mt({ source: i, entryPoint: t }) {
  const e = {}, s = Rt(i), r = s.indexOf(`fn ${t}(`);
  if (r === -1)
    return e;
  const n = s.indexOf("->", r);
  if (n === -1)
    return e;
  const a = s.substring(r, n);
  if (Z(a, e), Object.keys(e).length === 0) {
    const o = a.match(/\(\s*\w+\s*:\s*(\w+)/);
    if (o) {
      const l = o[1], d = new RegExp(`struct\\s+${l}\\s*\\{([^}]+)\\}`, "s"), p = s.match(d);
      p && Z(p[1], e);
    }
  }
  return e;
}
function F(i) {
  const t = /(^|[^/])@(group|binding)\(\d+\)[^;]+;/g, e = /@group\((\d+)\)/, s = /@binding\((\d+)\)/, r = /var(<[^>]+>)? (\w+)/, n = /:\s*([\w<>]+)/, a = /struct\s+(\w+)\s*{([^}]+)}/g, o = /(\w+)\s*:\s*([\w\<\>]+)/g, l = /struct\s+(\w+)/, d = i.match(t)?.map((u) => {
    const c = u.match(r), m = c?.[1] ?? "";
    let f;
    return m === "<uniform>" ? f = "uniform" : m.startsWith("<storage") && (f = "storage"), {
      group: parseInt(u.match(e)[1], 10),
      binding: parseInt(u.match(s)[1], 10),
      name: c[2],
      accessMode: f,
      type: u.match(n)[1]
    };
  });
  if (!d)
    return {
      groups: [],
      structs: []
    };
  const p = i.match(a)?.map((u) => {
    const c = u.match(l)[1], m = u.match(o).reduce((f, ct) => {
      const [lt, ht] = ct.split(":");
      return f[lt.trim()] = ht.trim(), f;
    }, {});
    return m ? { name: c, members: m } : null;
  }).filter(({ name: u }) => d.some(
    (c) => (
      // Handle both direct type matches and generic types like array<StructName>
      c.type === u || c.type.includes(`<${u}>`)
    )
  )) ?? [];
  return {
    groups: d,
    structs: p
  };
}
var h = /* @__PURE__ */ ((i) => (i[i.VERTEX = 1] = "VERTEX", i[i.FRAGMENT = 2] = "FRAGMENT", i[i.COMPUTE = 4] = "COMPUTE", i))(h || {});
function E(i) {
  return i.endsWith("<u32>") ? "uint" : i.endsWith("<i32>") ? "sint" : "float";
}
function Dt({ groups: i }) {
  const t = [];
  for (let e = 0; e < i.length; e++) {
    const s = i[e];
    t[s.group] || (t[s.group] = []), s.accessMode === "uniform" ? t[s.group].push({
      binding: s.binding,
      visibility: h.VERTEX | h.FRAGMENT,
      buffer: {
        type: "uniform"
      }
    }) : s.accessMode === "storage" ? t[s.group].push({
      binding: s.binding,
      visibility: h.VERTEX | h.FRAGMENT,
      buffer: {
        type: "read-only-storage"
      }
    }) : s.type === "sampler" ? t[s.group].push({
      binding: s.binding,
      visibility: h.VERTEX | h.FRAGMENT,
      sampler: {
        type: "filtering"
      }
    }) : s.type === "sampler_comparison" ? t[s.group].push({
      binding: s.binding,
      visibility: h.VERTEX | h.FRAGMENT,
      sampler: {
        type: "comparison"
      }
    }) : s.type === "texture_2d" || s.type.startsWith("texture_2d<") ? t[s.group].push({
      binding: s.binding,
      visibility: h.VERTEX | h.FRAGMENT,
      texture: {
        sampleType: E(s.type),
        viewDimension: "2d",
        multisampled: !1
      }
    }) : s.type === "texture_depth_2d" ? t[s.group].push({
      binding: s.binding,
      visibility: h.VERTEX | h.FRAGMENT,
      texture: {
        sampleType: "depth",
        viewDimension: "2d",
        multisampled: !1
      }
    }) : s.type === "texture_depth_2d_array" ? t[s.group].push({
      binding: s.binding,
      visibility: h.VERTEX | h.FRAGMENT,
      texture: {
        sampleType: "depth",
        viewDimension: "2d-array",
        multisampled: !1
      }
    }) : s.type === "texture_2d_array" || s.type.startsWith("texture_2d_array<") ? t[s.group].push({
      binding: s.binding,
      visibility: h.VERTEX | h.FRAGMENT,
      texture: {
        sampleType: E(s.type),
        viewDimension: "2d-array",
        multisampled: !1
      }
    }) : s.type === "texture_3d" || s.type.startsWith("texture_3d<") ? t[s.group].push({
      binding: s.binding,
      visibility: h.VERTEX | h.FRAGMENT,
      texture: {
        sampleType: E(s.type),
        viewDimension: "3d",
        multisampled: !1
      }
    }) : (s.type === "texture_cube" || s.type.startsWith("texture_cube<")) && t[s.group].push({
      binding: s.binding,
      visibility: h.VERTEX | h.FRAGMENT,
      texture: {
        sampleType: E(s.type),
        viewDimension: "cube",
        multisampled: !1
      }
    });
  }
  for (let e = 0; e < t.length; e++)
    t[e] || (t[e] = []);
  return t;
}
function Gt({ groups: i }) {
  const t = [];
  for (let e = 0; e < i.length; e++) {
    const s = i[e];
    t[s.group] || (t[s.group] = {}), t[s.group][s.name] = s.binding;
  }
  return t;
}
function Ot(i, t) {
  const e = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set(), r = [...i.structs, ...t.structs].filter((a) => e.has(a.name) ? !1 : (e.add(a.name), !0)), n = [...i.groups, ...t.groups].filter((a) => {
    const o = `${a.name}-${a.binding}`;
    return s.has(o) ? !1 : (s.add(o), !0);
  });
  return { structs: r, groups: n };
}
const b = /* @__PURE__ */ Object.create(null);
class A {
  /**
   * Create a new GpuProgram
   * @param options - The options for the gpu program
   */
  constructor(t) {
    this._layoutKey = 0, this._attributeLocationsKey = 0;
    const { fragment: e, vertex: s, layout: r, gpuLayout: n, name: a } = t;
    if (this.name = a, this.fragment = e, this.vertex = s, e.source === s.source) {
      const o = F(e.source);
      this.structsAndGroups = o;
    } else {
      const o = F(s.source), l = F(e.source);
      this.structsAndGroups = Ot(o, l);
    }
    this.layout = r ?? Gt(this.structsAndGroups), this.gpuLayout = n ?? Dt(this.structsAndGroups), this.autoAssignGlobalUniforms = this.layout[0]?.globalUniforms !== void 0, this.autoAssignLocalUniforms = this.layout[1]?.localUniforms !== void 0, this._generateProgramKey();
  }
  // TODO maker this pure
  _generateProgramKey() {
    const { vertex: t, fragment: e } = this, s = t.source + e.source + t.entryPoint + e.entryPoint;
    this._layoutKey = P(s, "program");
  }
  get attributeData() {
    return this._attributeData ?? (this._attributeData = Mt(this.vertex)), this._attributeData;
  }
  /** destroys the program */
  destroy() {
    this.gpuLayout = null, this.layout = null, this.structsAndGroups = null, this.fragment = null, this.vertex = null, b[this._cacheKey] = null;
  }
  /**
   * Helper function that creates a program for a given source.
   * It will check the program cache if the program has already been created.
   * If it has that one will be returned, if not a new one will be created and cached.
   * @param options - The options for the program.
   * @returns A program using the same source
   */
  static from(t) {
    const e = `${t.vertex.source}:${t.fragment.source}:${t.fragment.entryPoint}:${t.vertex.entryPoint}`;
    return b[e] || (b[e] = new A(t), b[e]._cacheKey = e), b[e];
  }
}
const it = [
  "f32",
  "i32",
  "u32",
  "vec2<f32>",
  "vec3<f32>",
  "vec4<f32>",
  "mat2x2<f32>",
  "mat3x3<f32>",
  "mat4x4<f32>",
  "mat3x2<f32>",
  "mat4x2<f32>",
  "mat2x3<f32>",
  "mat4x3<f32>",
  "mat2x4<f32>",
  "mat3x4<f32>",
  "vec2<i32>",
  "vec3<i32>",
  "vec4<i32>",
  "vec2<u32>",
  "vec3<u32>",
  "vec4<u32>"
], It = it.reduce((i, t) => (i[t] = !0, i), {});
function zt(i, t) {
  switch (i) {
    case "f32":
      return 0;
    case "vec2<f32>":
      return new Float32Array(2 * t);
    case "vec3<f32>":
      return new Float32Array(3 * t);
    case "vec4<f32>":
      return new Float32Array(4 * t);
    case "mat2x2<f32>":
      return new Float32Array([
        1,
        0,
        0,
        1
      ]);
    case "mat3x3<f32>":
      return new Float32Array([
        1,
        0,
        0,
        0,
        1,
        0,
        0,
        0,
        1
      ]);
    case "mat4x4<f32>":
      return new Float32Array([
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
  }
  return null;
}
const rt = class nt extends S {
  /**
   * Create a new Uniform group
   * @param uniformStructures - The structures of the uniform group
   * @param options - The optional parameters of this uniform group
   */
  constructor(t, e) {
    super(), this.uid = _("uniform"), this._resourceType = "uniformGroup", this._resourceId = _("resource"), this.isUniformGroup = !0, this._dirtyId = 0, this.destroyed = !1, e = { ...nt.defaultOptions, ...e }, this.uniformStructures = t;
    const s = {};
    for (const r in t) {
      const n = t[r];
      if (n.name = r, n.size = n.size ?? 1, !It[n.type]) {
        const a = n.type.match(/^array<(\w+(?:<\w+>)?),\s*(\d+)>$/);
        if (a) {
          const [, o, l] = a;
          throw new Error(
            `Uniform type ${n.type} is not supported. Use type: '${o}', size: ${l} instead.`
          );
        }
        throw new Error(`Uniform type ${n.type} is not supported. Supported uniform types are: ${it.join(", ")}`);
      }
      n.value ?? (n.value = zt(n.type, n.size)), s[r] = n.value;
    }
    this.uniforms = s, this._dirtyId = 1, this.ubo = e.ubo, this.isStatic = e.isStatic, this._signature = P(Object.keys(s).map(
      (r) => `${r}-${t[r].type}`
    ).join("-"), "uniform-group");
  }
  /**
   * an underlying buffer that will be uploaded to the GPU when using this UniformGroup.
   * It is created lazily by the renderer's ubo system on first use.
   */
  get buffer() {
    return this._buffer;
  }
  set buffer(t) {
    this._buffer !== t && (this._buffer?.off("change", this.onBufferChange, this), this._buffer = t, t?.on("change", this.onBufferChange, this));
  }
  /**
   * The GC tracks this group's underlying buffer, not the group itself — a GC stamp on the
   * group (see BindGroup._touch) must land on the buffer, or the GC collects it while
   * cached bind groups still reference it.
   * @internal
   */
  get _gcLastUsed() {
    return this._buffer?._gcLastUsed ?? -1;
  }
  set _gcLastUsed(t) {
    this._buffer && (this._buffer._gcLastUsed = t);
  }
  /**
   * Bind group keys are built from this group's _resourceId, not the buffer's — so when the
   * buffer re-keys (it resized, or the GC unloaded its GPU copy), this group must re-key too,
   * or cached GPUBindGroups keep referencing the destroyed GPU buffer.
   */
  onBufferChange() {
    this._resourceId = _("resource"), this.emit("change", this);
  }
  /** Call this if you want the uniform groups data to be uploaded to the GPU only useful if `isStatic` is true. */
  update() {
    this._dirtyId++;
  }
};
rt.defaultOptions = {
  /** if true the UniformGroup is handled as an Uniform buffer object. */
  ubo: !1,
  /** if true, then you are responsible for when the data is uploaded to the GPU by calling `update()` */
  isStatic: !1
};
let kt = rt;
class R {
  /**
   * Create a new instance of the Bind Group.
   * @param resources - The resources that are bound together for use by a shader.
   */
  constructor(t) {
    this.resources = /* @__PURE__ */ Object.create(null), this._resourceKeysValue = null, this._dirty = !0;
    let e = 0;
    for (const s in t) {
      const r = t[s];
      this.setResource(r, e++);
    }
  }
  /**
   * The binding numbers in use in {@link BindGroup#resources}, ascending. Binding numbers can
   * have gaps, so per-draw loops index this list instead of running `for...in` over
   * `resources`, which builds a fresh key list on every call for integer keys.
   * @internal
   */
  get _resourceKeys() {
    return this._resourceKeysValue ?? (this._resourceKeysValue = Object.keys(this.resources).map(Number)), this._resourceKeysValue;
  }
  /**
   * A key used internally to match it up to a WebGPU BindGroup.
   * Lazily rebuilt from resource IDs when dirty.
   * @internal
   */
  get _key() {
    if (this._dirty) {
      this._dirty = !1;
      const t = [];
      let e = 0;
      for (const s in this.resources)
        t[e++] = this.resources[s] ? this.resources[s]._resourceId : -1;
      this._keyValue = t.join("|");
    }
    return this._keyValue;
  }
  /**
   * Set a resource at a given index. This function will
   * ensure that listeners will be removed from the current resource
   * and added to the new resource.
   * @param resource - The resource to set.
   * @param index - The index to set the resource at.
   */
  setResource(t, e) {
    const s = this.resources[e];
    t !== s && (s && s.off?.("change", this.onResourceChange, this), t.on?.("change", this.onResourceChange, this), s === void 0 && (this._resourceKeysValue = null), this.resources[e] = t, this._dirty = !0);
  }
  /**
   * Returns the resource at the current specified index.
   * @param index - The index of the resource to get.
   * @returns - The resource at the specified index.
   */
  getResource(t) {
    return this.resources[t];
  }
  /**
   * Used internally to 'touch' each resource, to ensure that the GC
   * knows that all resources in this bind group are still being used.
   * @param now - The current time in milliseconds.
   * @internal
   */
  _touch(t) {
    const e = this.resources, s = this._resourceKeys;
    for (let r = 0; r < s.length; r++) {
      const n = e[s[r]];
      n && (n._gcLastUsed = t);
    }
  }
  /** Destroys this bind group and removes all listeners. */
  destroy() {
    const t = this.resources;
    for (const e in t)
      t[e]?.off?.("change", this.onResourceChange, this);
    this.resources = null, this._resourceKeysValue = null;
  }
  onResourceChange(t) {
    if (this._dirty = !0, t.destroyed) {
      const e = this.resources;
      for (const s in e)
        e[s] === t && (e[s] = null);
      X(`[BindGroup] a '${t._resourceType}' was destroyed while still bound to a shader. Remove it from the shader before destroying it.`);
    }
  }
}
var $ = /* @__PURE__ */ ((i) => (i[i.WEBGL = 1] = "WEBGL", i[i.WEBGPU = 2] = "WEBGPU", i[i.CANVAS = 4] = "CANVAS", i[i.BOTH = 3] = "BOTH", i))($ || {});
class T {
  /**
   * @param data - A dictionary of constants to set on the shader.
   * Keys should match the constant names in the WGSL shader.
   */
  constructor(t) {
    this.data = { ...t };
    const e = Object.keys(t).sort().map((s) => `${s}:${t[s]}`).join("|");
    this.id = P(e, "shader-overrides");
  }
  /**
   * Creates a ShaderOverrides instance from a plain object or existing instance.
   * @param overrides - The overrides to convert.
   * @returns A ShaderOverrides instance.
   */
  static from(t) {
    return t instanceof T ? t : new T(t);
  }
}
class j extends S {
  constructor(t) {
    super(), this.uid = _("shader"), this._uniformBindMap = /* @__PURE__ */ Object.create(null), this._ownedBindGroups = [], this._destroyed = !1;
    let {
      gpuProgram: e,
      glProgram: s,
      groups: r,
      resources: n,
      compatibleRenderers: a,
      groupMap: o,
      overrides: l
    } = t;
    this._overrides = l ? T.from(l) : null, this.gpuProgram = e, this.glProgram = s, a === void 0 && (a = 0, e && (a |= $.WEBGPU), s && (a |= $.WEBGL)), this.compatibleRenderers = a;
    const d = {};
    if (o)
      for (const p in o)
        for (const u in o[p]) {
          const c = o[p][u];
          d[c] = {
            group: p,
            binding: u,
            name: c
          };
        }
    if (!n && !r && (n = {}), n && r)
      throw new Error("[Shader] Cannot have both resources and groups");
    if (!e && r && !o)
      throw new Error("[Shader] No group map or WebGPU shader provided - consider using resources instead.");
    if (e && r && !o) {
      const p = e.structsAndGroups.groups;
      o = {}, p.forEach((u) => {
        o[u.group] = o[u.group] || {}, o[u.group][u.binding] = u.name, d[u.name] = u;
      });
    } else if (n) {
      r = {}, o || (o = {}), e && e.structsAndGroups.groups.forEach((c) => {
        o[c.group] = o[c.group] || {}, o[c.group][c.binding] = c.name, d[c.name] = c;
      });
      let p = 0;
      for (const u in n)
        d[u] || (e && !s && X(`[Shader] the resource '${u}' matches no binding in the WGSL source — is the name correct?`), r[99] || (r[99] = new R(), this._ownedBindGroups.push(r[99])), d[u] = { group: 99, binding: p, name: u }, o[99] = o[99] || {}, o[99][p] = u, p++);
      for (const u in n) {
        const c = u;
        let m = n[u];
        !m.source && !m._resourceType && (m = new kt(m));
        const f = d[c];
        f && (r[f.group] || (r[f.group] = new R(), this._ownedBindGroups.push(r[f.group])), r[f.group].setResource(m, f.binding));
      }
    }
    this.groups = r, this._uniformBindMap = o, this.resources = this._buildResourceAccessor(r, d);
  }
  /**
   * Sometimes a resource group will be provided later (for example global uniforms)
   * In such cases, this method can be used to let the shader know about the group.
   * @param name - the name of the resource group
   * @param groupIndex - the index of the group (should match the webGPU shader group location)
   * @param bindIndex - the index of the bind point (should match the webGPU shader bind point)
   */
  addResource(t, e, s) {
    var r, n;
    (r = this._uniformBindMap)[e] || (r[e] = {}), (n = this._uniformBindMap[e])[s] || (n[s] = t), this.groups[e] || (this.groups[e] = new R(), this._ownedBindGroups.push(this.groups[e]));
  }
  _buildResourceAccessor(t, e) {
    const s = {};
    for (const r in e) {
      const n = e[r];
      Object.defineProperty(s, n.name, {
        get() {
          return t[n.group].getResource(n.binding);
        },
        set(a) {
          t[n.group].setResource(a, n.binding);
        }
      });
    }
    return s;
  }
  /**
   * Use to destroy the shader when its not longer needed.
   * It will destroy the resources and remove listeners.
   * @param destroyPrograms - if the programs should be destroyed as well.
   * Make sure its not being used by other shaders!
   */
  destroy(t = !1) {
    this._destroyed || (this._destroyed = !0, this.emit("destroy", this), t && (this.gpuProgram?.destroy(), this.glProgram?.destroy()), this.gpuProgram = null, this.glProgram = null, this.removeAllListeners(), this._uniformBindMap = null, this._ownedBindGroups.forEach((e) => {
      e.destroy();
    }), this._ownedBindGroups = null, this.resources = null, this.groups = null, this._overrides = null);
  }
  static from(t) {
    const { gpu: e, gl: s, ...r } = t;
    let n, a;
    return e && (n = A.from(e)), s && (a = st.from(s)), new j({
      gpuProgram: n,
      glProgram: a,
      ...r
    });
  }
}
const Nt = {
  normal: 0,
  add: 1,
  multiply: 2,
  screen: 3,
  overlay: 4,
  erase: 5,
  "normal-npm": 6,
  "add-npm": 7,
  "screen-npm": 8,
  min: 9,
  max: 10
}, Vt = {
  BLEND: 0,
  OFFSET: 1,
  CULLING: 2,
  DEPTH_TEST: 3,
  WINDING: 4,
  DEPTH_MASK: 5
}, { BLEND: M, OFFSET: D, CULLING: G, DEPTH_TEST: O, WINDING: I, DEPTH_MASK: z } = Vt, L = class ot {
  constructor() {
    this.data = 0, this.blendMode = "normal", this.polygonOffset = 0, this.blend = !0, this.depthMask = !0;
  }
  /**
   * Activates blending of the computed fragment color values.
   * @default true
   */
  get blend() {
    return !!(this.data & 1 << M);
  }
  set blend(t) {
    !!(this.data & 1 << M) !== t && (this.data ^= 1 << M);
  }
  /**
   * Activates adding an offset to depth values of polygon's fragments
   * @default false
   */
  get offsets() {
    return !!(this.data & 1 << D);
  }
  set offsets(t) {
    !!(this.data & 1 << D) !== t && (this.data ^= 1 << D);
  }
  /** The culling settings for this state none - No culling back - Back face culling front - Front face culling */
  set cullMode(t) {
    if (t === "none") {
      this.culling = !1;
      return;
    }
    this.culling = !0, this.clockwiseFrontFace = t === "front";
  }
  get cullMode() {
    return this.culling ? this.clockwiseFrontFace ? "front" : "back" : "none";
  }
  /**
   * Activates culling of polygons.
   * @default false
   */
  get culling() {
    return !!(this.data & 1 << G);
  }
  set culling(t) {
    !!(this.data & 1 << G) !== t && (this.data ^= 1 << G);
  }
  /**
   * Activates depth comparisons and updates to the depth buffer.
   * @default false
   */
  get depthTest() {
    return !!(this.data & 1 << O);
  }
  set depthTest(t) {
    !!(this.data & 1 << O) !== t && (this.data ^= 1 << O);
  }
  /**
   * Enables or disables writing to the depth buffer.
   * @default true
   */
  get depthMask() {
    return !!(this.data & 1 << z);
  }
  set depthMask(t) {
    !!(this.data & 1 << z) !== t && (this.data ^= 1 << z);
  }
  /**
   * Specifies whether or not front or back-facing polygons can be culled.
   * @default false
   */
  get clockwiseFrontFace() {
    return !!(this.data & 1 << I);
  }
  set clockwiseFrontFace(t) {
    !!(this.data & 1 << I) !== t && (this.data ^= 1 << I);
  }
  /**
   * The blend mode to be applied when this state is set. Apply a value of `normal` to reset the blend mode.
   * Setting this mode to anything other than NO_BLEND will automatically switch blending on.
   * @default 'normal'
   */
  get blendMode() {
    return this._blendMode;
  }
  set blendMode(t) {
    this.blend = t !== "none", this._blendMode = t, this._blendModeId = Nt[t] || 0;
  }
  /**
   * The polygon offset. Setting this property to anything other than 0 will automatically enable polygon offset fill.
   * @default 0
   */
  get polygonOffset() {
    return this._polygonOffset;
  }
  set polygonOffset(t) {
    this.offsets = !!t, this._polygonOffset = t;
  }
  toString() {
    return `[pixi.js/core:State blendMode=${this.blendMode} clockwiseFrontFace=${this.clockwiseFrontFace} culling=${this.culling} depthMask=${this.depthMask} polygonOffset=${this.polygonOffset}]`;
  }
  /**
   * A quickly getting an instance of a State that is configured for 2d rendering.
   * @returns a new State with values set for 2d rendering
   */
  static for2d() {
    const t = new ot();
    return t.depthTest = !1, t.depthMask = !1, t.blend = !0, t;
  }
};
L.default2d = L.for2d();
let $t = L;
const at = class W extends j {
  /**
   * @param options - The optional parameters of this filter.
   */
  constructor(t) {
    t = { ...W.defaultOptions, ...t }, super(t), this.enabled = !0, this._state = $t.for2d(), this.blendMode = t.blendMode, this.padding = t.padding, typeof t.antialias == "boolean" ? this.antialias = t.antialias ? "on" : "off" : this.antialias = t.antialias, this.resolution = t.resolution, this.blendRequired = t.blendRequired, this.clipToViewport = t.clipToViewport, this.addResource("uTexture", 0, 1), t.blendRequired && this.addResource("uBackTexture", 0, 3);
  }
  /**
   * Applies the filter
   * @param filterManager - The renderer to retrieve the filter from
   * @param input - The input render target.
   * @param output - The target to output to.
   * @param clearMode - Should the output be cleared before rendering to it
   */
  apply(t, e, s, r) {
    t.applyFilter(this, e, s, r);
  }
  /**
   * Get the blend mode of the filter.
   * @default "normal"
   */
  get blendMode() {
    return this._state.blendMode;
  }
  /** Sets the blend mode of the filter. */
  set blendMode(t) {
    this._state.blendMode = t;
  }
  /**
   * A short hand function to create a filter based of a vertex and fragment shader src.
   * @param options
   * @returns A shiny new PixiJS filter!
   */
  static from(t) {
    const { gpu: e, gl: s, ...r } = t;
    let n, a;
    return e && (n = A.from(e)), s && (a = st.from(s)), new W({
      gpuProgram: n,
      glProgram: a,
      ...r
    });
  }
};
at.defaultOptions = {
  blendMode: "normal",
  resolution: 1,
  padding: 0,
  antialias: "off",
  blendRequired: !1,
  clipToViewport: !0
};
let Kt = at;
var g = /* @__PURE__ */ ((i) => (i[i.MAP_READ = 1] = "MAP_READ", i[i.MAP_WRITE = 2] = "MAP_WRITE", i[i.COPY_SRC = 4] = "COPY_SRC", i[i.COPY_DST = 8] = "COPY_DST", i[i.INDEX = 16] = "INDEX", i[i.VERTEX = 32] = "VERTEX", i[i.UNIFORM = 64] = "UNIFORM", i[i.STORAGE = 128] = "STORAGE", i[i.INDIRECT = 256] = "INDIRECT", i[i.QUERY_RESOLVE = 512] = "QUERY_RESOLVE", i[i.STATIC = 1024] = "STATIC", i))(g || {});
class B extends S {
  /**
   * Creates a new Buffer with the given options
   * @param options - the options for the buffer
   */
  constructor(t) {
    let { data: e, size: s } = t;
    const { usage: r, label: n, shrinkToFit: a } = t;
    super(), this._gpuData = /* @__PURE__ */ Object.create(null), this._gcLastUsed = -1, this.autoGarbageCollect = !0, this.uid = _("buffer"), this._resourceType = "buffer", this._resourceId = _("resource"), this._updateID = 1, this._updateOffset = 0, this._dataInt32 = null, this.shrinkToFit = !0, this.destroyed = !1, e instanceof Array && (e = new Float32Array(e)), this._data = e, s ?? (s = e?.byteLength);
    const o = !!e;
    this.descriptor = {
      size: s,
      usage: r,
      mappedAtCreation: o,
      label: n
    }, this.shrinkToFit = a ?? !0;
  }
  /** the data in the buffer */
  get data() {
    return this._data;
  }
  set data(t) {
    this.setDataWithSize(t, t.length, !0);
  }
  get dataInt32() {
    return this._dataInt32 || (this._dataInt32 = new Int32Array(this.data.buffer)), this._dataInt32;
  }
  /** whether the buffer is static or not */
  get static() {
    return !!(this.descriptor.usage & g.STATIC);
  }
  set static(t) {
    t ? this.descriptor.usage |= g.STATIC : this.descriptor.usage &= ~g.STATIC;
  }
  /**
   * Sets the data in the buffer to the given value. This will immediately update the buffer on the GPU.
   * If you only want to update a subset of the buffer, you can pass in the size of the data.
   * @param value - the data to set
   * @param size - the size of the data in bytes
   * @param syncGPU - should the buffer be updated on the GPU immediately?
   */
  setDataWithSize(t, e, s) {
    if (this._updateID++, this._updateSize = e * t.BYTES_PER_ELEMENT, this._updateOffset = 0, this._data === t) {
      s && this.emit("update", this);
      return;
    }
    const r = this._data;
    if (this._data = t, this._dataInt32 = null, !r || r.length !== t.length) {
      !this.shrinkToFit && r && t.byteLength < r.byteLength ? s && this.emit("update", this) : (this.descriptor.size = t.byteLength, this._resourceId = _("resource"), this.emit("change", this));
      return;
    }
    s && this.emit("update", this);
  }
  /**
   * updates the buffer on the GPU to reflect the data in the buffer.
   * By default it will update the entire buffer. If you only want to update a subset of the buffer,
   * you can pass in the size of the buffer to update.
   * @param sizeInBytes - the new size of the buffer in bytes
   * @param offsetInBytes - the offset to start updating from
   */
  update(t, e) {
    this._updateSize = t ?? this._updateSize, this._updateOffset = e || 0, this._updateID++, this.emit("update", this);
  }
  /** Unloads the buffer from the GPU */
  unload() {
    this.emit("unload", this);
    for (const t in this._gpuData)
      this._gpuData[t]?.destroy();
    this._gpuData = /* @__PURE__ */ Object.create(null), this.destroyed || (this._resourceId = _("resource"), this.emit("change", this));
  }
  /** Destroys the buffer */
  destroy() {
    this.destroyed = !0, this.unload(), this.emit("destroy", this), this.emit("change", this), this._data = null, this.descriptor = null, this.removeAllListeners();
  }
}
function ut(i, t) {
  if (!(i instanceof B)) {
    let e = t ? g.INDEX : g.VERTEX;
    i instanceof Array && (t ? (i = new Uint32Array(i), e = g.INDEX | g.COPY_DST) : (i = new Float32Array(i), e = g.VERTEX | g.COPY_DST)), i = new B({
      data: i,
      label: t ? "index-mesh-buffer" : "vertex-mesh-buffer",
      usage: e
    });
  }
  return i;
}
function Lt(i, t, e) {
  const s = i.getAttribute(t);
  if (!s)
    return e.minX = 0, e.minY = 0, e.maxX = 0, e.maxY = 0, e;
  const r = s.buffer.data;
  let n = 1 / 0, a = 1 / 0, o = -1 / 0, l = -1 / 0;
  const d = r.BYTES_PER_ELEMENT, p = (s.offset || 0) / d, u = (s.stride || 8) / d;
  for (let c = p; c < r.length; c += u) {
    const m = r[c], f = r[c + 1];
    m > o && (o = m), f > l && (l = f), m < n && (n = m), f < a && (a = f);
  }
  return e.minX = n, e.minY = a, e.maxX = o, e.maxY = l, e;
}
function Wt(i) {
  return (i instanceof B || Array.isArray(i) || i.BYTES_PER_ELEMENT) && (i = {
    buffer: i
  }), i.buffer = ut(i.buffer, !1), i;
}
class Yt extends S {
  /**
   * Create a new instance of a geometry
   * @param options - The options for the geometry.
   */
  constructor(t = {}) {
    super(), this._gpuData = /* @__PURE__ */ Object.create(null), this.autoGarbageCollect = !0, this._gcLastUsed = -1, this.uid = _("geometry"), this._layoutKey = 0, this.instanceCount = 1, this.indexCount = 0, this._bounds = new dt(), this._boundsDirty = !0, this._vertexCount = 0, this._vertexCountDirty = !0;
    const { attributes: e, indexBuffer: s, topology: r } = t;
    if (this.buffers = [], this.attributes = {}, e)
      for (const n in e)
        this.addAttribute(n, e[n]);
    this.instanceCount = t.instanceCount ?? 1, this.indexCount = t.indexCount ?? 0, s && this.addIndex(s), this.topology = r || "triangle-list";
  }
  onBufferUpdate() {
    this._boundsDirty = !0, this._vertexCountDirty = !0, this.emit("update", this);
  }
  /**
   * Returns the requested attribute.
   * @param id - The name of the attribute required
   * @returns - The attribute requested.
   */
  getAttribute(t) {
    return this.attributes[t];
  }
  /**
   * Returns the index buffer
   * @returns - The index buffer.
   */
  getIndex() {
    return this.indexBuffer;
  }
  /**
   * Returns the requested buffer.
   * @param id - The name of the buffer required.
   * @returns - The buffer requested.
   */
  getBuffer(t) {
    return this.getAttribute(t).buffer;
  }
  /**
   * The number of vertices in this geometry, derived from the first non-instanced attribute.
   * The value is cached and only recalculated when the geometry's buffers or attributes change.
   */
  get vertexCount() {
    if (!this._vertexCountDirty) return this._vertexCount;
    this._vertexCountDirty = !1;
    const t = this.attributes;
    for (const e in t) {
      const s = t[e];
      if (s.instance) continue;
      const r = s.buffer;
      return this._vertexCount = r.data.length / (s.stride / 4 || s.size), this._vertexCount;
    }
    return this._vertexCount = 0, 0;
  }
  /**
   * Used to figure out how many vertices there are in this geometry
   * @returns the number of vertices in the geometry
   * @deprecated since 8.20.0, use {@link Geometry.vertexCount} instead
   */
  getSize() {
    return N("8.20.0", "Geometry.getSize is deprecated, please use Geometry.vertexCount instead."), this.vertexCount;
  }
  /**
   * Adds an attribute to the geometry.
   * @param name - The name of the attribute to add.
   * @param attributeOption - The attribute option to add.
   */
  addAttribute(t, e) {
    const s = Wt(e);
    this.buffers.indexOf(s.buffer) === -1 && (this.buffers.push(s.buffer), s.buffer.on("update", this.onBufferUpdate, this), s.buffer.on("change", this.onBufferUpdate, this)), this.attributes[t] = s, this._vertexCountDirty = !0;
  }
  /**
   * Adds an index buffer to the geometry.
   * @param indexBuffer - The index buffer to add. Can be a Buffer, TypedArray, or an array of numbers.
   */
  addIndex(t) {
    this.indexBuffer = ut(t, !0), this.buffers.push(this.indexBuffer);
  }
  /** Returns the bounds of the geometry. */
  get bounds() {
    return this._boundsDirty ? (this._boundsDirty = !1, Lt(this, "aPosition", this._bounds)) : this._bounds;
  }
  /** Unloads the geometry from the GPU. */
  unload() {
    this.emit("unload", this);
    for (const t in this._gpuData)
      this._gpuData[t]?.destroy();
    this._gpuData = /* @__PURE__ */ Object.create(null);
  }
  /**
   * destroys the geometry.
   * @param destroyBuffers - destroy the buffers associated with this geometry
   */
  destroy(t = !1) {
    this.emit("destroy", this);
    for (const e of this.buffers)
      e.off("update", this.onBufferUpdate, this), e.off("change", this.onBufferUpdate, this), t && e.destroy();
    this.unload(), this.removeAllListeners(), this.attributes = null, this.buffers = null, this.indexBuffer = null, this._bounds = null;
  }
}
const k = 32767;
function J(i, t) {
  return (i << 17) + (t << 2);
}
class Bt {
  constructor(t) {
    this._buckets = /* @__PURE__ */ new Map(), this._screens = new ft(), this._enableFullScreen = !1, this.canvasOptions = t || {};
  }
  /**
   * Has no effect. The pool sizes canvases to the screens registered with
   * {@link CanvasPoolClass#setScreenSize|setScreenSize}.
   * @deprecated since 8.21.0
   */
  get enableFullScreen() {
    return N(K, "CanvasPool.enableFullScreen is no longer used, the pool sizes canvases to the screens registered with setScreenSize."), this._enableFullScreen;
  }
  set enableFullScreen(t) {
    N(K, "CanvasPool.enableFullScreen is no longer used, the pool sizes canvases to the screens registered with setScreenSize."), this._enableFullScreen = t;
  }
  /**
   * Creates texture with params that were specified in pool constructor.
   * @param pixelWidth - Width of texture in pixels.
   * @param pixelHeight - Height of texture in pixels.
   */
  _createCanvasAndContext(t, e) {
    const s = tt.get().createCanvas();
    s.width = t, s.height = e;
    const r = s.getContext("2d");
    return { canvas: s, context: r };
  }
  /**
   * Gets a Power-of-Two canvas or screen sized canvas
   * @param minWidth - The minimum width of the canvas.
   * @param minHeight - The minimum height of the canvas.
   * @param resolution - The resolution of the canvas.
   * @returns The new canvas and its context.
   */
  getOptimalCanvasAndContext(t, e, s = 1) {
    const { width: r, height: n } = this.getOptimalSize(t, e, s);
    (r > k || n > k) && X(`CanvasPool: ${r}x${n} is larger than the ${k}px pool key limit, canvases of this size may be pooled together`);
    const a = J(r, n);
    let o = this._buckets.get(a);
    o || (o = [], this._buckets.set(a, o));
    let l = o.pop();
    return l || (l = this._createCanvasAndContext(r, n)), l;
  }
  /**
   * The backing size, in physical pixels, that
   * {@link CanvasPoolClass#getOptimalCanvasAndContext|getOptimalCanvasAndContext} would allocate for a request,
   * without taking a canvas from the pool.
   *
   * Each axis is the next power of two, or the smallest registered screen the request fits inside
   * (see {@link CanvasPoolClass#setScreenSize|setScreenSize}).
   * @param minWidth - The minimum width of the canvas.
   * @param minHeight - The minimum height of the canvas.
   * @param resolution - The resolution of the canvas.
   * @returns The width and height the pooled canvas would have, in physical pixels.
   */
  getOptimalSize(t, e, s = 1) {
    const r = Math.ceil(t * s - 1e-6), n = Math.ceil(e * s - 1e-6), a = Y(r), o = this._screens.getFittingWidth(r), l = Y(n), d = this._screens.getFittingHeight(n);
    return {
      width: o !== void 0 ? Math.min(o, a) : a,
      height: d !== void 0 ? Math.min(d, l) : l
    };
  }
  /**
   * Place a canvas back into the pool.
   * @param canvasAndContext
   */
  returnCanvasAndContext(t) {
    const e = t.canvas, { width: s, height: r } = e, n = this._buckets.get(J(s, r));
    n && (t.context.resetTransform(), t.context.clearRect(0, 0, s, r), n.push(t));
  }
  /**
   * Registers the screen size of a renderer with the pool, in physical pixels.
   *
   * While a screen is registered, a request that fits inside it on an axis is given that screen's size on
   * that axis instead of the next power of two, which stops a full screen canvas from being allocated far
   * larger than the screen. Requests larger than every registered screen on an axis keep the power of two
   * size - the pool never rounds a request up to a screen it does not fit in.
   * @param rendererUid - The uid of the renderer, used to update or remove this screen later.
   * @param pixelWidth - The width of the screen in physical pixels.
   * @param pixelHeight - The height of the screen in physical pixels.
   */
  setScreenSize(t, e, s) {
    this._screens.set(t, e, s) && this._pruneScreenCanvases();
  }
  /**
   * Removes a screen previously registered with
   * {@link CanvasPoolClass#setScreenSize|setScreenSize}, dropping any idle canvases that were
   * only being kept for it.
   * @param rendererUid - The uid the screen was registered with.
   */
  removeScreen(t) {
    this._screens.remove(t) && this._pruneScreenCanvases();
  }
  /** Clears the pool. */
  clear() {
    this._buckets.clear();
  }
  /**
   * Drops the idle canvases in every bucket that has a non power of two dimension matching no live
   * screen. Power of two buckets are always kept, as any request can fall back to them.
   */
  _pruneScreenCanvases() {
    for (const [t] of this._buckets) {
      const e = t >>> 17, s = t >>> 2 & 32767;
      (H(e) || this._screens.hasWidth(e)) && (H(s) || this._screens.hasHeight(s)) || this._buckets.delete(t);
    }
  }
}
const Xt = new Bt();
pt.register(Xt);
export {
  R as B,
  Xt as C,
  Kt as F,
  st as G,
  $ as R,
  $t as S,
  kt as U,
  B as a,
  g as b,
  P as c,
  T as d,
  j as e,
  Yt as f,
  Ct as g,
  Vt as h,
  mt as i,
  A as j
};
