export type Direction = "left" | "right" | "up" | "down";
type Action = Direction | "space";

const keys: Record<string, Action> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  KeyA: "left",
  KeyD: "right",
  KeyW: "up",
  KeyS: "down",
  Space: "space",
};
const jumps = (action: Action) => action === "up" || action === "space";

export class JourneyInput {
  active = false;
  private canWake: boolean;
  private idle = 0;
  private pendingJump = false;
  private pulse?: { action: Direction; time: number };
  private held = new Map<string | number, Action>();
  private buttons: HTMLButtonElement[];

  constructor(
    root: HTMLElement,
    private canvas: HTMLCanvasElement,
    signal: AbortSignal,
    private config: {
      controls?: HTMLElement;
      keyboardOnTop: boolean;
      idleDelay: number;
      visible: () => boolean;
      locked: () => boolean;
      onActivate: () => void;
      onDirection: (direction: Direction) => void;
      onRelease: () => void;
      canTap?: () => boolean;
      onTap?: () => void;
    }
  ) {
    this.canWake = config.keyboardOnTop;
    this.buttons = [
      ...(config.controls ?? root).querySelectorAll<HTMLButtonElement>("[data-action]"),
    ];
    const options = { signal };
    window.addEventListener(
      "keydown",
      event => {
        if (event.code === "Escape") {
          this.release();
          return;
        }
        const action = keys[event.code];
        if (
          !action ||
          event.defaultPrevented ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey ||
          this.blocked() ||
          !config.visible() ||
          (event.target instanceof HTMLElement &&
            (event.target.isContentEditable ||
              event.target.closest(
                config.controls && event.code.startsWith("Arrow")
                  ? "input, textarea, select, summary, dialog"
                  : "input, textarea, select, button, summary, a[href], dialog"
              )))
        )
          return;

        if (
          document.activeElement !== canvas &&
          !(
            this.canWake &&
            (document.activeElement === document.body ||
              (config.controls && event.code.startsWith("Arrow") &&
                document.activeElement?.closest("[data-pixel-world]"))) &&
            window.scrollY === 0
          )
        )
          return;
        event.preventDefault();
        if (event.repeat || config.locked()) return;
        this.activate();
        this.press(event.code, action);
      },
      options
    );
    window.addEventListener(
      "keyup",
      event => {
        this.held.delete(event.code);
      },
      options
    );
    window.addEventListener("blur", () => this.release(), options);
    window.addEventListener("wheel", () => this.release(), {
      signal,
      passive: true,
    });
    document.addEventListener(
      "pointerdown",
      event => {
        if (
          event.target instanceof Node &&
          !root.contains(event.target) &&
          !config.controls?.contains(event.target)
        )
          this.release();
      },
      { signal, capture: true }
    );
    root.addEventListener(
      "pointerdown",
      event => {
        if (
          event.target === canvas &&
          event.button === 0 &&
          !this.blocked() &&
          !config.locked()
        )
          this.activate();
      },
      options
    );
    root.addEventListener(
      "focusout",
      event => {
        if (
          !(event.relatedTarget instanceof Node) ||
          !root.contains(event.relatedTarget)
        )
          this.release();
      },
      options
    );

    for (const button of this.buttons) {
      const action = button.dataset.action as Direction;
      const isDirection = !button.hasAttribute("data-world-ability");
      const pointers = new Set<number>();
      const taps = new Map<number, number>();
      button.addEventListener(
        "pointerdown",
        event => {
          if (event.button !== 0 || this.blocked() || config.locked()) return;
          event.preventDefault();
          button.setPointerCapture(event.pointerId);
          pointers.add(event.pointerId);
          if (!isDirection && action === "down" && event.pointerType !== "mouse" && config.canTap?.())
            taps.set(event.pointerId, event.timeStamp);
          this.activate();
          button.setAttribute("data-held", "");
          this.press(event.pointerId, action, isDirection);
        },
        options
      );
      const release = (event: PointerEvent) => {
        const tappedAt = taps.get(event.pointerId);
        taps.delete(event.pointerId);
        this.held.delete(event.pointerId);
        if (tappedAt !== undefined && event.type === "pointerup" && event.timeStamp - tappedAt <= 190 &&
            !config.locked() && config.canTap?.()) config.onTap?.();
        pointers.delete(event.pointerId);
        if (!pointers.size) button.removeAttribute("data-held");
      };
      button.addEventListener("pointerup", release, options);
      button.addEventListener("pointercancel", release, options);
      button.addEventListener("lostpointercapture", release, options);
      button.addEventListener(
        "contextmenu",
        event => event.preventDefault(),
        options
      );
      button.addEventListener(
        "click",
        event => {
          if (event.detail !== 0 || this.blocked() || config.locked()) return;
          this.activate();
          this.pulse = { action, time: 0.18 };
          if (action === "up") this.pendingJump = true;
          if (isDirection) config.onDirection(action);
        },
        options
      );
    }
  }

  private blocked() {
    return document.querySelector("dialog[open]") !== null;
  }

  private activate() {
    this.active = true;
    this.idle = 0;
    this.config.onActivate();
    if (document.activeElement !== this.canvas)
      this.canvas.focus({ preventScroll: true });
  }

  private press(id: string | number, action: Action, isDirection = true) {
    if (this.held.has(id)) return;
    if (jumps(action)) this.pendingJump = true;
    this.held.set(id, action);
    if (isDirection && action !== "space") this.config.onDirection(action);
  }

  clear() {
    this.held.clear();
    this.pulse = undefined;
    this.pendingJump = false;
    this.buttons.forEach(button => button.removeAttribute("data-held"));
  }

  release() {
    this.canWake = !!this.config.controls && this.config.keyboardOnTop;
    this.active = false;
    this.clear();
    this.config.onRelease();
    if (document.activeElement === this.canvas) this.canvas.blur();
  }

  consume(dt: number) {
    if (this.active && this.blocked()) this.release();
    const actions = [...this.held.values()];
    if (this.pulse) {
      actions.push(this.pulse.action);
      this.pulse.time -= dt;
      if (this.pulse.time <= 0) this.pulse = undefined;
    }
    const pressed = this.pendingJump;
    this.pendingJump = false;
    if (this.active) {
      this.idle = actions.length || pressed ? 0 : this.idle + dt;
      if (this.idle >= this.config.idleDelay) this.release();
    }
    return {
      direction:
        Number(actions.includes("right")) - Number(actions.includes("left")),
      pressed,
      jump: actions.some(jumps),
      crouch: actions.includes("down"),
    };
  }
}
