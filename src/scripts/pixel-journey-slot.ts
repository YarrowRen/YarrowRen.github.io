type Theme = "light" | "dark";

interface PixelJourneyModule {
  mountPixelJourney(
    container: HTMLElement,
    options: { assetsBaseUrl: string; theme: Theme; reducedMotion: boolean }
  ): Promise<{ setTheme(theme: Theme): void; destroy(): void }>;
}

// The game can be added at this path without changing the home page.
const modules = import.meta.glob<PixelJourneyModule>(
  "../lib/pixel-journey/index.ts"
);
const load = modules["../lib/pixel-journey/index.ts"];

if (load) {
  document.addEventListener("astro:page-load", async () => {
    const root = document.querySelector<HTMLElement>("#pixel-journey-root");
    const placeholder = root?.querySelector<HTMLElement>(
      "[data-pixel-placeholder]"
    );
    if (!root?.dataset.assetsBase || !placeholder) return;

    const controller = new AbortController();
    const { signal } = controller;
    document.addEventListener("astro:before-swap", () => controller.abort(), {
      once: true,
      signal,
    });

    const theme = (): Theme =>
      document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    const host = document.createElement("div");
    host.dataset.pixelHost = "";
    host.style.visibility = "hidden";
    root.append(host);
    signal.addEventListener("abort", () => host.remove(), { once: true });

    try {
      const { mountPixelJourney } = await load();
      if (signal.aborted) return;
      const game = await mountPixelJourney(host, {
        assetsBaseUrl: root.dataset.assetsBase,
        theme: theme(),
        reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
      if (signal.aborted) {
        game.destroy();
        return;
      }
      signal.addEventListener("abort", () => game.destroy(), { once: true });
      if (root.dataset.themeSync === "true") {
        document.addEventListener(
          "yarrow:theme-change",
          () => game.setTheme(theme()),
          { signal }
        );
      }
      game.setTheme(theme());
      root.closest("section")?.setAttribute("aria-label", "像素旅途");
      root.closest("section")?.removeAttribute("aria-labelledby");
      placeholder.hidden = true;
      host.style.visibility = "";
    } catch {
      controller.abort();
    }
  });
}
