import type { PixelJourneyController } from "@/lib/pixel-journey";
import { mountPixelScrollbar } from "./pixel-scrollbar";

export function mountPixelProfile(
  panel: HTMLElement,
  signal: AbortSignal,
  getCharacter: () =>
    | ReturnType<PixelJourneyController["characterPreview"]>
    | undefined
) {
  const figure = panel.querySelector<HTMLButtonElement>(
    "[data-profile-figure]"
  )!;
  const canvas = panel.querySelector<HTMLCanvasElement>(
    "[data-profile-sprite]"
  )!;
  const reveal = panel.querySelector<HTMLElement>("[data-profile-reveal]")!;
  const feedback = panel.querySelector<HTMLOutputElement>(
    "[data-profile-secret]"
  )!;
  const clue = panel.querySelector<HTMLElement>("[data-profile-hint]")!;
  const buttons = [
    ...panel.querySelectorAll<HTMLButtonElement>("[data-profile-clue]"),
  ];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const ctx = canvas.getContext("2d");
  let active = false;
  let raf = 0;
  let firstTime = 0;
  let lastFrame = -1;
  let previousTap = 0;
  let taps = 0;

  function draw(now: number) {
    raf = 0;
    if (!active || !ctx || signal.aborted || !reveal.hidden) return;
    const character = getCharacter();
    if (!character) return;
    const { frameWidth, frameHeight, animations } = character.config;
    const idle = animations.idle;
    if (!idle) return;
    if (!firstTime) firstTime = now;
    const frame = reduce.matches
      ? 0
      : Math.floor(((now - firstTime) * idle.fps) / 1000) % idle.frames;
    if (lastFrame !== frame) {
      if (canvas.width !== frameWidth || canvas.height !== frameHeight) {
        canvas.width = frameWidth;
        canvas.height = frameHeight;
      }
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, frameWidth, frameHeight);
      ctx.drawImage(
        character.art,
        frame * frameWidth,
        idle.row * frameHeight,
        frameWidth,
        frameHeight,
        0,
        0,
        frameWidth,
        frameHeight
      );
      lastFrame = frame;
    }
    if (!reduce.matches) raf = requestAnimationFrame(draw);
  }

  function reflect() {
    cancelAnimationFrame(raf);
    raf = 0;
    firstTime = 0;
    lastFrame = -1;
    if (active) draw(performance.now());
  }

  function setActive(next: boolean) {
    active = next;
    reflect();
  }

  reduce.addEventListener("change", reflect, { signal });
  signal.addEventListener("abort", () => setActive(false), { once: true });
  mountPixelScrollbar(
    panel.querySelector<HTMLElement>(".px-profile-content")!,
    signal
  );

  figure.addEventListener(
    "click",
    () => {
      const now = performance.now();
      taps = now - previousTap > 1000 ? 1 : taps + 1;
      previousTap = now;
      if (taps === 3) {
        const showing = reveal.hidden;
        reveal.style.setProperty(
          "--px-avatar-reveal",
          'url("/avatar-reveal.svg")'
        );
        reveal.hidden = !showing;
        figure.setAttribute("aria-pressed", String(showing));
        feedback.value = showing ? "发现立绘彩蛋" : "已返回当前角色";
        taps = 0;
        reflect();
      } else {
        feedback.value = "立绘连击 " + taps + "/3";
      }
      figure.dataset.taps = String(taps);
    },
    { signal }
  );

  for (const button of buttons) {
    function showClue() {
      clue.textContent = button.dataset.profileClue ?? "";
    }
    button.addEventListener("pointerenter", showClue, { signal });
    button.addEventListener("focus", showClue, { signal });
    button.addEventListener(
      "click",
      () => {
        for (const item of buttons)
          item.setAttribute("aria-pressed", String(item === button));
        showClue();
      },
      { signal }
    );
  }

  return setActive;
}
