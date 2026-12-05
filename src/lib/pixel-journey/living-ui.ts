import type { Conversations } from "./dialogue";
import type { drawFortune } from "./omikuji";
import type { View } from "./scene";

export interface ActionTarget {
  x: number;
  top: number;
  label: string;
  id: string;
}

export class LivingUI {
  readonly button = document.createElement("button");
  private readonly dialog = document.createElement("dialog");
  private readonly toast = document.createElement("output");
  private readonly touch = matchMedia("(pointer: coarse), (max-width: 720px)");
  private timer = 0;
  private messageTimer = 0;

  constructor(
    private root: HTMLElement,
    signal: AbortSignal,
    activate: () => void,
    closed: () => void
  ) {
    this.button.className = "pj-action";
    this.button.type = "button";
    this.button.innerHTML = "<span></span>";
    this.button.hidden = true;
    this.toast.className = "pj-living-toast";
    this.toast.setAttribute("aria-live", "polite");
    this.toast.hidden = true;
    this.dialog.className = "px-window pj-living-dialog";
    this.dialog.setAttribute("aria-labelledby", "pj-living-name");
    root.append(this.button, this.toast, this.dialog);
    this.button.addEventListener("click", activate, { signal });
    this.dialog.addEventListener(
      "close",
      () => {
        clearInterval(this.timer);
        if (!this.dialog.open) {
          this.dialog.onkeydown = null;
          closed();
        }
      },
      { signal }
    );
    signal.addEventListener("abort", () => this.dismiss(), { once: true });
  }

  position(target: ActionTarget | undefined, view: View) {
    this.button.hidden = !target;
    if (!target) return;
    const x = Math.min(
      this.root.clientWidth - 48,
      Math.max(48, Math.round(target.x * view.scale))
    );
    const y = Math.max(
      22,
      Math.round(view.top + (target.top + view.skyRows) * view.scale)
    );
    this.button.style.transform = `translate(${x}px, ${y}px) translate(-50%, -74%)`;
    this.button.dataset.target = target.id;
    const label = (this.touch.matches ? "点按 · " : "[E] ") + target.label;
    if (this.button.textContent !== label)
      this.button.firstElementChild!.textContent = label;
  }

  announce(message: string, duration = 2900) {
    clearTimeout(this.messageTimer);
    this.toast.textContent = message;
    this.toast.hidden = false;
    const hide = () => {
      if (this.messageTimer !== timer) return;
      clearTimeout(timer);
      this.toast.hidden = true;
    };
    const timer = window.setTimeout(hide, duration);
    this.messageTimer = timer;
    return hide;
  }

  private open(title: string, variant: string) {
    this.dialog.dataset.variant = variant;
    this.dialog.innerHTML = `<section class="px-window-frame px-frame pj-living-frame">
      <header class="px-window-title"><h2 id="pj-living-name"></h2>
      <form method="dialog"><button class="px-button" type="submit" aria-label="关闭">×</button></form></header>
      <div class="pj-living-copy"></div></section>`;
    this.dialog.querySelector("h2")!.textContent = title;
    return this.dialog.querySelector<HTMLElement>(".pj-living-copy")!;
  }

  fortune(draw: ReturnType<typeof drawFortune>) {
    const body = this.open("御神签", "fortune");
    body.innerHTML = `<strong class="pj-fortune-grade"></strong><p class="pj-verse"></p>
      <p class="pj-today"></p><a class="px-button" autofocus>顺路读一篇签缘文章 →</a>`;
    body.querySelector(".pj-fortune-grade")!.textContent = draw.grade;
    body.querySelector(".pj-verse")!.textContent = draw.verse.join("\n");
    body.querySelector(".pj-today")!.textContent = draw.today;
    const article = body.querySelector("a")!;
    article.href = draw.article.href;
    article.title = draw.article.label;
    this.dialog.showModal();
  }

  conversation(
    portrait: HTMLImageElement | string,
    conversation: NonNullable<ReturnType<Conversations["lines"]>>,
    reduced: boolean
  ) {
    const body = this.open(conversation.name, "dialogue");
    body.innerHTML = `<div class="pj-dialogue-content">
        <p class="pj-dialogue-line"></p><button type="button" class="px-button" autofocus></button>
      </div>`;
    const image = typeof portrait === "string" ? new Image() : portrait;
    if (typeof portrait === "string") image.src = portrait;
    image.width = image.height = 72;
    image.draggable = false;
    image.alt = "";
    body.prepend(image);
    const line = body.querySelector("p")!;
    const next = body.querySelector("button")!;
    let page = 0;
    let complete = false;
    const show = () => {
      clearInterval(this.timer);
      const text = conversation.lines[page];
      const glyphs = [...text];
      complete = reduced;
      line.textContent = reduced ? text : "";
      next.textContent =
        page + 1 === conversation.lines.length ? "结束对话" : "继续 ▸";
      if (reduced) return;
      let index = 0;
      this.timer = window.setInterval(() => {
        line.textContent += glyphs[index++];
        if (index === glyphs.length) {
          complete = true;
          clearInterval(this.timer);
        }
      }, 28);
    };
    const advance = () => {
      if (!complete) {
        clearInterval(this.timer);
        line.textContent = conversation.lines[page];
        complete = true;
      } else if (++page < conversation.lines.length) show();
      else this.dialog.close();
    };
    this.dialog.onkeydown = event => {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      )
        return;
      if (
        event.code === "KeyE" ||
        (event.code === "Space" && event.target === next)
      ) {
        event.preventDefault();
        advance();
      }
    };
    body.addEventListener("click", advance);
    show();
    this.dialog.showModal();
  }

  get opened() {
    return this.dialog.open;
  }

  dismiss() {
    clearTimeout(this.messageTimer);
    this.toast.hidden = true;
    clearInterval(this.timer);
    this.dialog.onkeydown = null;
    if (this.dialog.open) this.dialog.close();
  }
}
