import { e as te, f as x, B as kt, h as F, V as ee, d as I, v as A, g as wt, i as Rt, m as nt, M as G, w as Gt, C as Bt, T as Dt, j as se, D as It, A as ne } from "./widget-DMT5CwCS.js";
import { G as mt, c as re, R as ae, a as oe, B as ie, b as le, d as ce, e as he, A as de, C as ue } from "./RenderTargetSystem-72wVSIjP.js";
import { c as v, a as pe } from "./canvasUtils-CoK_6bYD.js";
import { B as fe, c as me, G as Z, s as At, d as Ft, g as xe, a as ge, F as Ce } from "./GraphicsContext-kl3YfrcV.js";
import { S as Ut, R as ye } from "./CanvasPool-CiYm_QE1.js";
class _e {
  constructor() {
    this.isBatchable = !1;
  }
  /**
   * Reset cached canvas data.
   * @advanced
   */
  reset() {
    this.isBatchable = !1, this.context = null, this.graphicsData && (this.graphicsData.destroy(), this.graphicsData = null);
  }
  /**
   * Destroy the cached data.
   * @advanced
   */
  destroy() {
    this.reset();
  }
}
class ve {
  constructor() {
    this.instructions = new te();
  }
  /**
   * Initialize render data.
   * @advanced
   */
  init() {
    this.instructions.reset();
  }
  /**
   * Destroy render data.
   * @advanced
   */
  destroy() {
    this.instructions.destroy(), this.instructions = null;
  }
}
const xt = class ft {
  constructor(t) {
    this._renderer = t, this._managedContexts = new mt({ renderer: t, type: "resource", name: "graphicsContext" });
  }
  /**
   * Runner init called, update the default options
   * @ignore
   */
  init(t) {
    ft.defaultOptions.bezierSmoothness = t?.bezierSmoothness ?? ft.defaultOptions.bezierSmoothness;
  }
  /**
   * Returns the render data for a given GraphicsContext.
   * @param context - The GraphicsContext to get the render data for.
   * @internal
   */
  getContextRenderData(t) {
    return this.getGpuContext(t).graphicsData || this._initContextRenderData(t);
  }
  /**
   * Updates the GPU context for a given GraphicsContext.
   * @param context - The GraphicsContext to update.
   * @returns The updated CanvasGraphicsContext.
   * @internal
   */
  updateGpuContext(t) {
    const e = t._gpuData, s = !!e[this._renderer.uid], n = e[this._renderer.uid] || this._initContext(t);
    return (t.dirty || !s) && (s && n.reset(), n.isBatchable = !1, t.dirty = !1), n;
  }
  /**
   * Returns the CanvasGraphicsContext for a given GraphicsContext.
   * If it does not exist, it will initialize a new one.
   * @param context - The GraphicsContext to get the CanvasGraphicsContext for.
   * @returns The CanvasGraphicsContext for the given GraphicsContext.
   * @internal
   */
  getGpuContext(t) {
    return t._gpuData[this._renderer.uid] || this._initContext(t);
  }
  _initContextRenderData(t) {
    const e = new ve(), s = this.getGpuContext(t);
    return s.graphicsData = e, e.init(), e;
  }
  _initContext(t) {
    const e = new _e();
    return e.context = t, t._gpuData[this._renderer.uid] = e, this._managedContexts.add(t), e;
  }
  destroy() {
    this._managedContexts.destroy(), this._renderer = null;
  }
};
xt.extension = {
  type: [
    x.CanvasSystem
  ],
  name: "graphicsContext"
};
xt.defaultOptions = {
  /**
   * A value from 0 to 1 that controls the smoothness of bezier curves (the higher the smoother)
   * @default 0.5
   */
  bezierSmoothness: 0.5
};
let be = xt;
class Ht {
  constructor(t, e) {
    this.state = Ut.for2d(), this.renderer = t, this._adaptor = e, this.renderer.runners.contextChange.add(this), this._managedGraphics = new mt({ renderer: t, type: "renderable", priority: -1, name: "graphics" });
  }
  contextChange() {
    this._adaptor.contextChange(this.renderer);
  }
  validateRenderable(t) {
    return !1;
  }
  addRenderable(t, e) {
    this._managedGraphics.add(t), this.renderer.renderPipes.batch.break(e), e.add(t);
  }
  updateRenderable(t) {
  }
  execute(t) {
    t.isRenderable && this._adaptor.execute(this, t);
  }
  destroy() {
    this._managedGraphics.destroy(), this.renderer = null, this._adaptor.destroy(), this._adaptor = null;
  }
}
Ht.extension = {
  type: [
    x.CanvasPipes
  ],
  name: "graphics"
};
class Te {
  constructor() {
    this.batches = [], this.batched = !1;
  }
  destroy() {
    this.batches.forEach((t) => {
      kt.return(t);
    }), this.batches.length = 0;
  }
}
class Et {
  constructor(t, e) {
    this.state = Ut.for2d(), this.renderer = t, this._adaptor = e, this.renderer.runners.contextChange.add(this), this._managedGraphics = new mt({ renderer: t, type: "renderable", priority: -1, name: "graphics" });
  }
  contextChange() {
    this._adaptor.contextChange(this.renderer);
  }
  validateRenderable(t) {
    const e = t.context, s = !!t._gpuData, r = this.renderer.graphicsContext.updateGpuContext(e);
    return !!(r.isBatchable || s !== r.isBatchable);
  }
  addRenderable(t, e) {
    const n = this.renderer.graphicsContext.updateGpuContext(t.context);
    (t.didViewUpdate || !t._gpuData[this.renderer.uid]) && this._rebuild(t), n.isBatchable ? this._addToBatcher(t, e) : (this.renderer.renderPipes.batch.break(e), e.add(t));
  }
  updateRenderable(t) {
    const s = this._getGpuDataForRenderable(t).batches;
    for (let n = 0; n < s.length; n++) {
      const r = s[n];
      r._batcher.updateElement(r);
    }
  }
  execute(t) {
    if (!t.isRenderable) return;
    const e = this.renderer, s = t.context;
    if (!e.graphicsContext.getGpuContext(s).batches.length)
      return;
    const r = s.customShader || this._adaptor.shader;
    this.state.blendMode = t.groupBlendMode;
    const o = r.resources.localUniforms.uniforms;
    o.uTransformMatrix = t.groupTransform, o.uRound = e._roundPixels | t._roundPixels, re(
      t.groupColorAlpha,
      o.uColor,
      0
    ), this._adaptor.execute(this, t);
  }
  _rebuild(t) {
    const e = this._getGpuDataForRenderable(t), n = this.renderer.graphicsContext.updateGpuContext(t.context);
    e.destroy(), n.isBatchable && this._updateBatchesForRenderable(t, e);
  }
  _addToBatcher(t, e) {
    const s = this.renderer.renderPipes.batch, n = this._getGpuDataForRenderable(t).batches;
    for (let r = 0; r < n.length; r++) {
      const o = n[r];
      s.addToBatch(o, e);
    }
  }
  _getGpuDataForRenderable(t) {
    return t._gpuData[this.renderer.uid] || this._initGpuDataForRenderable(t);
  }
  _initGpuDataForRenderable(t) {
    const e = new Te();
    return t._gpuData[this.renderer.uid] = e, this._managedGraphics.add(t), e;
  }
  _updateBatchesForRenderable(t, e) {
    const s = t.context, r = this.renderer.graphicsContext.getGpuContext(s), o = this.renderer._roundPixels | t._roundPixels;
    e.batches = r.batches.map((c) => {
      const i = kt.get(fe);
      return c.copyTo(i), i.renderable = t, i.roundPixels = o, i;
    });
  }
  destroy() {
    this._managedGraphics.destroy(), this.renderer = null, this._adaptor.destroy(), this._adaptor = null, this.state = null;
  }
}
Et.extension = {
  type: [
    x.WebGLPipes,
    x.WebGPUPipes
  ],
  name: "graphics"
};
F.add(Ht);
F.add(Et);
F.add(be);
F.add(me);
class at extends ee {
  /**
   * Creates a new Graphics object.
   * @param options - Options for the Graphics.
   */
  constructor(t) {
    t instanceof Z && (t = { context: t });
    const { context: e, roundPixels: s, ...n } = t || {};
    super({
      label: "Graphics",
      ...n
    }), this.renderPipeId = "graphics", e ? this.context = e : (this.context = this._ownedContext = new Z(), this.context.autoGarbageCollect = this.autoGarbageCollect), this.didViewUpdate = !0, this.allowChildren = !1, this.roundPixels = s ?? !1;
  }
  set context(t) {
    t !== this._context && (this._context && (this._context.off("update", this.onViewUpdate, this), this._context.off("unload", this.unload, this)), this._context = t, this._context.on("update", this.onViewUpdate, this), this._context.on("unload", this.unload, this), this.onViewUpdate());
  }
  /**
   * The underlying graphics context used for drawing operations.
   * Controls how shapes and paths are rendered.
   * @example
   * ```ts
   * // Create a shared context
   * const sharedContext = new GraphicsContext();
   *
   * // Create graphics objects sharing the same context
   * const graphics1 = new Graphics();
   * const graphics2 = new Graphics();
   *
   * // Assign shared context
   * graphics1.context = sharedContext;
   * graphics2.context = sharedContext;
   *
   * // Both graphics will show the same shapes
   * sharedContext
   *     .rect(0, 0, 100, 100)
   *     .fill({ color: 0xff0000 });
   * ```
   * @see {@link GraphicsContext} For drawing operations
   * @see {@link GraphicsOptions} For context configuration
   */
  get context() {
    return this._context;
  }
  /**
   * The local bounds of the graphics object.
   * Returns the boundaries after all graphical operations but before any transforms.
   * @example
   * ```ts
   * const graphics = new Graphics();
   *
   * // Draw a shape
   * graphics
   *     .rect(0, 0, 100, 100)
   *     .fill({ color: 0xff0000 });
   *
   * // Get bounds information
   * const bounds = graphics.bounds;
   * console.log(bounds.width);  // 100
   * console.log(bounds.height); // 100
   * ```
   * @readonly
   * @see {@link Bounds} For bounds operations
   * @see {@link Container#getBounds} For transformed bounds
   */
  get bounds() {
    return this._context.bounds;
  }
  /**
   * Graphics objects do not need to update their bounds as the context handles this.
   * @private
   */
  updateBounds() {
  }
  /**
   * Checks if the object contains the given point.
   * Returns true if the point lies within the Graphics object's rendered area.
   * @example
   * ```ts
   * const graphics = new Graphics();
   *
   * // Draw a shape
   * graphics
   *     .rect(0, 0, 100, 100)
   *     .fill({ color: 0xff0000 });
   *
   * // Check point intersection
   * if (graphics.containsPoint({ x: 50, y: 50 })) {
   *     console.log('Point is inside rectangle!');
   * }
   * ```
   * @param point - The point to check in local coordinates
   * @returns True if the point is inside the Graphics object
   * @see {@link Graphics#bounds} For bounding box checks
   * @see {@link PointData} For point data structure
   */
  containsPoint(t) {
    return this._context.containsPoint(t);
  }
  /**
   * Destroys this graphics renderable and optionally its context.
   * @param options - Options parameter. A boolean will act as if all options
   *
   * If the context was created by this graphics and `destroy(false)` or `destroy()` is called
   * then the context will still be destroyed.
   *
   * If you want to explicitly not destroy this context that this graphics created,
   * then you should pass destroy({ context: false })
   *
   * If the context was passed in as an argument to the constructor then it will not be destroyed
   * @example
   * ```ts
   * // Destroy the graphics and its context
   * graphics.destroy();
   * graphics.destroy(true);
   * graphics.destroy({ context: true, texture: true, textureSource: true });
   * ```
   */
  destroy(t) {
    this._ownedContext && !t ? this._ownedContext.destroy(t) : (t === !0 || t?.context === !0) && this._context.destroy(t), this._context?.off("update", this.onViewUpdate, this), this._context?.off("unload", this.unload, this), this._ownedContext = null, this._context = null, super.destroy(t);
  }
  /**
   * @param now - The current time in milliseconds.
   * @internal
   */
  _onTouch(t) {
    this._gcLastUsed = t, this._context._gcLastUsed = t;
  }
  _callContextMethod(t, e) {
    return this.context[t](...e), this;
  }
  // --------------------------------------- GraphicsContext methods ---------------------------------------
  /**
   * Sets the current fill style of the graphics context.
   * The fill style can be a color, gradient, pattern, or a complex style object.
   * @example
   * ```ts
   * const graphics = new Graphics();
   *
   * // Basic color fill
   * graphics
   *     .setFillStyle({ color: 0xff0000 }) // Red fill
   *     .rect(0, 0, 100, 100)
   *     .fill();
   *
   * // Gradient fill
   * const gradient = new FillGradient({
   *    end: { x: 1, y: 0 },
   *    colorStops: [
   *         { offset: 0, color: 0xff0000 }, // Red at start
   *         { offset: 0.5, color: 0x00ff00 }, // Green at middle
   *         { offset: 1, color: 0x0000ff }, // Blue at end
   *    ],
   * });
   *
   * graphics
   *     .setFillStyle(gradient)
   *     .circle(100, 100, 50)
   *     .fill();
   *
   * // Pattern fill
   * const pattern = new FillPattern(texture);
   * graphics
   *     .setFillStyle({
   *         fill: pattern,
   *         alpha: 0.5
   *     })
   *     .rect(0, 0, 200, 200)
   *     .fill();
   * ```
   * @param {FillInput} args - The fill style to apply
   * @returns The Graphics instance for chaining
   * @see {@link FillStyle} For fill style options
   * @see {@link FillGradient} For gradient fills
   * @see {@link FillPattern} For pattern fills
   */
  setFillStyle(...t) {
    return this._callContextMethod("setFillStyle", t);
  }
  /**
   * Sets the current stroke style of the graphics context.
   * Similar to fill styles, stroke styles can encompass colors, gradients, patterns, or more detailed configurations.
   * @example
   * ```ts
   * const graphics = new Graphics();
   *
   * // Basic color stroke
   * graphics
   *     .setStrokeStyle({
   *         width: 2,
   *         color: 0x000000
   *     })
   *     .rect(0, 0, 100, 100)
   *     .stroke();
   *
   * // Complex stroke style
   * graphics
   *     .setStrokeStyle({
   *         width: 4,
   *         color: 0xff0000,
   *         alpha: 0.5,
   *         join: 'round',
   *         cap: 'round',
   *         alignment: 0.5
   *     })
   *     .circle(100, 100, 50)
   *     .stroke();
   *
   * // Gradient stroke
   * const gradient = new FillGradient({
   *    end: { x: 1, y: 0 },
   *    colorStops: [
   *         { offset: 0, color: 0xff0000 }, // Red at start
   *         { offset: 0.5, color: 0x00ff00 }, // Green at middle
   *         { offset: 1, color: 0x0000ff }, // Blue at end
   *    ],
   * });
   *
   * graphics
   *     .setStrokeStyle({
   *         width: 10,
   *         fill: gradient
   *     })
   *     .poly([0,0, 100,50, 0,100])
   *     .stroke();
   * ```
   * @param {StrokeInput} args - The stroke style to apply
   * @returns The Graphics instance for chaining
   * @see {@link StrokeStyle} For stroke style options
   * @see {@link FillGradient} For gradient strokes
   * @see {@link FillPattern} For pattern strokes
   */
  setStrokeStyle(...t) {
    return this._callContextMethod("setStrokeStyle", t);
  }
  fill(...t) {
    return this._callContextMethod("fill", t);
  }
  /**
   * Strokes the current path with the current stroke style or specified style.
   * Outlines the shape using the stroke settings.
   * @example
   * ```ts
   * const graphics = new Graphics();
   *
   * // Stroke with direct color
   * graphics
   *     .circle(50, 50, 25)
   *     .stroke({
   *         width: 2,
   *         color: 0xff0000
   *     }); // 2px red stroke
   *
   * // Fill with texture
   * graphics
   *    .rect(0, 0, 100, 100)
   *    .stroke(myTexture); // Fill with texture
   *
   * // Stroke with gradient
   * const gradient = new FillGradient({
   *     end: { x: 1, y: 0 },
   *     colorStops: [
   *         { offset: 0, color: 0xff0000 },
   *         { offset: 0.5, color: 0x00ff00 },
   *         { offset: 1, color: 0x0000ff },
   *     ],
   * });
   *
   * graphics
   *     .rect(0, 0, 100, 100)
   *     .stroke({
   *         width: 4,
   *         fill: gradient,
   *         alignment: 0.5,
   *         join: 'round'
   *     });
   * ```
   * @param {StrokeStyle} args - Optional stroke style to apply. Can be:
   * - A stroke style object with width, color, etc.
   * - A gradient
   * - A pattern
   * If omitted, uses current stroke style.
   * @returns The Graphics instance for chaining
   * @see {@link StrokeStyle} For stroke style options
   * @see {@link FillGradient} For gradient strokes
   * @see {@link setStrokeStyle} For setting default stroke style
   */
  stroke(...t) {
    return this._callContextMethod("stroke", t);
  }
  texture(...t) {
    return this._callContextMethod("texture", t);
  }
  /**
   * Resets the current path. Any previous path and its commands are discarded and a new path is
   * started. This is typically called before beginning a new shape or series of drawing commands.
   * @example
   * ```ts
   * const graphics = new Graphics();
   * graphics
   *     .circle(150, 150, 50)
   *     .fill({ color: 0x00ff00 })
   *     .beginPath() // Starts a new path
   *     .circle(250, 150, 50)
   *     .fill({ color: 0x0000ff });
   * ```
   * @returns The Graphics instance for chaining
   * @see {@link Graphics#moveTo} For starting a new subpath
   * @see {@link Graphics#closePath} For closing the current path
   */
  beginPath() {
    return this._callContextMethod("beginPath", []);
  }
  /**
   * Applies a cutout to the last drawn shape. This is used to create holes or complex shapes by
   * subtracting a path from the previously drawn path.
   *
   * If a hole is not completely in a shape, it will fail to cut correctly.
   * @example
   * ```ts
   * const graphics = new Graphics();
   *
   * // Draw outer circle
   * graphics
   *     .circle(100, 100, 50)
   *     .fill({ color: 0xff0000 });
   *     .circle(100, 100, 25) // Inner circle
   *     .cut() // Cuts out the inner circle from the outer circle
   * ```
   */
  cut() {
    return this._callContextMethod("cut", []);
  }
  arc(...t) {
    return this._callContextMethod("arc", t);
  }
  arcTo(...t) {
    return this._callContextMethod("arcTo", t);
  }
  arcToSvg(...t) {
    return this._callContextMethod("arcToSvg", t);
  }
  bezierCurveTo(...t) {
    return this._callContextMethod("bezierCurveTo", t);
  }
  /**
   * Closes the current path by drawing a straight line back to the start point.
   *
   * This is useful for completing shapes and ensuring they are properly closed for fills.
   * @example
   * ```ts
   * // Create a triangle with closed path
   * const graphics = new Graphics();
   * graphics
   *     .moveTo(50, 50)
   *     .lineTo(100, 100)
   *     .lineTo(0, 100)
   *     .closePath()
   * ```
   * @returns The Graphics instance for method chaining
   * @see {@link Graphics#beginPath} For starting a new path
   * @see {@link Graphics#fill} For filling closed paths
   * @see {@link Graphics#stroke} For stroking paths
   */
  closePath() {
    return this._callContextMethod("closePath", []);
  }
  ellipse(...t) {
    return this._callContextMethod("ellipse", t);
  }
  circle(...t) {
    return this._callContextMethod("circle", t);
  }
  path(...t) {
    return this._callContextMethod("path", t);
  }
  lineTo(...t) {
    return this._callContextMethod("lineTo", t);
  }
  moveTo(...t) {
    return this._callContextMethod("moveTo", t);
  }
  quadraticCurveTo(...t) {
    return this._callContextMethod("quadraticCurveTo", t);
  }
  rect(...t) {
    return this._callContextMethod("rect", t);
  }
  roundRect(...t) {
    return this._callContextMethod("roundRect", t);
  }
  poly(...t) {
    return this._callContextMethod("poly", t);
  }
  regularPoly(...t) {
    return this._callContextMethod("regularPoly", t);
  }
  roundPoly(...t) {
    return this._callContextMethod("roundPoly", t);
  }
  roundShape(...t) {
    return this._callContextMethod("roundShape", t);
  }
  filletRect(...t) {
    return this._callContextMethod("filletRect", t);
  }
  chamferRect(...t) {
    return this._callContextMethod("chamferRect", t);
  }
  star(...t) {
    return this._callContextMethod("star", t);
  }
  svg(...t) {
    return this._callContextMethod("svg", t);
  }
  restore(...t) {
    return this._callContextMethod("restore", t);
  }
  /**
   * Saves the current graphics state onto a stack. The state includes:
   * - Current transformation matrix
   * - Current fill style
   * - Current stroke style
   * @example
   * ```ts
   * const graphics = new Graphics();
   *
   * // Save state before complex operations
   * graphics.save();
   *
   * // Create transformed and styled shape
   * graphics
   *     .translateTransform(100, 100)
   *     .rotateTransform(Math.PI / 4)
   *     .setFillStyle({
   *         color: 0xff0000,
   *         alpha: 0.5
   *     })
   *     .rect(-25, -25, 50, 50)
   *     .fill();
   *
   * // Restore to original state
   * graphics.restore();
   *
   * // Continue drawing with previous state
   * graphics
   *     .circle(50, 50, 25)
   *     .fill();
   * ```
   * @returns The Graphics instance for method chaining
   * @see {@link Graphics#restore} For restoring the saved state
   * @see {@link Graphics#setTransform} For setting transformations
   */
  save() {
    return this._callContextMethod("save", []);
  }
  /**
   * Returns the current transformation matrix of the graphics context.
   * This matrix represents all accumulated transformations including translate, scale, and rotate.
   * @example
   * ```ts
   * const graphics = new Graphics();
   *
   * // Apply some transformations
   * graphics
   *     .translateTransform(100, 100)
   *     .rotateTransform(Math.PI / 4);
   *
   * // Get the current transform matrix
   * const matrix = graphics.getTransform();
   * console.log(matrix.tx, matrix.ty); // 100, 100
   *
   * // Use the matrix for other operations
   * graphics
   *     .setTransform(matrix)
   *     .circle(0, 0, 50)
   *     .fill({ color: 0xff0000 });
   * ```
   * @returns The current transformation matrix.
   * @see {@link Graphics#setTransform} For setting the transform matrix
   * @see {@link Matrix} For matrix operations
   */
  getTransform() {
    return this.context.getTransform();
  }
  /**
   * Resets the current transformation matrix to the identity matrix, effectively removing
   * any transformations (rotation, scaling, translation) previously applied.
   * @example
   * ```ts
   * const graphics = new Graphics();
   *
   * // Apply transformations
   * graphics
   *     .translateTransform(100, 100)
   *     .scaleTransform(2, 2)
   *     .circle(0, 0, 25)
   *     .fill({ color: 0xff0000 });
   * // Reset transform to default state
   * graphics
   *     .resetTransform()
   *     .circle(50, 50, 25) // Will draw at actual coordinates
   *     .fill({ color: 0x00ff00 });
   * ```
   * @returns The Graphics instance for method chaining
   * @see {@link Graphics#getTransform} For getting the current transform
   * @see {@link Graphics#setTransform} For setting a specific transform
   * @see {@link Graphics#save} For saving the current transform state
   * @see {@link Graphics#restore} For restoring a previous transform state
   */
  resetTransform() {
    return this._callContextMethod("resetTransform", []);
  }
  rotateTransform(...t) {
    return this._callContextMethod("rotate", t);
  }
  scaleTransform(...t) {
    return this._callContextMethod("scale", t);
  }
  setTransform(...t) {
    return this._callContextMethod("setTransform", t);
  }
  transform(...t) {
    return this._callContextMethod("transform", t);
  }
  translateTransform(...t) {
    return this._callContextMethod("translate", t);
  }
  /**
   * Clears all drawing commands from the graphics context, effectively resetting it.
   * This includes clearing the current path, fill style, stroke style, and transformations.
   *
   * > [!NOTE] Graphics objects are not designed to be continuously cleared and redrawn.
   * > Instead, they are intended to be used for static or semi-static graphics that
   * > can be redrawn as needed. Frequent clearing and redrawing may lead to performance issues.
   * @example
   * ```ts
   * const graphics = new Graphics();
   *
   * // Draw some shapes
   * graphics
   *     .circle(100, 100, 50)
   *     .fill({ color: 0xff0000 })
   *     .rect(200, 100, 100, 50)
   *     .fill({ color: 0x00ff00 });
   *
   * // Clear all graphics
   * graphics.clear();
   *
   * // Start fresh with new shapes
   * graphics
   *     .circle(150, 150, 30)
   *     .fill({ color: 0x0000ff });
   * ```
   * @returns The Graphics instance for method chaining
   * @see {@link Graphics#beginPath} For starting a new path without clearing styles
   * @see {@link Graphics#save} For saving the current state
   * @see {@link Graphics#restore} For restoring a previous state
   */
  clear() {
    return this._callContextMethod("clear", []);
  }
  /**
   * Gets or sets the current fill style for the graphics context. The fill style determines
   * how shapes are filled when using the fill() method.
   * @example
   * ```ts
   * const graphics = new Graphics();
   *
   * // Basic color fill
   * graphics.fillStyle = {
   *     color: 0xff0000,  // Red
   *     alpha: 1
   * };
   *
   * // Using gradients
   * const gradient = new FillGradient({
   *     end: { x: 0, y: 1 }, // Vertical gradient
   *     stops: [
   *         { offset: 0, color: 0xff0000, alpha: 1 }, // Start color
   *         { offset: 1, color: 0x0000ff, alpha: 1 }  // End color
   *     ]
   * });
   *
   * graphics.fillStyle = {
   *     fill: gradient,
   *     alpha: 0.8
   * };
   *
   * // Using patterns
   * graphics.fillStyle = {
   *     texture: myTexture,
   *     alpha: 1,
   *     matrix: new Matrix()
   *         .scale(0.5, 0.5)
   *         .rotate(Math.PI / 4)
   * };
   * ```
   * @type {ConvertedFillStyle}
   * @see {@link FillStyle} For all available fill style options
   * @see {@link FillGradient} For creating gradient fills
   * @see {@link Graphics#fill} For applying the fill to paths
   */
  get fillStyle() {
    return this._context.fillStyle;
  }
  set fillStyle(t) {
    this._context.fillStyle = t;
  }
  /**
   * Gets or sets the current stroke style for the graphics context. The stroke style determines
   * how paths are outlined when using the stroke() method.
   * @example
   * ```ts
   * const graphics = new Graphics();
   *
   * // Basic stroke style
   * graphics.strokeStyle = {
   *     width: 2,
   *     color: 0xff0000,
   *     alpha: 1
   * };
   *
   * // Using with gradients
   * const gradient = new FillGradient({
   *   end: { x: 0, y: 1 },
   *   stops: [
   *       { offset: 0, color: 0xff0000, alpha: 1 },
   *       { offset: 1, color: 0x0000ff, alpha: 1 }
   *   ]
   * });
   *
   * graphics.strokeStyle = {
   *     width: 4,
   *     fill: gradient,
   *     alignment: 0.5,
   *     join: 'round',
   *     cap: 'round'
   * };
   *
   * // Complex stroke settings
   * graphics.strokeStyle = {
   *     width: 6,
   *     color: 0x00ff00,
   *     alpha: 0.5,
   *     join: 'miter',
   *     miterLimit: 10,
   * };
   * ```
   * @see {@link StrokeStyle} For all available stroke style options
   * @see {@link Graphics#stroke} For applying the stroke to paths
   */
  get strokeStyle() {
    return this._context.strokeStyle;
  }
  set strokeStyle(t) {
    this._context.strokeStyle = t;
  }
  /**
   * Creates a new Graphics object that copies the current graphics content.
   * The clone can either share the same context (shallow clone) or have its own independent
   * context (deep clone).
   * @example
   * ```ts
   * const graphics = new Graphics();
   *
   * // Create original graphics content
   * graphics
   *     .circle(100, 100, 50)
   *     .fill({ color: 0xff0000 });
   *
   * // Create a shallow clone (shared context)
   * const shallowClone = graphics.clone();
   *
   * // Changes to original affect the clone
   * graphics
   *     .circle(200, 100, 30)
   *     .fill({ color: 0x00ff00 });
   *
   * // Create a deep clone (independent context)
   * const deepClone = graphics.clone(true);
   *
   * // Modify deep clone independently
   * deepClone
   *     .translateTransform(100, 100)
   *     .circle(0, 0, 40)
   *     .fill({ color: 0x0000ff });
   * ```
   * @param deep - Whether to create a deep clone of the graphics object.
   *              If false (default), the context will be shared between objects.
   *              If true, creates an independent copy of the context.
   * @returns A new Graphics instance with either shared or copied context
   * @see {@link Graphics#context} For accessing the underlying graphics context
   * @see {@link GraphicsContext} For understanding the shared context behavior
   */
  clone(t = !1) {
    return t ? new at(this._context.clone()) : (this._ownedContext = null, new at(this._context));
  }
  // -------- v7 deprecations ---------
  /**
   * @param width
   * @param color
   * @param alpha
   * @deprecated since 8.0.0 Use {@link Graphics#setStrokeStyle} instead
   */
  lineStyle(t, e, s) {
    I(A, "Graphics#lineStyle is no longer needed. Use Graphics#setStrokeStyle to set the stroke style.");
    const n = {};
    return t && (n.width = t), e && (n.color = e), s && (n.alpha = s), this.context.strokeStyle = n, this;
  }
  /**
   * @param color
   * @param alpha
   * @deprecated since 8.0.0 Use {@link Graphics#fill} instead
   */
  beginFill(t, e) {
    I(A, "Graphics#beginFill is no longer needed. Use Graphics#fill to fill the shape with the desired style.");
    const s = {};
    return t !== void 0 && (s.color = t), e !== void 0 && (s.alpha = e), this.context.fillStyle = s, this;
  }
  /**
   * @deprecated since 8.0.0 Use {@link Graphics#fill} instead
   */
  endFill() {
    I(A, "Graphics#endFill is no longer needed. Use Graphics#fill to fill the shape with the desired style."), this.context.fill();
    const t = this.context.strokeStyle;
    return (t.width !== Z.defaultStrokeStyle.width || t.color !== Z.defaultStrokeStyle.color || t.alpha !== Z.defaultStrokeStyle.alpha) && this.context.stroke(), this;
  }
  /**
   * @param {...any} args
   * @deprecated since 8.0.0 Use {@link Graphics#circle} instead
   */
  drawCircle(...t) {
    return I(A, "Graphics#drawCircle has been renamed to Graphics#circle"), this._callContextMethod("circle", t);
  }
  /**
   * @param {...any} args
   * @deprecated since 8.0.0 Use {@link Graphics#ellipse} instead
   */
  drawEllipse(...t) {
    return I(A, "Graphics#drawEllipse has been renamed to Graphics#ellipse"), this._callContextMethod("ellipse", t);
  }
  /**
   * @param {...any} args
   * @deprecated since 8.0.0 Use {@link Graphics#poly} instead
   */
  drawPolygon(...t) {
    return I(A, "Graphics#drawPolygon has been renamed to Graphics#poly"), this._callContextMethod("poly", t);
  }
  /**
   * @param {...any} args
   * @deprecated since 8.0.0 Use {@link Graphics#rect} instead
   */
  drawRect(...t) {
    return I(A, "Graphics#drawRect has been renamed to Graphics#rect"), this._callContextMethod("rect", t);
  }
  /**
   * @param {...any} args
   * @deprecated since 8.0.0 Use {@link Graphics#roundRect} instead
   */
  drawRoundedRect(...t) {
    return I(A, "Graphics#drawRoundedRect has been renamed to Graphics#roundRect"), this._callContextMethod("roundRect", t);
  }
  /**
   * @param {...any} args
   * @deprecated since 8.0.0 Use {@link Graphics#star} instead
   */
  drawStar(...t) {
    return I(A, "Graphics#drawStar has been renamed to Graphics#star"), this._callContextMethod("star", t);
  }
}
const gt = class N {
  static _getPatternRepeat(t, e) {
    const s = t && t !== "clamp-to-edge", n = e && e !== "clamp-to-edge";
    return s && n ? "repeat" : s ? "repeat-x" : n ? "repeat-y" : "no-repeat";
  }
  start(t, e, s) {
  }
  execute(t, e) {
    const s = e.elements;
    if (!s || !s.length) return;
    const n = t.renderer, r = n.canvasContext, o = r.activeContext;
    for (let c = 0; c < s.length; c++) {
      const i = s[c];
      if (!i.packAsQuad) continue;
      const l = i, d = l.texture, C = d ? v.getCanvasSource(d) : null;
      if (!C) continue;
      const y = d.source.style, U = r.smoothProperty, L = y.scaleMode !== "nearest";
      o[U] !== L && (o[U] = L), r.setBlendMode(e.blendMode);
      const q = n.globalUniforms.globalUniformData?.worldColor ?? 4294967295, M = l.color, H = (q >>> 24 & 255) / 255, T = (M >>> 24 & 255) / 255, g = n.filter?.alphaMultiplier ?? 1, k = H * T * g;
      if (k <= 0) continue;
      o.globalAlpha = k;
      const tt = q & 16777215, S = M & 16777215, V = Rt(nt(S, tt)), B = d.frame, X = y.addressModeU ?? y.addressMode, j = y.addressModeV ?? y.addressMode, p = N._getPatternRepeat(X, j), f = d.source._resolution ?? d.source.resolution ?? 1, m = l.renderable?.renderGroup?.isCachedAsTexture, E = B.x * f, z = B.y * f, P = B.width * f, W = B.height * f, _ = l.bounds, w = n.renderTarget.renderTarget.isRoot, R = _.minX, J = _.minY, O = _.maxX - _.minX, D = _.maxY - _.minY, b = d.rotate, h = d.uvs, ot = Math.min(h.x0, h.x1, h.x2, h.x3, h.y0, h.y1, h.y2, h.y3), Kt = Math.max(h.x0, h.x1, h.x2, h.x3, h.y0, h.y1, h.y2, h.y3), Ct = p !== "no-repeat" && (ot < 0 || Kt > 1), et = b && !(!Ct && (V !== 16777215 || b));
      et ? (N._tempPatternMatrix.copyFrom(l.transform), wt.matrixAppendRotationInv(
        N._tempPatternMatrix,
        b,
        R,
        J,
        O,
        D
      ), r.setContextTransform(
        N._tempPatternMatrix,
        l.roundPixels === 1,
        void 0,
        m && w
      )) : r.setContextTransform(
        l.transform,
        l.roundPixels === 1,
        void 0,
        m && w
      );
      const it = O, lt = D;
      let K = et ? 0 : R, Q = et ? 0 : J;
      if (!et && l.roundPixels === 1 && (K |= 0, Q |= 0), Ct) {
        let ct = C;
        const Y = V !== 16777215 && !b, $ = B.width <= d.source.width && B.height <= d.source.height;
        Y && $ && (ct = v.getTintedCanvas({ texture: d }, V));
        const ht = o.createPattern(ct, p);
        if (!ht) continue;
        const yt = it, _t = lt;
        if (yt === 0 || _t === 0) continue;
        const vt = 1 / yt, bt = 1 / _t, Tt = (h.x1 - h.x0) * vt, St = (h.y1 - h.y0) * vt, Pt = (h.x3 - h.x0) * bt, Mt = (h.y3 - h.y0) * bt, Qt = h.x0 - Tt * K - Pt * Q, Zt = h.y0 - St * K - Mt * Q, dt = d.source.pixelWidth, ut = d.source.pixelHeight;
        N._tempPatternMatrix.set(
          Tt * dt,
          St * ut,
          Pt * dt,
          Mt * ut,
          Qt * dt,
          Zt * ut
        ), v.applyPatternTransform(ht, N._tempPatternMatrix), o.fillStyle = ht, o.fillRect(K, Q, it, lt);
      } else {
        const Y = V !== 16777215 || b ? v.getTintedCanvas({ texture: d }, V) : C, $ = Y !== C;
        o.drawImage(
          Y,
          $ ? 0 : E,
          $ ? 0 : z,
          $ ? Y.width : P,
          $ ? Y.height : W,
          K,
          Q,
          it,
          lt
        );
      }
    }
  }
};
gt._tempPatternMatrix = new G();
gt.extension = {
  type: [
    x.CanvasPipesAdaptor
  ],
  name: "batch"
};
let Se = gt;
class Wt {
  constructor(t) {
    this._colorStack = [], this._colorStackIndex = 0, this._currentColor = 0, this._renderer = t;
  }
  buildStart() {
    this._colorStack[0] = 15, this._colorStackIndex = 1, this._currentColor = 15;
  }
  push(t, e, s) {
    this._renderer.renderPipes.batch.break(s);
    const n = this._colorStack;
    n[this._colorStackIndex] = n[this._colorStackIndex - 1] & t.mask;
    const r = this._colorStack[this._colorStackIndex];
    r !== this._currentColor && (this._currentColor = r, s.add({
      renderPipeId: "colorMask",
      colorMask: r,
      canBundle: !1
    })), this._colorStackIndex++;
  }
  pop(t, e, s) {
    this._renderer.renderPipes.batch.break(s);
    const n = this._colorStack;
    this._colorStackIndex--;
    const r = n[this._colorStackIndex - 1];
    r !== this._currentColor && (this._currentColor = r, s.add({
      renderPipeId: "colorMask",
      colorMask: r,
      canBundle: !1
    }));
  }
  execute(t) {
  }
  destroy() {
    this._renderer = null, this._colorStack = null;
  }
}
Wt.extension = {
  type: [
    x.CanvasPipes
  ],
  name: "colorMask"
};
function Pe(a, t, e, s, n, r) {
  r = Math.max(0, Math.min(r, Math.min(s, n) / 2)), a.moveTo(t + r, e), a.lineTo(t + s - r, e), a.quadraticCurveTo(t + s, e, t + s, e + r), a.lineTo(t + s, e + n - r), a.quadraticCurveTo(t + s, e + n, t + s - r, e + n), a.lineTo(t + r, e + n), a.quadraticCurveTo(t, e + n, t, e + n - r), a.lineTo(t, e + r), a.quadraticCurveTo(t, e, t + r, e);
}
function Lt(a, t) {
  switch (t.type) {
    case "rectangle": {
      const e = t;
      a.rect(e.x, e.y, e.width, e.height);
      break;
    }
    case "roundedRectangle": {
      const e = t;
      Pe(a, e.x, e.y, e.width, e.height, e.radius);
      break;
    }
    case "circle": {
      const e = t;
      a.moveTo(e.x + e.radius, e.y), a.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
      break;
    }
    case "ellipse": {
      const e = t;
      a.ellipse ? (a.moveTo(e.x + e.halfWidth, e.y), a.ellipse(e.x, e.y, e.halfWidth, e.halfHeight, 0, 0, Math.PI * 2)) : (a.save(), a.translate(e.x, e.y), a.scale(e.halfWidth, e.halfHeight), a.moveTo(1, 0), a.arc(0, 0, 1, 0, Math.PI * 2), a.restore());
      break;
    }
    case "triangle": {
      const e = t;
      a.moveTo(e.x, e.y), a.lineTo(e.x2, e.y2), a.lineTo(e.x3, e.y3), a.closePath();
      break;
    }
    default: {
      const e = t, s = e.points;
      if (!s?.length) break;
      a.moveTo(s[0], s[1]);
      for (let n = 2; n < s.length; n += 2)
        a.lineTo(s[n], s[n + 1]);
      e.closePath && a.closePath();
      break;
    }
  }
}
function Me(a, t, e) {
  const s = [], n = [], r = [];
  if (!At[t.type]?.build(t, s)) return !1;
  const c = t.closePath ?? !0;
  Ft(s, e, !1, c, n, r);
  for (let i = 0; i < r.length; i += 3) {
    const l = r[i] * 2, d = r[i + 1] * 2, C = r[i + 2] * 2;
    a.moveTo(n[l], n[l + 1]), a.lineTo(n[d], n[d + 1]), a.lineTo(n[C], n[C + 1]), a.closePath();
  }
  return !0;
}
function ke(a, t) {
  if (!t?.length) return !1;
  for (let e = 0; e < t.length; e++) {
    const s = t[e];
    if (!s?.shape) continue;
    const n = s.transform, r = n && !n.isIdentity();
    r && (a.save(), a.transform(n.a, n.b, n.c, n.d, n.tx, n.ty)), Lt(a, s.shape), r && a.restore();
  }
  return !0;
}
class qt {
  constructor(t) {
    this._warnedMaskTypes = /* @__PURE__ */ new Set(), this._canvasMaskStack = [], this._renderer = t;
  }
  push(t, e, s) {
    this._renderer.renderPipes.batch.break(s), s.add({
      renderPipeId: "stencilMask",
      action: "pushMaskBegin",
      mask: t,
      inverse: e._maskOptions.inverse,
      canBundle: !1
    });
  }
  pop(t, e, s) {
    this._renderer.renderPipes.batch.break(s), s.add({
      renderPipeId: "stencilMask",
      action: "popMaskEnd",
      mask: t,
      inverse: e._maskOptions.inverse,
      canBundle: !1
    });
  }
  execute(t) {
    if (t.action !== "pushMaskBegin" && t.action !== "popMaskEnd")
      return;
    const e = this._renderer, s = e.canvasContext, n = s?.activeContext;
    if (!n) return;
    if (t.action === "popMaskEnd") {
      this._canvasMaskStack.pop() && n.restore();
      return;
    }
    t.inverse && this._warnOnce(
      "inverse",
      "CanvasRenderer: inverse masks are not supported on Canvas2D; ignoring inverse flag."
    );
    const r = t.mask.mask;
    if (!(r instanceof at)) {
      this._warnOnce(
        "nonGraphics",
        "CanvasRenderer: only Graphics masks are supported in Canvas2D; skipping mask."
      ), this._canvasMaskStack.push(!1);
      return;
    }
    const o = r, c = o.context?.instructions;
    if (!c?.length) {
      this._canvasMaskStack.push(!1);
      return;
    }
    n.save(), s.setContextTransform(
      o.groupTransform,
      (e._roundPixels | o._roundPixels) === 1
    ), n.beginPath();
    let i = !1, l = !1;
    for (let d = 0; d < c.length; d++) {
      const C = c[d], y = C.action;
      if (y !== "fill" && y !== "stroke") continue;
      const U = C.data, L = U?.path?.shapePath;
      if (!L?.shapePrimitives?.length) continue;
      const q = y === "stroke", M = L.shapePrimitives;
      for (let H = 0; H < M.length; H++) {
        const T = M[H];
        if (!T?.shape) continue;
        const g = T.transform, k = g && !g.isIdentity();
        k && (n.save(), n.transform(g.a, g.b, g.c, g.d, g.tx, g.ty)), q && U.style ? i = Me(
          n,
          T.shape,
          U.style
        ) || i : (Lt(n, T.shape), l = ke(n, T.holes) || l, i = !0), k && n.restore();
      }
    }
    if (!i) {
      n.restore(), this._canvasMaskStack.push(!1);
      return;
    }
    l ? n.clip("evenodd") : n.clip(), this._canvasMaskStack.push(!0);
  }
  destroy() {
    this._renderer = null, this._warnedMaskTypes = null, this._canvasMaskStack = null;
  }
  _warnOnce(t, e) {
    this._warnedMaskTypes.has(t) || (this._warnedMaskTypes.add(t), Gt(e));
  }
}
qt.extension = {
  type: [
    x.CanvasPipes
  ],
  name: "stencilMask"
};
const u = "source-over";
function we() {
  const a = pe(), t = /* @__PURE__ */ Object.create(null);
  return t.inherit = u, t.none = u, t.normal = "source-over", t.add = "lighter", t.multiply = a ? "multiply" : u, t.screen = a ? "screen" : u, t.overlay = a ? "overlay" : u, t.darken = a ? "darken" : u, t.lighten = a ? "lighten" : u, t["color-dodge"] = a ? "color-dodge" : u, t["color-burn"] = a ? "color-burn" : u, t["hard-light"] = a ? "hard-light" : u, t["soft-light"] = a ? "soft-light" : u, t.difference = a ? "difference" : u, t.exclusion = a ? "exclusion" : u, t.saturation = a ? "saturation" : u, t.color = a ? "color" : u, t.luminosity = a ? "luminosity" : u, t["linear-burn"] = a ? "color-burn" : u, t["linear-dodge"] = a ? "color-dodge" : u, t["linear-light"] = a ? "hard-light" : u, t["pin-light"] = a ? "hard-light" : u, t["vivid-light"] = a ? "hard-light" : u, t["hard-mix"] = u, t.negation = a ? "difference" : u, t["normal-npm"] = t.normal, t["add-npm"] = t.add, t["screen-npm"] = t.screen, t.erase = "destination-out", t.subtract = u, t.divide = u, t.min = u, t.max = u, t;
}
const Re = new G();
class Vt {
  /**
   * @param renderer - The owning CanvasRenderer.
   */
  constructor(t) {
    this.activeResolution = 1, this.smoothProperty = "imageSmoothingEnabled", this.blendModes = we(), this._activeBlendMode = "normal", this._projTransform = null, this._outerBlend = !1, this._warnedBlendModes = /* @__PURE__ */ new Set(), this._renderer = t;
  }
  resolutionChange(t) {
    this.activeResolution = t;
  }
  /** Initializes the root context and smoothing flag selection. */
  init() {
    const t = this._renderer.background.alpha < 1;
    if (this.rootContext = this._renderer.canvas.getContext(
      "2d",
      { alpha: t }
    ), this.activeContext = this.rootContext, this.activeResolution = this._renderer.resolution, !this.rootContext.imageSmoothingEnabled) {
      const e = this.rootContext;
      e.webkitImageSmoothingEnabled ? this.smoothProperty = "webkitImageSmoothingEnabled" : e.mozImageSmoothingEnabled ? this.smoothProperty = "mozImageSmoothingEnabled" : e.oImageSmoothingEnabled ? this.smoothProperty = "oImageSmoothingEnabled" : e.msImageSmoothingEnabled && (this.smoothProperty = "msImageSmoothingEnabled");
    }
  }
  /**
   * Sets the current transform on the active context.
   * @param transform - Transform to apply.
   * @param roundPixels - Whether to round translation to integers.
   * @param localResolution - Optional local resolution multiplier.
   * @param skipGlobalTransform - If true, skip applying the global world transform matrix.
   */
  setContextTransform(t, e, s, n) {
    const r = n ? G.IDENTITY : this._renderer.globalUniforms.globalUniformData?.worldTransformMatrix || G.IDENTITY;
    let o = Re;
    o.copyFrom(r), o.append(t);
    const c = this._projTransform, i = this.activeResolution;
    if (s = s || i, c) {
      const l = G.shared;
      l.copyFrom(o), l.prepend(c), o = l;
    }
    e ? this.activeContext.setTransform(
      o.a * s,
      o.b * s,
      o.c * s,
      o.d * s,
      o.tx * i | 0,
      o.ty * i | 0
    ) : this.activeContext.setTransform(
      o.a * s,
      o.b * s,
      o.c * s,
      o.d * s,
      o.tx * i,
      o.ty * i
    );
  }
  /**
   * Clears the current render target, optionally filling with a color.
   * @param clearColor - Color to fill after clearing.
   * @param alpha - Alpha override for the clear color.
   */
  clear(t, e) {
    const s = this.activeContext, n = this._renderer;
    if (s.clearRect(0, 0, n.width, n.height), t) {
      const r = Bt.shared.setValue(t);
      s.globalAlpha = e ?? r.alpha, s.fillStyle = r.toHex(), s.fillRect(0, 0, n.width, n.height), s.globalAlpha = 1;
    }
  }
  /**
   * Sets the active blend mode.
   * @param blendMode - Pixi blend mode.
   */
  setBlendMode(t) {
    if (this._activeBlendMode === t) return;
    this._activeBlendMode = t, this._outerBlend = !1;
    const e = this.blendModes[t];
    if (!e) {
      this._warnedBlendModes.has(t) || (console.warn(
        `CanvasRenderer: blend mode "${t}" is not supported in Canvas2D; falling back to "source-over".`
      ), this._warnedBlendModes.add(t)), this.activeContext.globalCompositeOperation = "source-over";
      return;
    }
    this.activeContext.globalCompositeOperation = e;
  }
  /** Releases context references. */
  destroy() {
    this.rootContext = null, this.activeContext = null, this._warnedBlendModes.clear();
  }
}
Vt.extension = {
  type: [
    x.CanvasSystem
  ],
  name: "canvasContext"
};
class Ot {
  constructor() {
    this.maxTextures = 16, this.maxBatchableTextures = 16, this.maxUniformBindings = 0;
  }
  init() {
  }
}
Ot.extension = {
  type: [
    x.CanvasSystem
  ],
  name: "limits"
};
const Ge = "#808080", st = new G(), Be = new G(), De = new G(), pt = new G(), Ie = new G();
function Ae(a, t, e) {
  a.beginPath();
  for (let s = 0; s < e.length; s += 3) {
    const n = e[s] * 2, r = e[s + 1] * 2, o = e[s + 2] * 2;
    a.moveTo(t[n], t[n + 1]), a.lineTo(t[r], t[r + 1]), a.lineTo(t[o], t[o + 1]), a.closePath();
  }
  a.fill();
}
function Fe(a) {
  return `#${(a & 16777215).toString(16).padStart(6, "0")}`;
}
function Ue(a, t, e, s, n, r) {
  r = Math.max(0, Math.min(r, Math.min(s, n) / 2)), a.moveTo(t + r, e), a.lineTo(t + s - r, e), a.quadraticCurveTo(t + s, e, t + s, e + r), a.lineTo(t + s, e + n - r), a.quadraticCurveTo(t + s, e + n, t + s - r, e + n), a.lineTo(t + r, e + n), a.quadraticCurveTo(t, e + n, t, e + n - r), a.lineTo(t, e + r), a.quadraticCurveTo(t, e, t + r, e);
}
function rt(a, t) {
  switch (t.type) {
    case "rectangle": {
      const e = t;
      a.rect(e.x, e.y, e.width, e.height);
      break;
    }
    case "roundedRectangle": {
      const e = t;
      Ue(a, e.x, e.y, e.width, e.height, e.radius);
      break;
    }
    case "circle": {
      const e = t;
      a.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
      break;
    }
    case "ellipse": {
      const e = t;
      a.ellipse ? a.ellipse(e.x, e.y, e.halfWidth, e.halfHeight, 0, 0, Math.PI * 2) : (a.save(), a.translate(e.x, e.y), a.scale(e.halfWidth, e.halfHeight), a.arc(0, 0, 1, 0, Math.PI * 2), a.restore());
      break;
    }
    case "triangle": {
      const e = t;
      a.moveTo(e.x, e.y), a.lineTo(e.x2, e.y2), a.lineTo(e.x3, e.y3), a.closePath();
      break;
    }
    default: {
      const e = t, s = e.points;
      if (!s?.length) break;
      a.moveTo(s[0], s[1]);
      for (let n = 2; n < s.length; n += 2)
        a.lineTo(s[n], s[n + 1]);
      e.closePath && a.closePath();
      break;
    }
  }
}
function He(a, t) {
  if (!t?.length) return !1;
  for (let e = 0; e < t.length; e++) {
    const s = t[e];
    if (!s?.shape) continue;
    const n = s.transform, r = n && !n.isIdentity();
    r && (a.save(), a.transform(n.a, n.b, n.c, n.d, n.tx, n.ty)), rt(a, s.shape), r && a.restore();
  }
  return !0;
}
function Ee(a, t, e, s) {
  const n = a.fill;
  if (n instanceof ge) {
    n.buildGradient();
    const o = n.texture;
    if (o) {
      const c = v.getTintedPattern(o, t), i = e ? pt.copyFrom(e).scale(o.source.pixelWidth, o.source.pixelHeight) : pt.copyFrom(n.transform);
      return s && !a.textureSpace && i.append(s), v.applyPatternTransform(c, i), c;
    }
  }
  if (n instanceof Ce) {
    const o = v.getTintedPattern(n.texture, t);
    return v.applyPatternTransform(o, n.transform, !1), o;
  }
  const r = a.texture;
  if (r && r !== Dt.WHITE) {
    if (!r.source.resource)
      return Ge;
    const o = v.getTintedPattern(r, t);
    let c = a.matrix;
    if (e) {
      const { resolution: i } = r.source;
      if (c = pt.copyFrom(e), r.rotate) {
        const { uvs: l, orig: d } = r;
        c.prepend(Ie.set(
          l.x1 - l.x0,
          l.y1 - l.y0,
          l.x3 - l.x0,
          l.y3 - l.y0,
          l.x0,
          l.y0
        ).invert()).scale(d.width * i, d.height * i);
      } else
        c.scale(r.source.pixelWidth, r.source.pixelHeight).translate(-r.frame.x * i, -r.frame.y * i);
    }
    return v.applyPatternTransform(o, c), o;
  }
  return Fe(t);
}
class Nt {
  constructor() {
    this.shader = null;
  }
  contextChange(t) {
  }
  execute(t, e) {
    const s = t.renderer, n = s.canvasContext, r = n.activeContext, o = e.groupTransform, c = s.globalUniforms.globalUniformData?.worldColor ?? 4294967295, i = e.groupColorAlpha, l = (c >>> 24 & 255) / 255, d = (i >>> 24 & 255) / 255, C = s.filter?.alphaMultiplier ?? 1, y = l * d * C;
    if (y <= 0) return;
    const U = c & 16777215, L = i & 16777215, q = Rt(nt(L, U)), M = s._roundPixels | e._roundPixels;
    r.save(), n.setContextTransform(o, M === 1), n.setBlendMode(e.groupBlendMode);
    const H = e.context.instructions;
    for (let T = 0; T < H.length; T++) {
      const g = H[T];
      if (g.action === "texture") {
        const p = g.data, f = p.image, m = f ? v.getCanvasSource(f) : null;
        if (!m) continue;
        const E = p.alpha * y;
        if (E <= 0) continue;
        const z = nt(p.style, q);
        r.globalAlpha = E;
        let P = m;
        z !== 16777215 && (P = v.getTintedCanvas({ texture: f }, z));
        const W = f.frame, _ = f.source._resolution ?? f.source.resolution ?? 1;
        let w = W.x * _, R = W.y * _;
        const J = W.width * _, O = W.height * _;
        P !== m && (w = 0, R = 0);
        const D = p.transform, b = D && !D.isIdentity(), h = f.rotate;
        b || h ? (st.copyFrom(o), b && st.append(D), h && wt.matrixAppendRotationInv(st, h, p.dx, p.dy, p.dw, p.dh), n.setContextTransform(st, M === 1)) : n.setContextTransform(o, M === 1), r.drawImage(
          P,
          w,
          R,
          P === m ? J : P.width,
          P === m ? O : P.height,
          h ? 0 : p.dx,
          h ? 0 : p.dy,
          p.dw,
          p.dh
        ), (b || h) && n.setContextTransform(o, M === 1);
        continue;
      }
      const k = g.data, tt = k?.path?.shapePath;
      if (!tt?.shapePrimitives?.length) continue;
      const S = k.style, V = nt(S.color, q), B = S.alpha * y;
      if (B <= 0) continue;
      const X = g.action === "stroke";
      if (r.globalAlpha = B, X) {
        const p = S;
        r.lineWidth = p.width, r.lineCap = p.cap, r.lineJoin = p.join, r.miterLimit = p.miterLimit;
      }
      const j = tt.shapePrimitives;
      if (!X && k.hole?.shapePath?.shapePrimitives?.length) {
        const p = j[j.length - 1];
        p.holes = k.hole.shapePath.shapePrimitives;
      }
      for (let p = 0; p < j.length; p++) {
        const f = j[p];
        if (!f?.shape) continue;
        const m = f.transform, E = m && !m.isIdentity(), z = S.texture && S.texture !== Dt.WHITE, P = S.textureSpace === "global" ? m : null, W = z ? xe(Be, S, f.shape, P) : null, _ = E ? De.copyFrom(o).append(m) : o, w = Ee(
          S,
          V,
          W,
          _
        );
        if (E && (r.save(), r.transform(m.a, m.b, m.c, m.d, m.tx, m.ty)), X) {
          const R = S;
          if (R.alignment !== 0.5 && !R.pixelLine) {
            const O = [], D = [], b = [];
            if (At[f.shape.type]?.build(f.shape, O)) {
              const ot = f.shape.closePath ?? !0;
              Ft(O, R, !1, ot, D, b), r.fillStyle = w, Ae(r, D, b);
            } else
              r.strokeStyle = w, r.beginPath(), rt(r, f.shape), r.stroke();
          } else
            r.strokeStyle = w, r.beginPath(), rt(r, f.shape), r.stroke();
        } else
          r.fillStyle = w, r.beginPath(), rt(r, f.shape), He(r, f.holes) ? r.fill("evenodd") : r.fill();
        E && r.restore();
      }
    }
    r.restore();
  }
  destroy() {
    this.shader = null;
  }
}
Nt.extension = {
  type: [
    x.CanvasPipesAdaptor
  ],
  name: "graphics"
};
class We {
  /**
   * Initializes the adaptor.
   * @param renderer - Canvas renderer instance.
   * @param renderTargetSystem - The render target system.
   * @advanced
   */
  init(t, e) {
    this._renderer = t, this._renderTargetSystem = e;
  }
  /**
   * Creates a GPU render target for canvas.
   * @param renderTarget - Render target to initialize.
   * @advanced
   */
  initGpuRenderTarget(t) {
    const e = t.colorTexture, { canvas: s, context: n } = this._ensureCanvas(e);
    return {
      canvas: s,
      context: n,
      width: s.width,
      height: s.height
    };
  }
  /**
   * Resizes the backing canvas for a render target.
   * @param renderTarget - Render target to resize.
   * @advanced
   */
  resizeGpuRenderTarget(t) {
    const e = t.colorTexture, { canvas: s } = this._ensureCanvas(e);
    s.width = t.pixelWidth, s.height = t.pixelHeight;
  }
  /**
   * Starts a render pass on the canvas target.
   * @param renderTarget - Target to render to.
   * @param clear - Clear mode.
   * @param clearColor - Optional clear color.
   * @param viewport - Optional viewport.
   * @advanced
   */
  startRenderPass(t, e, s, n) {
    const r = this._renderTargetSystem.getGpuRenderTarget(t);
    this._renderer.canvasContext.activeContext = r.context, this._renderer.canvasContext.activeResolution = t.resolution, e && this.clear(t, e, s, n);
  }
  /**
   * Clears the render target.
   * @param renderTarget - Target to clear.
   * @param _clear - Clear mode (unused).
   * @param clearColor - Optional clear color.
   * @param viewport - Optional viewport rectangle.
   * @advanced
   */
  clear(t, e, s, n) {
    const o = this._renderTargetSystem.getGpuRenderTarget(t).context, c = n || { x: 0, y: 0, width: t.pixelWidth, height: t.pixelHeight };
    if (o.setTransform(1, 0, 0, 1, 0, 0), o.clearRect(c.x, c.y, c.width, c.height), s) {
      const i = Bt.shared.setValue(s);
      i.alpha > 0 && (o.globalAlpha = i.alpha, o.fillStyle = i.toHex(), o.fillRect(c.x, c.y, c.width, c.height), o.globalAlpha = 1);
    }
  }
  /**
   * Finishes the render pass (no-op for canvas).
   * @advanced
   */
  finishRenderPass() {
  }
  /**
   * Copies a render target into a texture source.
   * @param {RenderTarget} sourceRenderSurfaceTexture - Source render target.
   * @param {Texture} destinationTexture - Destination texture.
   * @param {object} originSrc - Source origin.
   * @param {number} originSrc.x - Source x origin.
   * @param {number} originSrc.y - Source y origin.
   * @param {object} size - Copy size.
   * @param {number} size.width - Copy width.
   * @param {number} size.height - Copy height.
   * @param {object} [originDest] - Destination origin.
   * @param {number} originDest.x - Destination x origin.
   * @param {number} originDest.y - Destination y origin.
   * @advanced
   */
  copyToTexture(t, e, s, n, r) {
    const c = this._renderTargetSystem.getGpuRenderTarget(t).canvas, i = e.source, { context: l } = this._ensureCanvas(i), d = r?.x ?? 0, C = r?.y ?? 0;
    return l.drawImage(
      c,
      s.x,
      s.y,
      n.width,
      n.height,
      d,
      C,
      n.width,
      n.height
    ), i.update(), e;
  }
  /**
   * Copies the depth attachment of a render target into a texture (not supported in canvas).
   * @param _source - Source render target.
   * @param _destination - Destination depth/stencil texture.
   * @param _originSrc - Source origin of the copy.
   * @param _originSrc.x
   * @param _originSrc.y
   * @param _size - Size of the copy.
   * @param _size.width
   * @param _size.height
   * @param _originDest - Destination origin of the copy.
   * @param _originDest.x
   * @param _originDest.y
   * @advanced
   */
  copyDepthTexture(t, e, s, n, r) {
    Gt("[CanvasRenderTargetAdaptor] copyDepthTexture is not supported in the canvas renderer");
  }
  /**
   * Destroys a GPU render target (no-op for canvas).
   * @param _gpuRenderTarget - Target to destroy.
   * @advanced
   */
  destroyGpuRenderTarget(t) {
  }
  _ensureCanvas(t) {
    let e = t.resource;
    (!e || !se.test(e)) && (e = It.get().createCanvas(t.pixelWidth, t.pixelHeight), t.resource = e), (e.width !== t.pixelWidth || e.height !== t.pixelHeight) && (e.width = t.pixelWidth, e.height = t.pixelHeight);
    const s = e.getContext("2d");
    return { canvas: e, context: s };
  }
}
class jt extends ae {
  constructor(t) {
    super(t), this.adaptor = new We(), this.adaptor.init(t, this);
  }
}
jt.extension = {
  type: [x.CanvasSystem],
  name: "renderTarget"
};
class zt {
  /**
   * @param renderer - The owning CanvasRenderer.
   */
  constructor(t) {
  }
  /** Initializes the system (no-op for canvas). */
  init() {
  }
  /**
   * Initializes a texture source (no-op for canvas).
   * @param _source - Texture source.
   */
  initSource(t) {
  }
  /**
   * Creates a canvas containing the texture's frame.
   * @param texture - Texture to render.
   */
  generateCanvas(t) {
    const e = It.get().createCanvas(), s = e.getContext("2d"), n = v.getCanvasSource(t);
    if (!n)
      return e;
    const r = t.frame, o = t.source._resolution ?? t.source.resolution ?? 1, c = r.x * o, i = r.y * o, l = r.width * o, d = r.height * o;
    return e.width = Math.ceil(l), e.height = Math.ceil(d), s.drawImage(
      n,
      c,
      i,
      l,
      d,
      0,
      0,
      l,
      d
    ), e;
  }
  /**
   * Reads pixel data from a texture.
   * @param texture - Texture to read.
   */
  getPixels(t) {
    const e = this.generateCanvas(t);
    return {
      pixels: e.getContext("2d", { willReadFrequently: !0 }).getImageData(0, 0, e.width, e.height).data,
      width: e.width,
      height: e.height
    };
  }
  /** Destroys the system (no-op for canvas). */
  destroy() {
  }
}
zt.extension = {
  type: [
    x.CanvasSystem
  ],
  name: "texture"
};
const Le = [
  ...oe,
  Vt,
  Ot,
  zt,
  jt
], qe = [
  ie,
  le,
  ce,
  he,
  de,
  qt,
  Wt,
  ue
], Ve = [
  Se,
  Nt
], Yt = [], $t = [], Xt = [], Jt = [];
F.handleByNamedList(x.CanvasSystem, Yt);
F.handleByNamedList(x.CanvasPipes, $t);
F.handleByNamedList(x.CanvasPipesAdaptor, Xt);
F.handleByNamedList(x.CanvasLoader, Jt);
F.add(...Le, ...qe, ...Ve);
class Xe extends ne {
  constructor() {
    const t = {
      name: "canvas",
      type: ye.CANVAS,
      systems: Yt,
      renderPipes: $t,
      renderPipeAdaptors: Xt,
      loaders: Jt
    };
    super(t);
  }
}
export {
  Xe as CanvasRenderer
};
