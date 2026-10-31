import { f as g, w as B, D as E, J as te, K as S, j as O, R as L, h as T, M as re, T as W, A as Fe } from "./widget-BbLQYH9_.js";
import { g as se } from "./getTextureBatchBindGroup-CPLiZT6R.js";
import { G as ie, f as De, S as D, R as ke, g as ne, h as Ie, r as ae, i as ze, a as We, j as Ve } from "./RenderTargetSystem-CzxsPppb.js";
import { c as He, u as Ne, U as Ke, B as $e, G as je, e as V, g as qe, l as Ye, a as Xe, t as Je } from "./getTexelRangeRects-BAEKYNtZ.js";
import { S as oe, b as F, a as Ze, B as ue, c as H, d as Qe, U as ce, C as N, e as de, R as et } from "./CanvasPool-Cchv8oVd.js";
const M = oe.for2d();
class le {
  start(e, t, r) {
    const s = e.renderer, i = s.encoder, n = r.gpuProgram;
    this._shader = r, this._geometry = t, i.setGeometry(t, n), M.blendMode = "normal", s.pipeline.getPipeline(
      t,
      n,
      M,
      void 0,
      r._overrides
    );
    const a = s.globalUniforms.bindGroup;
    i.resetBindGroup(1), i.setBindGroup(0, a, n);
  }
  execute(e, t) {
    const r = this._shader.gpuProgram, s = e.renderer, i = s.encoder;
    if (!t.bindGroup) {
      const o = t.textures;
      t.bindGroup = se(
        o.textures,
        o.count,
        s.limits.maxBatchableTextures
      );
    }
    M.blendMode = t.blendMode;
    const n = s.bindGroup.getBindGroup(
      t.bindGroup,
      r,
      1
    ), a = s.pipeline.getPipeline(
      this._geometry,
      r,
      M,
      t.topology,
      this._shader._overrides
    );
    t.bindGroup._touch(s.gc.now), i.setPipeline(a), i.renderPassEncoder.setBindGroup(1, n), i.renderPassEncoder.drawIndexed(t.size, 1, t.start);
  }
}
le.extension = {
  type: [
    g.WebGPUPipesAdaptor
  ],
  name: "batch"
};
class tt {
  constructor(e, t) {
    this.autoGarbageCollect = !0, this._gpuData = null, this.gpuBindGroup = e, this._gcLastUsed = t;
  }
  /**
   * Native bind groups have no destroy; dropping the reference is the whole release. Anything
   * still holding the group (a recorded render bundle, a graphics batch) keeps it alive, and the
   * next immediate-mode bind simply recreates the cache entry.
   */
  unload() {
    this.gpuBindGroup = null;
  }
}
class he {
  constructor(e) {
    this._hash = /* @__PURE__ */ Object.create(null), this._renderer = e, e.gc.addResourceHash(this, "_hash", "resource"), e.gc.addCollection(this, "_hash", "hash");
  }
  contextChange(e) {
    this._gpu = e, this._hash = /* @__PURE__ */ Object.create(null);
  }
  getBindGroup(e, t, r) {
    const s = `${e._key}:${t._layoutKey << 4 | r}`, i = this._hash[s];
    return i ? (i._gcLastUsed = this._renderer.gc.now, i.gpuBindGroup) : this._createBindGroup(s, e, t, r);
  }
  _createBindGroup(e, t, r, s) {
    const i = this._gpu.device, n = r.layout[s], a = [], o = this._renderer;
    for (const p in n) {
      const d = t.resources[p] ?? t.resources[n[p]];
      if (!d || d.destroyed)
        throw new Error(`[BindGroup] the resource bound as '${p}' was destroyed while a shader still uses it. Remove it from the shader before destroying it.`);
      let m;
      if (d._resourceType === "uniformGroup") {
        const h = d;
        o.ubo.updateUniformGroup(h);
        const f = h.buffer;
        m = {
          buffer: o.buffer.getGPUBuffer(f),
          offset: 0,
          size: f.descriptor.size
        };
      } else if (d._resourceType === "buffer") {
        const h = d;
        m = {
          buffer: o.buffer.getGPUBuffer(h),
          offset: 0,
          size: h.descriptor.size
        };
      } else if (d._resourceType === "bufferResource") {
        const h = d;
        m = {
          buffer: o.buffer.getGPUBuffer(h.buffer),
          offset: h.offset,
          size: h.size ?? h.buffer.descriptor.size
        };
      } else if (d._resourceType === "textureSampler") {
        const h = d;
        m = o.texture.getGpuSampler(h);
      } else if (d._resourceType === "textureSource") {
        const h = d;
        m = o.texture.getTextureView(h);
      } else if (d._resourceType === "textureView") {
        const h = d;
        m = o.texture.getTextureView(h.source, h.viewDescriptor);
      }
      a.push({
        binding: n[p],
        resource: m
      });
    }
    const c = o.shader.getProgramData(r).bindGroups[s], l = i.createBindGroup({
      layout: c,
      entries: a
    });
    return this._hash[e] = new tt(l, o.gc.now), l;
  }
  destroy() {
    this._hash = null, this._renderer = null;
  }
}
he.extension = {
  type: [
    g.WebGPUSystem
  ],
  name: "bindGroup"
};
class rt {
  constructor(e) {
    this.gpuBuffer = e;
  }
  destroy() {
    this.gpuBuffer.destroy(), this.gpuBuffer = null;
  }
}
class pe {
  constructor(e) {
    this._renderer = e, this._managedBuffers = new ie({
      renderer: e,
      type: "resource",
      onUnload: this.onBufferUnload.bind(this),
      name: "gpuBuffer"
    });
  }
  contextChange(e) {
    this._gpu = e, this.destroyAll();
  }
  getGPUBuffer(e) {
    return e._gcLastUsed = this._renderer.gc.now, e._gpuData[this._renderer.uid]?.gpuBuffer || this.createGPUBuffer(e);
  }
  updateBuffer(e) {
    const t = this.getGPUBuffer(e), r = e.data;
    return e._updateID && r && (e._updateID = 0, this._gpu.device.queue.writeBuffer(
      t,
      e._updateOffset,
      r.buffer,
      r.byteOffset + e._updateOffset,
      // round to the nearest 4 bytes
      (e._updateSize || r.byteLength) + 3 & -4
    )), t;
  }
  /** dispose all WebGL resources of all managed buffers */
  destroyAll() {
    this._managedBuffers.removeAll();
  }
  onBufferUnload(e) {
    e.off("update", this.updateBuffer, this), e.off("change", this.onBufferChange, this);
  }
  createGPUBuffer(e) {
    const t = this._gpu.device.createBuffer(e.descriptor);
    return e._updateID = 0, e.data && (De(
      e.data.buffer,
      t.getMappedRange(),
      e.data.byteOffset,
      e.data.byteLength
    ), t.unmap()), e._gpuData[this._renderer.uid] = new rt(t), this._managedBuffers.add(e) && (e.on("update", this.updateBuffer, this), e.on("change", this.onBufferChange, this)), t;
  }
  onBufferChange(e) {
    this._managedBuffers.remove(e), e._updateID = 0, this.createGPUBuffer(e);
  }
  destroy() {
    this._managedBuffers.destroy(), this._renderer = null, this._gpu = null;
  }
}
pe.extension = {
  type: [
    g.WebGPUSystem
  ],
  name: "buffer"
};
class st {
  constructor({ minUniformOffsetAlignment: e }) {
    this._minUniformOffsetAlignment = 256, this.byteIndex = 0, this._minUniformOffsetAlignment = e, this.data = new Float32Array(65535);
  }
  clear() {
    this.byteIndex = 0;
  }
  addEmptyGroup(e) {
    if (e > this._minUniformOffsetAlignment / 4)
      throw new Error(`UniformBufferBatch: array is too large: ${e * 4}`);
    const t = this.byteIndex;
    let r = t + e * 4;
    if (r = Math.ceil(r / this._minUniformOffsetAlignment) * this._minUniformOffsetAlignment, r > this.data.length * 4)
      throw new Error("UniformBufferBatch: ubo batch got too big");
    return this.byteIndex = r, t;
  }
  addGroup(e) {
    const t = this.addEmptyGroup(e.length);
    for (let r = 0; r < e.length; r++)
      this.data[t / 4 + r] = e[r];
    return t;
  }
  destroy() {
    this.data = null;
  }
}
class fe {
  constructor(e) {
    this._colorMaskCache = 15, this._renderer = e;
  }
  setMask(e) {
    this._colorMaskCache !== e && (this._colorMaskCache = e, this._renderer.pipeline.setColorMask(e));
  }
  destroy() {
    this._renderer = null, this._colorMaskCache = null;
  }
}
fe.extension = {
  type: [
    g.WebGPUSystem
  ],
  name: "colorMask"
};
const it = /* @__PURE__ */ new Set(["apple", "arm", "qualcomm", "img-tec"]);
class k {
  /**
   * @param {WebGPURenderer} renderer - The renderer this System works for.
   */
  constructor(e) {
    this._renderer = e;
  }
  async init(e) {
    return this._initPromise ? this._initPromise : (this._options = e, this._initPromise = (e.gpu ? Promise.resolve(e.gpu) : this._createDeviceAndAdaptor(e)).then((t) => this._setGpu(t)), this._initPromise);
  }
  _setGpu(e) {
    this.gpu = e, this.extensions = {
      transientAttachment: typeof GPUTextureUsage.TRANSIENT_ATTACHMENT == "number",
      tileBased: it.has(e.adapter?.info?.vendor)
    }, this._options.gpu || e.device.lost.then(() => this._restoreDevice()).catch((t) => B("WebGPU device was lost and could not be restored", t)), this._renderer.runners.contextChange.emit(this.gpu);
  }
  async _restoreDevice() {
    if (!this._renderer) return;
    const e = await this._createDeviceAndAdaptor(this._options);
    if (!this._renderer) {
      e.device.destroy();
      return;
    }
    this._setGpu(e);
  }
  /**
   * Handle the context change event
   * @param gpu
   */
  contextChange(e) {
    this._renderer.gpu = e;
  }
  /**
   * Helper class to create a WebGL Context
   * @param {object} options - An options object that gets passed in to the canvas element containing the
   *    context attributes
   * @see https://developer.mozilla.org/en/docs/Web/API/HTMLCanvasElement/getContext
   * @returns {WebGLRenderingContext} the WebGL context
   */
  async _createDeviceAndAdaptor(e) {
    const t = await E.get().getNavigator().gpu.requestAdapter({
      powerPreference: e.powerPreference,
      forceFallbackAdapter: e.forceFallbackAdapter
    });
    if (!t)
      throw new Error("WebGPU not supported. No GPU adapter was returned by navigator.gpu.requestAdapter().");
    const r = [
      "texture-compression-bc",
      "texture-compression-astc",
      "texture-compression-etc2",
      "indirect-first-instance",
      // more formats for TextureSource `storage`
      "bgra8unorm-storage",
      "texture-formats-tier1"
    ].filter((i) => t.features.has(i)), s = await t.requestDevice({
      requiredFeatures: r,
      requiredLimits: {
        maxSampledTexturesPerShaderStage: t.limits.maxSampledTexturesPerShaderStage,
        maxSamplersPerShaderStage: t.limits.maxSamplersPerShaderStage
      }
    });
    return { adapter: t, device: s };
  }
  destroy() {
    this._options?.gpu || this.gpu?.device.destroy(), this.gpu = null, this.extensions = null, this._renderer = null;
  }
}
k.extension = {
  type: [
    g.WebGPUSystem
  ],
  name: "device"
};
k.defaultOptions = {
  /**
   * {@link WebGPUOptions.powerPreference}
   * @default default
   */
  powerPreference: void 0,
  /**
   * Force the use of the fallback adapter
   * @default false
   */
  forceFallbackAdapter: !1
};
class nt {
  /**
   * @param gpuBundle - The recorded native render bundle.
   * @param stateKey - The pipeline state key captured when recording began.
   * @param device - The device the bundle was recorded on.
   * @param label - Optional debug label for the bundle.
   */
  constructor(e, t, r, s) {
    this.gpuBundle = e, this.stateKey = t, this.device = r, this.label = s;
  }
}
class me {
  constructor(e) {
    this._boundBindGroup = /* @__PURE__ */ Object.create(null), this._boundVertexBuffer = /* @__PURE__ */ Object.create(null), this._renderer = e;
    for (let t = 0; t < 16; t++)
      this._boundBindGroup[t] = { bindGroup: null, program: null, key: null };
  }
  renderStart() {
    this.commandFinished = new Promise((e) => {
      this._resolveCommandFinished = e;
    }), this.commandEncoder = this._renderer.gpu.device.createCommandEncoder();
  }
  /**
   * Ends any open pass and begins one on the target's descriptor.
   * @param gpuRenderTarget - the target to render to
   * @returns the begun pass
   */
  beginRenderPass(e) {
    return this.endRenderPass(), this._clearCache(), this._passEncoder = this.commandEncoder.beginRenderPass(e.descriptor), this.renderPassEncoder = this._passEncoder, this._passEncoder;
  }
  endRenderPass() {
    this._passEncoder && this._passEncoder.end(), this.renderPassEncoder = null, this._passEncoder = null;
  }
  /**
   * Begins recording a render bundle. While recording, all draw commands are captured into a
   * {@link GPURenderBundleEncoder} instead of the active render pass. The current render pass
   * encoder is saved and restored when {@link endBundle} is called.
   *
   * Render bundles allow pre-recording of draw commands that can be replayed multiple times
   * via {@link executeBundle}, reducing CPU overhead for repeated draw sequences.
   * @param label - Optional debug label. Names the bundle in GPU captures and in the WebGPU
   * validation errors it can raise when replayed, instead of `(unlabeled)`.
   * @throws If a render bundle is already being recorded.
   */
  beginBundle(e) {
    if (this._passEncoder !== this.renderPassEncoder)
      throw new Error("Cannot begin a new render bundle while one is already being recorded.");
    this._clearCache();
    const t = this._renderer.pipeline, r = t.getBundleDescriptor();
    r.label = e, this._bundleStateKey = t.bundleStateKey, this._bundleLabel = e, this.renderPassEncoder = this._gpu.device.createRenderBundleEncoder(r);
  }
  /**
   * Finishes recording the current render bundle and restores the previous render pass encoder.
   * @returns The recorded {@link RenderBundle}, ready to be executed via {@link executeBundle} and
   * stamped with the pipeline state it baked so {@link isBundleValid} can vet it on later frames.
   */
  endBundle() {
    const e = this.renderPassEncoder;
    if (!e || !("finish" in e))
      throw new Error("endBundle called without an active render bundle.");
    const t = e.finish({ label: this._bundleLabel });
    return this.renderPassEncoder = this._passEncoder, this._clearCache(), new nt(t, this._bundleStateKey, this._gpu.device, this._bundleLabel);
  }
  /**
   * Checks whether a recorded bundle can still be replayed against the render target that is
   * bound now.
   *
   * A bundle permanently bakes the attachment state it was recorded with — color format(s),
   * color target count, depth/stencil format, sample count — and WebGPU rejects the entire
   * command buffer if any of it differs at execute time. It also bakes the front-face winding of
   * its pipelines, which WebGPU does *not* validate: once the target's {@link RenderTarget.flipY}
   * parity changes, replaying silently renders geometry inside out.
   *
   * Ask before replaying rather than after: only the caller owns the draw commands, so only the
   * caller can re-record. A missing bundle reports `false`, so `!isBundleValid(bundles[i])` reads
   * correctly on the first frame, before anything has been recorded.
   * @param bundle - The bundle to check, as returned by {@link endBundle}.
   * @returns `true` if the bundle is safe to execute right now, `false` if it must be re-recorded.
   */
  isBundleValid(e) {
    return e?.stateKey === this._renderer.pipeline.bundleStateKey && e.device === this._gpu.device;
  }
  /**
   * Replays previously recorded render bundles on the current render pass.
   * The bound state cache is cleared since a bundle may set its own pipeline, bind groups, and buffers.
   *
   * Pass a whole run of bundles rather than calling this once per bundle: WebGPU resets the pass
   * state after every call, so N calls cost N cache clears and N trips through the binding layer
   * for exactly the same result.
   *
   * Every bundle must have been recorded against a matching render target — check with
   * {@link isBundleValid} first and re-record if it says no, as Pixi cannot rebuild your draw
   * commands for you.
   * @param bundle - The render bundle to execute, or a run of them to execute in one call.
   */
  executeBundle(e) {
    const t = [];
    if (Array.isArray(e))
      for (let r = 0; r < e.length; r++)
        t[r] = this._getGpuBundle(e[r]);
    else
      t[0] = this._getGpuBundle(e);
    this._clearCache(), this._passEncoder.executeBundles(t);
  }
  /**
   * Unwraps a bundle for {@link executeBundle}, complaining first if it no longer matches the
   * bound render target — the winding half of that mismatch is invisible otherwise, since WebGPU
   * validates attachments but not front-face order.
   * @param bundle - The bundle being executed.
   * @returns The native bundle to hand to `executeBundles`.
   */
  _getGpuBundle(e) {
    return this.isBundleValid(e) || B(`Render bundle ${e?.label ?? "(unlabeled)"} was recorded against a different render target state or on a lost device. Re-record it — replaying it will either be rejected by WebGPU or draw with the wrong winding. Check encoder.isBundleValid(bundle) before executing.`), e.gpuBundle;
  }
  setViewport(e) {
    this._passEncoder.setViewport(e.x, e.y, e.width, e.height, 0, 1);
  }
  /**
   * Sets the stencil reference value for subsequent draws. This is a pass-level command, so it
   * always targets the real render pass — not a bundle encoder, which cannot set stencil state.
   * @param stencilReference - The stencil reference value to use.
   */
  setStencilReference(e) {
    this._passEncoder.setStencilReference(e);
  }
  setPipelineFromGeometryProgramAndState(e, t, r, s, i) {
    const n = this._renderer.pipeline.getPipeline(
      e,
      t,
      r,
      s,
      i
    );
    this.setPipeline(n);
  }
  setPipeline(e) {
    this._boundPipeline !== e && (this._boundPipeline = e, this.renderPassEncoder.setPipeline(e));
  }
  _setVertexBuffer(e, t) {
    this._boundVertexBuffer[e] !== t && (this._boundVertexBuffer[e] = t, this.renderPassEncoder.setVertexBuffer(e, this._renderer.buffer.updateBuffer(t)));
  }
  _setIndexBuffer(e) {
    if (this._boundIndexBuffer === e) return;
    this._boundIndexBuffer = e;
    const t = e.data.BYTES_PER_ELEMENT === 2 ? "uint16" : "uint32";
    this.renderPassEncoder.setIndexBuffer(this._renderer.buffer.updateBuffer(e), t);
  }
  resetBindGroup(e) {
    const t = this._boundBindGroup[e];
    t.bindGroup = null, t.program = null, t.key = null;
  }
  setBindGroup(e, t, r) {
    const s = this._boundBindGroup[e];
    if (s.bindGroup === t && s.program === r && s.key === t._key) return;
    s.bindGroup = t, s.program = r, s.key = t._key, t._touch(this._renderer.gc.now);
    const i = this._renderer.bindGroup.getBindGroup(t, r, e);
    this.renderPassEncoder.setBindGroup(e, i);
  }
  setGeometry(e, t) {
    const r = this._renderer.pipeline.getBufferNamesToBind(e, t);
    for (let s = 0; s < r.length; s++)
      this._setVertexBuffer(s, e.attributes[r[s]].buffer);
    e.indexBuffer && this._setIndexBuffer(e.indexBuffer);
  }
  _setShaderBindGroups(e, t) {
    const r = e.gpuProgram, s = r.layout;
    for (let i = 0; i < s.length; i++) {
      const n = e.groups[i];
      !s[i] || !n || (t || this._syncBindGroup(n), this.setBindGroup(i, n, r));
    }
  }
  _syncBindGroup(e) {
    const t = e.resources, r = e._resourceKeys;
    for (let s = 0; s < r.length; s++) {
      const i = t[r[s]];
      i && i.isUniformGroup && this._renderer.ubo.updateUniformGroup(i);
    }
  }
  draw(e) {
    const { geometry: t, shader: r, state: s, topology: i, size: n, start: a, baseVertex: o, instanceCount: c, skipSync: l, firstInstance: p } = e;
    this.setPipelineFromGeometryProgramAndState(t, r.gpuProgram, s, i, r._overrides), this.setGeometry(t, r.gpuProgram), this._setShaderBindGroups(r, l), t.indexBuffer ? this.renderPassEncoder.drawIndexed(
      n || t.indexCount || t.indexBuffer.data.length,
      c ?? t.instanceCount,
      a || 0,
      o || 0,
      p || 0
    ) : this.renderPassEncoder.draw(
      n || t.vertexCount,
      c ?? t.instanceCount,
      a || 0,
      p || 0
    );
  }
  /**
   * Sets up the pipeline, geometry, and bind groups then issues an indirect draw call.
   * Uses `drawIndexedIndirect` when the geometry has an index buffer, otherwise `drawIndirect`.
   * Draw parameters (vertex count, instance count, etc.) are read from the indirect buffer on the GPU.
   * @param options - The draw options.
   * @param options.geometry - The geometry to draw.
   * @param options.shader - The shader to use.
   * @param options.state - Optional render state (blending, depth, etc.).
   * @param options.topology - Optional primitive topology override.
   * @param options.skipSync - If true, skips syncing uniform groups to their GPU buffers.
   * @param options.indirectBuffer - The GPU buffer containing the indirect draw parameters.
   * @param options.indirectOffset - Byte offset into the indirect buffer.
   */
  drawIndirect(e) {
    const { geometry: t, shader: r, state: s, topology: i, skipSync: n, indirectBuffer: a, indirectOffset: o } = e;
    this.setPipelineFromGeometryProgramAndState(t, r.gpuProgram, s, i, r._overrides), this.setGeometry(t, r.gpuProgram), this._setShaderBindGroups(r, n), t.indexBuffer ? this.renderPassEncoder.drawIndexedIndirect(a, o) : this.renderPassEncoder.drawIndirect(a, o);
  }
  finishRenderPass() {
    this._passEncoder && (this._passEncoder.end(), this.renderPassEncoder = null, this._passEncoder = null);
  }
  postrender() {
    this.finishRenderPass(), this._gpu.device.queue.submit([this.commandEncoder.finish()]), this._resolveCommandFinished(), this.commandEncoder = null;
  }
  _clearCache() {
    for (let e = 0; e < 16; e++) {
      const t = this._boundBindGroup[e];
      t.bindGroup = null, t.program = null, t.key = null, this._boundVertexBuffer[e] = null;
    }
    this._boundIndexBuffer = null, this._boundPipeline = null;
  }
  destroy() {
    this._renderer = null, this._gpu = null, this._boundBindGroup = null, this._boundVertexBuffer = null, this._boundIndexBuffer = null, this._boundPipeline = null, this.renderPassEncoder = null, this._passEncoder = null;
  }
  contextChange(e) {
    this._gpu = e;
  }
}
me.extension = {
  type: [g.WebGPUSystem],
  name: "encoder",
  priority: 1
};
class ge {
  constructor(e) {
    this.supportsOverrideConstants = !1, this._renderer = e;
  }
  contextChange() {
    const e = this._renderer.device.gpu.device;
    this.maxTextures = Math.min(
      e.limits.maxSampledTexturesPerShaderStage,
      e.limits.maxSamplersPerShaderStage
    ), this.maxBatchableTextures = this.maxTextures, this._detectOverrideConstantsSupport(e);
  }
  _detectOverrideConstantsSupport(e) {
    e.pushErrorScope("validation");
    const t = e.createShaderModule({
      code: `override TEST_VALUE: f32 = 0.0;
@compute @workgroup_size(1) fn main() {}`
    });
    e.createComputePipeline({
      layout: "auto",
      compute: {
        module: t,
        entryPoint: "main",
        constants: { TEST_VALUE: 1 }
      }
    }), e.popErrorScope().then((r) => {
      this.supportsOverrideConstants = !r;
    });
  }
  destroy() {
  }
}
ge.extension = {
  type: [
    g.WebGPUSystem
  ],
  name: "limits"
};
class _e {
  constructor(e) {
    this._renderer = e, e.renderTarget.onRenderTargetChange.add(this);
  }
  contextChange() {
    this._activeGpuRenderTarget = null;
  }
  onRenderTargetChange(e) {
    const t = this._renderer.renderTarget.getGpuRenderTarget(e);
    this._activeRenderTarget = e, this._activeGpuRenderTarget = t, this.setStencilMode(t.stencilMode, t.stencilReference);
  }
  setStencilMode(e, t) {
    const r = this._activeGpuRenderTarget ?? (this._activeGpuRenderTarget = this._renderer.renderTarget.getGpuRenderTarget(this._activeRenderTarget));
    r.stencilMode = e, r.stencilReference = t;
    const s = this._renderer;
    s.pipeline.setStencilMode(e), s.encoder.setStencilReference(t);
  }
  destroy() {
    this._renderer.renderTarget.onRenderTargetChange.remove(this), this._renderer = null, this._activeRenderTarget = null, this._activeGpuRenderTarget = null;
  }
}
_e.extension = {
  type: [
    g.WebGPUSystem
  ],
  name: "stencil"
};
const U = {
  i32: { align: 4, size: 4 },
  u32: { align: 4, size: 4 },
  f32: { align: 4, size: 4 },
  f16: { align: 2, size: 2 },
  "vec2<i32>": { align: 8, size: 8 },
  "vec2<u32>": { align: 8, size: 8 },
  "vec2<f32>": { align: 8, size: 8 },
  "vec2<f16>": { align: 4, size: 4 },
  "vec3<i32>": { align: 16, size: 12 },
  "vec3<u32>": { align: 16, size: 12 },
  "vec3<f32>": { align: 16, size: 12 },
  "vec3<f16>": { align: 8, size: 6 },
  "vec4<i32>": { align: 16, size: 16 },
  "vec4<u32>": { align: 16, size: 16 },
  "vec4<f32>": { align: 16, size: 16 },
  "vec4<f16>": { align: 8, size: 8 },
  "mat2x2<f32>": { align: 8, size: 16 },
  "mat2x2<f16>": { align: 4, size: 8 },
  "mat3x2<f32>": { align: 8, size: 24 },
  "mat3x2<f16>": { align: 4, size: 12 },
  "mat4x2<f32>": { align: 8, size: 32 },
  "mat4x2<f16>": { align: 4, size: 16 },
  "mat2x3<f32>": { align: 16, size: 32 },
  "mat2x3<f16>": { align: 8, size: 16 },
  "mat3x3<f32>": { align: 16, size: 48 },
  "mat3x3<f16>": { align: 8, size: 24 },
  "mat4x3<f32>": { align: 16, size: 64 },
  "mat4x3<f16>": { align: 8, size: 32 },
  "mat2x4<f32>": { align: 16, size: 32 },
  "mat2x4<f16>": { align: 8, size: 16 },
  "mat3x4<f32>": { align: 16, size: 48 },
  "mat3x4<f16>": { align: 8, size: 24 },
  "mat4x4<f32>": { align: 16, size: 64 },
  "mat4x4<f16>": { align: 8, size: 32 }
};
function at(u) {
  const e = u.map((r) => ({
    data: r,
    offset: 0,
    size: 0
  }));
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    let i = U[s.data.type].size;
    const n = U[s.data.type].align;
    if (!U[s.data.type])
      throw new Error(`[Pixi.js] WebGPU UniformBuffer: Unknown type ${s.data.type}`);
    s.data.size > 1 && (i = Math.max(i, n) * s.data.size), t = Math.ceil(t / n) * n, s.size = i, s.offset = t, t += i;
  }
  return t = Math.ceil(t / 16) * 16, { uboElements: e, size: t };
}
function ot(u, e) {
  const { size: t, align: r } = U[u.data.type], s = (Math.max(t, r) - t) / 4, i = u.data.type.indexOf("i32") >= 0 ? "dataInt32" : "data";
  return `
         v = uv.${u.data.name};
         ${e !== 0 ? `offset += ${e};` : ""}

         arrayOffset = offset;

         t = 0;

         for(var i=0; i < ${u.data.size}; i++)
         {
             for(var j = 0; j < ${t / 4}; j++)
             {
                 ${i}[arrayOffset++] = v[t++];
             }
             ${s !== 0 ? `arrayOffset += ${s};` : ""}
         }
     `;
}
function ut(u) {
  return He(
    u,
    Ne,
    ot
  );
}
class be extends Ke {
  constructor() {
    super({
      createUboElements: at,
      generateUboSync: ut
    });
  }
}
be.extension = {
  type: [g.WebGPUSystem],
  name: "ubo"
};
const v = 128;
class ye {
  constructor(e) {
    this._bindGroupHash = /* @__PURE__ */ Object.create(null), this._buffers = [], this._bindGroups = [], this._bufferResources = [], this._renderer = e, this._batchBuffer = new st({ minUniformOffsetAlignment: v });
    const t = 256 / v;
    for (let r = 0; r < t; r++) {
      let s = F.UNIFORM | F.COPY_DST;
      r === 0 && (s |= F.COPY_SRC), this._buffers.push(new Ze({
        data: this._batchBuffer.data,
        usage: s
      }));
    }
  }
  renderEnd() {
    this._uploadBindGroups(), this._resetBindGroups();
  }
  _resetBindGroups() {
    this._bindGroupHash = /* @__PURE__ */ Object.create(null), this._batchBuffer.clear();
  }
  // just works for single bind groups for now
  getUniformBindGroup(e, t) {
    if (!t && this._bindGroupHash[e.uid])
      return this._bindGroupHash[e.uid];
    this._renderer.ubo.ensureUniformGroup(e);
    const r = e.buffer.data, s = this._batchBuffer.addEmptyGroup(r.length);
    return this._renderer.ubo.syncUniformGroup(e, this._batchBuffer.data, s / 4), this._bindGroupHash[e.uid] = this._getBindGroup(s / v), this._bindGroupHash[e.uid];
  }
  getUboResource(e) {
    this._renderer.ubo.updateUniformGroup(e);
    const t = e.buffer.data, r = this._batchBuffer.addGroup(t);
    return this._getBufferResource(r / v);
  }
  getArrayBindGroup(e) {
    const t = this._batchBuffer.addGroup(e);
    return this._getBindGroup(t / v);
  }
  getArrayBufferResource(e) {
    const r = this._batchBuffer.addGroup(e) / v;
    return this._getBufferResource(r);
  }
  _getBufferResource(e) {
    if (!this._bufferResources[e]) {
      const t = this._buffers[e % 2];
      this._bufferResources[e] = new $e({
        buffer: t,
        offset: (e / 2 | 0) * 256,
        size: v
      });
    }
    return this._bufferResources[e];
  }
  _getBindGroup(e) {
    if (!this._bindGroups[e]) {
      const t = new ue({
        0: this._getBufferResource(e)
      });
      this._bindGroups[e] = t;
    }
    return this._bindGroups[e];
  }
  _uploadBindGroups() {
    const e = this._renderer.buffer, t = this._buffers[0];
    t.update(this._batchBuffer.byteIndex), e.updateBuffer(t);
    const r = this._renderer.gpu.device.createCommandEncoder();
    for (let s = 1; s < this._buffers.length; s++) {
      const i = this._buffers[s];
      r.copyBufferToBuffer(
        e.getGPUBuffer(t),
        v,
        e.getGPUBuffer(i),
        0,
        this._batchBuffer.byteIndex
      );
    }
    this._renderer.gpu.device.queue.submit([r.finish()]);
  }
  destroy() {
    for (let e = 0; e < this._bindGroups.length; e++)
      this._bindGroups[e]?.destroy();
    this._bindGroups = null, this._bindGroupHash = null;
    for (let e = 0; e < this._buffers.length; e++)
      this._buffers[e].destroy();
    this._buffers = null;
    for (let e = 0; e < this._bufferResources.length; e++)
      this._bufferResources[e].destroy();
    this._bufferResources = null, this._batchBuffer.destroy(), this._renderer = null;
  }
}
ye.extension = {
  type: [
    g.WebGPUPipes
  ],
  name: "uniformBatch"
};
const K = {
  "point-list": 0,
  "line-list": 1,
  "line-strip": 2,
  "triangle-list": 3,
  "triangle-strip": 4
}, ct = new Qe({}), dt = {
  "depth24plus-stencil8": { depth: !0, stencil: !0, index: 1 },
  depth24plus: { depth: !0, stencil: !1, index: 2 },
  depth32float: { depth: !0, stencil: !1, index: 3 },
  "depth32float-stencil8": { depth: !0, stencil: !0, index: 4 },
  depth16unorm: { depth: !0, stencil: !1, index: 5 },
  stencil8: { depth: !1, stencil: !0, index: 6 }
}, $ = { depth: !1, stencil: !1, index: 0 };
function j(u, e) {
  for (const [t, r] of Object.entries(e)) {
    const s = new RegExp(
      `override\\s+${t}\\s*:\\s*(\\w+)\\s*(?:=[^;]*)?;`
    );
    u = u.replace(s, (i, n) => {
      let a;
      return n === "u32" ? a = `${Math.trunc(r)}u` : n === "i32" ? a = `${Math.trunc(r)}` : a = Number.isInteger(r) ? `${r}.0` : `${r}`, `const ${t}: ${n} = ${a};`;
    });
  }
  return u;
}
function q(u, e, t, r, s, i) {
  return u * 35184372088832 + e * 536870912 + i * 16384 + (t << 8) + (r << 3) + s;
}
const Y = /* @__PURE__ */ Object.create(null);
let lt = 0;
function X(u) {
  let e = Y[u];
  return e === void 0 && (e = Y[u] = lt++), e;
}
function ht(u, e, t, r, s, i, n, a) {
  return a << 20 | i << 16 | s << 13 | t << 9 | u << 6 | n << 5 | r << 1 | e;
}
function pt(u, e, t, r, s, i, n) {
  return n << 11 | i << 10 | s << 9 | r << 8 | t << 5 | e << 1 | u;
}
class xe {
  constructor(e) {
    this._moduleCache = /* @__PURE__ */ Object.create(null), this._bufferLayoutsCache = /* @__PURE__ */ Object.create(null), this._bindingNamesCache = /* @__PURE__ */ Object.create(null), this._pipeCache = /* @__PURE__ */ new Map(), this._pipeStateCaches = /* @__PURE__ */ Object.create(null), this._colorMask = 15, this._multisampleCount = 1, this._colorTargetCount = 1, this._colorFormat = "bgra8unorm", this._colorFormatId = X("bgra8unorm"), this._depthStencilFormat = "depth24plus-stencil8", this._depthStencilFormatData = $, this._depthReadOnly = !1, this._stencilReadOnly = !1, this._invertFrontFace = !1, this._renderer = e;
  }
  contextChange(e) {
    this._gpu = e, this._moduleCache = /* @__PURE__ */ Object.create(null), this._pipeStateCaches = /* @__PURE__ */ Object.create(null), this.setStencilMode(D.DISABLED), this._updatePipeHash();
  }
  setMultisampleCount(e) {
    this._multisampleCount !== e && (this._multisampleCount = e, this._updatePipeHash());
  }
  setRenderTarget(e) {
    const t = e.colorAttachments[0]?.texture;
    this._multisampleCount = t?.source.antialias ? 4 : 1, this._colorTargetCount = e.colorAttachments.length, this._colorFormat = t?.format ?? "bgra8unorm", this._colorFormatId = X(this._colorFormat), this._depthStencilFormat = e.depthStencilAttachment?.texture.format, this._depthStencilFormatData = dt[this._depthStencilFormat] || $, this._depthReadOnly = e.depthStencilAttachment?.depthReadOnly ?? !1, this._stencilReadOnly = e.depthStencilAttachment?.stencilReadOnly ?? this._depthReadOnly, this._invertFrontFace = this._renderer.renderTarget.isFrontFaceInverted(e, e.flipY), this._updatePipeHash();
  }
  setColorMask(e) {
    this._colorMask !== e && (this._colorMask = e, this._updatePipeHash());
  }
  setStencilMode(e) {
    this._stencilMode !== e && (this._stencilMode = e, this._stencilState = je[e], this._updatePipeHash());
  }
  /**
   * A packed key for everything a render bundle recorded right now would bake into itself: the
   * attachment state WebGPU validates when the bundle is executed (color format(s), color target
   * count, depth/stencil format, sample count, read-only aspects), plus the front-face winding
   * its pipelines capture — which WebGPU does *not* validate.
   *
   * Equal keys mean a bundle recorded then is compatible with, and correct for, the pass now;
   * different keys mean it has to be re-recorded before it is replayed. Comparing the two is
   * what {@link GpuEncoderSystem.isBundleValid} does.
   *
   * `colorMask` and `stencilMode` are deliberately left out, unlike the pipeline cache key: they
   * are ambient draw state a bundle bakes per-pipeline as it records, so their value at execute
   * time says nothing about whether the bundle is still good.
   */
  get bundleStateKey() {
    const e = this._depthStencilFormatData;
    return pt(
      // normalize the raw sample count (1 or 4 — WebGPU's only renderable counts) to a
      // true single bit, so it cannot spill into the colorTargetCount field above it
      this._multisampleCount === 1 ? 0 : 1,
      this._colorTargetCount,
      e.index,
      // the same two flags getBundleDescriptor sets — keep them in step
      e.depth && this._depthReadOnly ? 1 : 0,
      e.stencil && this._stencilReadOnly ? 1 : 0,
      this._invertFrontFace ? 1 : 0,
      this._colorFormatId
    );
  }
  /**
   * Builds a `GPURenderBundleEncoderDescriptor` that matches the current render target
   * configuration (color formats, sample count, depth/stencil format, and which of its aspects
   * are read-only).
   * Used by {@link GpuEncoderSystem.beginBundle} to create a compatible render bundle encoder.
   * @returns A descriptor for creating a GPURenderBundleEncoder.
   */
  getBundleDescriptor() {
    const e = [];
    for (let s = 0; s < this._colorTargetCount; s++)
      e.push(this._colorFormat);
    const t = {
      colorFormats: e,
      sampleCount: this._multisampleCount
    }, r = this._depthStencilFormatData;
    return (r.depth || r.stencil) && (t.depthStencilFormat = this._depthStencilFormat, r.depth && this._depthReadOnly && (t.depthReadOnly = !0), r.stencil && this._stencilReadOnly && (t.stencilReadOnly = !0)), t;
  }
  setPipeline(e, t, r, s) {
    const i = this.getPipeline(e, t, r);
    s.setPipeline(i);
  }
  /**
   * Generates a key for the pipeline.advanced usage only.
   * @param geometry - The geometry to get the key for
   * @param program - The program to get the key for
   * @param state - The state to get the key for
   * @param topology - The topology to get the key for
   * @param overrides - The overrides to get the key for
   * @returns The key for the pipeline
   */
  getPipelineKey(e, t, r, s, i) {
    return e._layoutKey || (V(e, t.attributeData), this._generateBufferKey(e)), q(
      e._layoutKey,
      t._layoutKey,
      r.data,
      r._blendModeId,
      K[s],
      i.id
    );
  }
  getPipeline(e, t, r, s, i) {
    e._layoutKey || (V(e, t.attributeData), this._generateBufferKey(e)), s || (s = e.topology), i || (i = ct);
    const n = q(
      e._layoutKey,
      t._layoutKey,
      r.data,
      r._blendModeId,
      K[s],
      i.id
    );
    let a = this._pipeCache.get(n);
    return a || (a = this._createPipeline(e, t, r, s, i), this._pipeCache.set(n, a)), a;
  }
  _createPipeline(e, t, r, s, i) {
    const n = this._gpu.device, a = this._createVertexBufferLayouts(e, t), o = this._renderer.state.getColorTargets(r, this._colorTargetCount, this._colorFormat), c = this._stencilMode === D.RENDERING_MASK_ADD ? 0 : this._colorMask;
    for (let x = 0; x < o.length; x++)
      o[x].writeMask = c;
    const l = this._renderer.shader.getProgramData(t).pipeline, p = Object.keys(i.data).length > 0;
    let d = t.vertex.source, m = t.fragment.source, h;
    p && (this._renderer.limits.supportsOverrideConstants ? h = i.data : (d = j(d, i.data), m = j(m, i.data)));
    const f = {
      // TODO later check if its helpful to create..
      // layout,
      vertex: {
        module: this._getModule(d),
        entryPoint: t.vertex.entryPoint,
        constants: h,
        buffers: a
      },
      fragment: {
        module: this._getModule(m),
        entryPoint: t.fragment.entryPoint,
        targets: o,
        constants: h
      },
      primitive: {
        topology: s,
        // Mirror WebGL's split: `gl.cullFace` is left at its `BACK` default, so the back is always
        // the culled side. Taking this from `state.cullMode` instead folds the winding into *which
        // side* is culled — the same triangles survive, but `@builtin(front_facing)` then reports
        // the opposite of `gl_FrontFacing` for clockwise-wound geometry.
        cullMode: r.culling ? "back" : "none",
        // The winding is stated once, here, exactly as `gl.frontFace` does it. `flipY` inverts the
        // projection (see setRenderTarget), so inverting the winding alongside it makes the two
        // cancel and a front face stays a front face. Both flags are part of the pipeline cache key.
        frontFace: r.clockwiseFrontFace !== this._invertFrontFace ? "cw" : "ccw"
      },
      layout: l,
      multisample: {
        count: this._multisampleCount
      },
      // depthStencil,
      label: t.name ? `PIXI Pipeline (${t.name})` : "PIXI Pipeline"
    };
    if (this._depthStencilFormatData.depth || this._depthStencilFormatData.stencil) {
      const x = this._depthStencilFormatData;
      f.depthStencil = {
        ...this._stencilState,
        format: this._depthStencilFormat,
        depthWriteEnabled: x.depth ? r.depthMask && !this._depthReadOnly : !1,
        depthCompare: x.depth && r.depthTest ? "less" : "always"
      };
    }
    return n.createRenderPipeline(f);
  }
  _getModule(e) {
    return this._moduleCache[e] || this._createModule(e);
  }
  _createModule(e) {
    const t = this._gpu.device;
    return this._moduleCache[e] = t.createShaderModule({
      code: e
    }), this._moduleCache[e];
  }
  /**
   * Generates and caches a numeric layout key on the geometry based on its sorted attribute
   * descriptors (offset, format, stride, instancing). Geometries with identical attribute
   * layouts share the same key, enabling pipeline reuse.
   * @param geometry - The geometry to generate a layout key for.
   */
  _generateBufferKey(e) {
    const t = [];
    let r = 0;
    const s = Object.keys(e.attributes).sort();
    for (let n = 0; n < s.length; n++) {
      const a = e.attributes[s[n]];
      t[r++] = a.offset, t[r++] = a.format, t[r++] = a.stride, t[r++] = a.instance;
    }
    const i = t.join("|");
    return e._layoutKey = H(i, "geometry"), e._layoutKey;
  }
  _generateAttributeLocationsKey(e) {
    const t = [];
    let r = 0;
    const s = Object.keys(e.attributeData).sort();
    for (let n = 0; n < s.length; n++) {
      const a = e.attributeData[s[n]];
      t[r++] = a.location;
    }
    const i = t.join("|");
    return e._attributeLocationsKey = H(i, "programAttributes"), e._attributeLocationsKey;
  }
  /**
   * Returns the buffer names to bind, one per vertex buffer slot.
   * This is used to bind the correct buffer to the correct location in the shader.
   * @param geometry - The geometry where to get the buffer names
   * @param program - The program where to get the buffer names
   * @returns The buffer names, indexed by vertex buffer slot.
   */
  getBufferNamesToBind(e, t) {
    const r = e._layoutKey << 16 | t._attributeLocationsKey;
    if (this._bindingNamesCache[r]) return this._bindingNamesCache[r];
    const s = this._createVertexBufferLayouts(e, t), i = [], n = t.attributeData;
    for (let a = 0; a < s.length; a++) {
      const c = Object.values(s[a].attributes)[0].shaderLocation;
      for (const l in n)
        if (n[l].location === c) {
          i[a] = l;
          break;
        }
    }
    return this._bindingNamesCache[r] = i, i;
  }
  _createVertexBufferLayouts(e, t) {
    t._attributeLocationsKey || this._generateAttributeLocationsKey(t);
    const r = e._layoutKey << 16 | t._attributeLocationsKey;
    if (this._bufferLayoutsCache[r])
      return this._bufferLayoutsCache[r];
    const s = [];
    return e.buffers.forEach((i) => {
      const n = {
        arrayStride: 0,
        stepMode: "vertex",
        attributes: []
      }, a = n.attributes;
      for (const o in t.attributeData) {
        const c = e.attributes[o];
        (c.divisor ?? 1) !== 1 && B(`Attribute ${o} has an invalid divisor value of '${c.divisor}'. WebGPU only supports a divisor value of 1`), c.buffer === i && (n.arrayStride = c.stride, n.stepMode = c.instance ? "instance" : "vertex", a.push({
          shaderLocation: t.attributeData[o].location,
          offset: c.offset,
          format: c.format
        }));
      }
      a.length && s.push(n);
    }), this._bufferLayoutsCache[r] = s, s;
  }
  _updatePipeHash() {
    var e;
    const t = ht(
      this._stencilMode,
      // normalize the raw sample count (1 or 4 — WebGPU's only renderable counts) to a
      // true single bit, so it cannot spill into the colorTargetCount field above it
      this._multisampleCount === 1 ? 0 : 1,
      this._colorMask,
      this._colorTargetCount,
      this._depthStencilFormatData.index,
      this._colorFormatId,
      this._depthReadOnly ? 1 : 0,
      this._invertFrontFace ? 1 : 0
    );
    this._pipeCache = (e = this._pipeStateCaches)[t] ?? (e[t] = /* @__PURE__ */ new Map());
  }
  destroy() {
    this._bufferLayoutsCache = null, this._pipeCache = null, this._gpu = null, this._renderer = null, this._bindingNamesCache = null, this._pipeStateCaches = null, this._moduleCache = null;
  }
}
xe.extension = {
  type: [g.WebGPUSystem],
  name: "pipeline"
};
class ft {
  constructor(e) {
    this._pipelines = /* @__PURE__ */ Object.create(null), this._modules = /* @__PURE__ */ Object.create(null), this._bindGroups = /* @__PURE__ */ new WeakMap(), this._renderer = e, this._device = e.gpu.device, this._layout = this._device.createBindGroupLayout({
      entries: [{
        binding: 0,
        visibility: GPUShaderStage.FRAGMENT,
        texture: { sampleType: "unfilterable-float" }
      }]
    }), this._pipelineLayout = this._device.createPipelineLayout({ bindGroupLayouts: [this._layout] });
  }
  /**
   * Copies one colour attachment's resolved image into the target's back texture, creating it on first use
   * at the attachment's size and format. Must be recorded outside a render pass.
   * @param commandEncoder - the encoder to record the copy on
   * @param renderTarget - the target being reopened
   * @param index - the colour attachment to copy
   * @param resolved - the attachment's resolved texture
   */
  copy(e, t, r, s) {
    var i;
    const n = this._renderer.renderTarget.getGpuRenderTarget(t), a = t.colorAttachments[r].texture;
    (i = n.msaaBackTextures)[r] ?? (i[r] = new te({
      label: "msaa-back-texture",
      width: a.width,
      height: a.height,
      resolution: a._resolution,
      format: n.msaaTextures[r].format,
      autoGenerateMipmaps: !1,
      // every restore copies into it afresh, so an idle one can be freed and re-created on the next restore
      autoGarbageCollect: !0
    }));
    const o = this._renderer.texture.getGpuSource(n.msaaBackTextures[r]);
    e.copyTextureToTexture(
      { texture: s },
      { texture: o },
      { width: Math.min(s.width, o.width), height: Math.min(s.height, o.height) }
    );
  }
  /**
   * Draws one colour attachment's back texture into the multisampled buffer. Must be the first draw of the
   * pass, before any viewport or scissor is set.
   * @param pass - the pass that was just begun
   * @param renderTarget - the target the pass renders to
   * @param index - the colour attachment to restore, copied by {@link GpuMsaaRestore.copy}
   */
  draw(e, t, r) {
    var s;
    const i = this._renderer.renderTarget.getGpuRenderTarget(t), n = this._renderer.texture.getGpuSource(i.msaaBackTextures[r]);
    let a = t.depthStencilAttachment?.texture.format ?? "";
    for (const l of t.colorAttachments)
      a += `|${l.texture.format}`;
    const o = (s = this._pipelines)[a] ?? (s[a] = []);
    let c = this._bindGroups.get(n);
    c || (c = this._device.createBindGroup({
      layout: this._layout,
      entries: [{ binding: 0, resource: n.createView() }]
    }), this._bindGroups.set(n, c)), e.setPipeline(o[r] ?? (o[r] = this._createPipeline(t, r))), e.setBindGroup(0, c), e.draw(3);
  }
  _getModule(e) {
    var t;
    return (t = this._modules)[e] ?? (t[e] = this._device.createShaderModule({
      label: "msaa-restore",
      code: (
        /* wgsl */
        `
                @group(0) @binding(0) var resolved: texture_2d<f32>;

                @vertex
                fn vertexMain(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
                    let pos = array<vec2<f32>, 3>(vec2<f32>(-1.0, -1.0), vec2<f32>(3.0, -1.0), vec2<f32>(-1.0, 3.0));

                    return vec4<f32>(pos[i], 0.0, 1.0);
                }

                @fragment
                fn fragmentMain(@builtin(position) position: vec4<f32>) -> @location(${e}) vec4<f32> {
                    return textureLoad(resolved, vec2<i32>(position.xy), 0);
                }
            `
      )
    })), this._modules[e];
  }
  _createPipeline(e, t) {
    const r = e.depthStencilAttachment?.texture.format;
    let s;
    r && (s = { format: r }, r.includes("depth") && (s.depthWriteEnabled = !1, s.depthCompare = "always"));
    const i = this._getModule(t);
    return this._device.createRenderPipeline({
      label: "msaa-restore",
      layout: this._pipelineLayout,
      vertex: { module: i, entryPoint: "vertexMain" },
      fragment: {
        module: i,
        entryPoint: "fragmentMain",
        // every attachment must be declared to match the pass; only the restored one is written
        targets: e.colorAttachments.map((n, a) => ({
          format: n.texture.format,
          writeMask: a === t ? GPUColorWrite.ALL : 0
        }))
      },
      depthStencil: s,
      multisample: { count: 4 }
    });
  }
}
class mt {
  constructor() {
    this.contexts = [], this.canvasTextures = [], this.msaaTextures = [], this.transient = !1, this.msaaSamples = 1, this.msaaBackTextures = [], this.stencilMode = D.DISABLED, this.stencilReference = 0, this.maskStackIndex = 0;
  }
}
const gt = {
  bgra8unorm: !0,
  rgba8unorm: !0,
  rgba16float: !0
};
function _t(u) {
  if (gt[u]) return u;
  const e = navigator.gpu.getPreferredCanvasFormat();
  return B(`[WebGPU] CanvasSource format '${u}' is not a valid GPUCanvasContext format. Falling back to '${e}'. Allowed formats are: bgra8unorm, rgba8unorm, rgba16float.`), e;
}
class bt {
  constructor() {
    this._activePass = null;
  }
  init(e, t) {
    this._renderer = e, this._renderTargetSystem = t, e.runners.contextChange.add(this), e.runners.destroy.add(this);
  }
  /** Drops the restore helper, whose pipelines belong to the old device. The next restore makes a new one. */
  contextChange() {
    this._msaaRestore = null;
  }
  destroy() {
    this._msaaRestore = null;
  }
  copyToTexture(e, t, r, s, i) {
    const n = this._renderer;
    this.finishRenderPass();
    const a = this._getGpuColorTexture(
      e
    ), o = n.texture.getGpuSource(
      t.source
    );
    return n.encoder.commandEncoder.copyTextureToTexture(
      {
        texture: a,
        origin: r
      },
      {
        texture: o,
        origin: i
      },
      s
    ), t;
  }
  copyDepthTexture(e, t, r, s, i) {
    const n = this._renderer;
    this.finishRenderPass();
    const a = e.depthStencilAttachment.texture, o = n.texture.getGpuSource(a), c = n.texture.getGpuSource(t.source), l = n.encoder.commandEncoder === null, p = l ? n.gpu.device.createCommandEncoder() : n.encoder.commandEncoder;
    p.copyTextureToTexture(
      { texture: o, origin: r },
      { texture: c, origin: i },
      { width: s.width, height: s.height }
    ), l && n.gpu.device.queue.submit([p.finish()]);
  }
  startRenderPass(e, t = !0, r, s, i = 0, n = 0) {
    const o = this._renderTargetSystem.getGpuRenderTarget(e);
    if (n !== 0 && o.msaaTextures?.length)
      throw new Error("[RenderTargetSystem] Rendering to array layers is not supported with MSAA render targets.");
    if (i > 0 && o.msaaTextures?.length)
      throw new Error("[RenderTargetSystem] Rendering to mip levels is not supported with MSAA render targets.");
    let c = t;
    typeof c == "boolean" && (c = c ? S.ALL : S.NONE), (e.stencil || e.depth) && !e.depthStencilAttachment && e.ensureDepthStencilTexture();
    const l = !!e.depthStencilAttachment, p = this._activePass, d = p !== null && p.renderTarget === e && p.mipLevel === i && p.layer === n && p.depthStencil === l && this._renderer.encoder.renderPassEncoder !== null && c === S.NONE;
    if (this._renderer.pipeline.setRenderTarget(e), d) {
      this._renderer.encoder.setViewport(s);
      return;
    }
    const { descriptor: m, restore: h } = this._buildDescriptor(e, t, r, i, n);
    o.descriptor = m;
    const f = this._renderer.encoder;
    h ? (f.endRenderPass(), this._beginRestoredPass(
      e,
      h,
      f.commandEncoder,
      () => f.beginRenderPass(o)
    )) : f.beginRenderPass(o), f.setViewport(s), this._activePass = { renderTarget: e, mipLevel: i, layer: n, depthStencil: l };
  }
  finishRenderPass() {
    this._renderer.encoder.endRenderPass(), this._activePass = null;
  }
  /**
   * Begins a pass whose MSAA colour must be restored: copies each resolved texture in `restore` into the
   * target's back textures, begins the pass, and draws them back in before anything else (see GpuMsaaRestore).
   * @param renderTarget - the target being reopened
   * @param restore - the colour attachments to restore
   * @param commandEncoder - the encoder to record the copies on, with no pass open
   * @param beginPass - begins the pass on the same encoder
   * @returns the begun pass
   */
  _beginRestoredPass(e, t, r, s) {
    const i = this._msaaRestore ?? (this._msaaRestore = new ft(this._renderer));
    for (const a of t)
      i.copy(r, e, a, this._getGpuColorTexture(e, a));
    const n = s();
    for (const a of t)
      i.draw(n, e, a);
    return n;
  }
  /**
   * returns the gpu texture for a color texture in the render target, the first by default
   * mainly used by the filter manager to copy the texture for blending
   * @param renderTarget
   * @param index - the color attachment to get
   * @returns a gpu texture
   */
  _getGpuColorTexture(e, t = 0) {
    if (e.colorAttachments.length === 0)
      throw new Error("[GpuRenderTargetAdaptor] cannot get gpu color texture from a depth-only render target");
    const r = e.colorAttachments[t].texture;
    return r instanceof O && r._gpuContext ? r._gpuContext.getCurrentTexture() : this._renderer.texture.getGpuSource(r);
  }
  getDescriptor(e, t, r, s = 0, i = 0) {
    return this._buildDescriptor(e, t, r, s, i).descriptor;
  }
  /**
   * Builds the pass descriptor, along with the MSAA colour attachments it opens with `clear` in place of
   * `load`. Those buffers were discarded, so the pass must restore them before drawing.
   * @param renderTarget - the target to render to
   * @param clear - what to clear
   * @param clearValue - the colour to clear to
   * @param mipLevel - the mip level to render to
   * @param layer - the array layer to render to
   */
  _buildDescriptor(e, t, r, s = 0, i = 0) {
    let n = null;
    typeof t == "boolean" && (t = t ? S.ALL : S.NONE);
    const a = this._renderTargetSystem, o = a.getGpuRenderTarget(e), c = e.colorAttachments.map(
      (d, m) => {
        const h = d.texture, f = h instanceof O ? h._gpuContext : null;
        let b, x, C = !1;
        if (f) {
          if (i !== 0)
            throw new Error("[RenderTargetSystem] Rendering to array layers is not supported for canvas targets.");
          const G = f.getCurrentTexture();
          C = o.canvasTextures[m] !== G, o.canvasTextures[m] = G, b = G.createView(d.viewDescriptor);
        } else
          b = this._renderer.texture.getTextureRenderTargetView(
            d.texture,
            s,
            i,
            d.viewDescriptor
          );
        const _ = o.msaaTextures[m];
        _ && (x = b, b = this._renderer.texture.getTextureView(_));
        let w = d.loadOp;
        t !== void 0 && (w = t & S.COLOR ? "clear" : "load"), r ?? (r = a.defaultClearColor);
        const z = !!_?.transient, A = z && w !== "clear", Le = A && !C;
        A && (w = "clear", Le && (n ?? (n = [])).push(m));
        const R = {
          view: b,
          resolveTarget: x,
          storeOp: z ? "discard" : d.storeOp ?? "store",
          loadOp: w
        };
        h.dimension === "3d" && (R.depthSlice = i), A ? R.clearValue = [0, 0, 0, 0] : w === "clear" && (r ?? (r = d.clearValue ?? a.defaultClearColor), R.clearValue = r);
        for (const G in d)
          G !== "texture" && G !== "viewDescriptor" && G !== "clearValue" && G !== "loadOp" && G !== "storeOp" && (R[G] = d[G]);
        return R;
      }
    );
    let l;
    if (e.depthStencilAttachment) {
      this._prepareDepthStencil(e, o);
      const d = e.depthStencilAttachment, m = d.texture.format.includes("stencil"), h = d.texture.format.includes("depth"), f = o.transient ? "discard" : "store", b = o.transient ? "clear" : "load";
      l = {
        view: this._renderer.texture.getTextureRenderTargetView(
          d.texture,
          s,
          i,
          d.viewDescriptor
        )
      };
      const x = d.depthReadOnly ?? !1, C = d.stencilReadOnly ?? x;
      m && !C ? (l.stencilLoadOp = t & S.STENCIL ? "clear" : d.stencilLoadOp ?? b, l.stencilStoreOp = d.stencilStoreOp ?? f, l.stencilLoadOp === "clear" && (l.stencilClearValue = d.stencilClearValue ?? 0)) : m && C && (l.stencilReadOnly = !0), h && !x ? (l.depthLoadOp = t & S.DEPTH ? "clear" : d.depthLoadOp ?? b, l.depthStoreOp = d.depthStoreOp ?? f, l.depthLoadOp === "clear" && (l.depthClearValue = d.depthClearValue ?? 1)) : h && x && (l.depthReadOnly = !0);
      for (const _ in d)
        _ !== "texture" && _ !== "viewDescriptor" && _ !== "stencilLoadOp" && _ !== "stencilStoreOp" && _ !== "stencilClearValue" && _ !== "stencilReadOnly" && _ !== "depthLoadOp" && _ !== "depthStoreOp" && _ !== "depthClearValue" && _ !== "depthReadOnly" && (l[_] = d[_]);
    }
    return { descriptor: {
      colorAttachments: c,
      depthStencilAttachment: l,
      label: e.label
    }, restore: n };
  }
  clear(e, t = !0, r, s, i = 0, n = 0) {
    if (!t) return;
    const { gpu: a, encoder: o } = this._renderer, c = a.device;
    if (o.commandEncoder === null) {
      const p = c.createCommandEncoder(), { descriptor: d, restore: m } = this._buildDescriptor(e, t, r, i, n), h = () => p.beginRenderPass(d), f = m ? this._beginRestoredPass(e, m, p, h) : h();
      f.setViewport(s.x, s.y, s.width, s.height, 0, 1), f.end();
      const b = p.finish();
      c.queue.submit([b]);
    } else
      this.startRenderPass(e, t, r, s, i, n);
  }
  initGpuRenderTarget(e) {
    e.isRoot = !0;
    const t = new mt();
    return t.transient = !!e.colorTexture?.antialias && !!e.colorTexture.transient, e.colorAttachments.forEach((r, s) => {
      const i = r.texture;
      if (i instanceof O) {
        const n = i._gpuContext ?? (i._gpuContext = i.resource.getContext(
          "webgpu"
        )), a = i.transparent ? "premultiplied" : "opaque", o = _t(i.format);
        try {
          n.configure({
            device: this._renderer.gpu.device,
            usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC,
            format: o,
            alphaMode: a,
            ...o === "rgba16float" ? { toneMapping: { mode: "extended" } } : {}
          });
        } catch (c) {
          console.error(c);
        }
        t.contexts[s] = n;
      }
      if (t.msaa = i.source.antialias, i.antialias) {
        const n = new te({
          width: 0,
          height: 0,
          sampleCount: 4,
          // WebGPU requires multisampled textures to have exactly 1 mip level, so this must never
          // inherit TextureSource.defaultOptions.autoGenerateMipmaps
          autoGenerateMipmaps: !1,
          transient: this._renderer.device.extensions.tileBased || t.transient,
          arrayLayerCount: i.arrayLayerCount,
          format: i.format
        });
        t.msaaTextures[s] = n;
      }
    }), t.msaa && (t.msaaSamples = 4), t;
  }
  /**
   * Sets up a depth/stencil texture for an MSAA target before its GPU texture is created: 4 samples, and
   * the transient usage bit when the user marked the target single-pass. Both are fixed at creation, so this
   * runs when a pass descriptor is built, just before the depth/stencil view is first made.
   * @param renderTarget - the target whose depth/stencil texture to set up
   * @param gpuRenderTarget - its backend target
   */
  _prepareDepthStencil(e, t) {
    const r = e.depthStencilAttachment?.texture;
    !r || !t.msaa || (r.sampleCount = 4, r.transient = t.transient);
  }
  destroyGpuRenderTarget(e) {
    e.contexts.forEach((t) => {
      t.unconfigure();
    }), e.msaaTextures.forEach((t) => {
      t.destroy();
    }), e.msaaBackTextures.forEach((t) => {
      t?.destroy();
    }), e.msaaTextures.length = 0, e.msaaBackTextures.length = 0, e.contexts.length = 0;
  }
  ensureDepthStencilTexture(e) {
    this._prepareDepthStencil(e, this._renderTargetSystem.getGpuRenderTarget(e));
  }
  resizeGpuRenderTarget(e) {
    const t = this._renderTargetSystem.getGpuRenderTarget(e);
    t.width = e.width, t.height = e.height, t.msaa && e.colorAttachments.forEach((r, s) => {
      const i = r.texture;
      t.msaaTextures[s]?.resize(i.width, i.height, i._resolution), t.msaaBackTextures[s]?.resize(
        i.width,
        i.height,
        i._resolution
      );
    });
  }
}
class Ge extends ke {
  constructor(e) {
    super(e), this.adaptor = new bt(), this.adaptor.init(e, this);
  }
}
Ge.extension = {
  type: [g.WebGPUSystem],
  name: "renderTarget"
};
class Se {
  constructor() {
    this._gpuProgramData = /* @__PURE__ */ Object.create(null);
  }
  contextChange(e) {
    this._gpu = e, this._gpuProgramData = /* @__PURE__ */ Object.create(null);
  }
  getProgramData(e) {
    return this._gpuProgramData[e._layoutKey] || this._createGPUProgramData(e);
  }
  _createGPUProgramData(e) {
    const t = this._gpu.device, r = e.gpuLayout.map((i) => t.createBindGroupLayout({ entries: i })), s = { bindGroupLayouts: r };
    return this._gpuProgramData[e._layoutKey] = {
      bindGroups: r,
      pipeline: t.createPipelineLayout(s)
    }, this._gpuProgramData[e._layoutKey];
  }
  destroy() {
    this._gpu = null, this._gpuProgramData = null;
  }
}
Se.extension = {
  type: [
    g.WebGPUSystem
  ],
  name: "shader"
};
const y = {};
y.normal = {
  alpha: {
    srcFactor: "one",
    dstFactor: "one-minus-src-alpha",
    operation: "add"
  },
  color: {
    srcFactor: "one",
    dstFactor: "one-minus-src-alpha",
    operation: "add"
  }
};
y.add = {
  alpha: {
    srcFactor: "src-alpha",
    dstFactor: "one-minus-src-alpha",
    operation: "add"
  },
  color: {
    srcFactor: "one",
    dstFactor: "one",
    operation: "add"
  }
};
y.multiply = {
  alpha: {
    srcFactor: "one",
    dstFactor: "one-minus-src-alpha",
    operation: "add"
  },
  color: {
    srcFactor: "dst",
    dstFactor: "one-minus-src-alpha",
    operation: "add"
  }
};
y.screen = {
  alpha: {
    srcFactor: "one",
    dstFactor: "one-minus-src-alpha",
    operation: "add"
  },
  color: {
    srcFactor: "one",
    dstFactor: "one-minus-src",
    operation: "add"
  }
};
y.overlay = {
  alpha: {
    srcFactor: "one",
    dstFactor: "one-minus-src-alpha",
    operation: "add"
  },
  color: {
    srcFactor: "one",
    dstFactor: "one-minus-src",
    operation: "add"
  }
};
y.none = {
  alpha: {
    srcFactor: "one",
    dstFactor: "one-minus-src-alpha",
    operation: "add"
  },
  color: {
    srcFactor: "zero",
    dstFactor: "zero",
    operation: "add"
  }
};
y["normal-npm"] = {
  alpha: {
    srcFactor: "one",
    dstFactor: "one-minus-src-alpha",
    operation: "add"
  },
  color: {
    srcFactor: "src-alpha",
    dstFactor: "one-minus-src-alpha",
    operation: "add"
  }
};
y["add-npm"] = {
  alpha: {
    srcFactor: "one",
    dstFactor: "one",
    operation: "add"
  },
  color: {
    srcFactor: "src-alpha",
    dstFactor: "one",
    operation: "add"
  }
};
y["screen-npm"] = {
  alpha: {
    srcFactor: "one",
    dstFactor: "one-minus-src-alpha",
    operation: "add"
  },
  color: {
    srcFactor: "src-alpha",
    dstFactor: "one-minus-src",
    operation: "add"
  }
};
y.erase = {
  alpha: {
    srcFactor: "zero",
    dstFactor: "one-minus-src-alpha",
    operation: "add"
  },
  color: {
    srcFactor: "zero",
    dstFactor: "one-minus-src",
    operation: "add"
  }
};
y.min = {
  alpha: {
    srcFactor: "one",
    dstFactor: "one",
    operation: "min"
  },
  color: {
    srcFactor: "one",
    dstFactor: "one",
    operation: "min"
  }
};
y.max = {
  alpha: {
    srcFactor: "one",
    dstFactor: "one",
    operation: "max"
  },
  color: {
    srcFactor: "one",
    dstFactor: "one",
    operation: "max"
  }
};
class ve {
  constructor() {
    this.defaultState = new oe(), this.defaultState.blend = !0;
  }
  contextChange(e) {
    this.gpu = e;
  }
  /**
   * Gets the blend mode data for the current state
   * @param state - The state to get the blend mode from
   * @param count - The number of color targets to create
   * @param format - The texture format of the color attachments (assumed uniform across attachments)
   */
  getColorTargets(e, t, r) {
    const s = e.blend ? y[e.blendMode] || y.normal : void 0, i = [];
    for (let n = 0; n < t; n++)
      i[n] = {
        format: r,
        writeMask: 0,
        blend: s
      };
    return i;
  }
  destroy() {
    this.gpu = null;
  }
}
ve.extension = {
  type: [
    g.WebGPUSystem
  ],
  name: "state"
};
const J = [new L(), new L(), new L()], yt = {
  type: "image",
  upload(u, e, t, r = 0) {
    const s = u.resource, i = u.pixelWidth | 0, n = u.pixelHeight | 0, a = u.depthOrArrayLayers, o = s.byteLength / (i * n * a);
    if (a > 1) {
      t.device.queue.writeTexture(
        { texture: e, origin: { x: 0, y: 0, z: r } },
        s,
        { offset: 0, rowsPerImage: n, bytesPerRow: i * o },
        { width: i, height: n, depthOrArrayLayers: a }
      );
      return;
    }
    const c = qe(u._updateStart, u._updateEnd, i, n, J);
    for (let l = 0; l < c; l++) {
      const p = J[l];
      t.device.queue.writeTexture(
        { texture: e, origin: { x: p.x, y: p.y, z: r } },
        s,
        {
          offset: (p.y * i + p.x) * o,
          rowsPerImage: p.height,
          bytesPerRow: i * o
        },
        {
          width: p.width,
          height: p.height,
          depthOrArrayLayers: 1
        }
      );
    }
  }
}, Pe = {
  "bc1-rgba-unorm": { blockBytes: 8, blockWidth: 4, blockHeight: 4 },
  "bc2-rgba-unorm": { blockBytes: 16, blockWidth: 4, blockHeight: 4 },
  "bc3-rgba-unorm": { blockBytes: 16, blockWidth: 4, blockHeight: 4 },
  "bc7-rgba-unorm": { blockBytes: 16, blockWidth: 4, blockHeight: 4 },
  "etc1-rgb-unorm": { blockBytes: 8, blockWidth: 4, blockHeight: 4 },
  "etc2-rgba8unorm": { blockBytes: 16, blockWidth: 4, blockHeight: 4 },
  "astc-4x4-unorm": { blockBytes: 16, blockWidth: 4, blockHeight: 4 }
}, xt = { blockBytes: 4, blockWidth: 1, blockHeight: 1 }, Gt = {
  type: "compressed",
  upload(u, e, t, r = 0) {
    let s = u.pixelWidth, i = u.pixelHeight;
    const n = Pe[u.format] || xt;
    for (let a = 0; a < u.resource.length; a++) {
      const o = u.resource[a], c = Math.ceil(s / n.blockWidth) * n.blockBytes;
      t.device.queue.writeTexture(
        {
          texture: e,
          mipLevel: a,
          origin: { x: 0, y: 0, z: r }
        },
        o,
        {
          offset: 0,
          bytesPerRow: c
        },
        {
          width: Math.ceil(s / n.blockWidth) * n.blockWidth,
          height: Math.ceil(i / n.blockHeight) * n.blockHeight,
          depthOrArrayLayers: 1
        }
      ), s = Math.max(s >> 1, 1), i = Math.max(i >> 1, 1);
    }
  }
}, Z = ["right", "left", "top", "bottom", "front", "back"];
function St(u) {
  return {
    type: "cube",
    upload(e, t, r) {
      const s = e.faces;
      for (let i = 0; i < Z.length; i++) {
        const n = Z[i], a = s[n];
        (u[a.uploadMethodId] || u.image).upload(a, t, r, i);
      }
    }
  };
}
const Be = {
  type: "image",
  upload(u, e, t, r = 0) {
    const s = u.resource;
    if (!s) return;
    if (globalThis.HTMLImageElement && s instanceof HTMLImageElement) {
      const o = E.get().createCanvas(s.width, s.height);
      o.getContext("2d").drawImage(s, 0, 0, s.width, s.height), u.resource = o, B("ImageSource: Image element passed, converting to canvas and replacing resource.");
    }
    const i = Math.min(e.width, u.resourceWidth || u.pixelWidth), n = Math.min(e.height, u.resourceHeight || u.pixelHeight), a = u.alphaMode === "premultiply-alpha-on-upload";
    t.device.queue.copyExternalImageToTexture(
      { source: s },
      { texture: e, origin: { x: 0, y: 0, z: r }, premultipliedAlpha: a },
      {
        width: i,
        height: n
      }
    );
  }
}, vt = {
  type: "video",
  upload(u, e, t, r) {
    Be.upload(u, e, t, r);
  }
}, Q = ["rgba8unorm", "rgba16float"], P = 4;
function Te(u, e) {
  if (!e)
    throw new Error("[Gpu3dMipmapGenerator] generating mipmaps for a 3D texture needs storage: true.");
  if (!Q.includes(u))
    throw new Error(`[Gpu3dMipmapGenerator] format '${u}' can't be downsampled. Use ${Q.join(", ")}.`);
}
class Pt {
  constructor(e) {
    this._pipelines = {}, this._device = e, this._sampler = e.createSampler({
      magFilter: "linear",
      minFilter: "linear"
    });
  }
  _getMipmapPipeline(e) {
    var t;
    return (t = this._pipelines)[e] ?? (t[e] = this._device.createComputePipeline({
      layout: "auto",
      compute: {
        module: this._device.createShaderModule({
          code: (
            /* wgsl */
            `
                        @group(0) @binding(0) var srcSampler : sampler;
                        @group(0) @binding(1) var src : texture_3d<f32>;
                        @group(0) @binding(2) var dst : texture_storage_3d<${e}, write>;

                        @compute @workgroup_size(${P}, ${P}, ${P})
                        fn main(@builtin(global_invocation_id) gid : vec3<u32>) {
                            let dstSize = textureDimensions(dst);

                            if (gid.x >= dstSize.x || gid.y >= dstSize.y || gid.z >= dstSize.z) {
                                return;
                            }

                            // centre of the 2x2x2 footprint in the previous mip. When a dimension is
                            // odd its last texel, row or slice is never sampled, as in the 2D generator
                            let uv = (vec3<f32>(gid) * 2.0 + 1.0) / vec3<f32>(textureDimensions(src));

                            textureStore(dst, gid, textureSampleLevel(src, srcSampler, uv, 0.0));
                        }
                    `
          )
        }),
        entryPoint: "main"
      }
    })), this._pipelines[e];
  }
  /**
   * Fills mip levels 1..n of a 3D texture from level 0.
   * @param texture - a 3D texture with `STORAGE_BINDING` and more than one mip level
   */
  generateMipmap(e) {
    if (e.dimension !== "3d")
      throw new Error("[Gpu3dMipmapGenerator] generateMipmap expects a 3D texture.");
    if (e.mipLevelCount < 2) return;
    Te(e.format, (e.usage & GPUTextureUsage.STORAGE_BINDING) !== 0);
    const t = this._getMipmapPipeline(e.format), r = t.getBindGroupLayout(0), s = this._device.createCommandEncoder({ label: "Gpu3dMipmapGenerator" }), i = s.beginComputePass();
    i.setPipeline(t);
    let n = e.width, a = e.height, o = e.depthOrArrayLayers, c = e.createView({ dimension: "3d", baseMipLevel: 0, mipLevelCount: 1 });
    for (let l = 1; l < e.mipLevelCount; l++) {
      n = Math.max(1, n >> 1), a = Math.max(1, a >> 1), o = Math.max(1, o >> 1);
      const p = e.createView({ dimension: "3d", baseMipLevel: l, mipLevelCount: 1 });
      i.setBindGroup(0, this._device.createBindGroup({
        layout: r,
        entries: [
          { binding: 0, resource: this._sampler },
          { binding: 1, resource: c },
          { binding: 2, resource: p }
        ]
      })), i.dispatchWorkgroups(
        Math.ceil(n / P),
        Math.ceil(a / P),
        Math.ceil(o / P)
      ), c = p;
    }
    i.end(), this._device.queue.submit([s.finish()]);
  }
}
class Bt {
  constructor(e) {
    this._pipelines = {}, this._device = e, this._sampler = e.createSampler({ minFilter: "linear" });
  }
  _getMipmapPipeline(e) {
    let t = this._pipelines[e];
    return t || (this._mipmapShaderModule || (this._mipmapShaderModule = this._device.createShaderModule({
      code: (
        /* wgsl */
        `
                        var<private> pos : array<vec2<f32>, 3> = array<vec2<f32>, 3>(
                        vec2<f32>(-1.0, -1.0), vec2<f32>(-1.0, 3.0), vec2<f32>(3.0, -1.0));

                        struct VertexOutput {
                        @builtin(position) position : vec4<f32>,
                        @location(0) texCoord : vec2<f32>,
                        };

                        @vertex
                        fn vertexMain(@builtin(vertex_index) vertexIndex : u32) -> VertexOutput {
                        var output : VertexOutput;
                        output.texCoord = pos[vertexIndex] * vec2<f32>(0.5, -0.5) + vec2<f32>(0.5);
                        output.position = vec4<f32>(pos[vertexIndex], 0.0, 1.0);
                        return output;
                        }

                        @group(0) @binding(0) var imgSampler : sampler;
                        @group(0) @binding(1) var img : texture_2d<f32>;

                        @fragment
                        fn fragmentMain(@location(0) texCoord : vec2<f32>) -> @location(0) vec4<f32> {
                        return textureSample(img, imgSampler, texCoord);
                        }
                    `
      )
    })), t = this._device.createRenderPipeline({
      layout: "auto",
      vertex: {
        module: this._mipmapShaderModule,
        entryPoint: "vertexMain"
      },
      fragment: {
        module: this._mipmapShaderModule,
        entryPoint: "fragmentMain",
        targets: [{ format: e }]
      }
    }), this._pipelines[e] = t), t;
  }
  /**
   * Generates mipmaps for the given GPUTexture from the data in level 0.
   * @param {module:External.GPUTexture} texture - Texture to generate mipmaps for.
   * @returns {module:External.GPUTexture} - The originally passed texture
   */
  generateMipmap(e) {
    if (e.dimension === "3d")
      throw new Error("[GpuMipmapGenerator] a 3D texture uses Gpu3dMipmapGenerator.");
    if (e.dimension === "1d")
      throw new Error("Generating mipmaps for 1d textures is currently unsupported!");
    const t = this._getMipmapPipeline(e.format);
    let r = e;
    const s = e.depthOrArrayLayers || 1, i = e.usage & GPUTextureUsage.RENDER_ATTACHMENT;
    if (!i) {
      const o = {
        size: {
          width: Math.ceil(e.width / 2),
          height: Math.ceil(e.height / 2),
          depthOrArrayLayers: s
        },
        format: e.format,
        usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC | GPUTextureUsage.RENDER_ATTACHMENT,
        mipLevelCount: e.mipLevelCount - 1
      };
      r = this._device.createTexture(o);
    }
    const n = this._device.createCommandEncoder({}), a = t.getBindGroupLayout(0);
    for (let o = 0; o < s; ++o) {
      let c = e.createView({
        baseMipLevel: 0,
        mipLevelCount: 1,
        dimension: "2d",
        baseArrayLayer: o,
        arrayLayerCount: 1
      }), l = i ? 1 : 0;
      for (let p = 1; p < e.mipLevelCount; ++p) {
        const d = r.createView({
          baseMipLevel: l++,
          mipLevelCount: 1,
          dimension: "2d",
          baseArrayLayer: o,
          arrayLayerCount: 1
        }), m = n.beginRenderPass({
          colorAttachments: [{
            view: d,
            storeOp: "store",
            loadOp: "clear",
            clearValue: { r: 0, g: 0, b: 0, a: 0 }
          }]
        }), h = this._device.createBindGroup({
          layout: a,
          entries: [{
            binding: 0,
            resource: this._sampler
          }, {
            binding: 1,
            resource: c
          }]
        });
        m.setPipeline(t), m.setBindGroup(0, h), m.draw(3, 1, 0, 0), m.end(), c = d;
      }
    }
    if (!i) {
      const o = {
        width: Math.ceil(e.width / 2),
        height: Math.ceil(e.height / 2),
        depthOrArrayLayers: s
      };
      for (let c = 1; c < e.mipLevelCount; ++c)
        n.copyTextureToTexture({
          texture: r,
          mipLevel: c - 1
        }, {
          texture: e,
          mipLevel: c
        }, o), o.width = Math.ceil(o.width / 2), o.height = Math.ceil(o.height / 2);
    }
    return this._device.queue.submit([n.finish()]), i || r.destroy(), e;
  }
}
class Tt {
  constructor(e) {
    this.textureView = null, this.textureViews = /* @__PURE__ */ Object.create(null), this.gpuTexture = e;
  }
  /** Destroys this GPU data instance. */
  destroy() {
    this.gpuTexture.destroy(), this.textureView = null, this.textureViews = null, this.gpuTexture = null;
  }
}
const Ct = /^(rgba8|bgra8|bc[1237]-rgba-|etc2-rgb8|etc2-rgb8a1|etc2-rgba8|astc-\d+x\d+-)unorm$/;
function wt(u) {
  return Ct.test(u) ? [`${u}-srgb`] : void 0;
}
function ee(u) {
  return `${u.format || ""}.${u.dimension || ""}.${u.aspect || ""}.${u.baseMipLevel || 0}.${u.mipLevelCount || ""}.${u.baseArrayLayer || 0}.${u.arrayLayerCount || ""}`;
}
const I = class Ce {
  constructor(e) {
    this._gpuSamplers = /* @__PURE__ */ Object.create(null), this._bindGroupHash = /* @__PURE__ */ Object.create(null), this._renderer = e, e.gc.addCollection(this, "_bindGroupHash", "hash"), this._managedTextures = new ie({
      renderer: e,
      type: "resource",
      onUnload: this.onSourceUnload.bind(this),
      name: "gpuTextureSource"
    });
    const t = {
      image: Be,
      buffer: yt,
      video: vt,
      compressed: Gt,
      ...Ce.uploadExtensions
    };
    this._uploads = {
      ...t,
      cube: St(t)
    };
  }
  /**
   * @deprecated since 8.15.0
   */
  get managedTextures() {
    return Object.values(this._managedTextures.items);
  }
  contextChange(e) {
    this._gpu = e, this._managedTextures.removeAll(), this._gpuSamplers = /* @__PURE__ */ Object.create(null), this._mipmapGenerator = null, this._mipmap3dGenerator = null;
  }
  /**
   * Initializes a texture source, if it has already been initialized nothing will happen.
   * @param source - The texture source to initialize.
   * @returns The initialized texture source.
   */
  initSource(e) {
    return e._gpuData[this._renderer.uid]?.gpuTexture || this._initSource(e);
  }
  _initSource(e) {
    if (e.autoGenerateMipmaps) {
      e.dimension === "3d" && Te(e.format, e.storage);
      const l = Math.max(e.pixelWidth, e.pixelHeight, e.depth);
      e.mipLevelCount = Math.floor(Math.log2(l)) + 1;
    }
    let t, r;
    e.sampleCount > 1 ? (t = GPUTextureUsage.RENDER_ATTACHMENT, e.transient && this._renderer.device.extensions.transientAttachment && (t |= GPUTextureUsage.TRANSIENT_ATTACHMENT)) : (t = GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST, e.uploadMethodId !== "compressed" && (t |= GPUTextureUsage.RENDER_ATTACHMENT, t |= GPUTextureUsage.COPY_SRC), e.storage && (t |= GPUTextureUsage.STORAGE_BINDING), r = wt(e.format));
    const s = Pe[e.format] || { blockWidth: 1, blockHeight: 1 }, i = Math.ceil(e.pixelWidth / s.blockWidth) * s.blockWidth, n = Math.ceil(e.pixelHeight / s.blockHeight) * s.blockHeight, a = {
      label: e.label,
      // WebGPU cube textures are 2D textures with 6 array layers and a cube view.
      size: { width: i, height: n, depthOrArrayLayers: e.depthOrArrayLayers },
      format: e.format,
      viewFormats: r,
      sampleCount: e.sampleCount,
      mipLevelCount: e.mipLevelCount,
      dimension: e.dimension,
      usage: t
    }, o = this._gpu.device.createTexture(a);
    return e._gpuData[this._renderer.uid] = new Tt(o), this._managedTextures.add(e) && (e.on("update", this.onSourceUpdate, this), e.on("resize", this.onSourceResize, this), e.on("updateMipmaps", this.onUpdateMipmaps, this)), this.onSourceUpdate(e), o;
  }
  onSourceUpdate(e) {
    const t = this.getGpuSource(e);
    t && (this._uploads[e.uploadMethodId] && this._uploads[e.uploadMethodId].upload(e, t, this._gpu), e.autoGenerateMipmaps && e.mipLevelCount > 1 && this.onUpdateMipmaps(e));
  }
  onUpdateMipmaps(e) {
    const t = this.getGpuSource(e);
    if (e.dimension === "3d") {
      this._mipmap3dGenerator ?? (this._mipmap3dGenerator = new Pt(this._gpu.device)), this._mipmap3dGenerator.generateMipmap(t);
      return;
    }
    this._mipmapGenerator ?? (this._mipmapGenerator = new Bt(this._gpu.device)), this._mipmapGenerator.generateMipmap(t);
  }
  onSourceUnload(e) {
    e.off("update", this.onSourceUpdate, this), e.off("resize", this.onSourceResize, this), e.off("updateMipmaps", this.onUpdateMipmaps, this);
  }
  onSourceResize(e) {
    e._gcLastUsed = this._renderer.gc.now;
    const t = e._gpuData[this._renderer.uid], r = t?.gpuTexture;
    r ? (r.width !== e.pixelWidth || r.height !== e.pixelHeight) && (t.destroy(), this._bindGroupHash[e.uid] = null, e._gpuData[this._renderer.uid] = null, this.initSource(e)) : this.initSource(e);
  }
  _initSampler(e) {
    return this._gpuSamplers[e._resourceId] = this._gpu.device.createSampler(e), this._gpuSamplers[e._resourceId];
  }
  getGpuSampler(e) {
    return this._gpuSamplers[e._resourceId] || this._initSampler(e);
  }
  getGpuSource(e) {
    return e._gcLastUsed = this._renderer.gc.now, e._gpuData[this._renderer.uid]?.gpuTexture || this.initSource(e);
  }
  /**
   * this returns s bind group for a specific texture, the bind group contains
   * - the texture source
   * - the texture style
   * - the texture matrix
   * This is cached so the bind group should only be created once per texture
   * @param texture - the texture you want the bindgroup for
   * @returns the bind group for the texture
   */
  getTextureBindGroup(e) {
    return this._bindGroupHash[e.uid] || this._createTextureBindGroup(e);
  }
  _createTextureBindGroup(e) {
    const t = e.source;
    return this._bindGroupHash[e.uid] = new ue({
      0: t,
      1: t.style,
      2: new ce({
        uTextureMatrix: { type: "mat3x3<f32>", value: e.textureMatrix.mapCoord }
      })
    }), this._bindGroupHash[e.uid];
  }
  getTextureView(e, t) {
    var r;
    const s = e.source;
    s._gcLastUsed = this._renderer.gc.now;
    let i = s._gpuData[this._renderer.uid];
    i || (this.initSource(s), i = s._gpuData[this._renderer.uid]);
    const n = t ? ee(t) : 0;
    return (r = i.textureViews)[n] || (r[n] = i.gpuTexture.createView({
      dimension: s.viewDimension,
      ...t
    })), i.textureViews[n];
  }
  getTextureRenderTargetView(e, t = 0, r = 0, s) {
    var i;
    const n = e.source;
    n._gcLastUsed = this._renderer.gc.now;
    let a = n._gpuData[this._renderer.uid];
    a || (this.initSource(n), a = n._gpuData[this._renderer.uid]);
    const o = n.dimension === "3d";
    o && (r = 0);
    let c = r * (n.mipLevelCount || 1) + t + 1;
    return s && (c = `${c}.${ee(s)}`), (i = a.textureViews)[c] || (i[c] = a.gpuTexture.createView({
      dimension: o ? "3d" : "2d",
      baseMipLevel: t,
      mipLevelCount: 1,
      baseArrayLayer: r,
      arrayLayerCount: 1,
      ...s
    })), a.textureViews[c];
  }
  generateCanvas(e) {
    const t = this._renderer, r = t.gpu.device.createCommandEncoder(), s = E.get().createCanvas();
    s.width = e.source.pixelWidth, s.height = e.source.pixelHeight;
    const i = s.getContext("webgpu");
    return i.configure({
      device: t.gpu.device,
      usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.COPY_SRC,
      format: E.get().getNavigator().gpu.getPreferredCanvasFormat(),
      alphaMode: "premultiplied"
    }), r.copyTextureToTexture({
      texture: t.texture.getGpuSource(e.source),
      origin: {
        x: 0,
        y: 0
      }
    }, {
      texture: i.getCurrentTexture()
    }, {
      width: s.width,
      height: s.height
    }), t.gpu.device.queue.submit([r.finish()]), s;
  }
  getPixels(e) {
    const t = this.generateCanvas(e), r = N.getOptimalCanvasAndContext(t.width, t.height), s = r.context;
    s.drawImage(t, 0, 0);
    const { width: i, height: n } = t, a = s.getImageData(0, 0, i, n), o = new Uint8ClampedArray(a.data.buffer);
    return N.returnCanvasAndContext(r), { pixels: o, width: i, height: n };
  }
  destroy() {
    this._managedTextures.destroy();
    for (const e of Object.keys(this._bindGroupHash)) {
      const t = Number(e);
      this._bindGroupHash[t]?.destroy();
    }
    this._renderer = null, this._gpu = null, this._mipmapGenerator = null, this._mipmap3dGenerator = null, this._gpuSamplers = null, this._bindGroupHash = null;
  }
};
I.extension = {
  type: [
    g.WebGPUSystem
  ],
  name: "texture"
};
I.uploadExtensions = /* @__PURE__ */ Object.create(null);
let we = I;
T.handleByMap(g.TextureUploaderWebGPU, we.uploadExtensions);
class Re {
  constructor() {
    this._maxTextures = 0;
  }
  contextChange(e) {
    const t = new ce({
      uTransformMatrix: { value: new re(), type: "mat3x3<f32>" },
      uColor: { value: new Float32Array([1, 1, 1, 1]), type: "vec4<f32>" },
      uRound: { value: 0, type: "f32" }
    });
    this._maxTextures = e.limits.maxBatchableTextures;
    const r = ne({
      name: "graphics",
      bits: [
        Ie,
        ze(this._maxTextures),
        Ye,
        ae
      ]
    });
    this.shader = new de({
      gpuProgram: r,
      resources: {
        // added on the fly!
        localUniforms: t
      }
    });
  }
  execute(e, t) {
    const r = t.context, s = r.customShader || this.shader, i = e.renderer, n = i.graphicsContext, {
      batcher: a,
      instructions: o
    } = n.getContextRenderData(r), c = i.encoder;
    c.setGeometry(a.geometry, s.gpuProgram);
    const l = i.globalUniforms.bindGroup;
    c.setBindGroup(0, l, s.gpuProgram);
    const p = i.renderPipes.uniformBatch.getUniformBindGroup(s.resources.localUniforms, !0);
    c.setBindGroup(2, p, s.gpuProgram);
    const d = o.instructions;
    let m = null;
    for (let h = 0; h < o.instructionSize; h++) {
      const f = d[h];
      if (f.topology !== m && (m = f.topology, c.setPipelineFromGeometryProgramAndState(
        a.geometry,
        s.gpuProgram,
        e.state,
        f.topology,
        s._overrides
      )), s.groups[1] = f.bindGroup, !f.gpuBindGroup) {
        const b = f.textures;
        f.bindGroup = se(
          b.textures,
          b.count,
          this._maxTextures
        ), f.gpuBindGroup = i.bindGroup.getBindGroup(
          f.bindGroup,
          s.gpuProgram,
          1
        );
      }
      c.setBindGroup(1, f.bindGroup, s.gpuProgram), c.renderPassEncoder.drawIndexed(f.size, 1, f.start);
    }
  }
  destroy() {
    this.shader.destroy(), this.shader = null;
  }
}
Re.extension = {
  type: [
    g.WebGPUPipesAdaptor
  ],
  name: "graphics"
};
class Me {
  init() {
    const e = ne({
      name: "mesh",
      bits: [
        Xe,
        Je,
        ae
      ]
    });
    this._shader = new de({
      gpuProgram: e,
      resources: {
        uTexture: W.EMPTY._source,
        uSampler: W.EMPTY._source.style,
        textureUniforms: {
          uTextureMatrix: { type: "mat3x3<f32>", value: new re() }
        }
      }
    });
  }
  execute(e, t) {
    const r = e.renderer;
    let s = t._shader;
    if (!s)
      s = this._shader, s.groups[2] = r.texture.getTextureBindGroup(t.texture);
    else if (!s.gpuProgram) {
      B("Mesh shader has no gpuProgram", t.shader);
      return;
    }
    const i = s.gpuProgram;
    if (i.autoAssignGlobalUniforms && (s.groups[0] = r.globalUniforms.bindGroup), i.autoAssignLocalUniforms) {
      const n = e.localUniforms;
      s.groups[1] = r.renderPipes.uniformBatch.getUniformBindGroup(n, !0);
    }
    r.encoder.draw({
      geometry: t._geometry,
      shader: s,
      state: t.state
    });
  }
  destroy() {
    this._shader.destroy(), this._shader = null;
  }
}
Me.extension = {
  type: [
    g.WebGPUPipesAdaptor
  ],
  name: "mesh"
};
const Rt = [
  ...We,
  be,
  me,
  k,
  ge,
  pe,
  we,
  Ge,
  Se,
  ve,
  xe,
  fe,
  _e,
  he
], Mt = [...Ve, ye], Ut = [le, Me, Re], Ue = [], Ee = [], Ae = [], Oe = [];
T.handleByNamedList(g.WebGPUSystem, Ue);
T.handleByNamedList(g.WebGPUPipes, Ee);
T.handleByNamedList(g.WebGPUPipesAdaptor, Ae);
T.handleByNamedList(g.WebGPULoader, Oe);
T.add(...Rt, ...Mt, ...Ut);
class kt extends Fe {
  constructor() {
    const e = {
      name: "webgpu",
      type: et.WEBGPU,
      systems: Ue,
      renderPipes: Ee,
      renderPipeAdaptors: Ae,
      loaders: Oe
    };
    super(e);
  }
}
export {
  kt as WebGPURenderer
};
