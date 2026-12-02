import { prepareWorldControls } from "./pixel-world-controls";
import type { Theme } from "@/lib/pixel-journey";

function mountJourneySlot() {
  const root = document.querySelector<HTMLElement>("#pixel-journey-root");
  const assetsBaseUrl = root?.dataset.assetsBase;
  if (!root || !assetsBaseUrl || root.querySelector("[data-pixel-host]"))
    return;

  const controller = new AbortController();
  const { signal } = controller;
  const world = root.closest<HTMLElement>("[data-pixel-world]");
  const controls = world ? prepareWorldControls(world, signal) : undefined;
  const theme = (): Theme =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  const host = document.createElement("div");
  host.dataset.pixelHost = "";
  host.style.visibility = "hidden";
  root.append(host);

  let paint = 0;
  let idle = 0;
  let fallback = 0;
  document.addEventListener("astro:before-swap", () => controller.abort(), {
    once: true,
    signal,
  });
  window.addEventListener("pagehide", () => controller.abort(), {
    once: true,
    signal,
  });
  signal.addEventListener(
    "abort",
    () => {
      cancelAnimationFrame(paint);
      if (idle) window.cancelIdleCallback(idle);
      clearTimeout(fallback);
      root.removeAttribute("data-pixel-ready");
      host.remove();
    },
    { once: true }
  );

  const mount = async () => {
    try {
      const { mountPixelJourney } = await import("@/lib/pixel-journey");
      signal.throwIfAborted();
      const game = await mountPixelJourney(host, {
        assetsBaseUrl,
        theme: theme(),
        keyboardOnTop: true,
        ...controls?.options,
        signal,
      });
      if (signal.aborted) {
        game.destroy();
        return;
      }
      if (root.dataset.themeSync === "true") {
        document.addEventListener(
          "yarrow:theme-change",
          () => game.setTheme(theme()),
          { signal }
        );
      }
      controls?.connect(game);
      game.setTheme(theme());
      root.dataset.pixelReady = "";
      host.style.visibility = "";
      performance.mark("pixel-journey-ready");
      if (new URLSearchParams(location.search).has("pixel-journey-review")) {
        root.dispatchEvent(
          new CustomEvent("pixel-journey:review", {
            bubbles: true,
            detail: game,
          })
        );
      }
    } catch {
      if (!signal.aborted) root.dataset.pixelJourneyError = "";
      controller.abort();
    }
  };

  // Leave a paint opportunity for the server-rendered placeholder.
  paint = requestAnimationFrame(() => {
    paint = requestAnimationFrame(() => {
      if (typeof window.requestIdleCallback === "function")
        idle = window.requestIdleCallback(() => void mount(), { timeout: 220 });
      else fallback = window.setTimeout(() => void mount(), 0);
    });
  });
}
document.addEventListener("astro:page-load", mountJourneySlot);
window.addEventListener("pageshow", event => {
  if (event.persisted) mountJourneySlot();
});
