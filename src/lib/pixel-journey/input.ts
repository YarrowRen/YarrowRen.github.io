type Action = "left" | "right" | "jump";

const keys: Record<string, Action> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyA: "left",
  KeyD: "right",
  KeyW: "jump",
  ArrowUp: "jump",
  Space: "jump",
};

export class JourneyInput {
  private pendingJump = false;
  private pulse?: { action: Action; time: number };
  private held = new Map<string | number, Action>();
  private buttons: HTMLButtonElement[];

  constructor(
    root: HTMLElement,
    canvas: HTMLCanvasElement,
    signal: AbortSignal,
    keyboardOnTop: boolean,
    visible: () => boolean
  ) {
    this.buttons = [
      ...root.querySelectorAll<HTMLButtonElement>("[data-action]"),
    ];
    const options = { signal };
    window.addEventListener(
      "keydown",
      event => {
        const action = keys[event.code];
        if (
          !action ||
          event.defaultPrevented ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey ||
          this.blocked()
        )
          return;
        const focused = document.activeElement;
        if (
          focused !== canvas &&
          !(
            keyboardOnTop &&
            focused === document.body &&
            window.scrollY === 0 &&
            visible()
          )
        )
          return;
        if (
          event.target instanceof HTMLElement &&
          (event.target.isContentEditable ||
            event.target.closest(
              "input, textarea, select, button, summary, a[href]"
            ))
        )
          return;
        event.preventDefault();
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
    window.addEventListener("blur", () => this.clear(), options);
    root.addEventListener(
      "focusout",
      event => {
        if (
          !(event.relatedTarget instanceof Node) ||
          !root.contains(event.relatedTarget)
        )
          this.clear();
      },
      options
    );

    for (const button of this.buttons) {
      const action = button.dataset.action as Action;
      button.addEventListener(
        "pointerdown",
        event => {
          if (event.button !== 0 || this.blocked()) return;
          button.setPointerCapture(event.pointerId);
          this.press(event.pointerId, action);
          button.setAttribute("data-held", "");
        },
        options
      );
      const release = (event: PointerEvent) => {
        this.held.delete(event.pointerId);
        if (![...this.held.values()].includes(action))
          button.removeAttribute("data-held");
      };
      button.addEventListener("pointerup", release, options);
      button.addEventListener("pointercancel", release, options);
      button.addEventListener("lostpointercapture", release, options);
      button.addEventListener(
        "click",
        event => {
          if (event.detail !== 0 || this.blocked()) return;
          if (action === "jump") this.pendingJump = true;
          this.pulse = { action, time: 0.18 };
        },
        options
      );
    }
  }

  private blocked() {
    return document.querySelector("dialog[open]") !== null;
  }

  private press(id: string | number, action: Action) {
    if (this.held.has(id)) return;
    if (action === "jump" && ![...this.held.values()].includes("jump"))
      this.pendingJump = true;
    this.held.set(id, action);
  }

  clear() {
    this.held.clear();
    this.pulse = undefined;
    this.pendingJump = false;
    this.buttons.forEach(button => button.removeAttribute("data-held"));
  }

  consume(dt: number) {
    if ((this.held.size || this.pendingJump || this.pulse) && this.blocked())
      this.clear();
    const actions = [...this.held.values()];
    if (this.pulse) {
      actions.push(this.pulse.action);
      this.pulse.time -= dt;
      if (this.pulse.time <= 0) this.pulse = undefined;
    }
    const pressed = this.pendingJump;
    this.pendingJump = false;
    return {
      direction:
        Number(actions.includes("right")) - Number(actions.includes("left")),
      pressed,
      jump: actions.includes("jump"),
    };
  }
}
