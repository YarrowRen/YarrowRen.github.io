import { prepareWorldControls } from "./pixel-world-controls";
import { beginTrainEntry } from "./train-entry";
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
  const entry = world
    ? beginTrainEntry(world, controls?.options.initialZone, signal)
    : undefined;
  const theme = (): Theme =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  const host = document.createElement("div");
  host.dataset.pixelHost = "";
  host.style.visibility = "hidden";
  root.append(host);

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
        ...(entry && {
          preload: "arrival",
          preloadDeadline: entry.deadline,
          onProgress: entry.update,
        }),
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
      host.style.visibility = "";
      await entry?.ready();
      signal.throwIfAborted();
      controls?.reveal();
      root.dataset.pixelReady = "";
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

  void mount();
}
document.addEventListener("astro:page-load", mountJourneySlot);
window.addEventListener("pageshow", event => {
  if (event.persisted) mountJourneySlot();
});
