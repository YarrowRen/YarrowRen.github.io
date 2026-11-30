(() => {
  const system = matchMedia("(prefers-color-scheme: dark)");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const metaColors = { light: "#f8f7f3", dark: "#0d1015" };
  const storedTheme = () => {
    try {
      const value = localStorage.getItem("theme");
      return value === "light" || value === "dark" ? value : undefined;
    } catch {
      return undefined;
    }
  };

  let theme = storedTheme() || (system.matches ? "dark" : "light");
  let transition;
  let fallbackTimer;

  function reflect(root, notify = false) {
    root.documentElement.dataset.theme = theme;
    root
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", metaColors[theme]);
    for (const button of root.querySelectorAll("[data-theme-toggle]")) {
      const next = theme === "light" ? "dark" : "light";
      button.setAttribute("aria-label", `Switch to ${next} theme`);
      const label = button.querySelector("[data-theme-label]");
      if (label)
        label.textContent = next === "dark" ? "Dark theme" : "Light theme";
    }
    for (const source of root.querySelectorAll('source[id^="mermaid-dark-"]')) {
      source.media = theme === "dark" ? "all" : "not all";
    }
    const avatar = root.getElementById("blog-avatar");
    if (avatar) avatar.dataset.theme = theme;
    if (notify)
      document.dispatchEvent(
        new CustomEvent("yarrow:theme-change", { detail: { theme } })
      );
  }

  // Run before the CSS and before Astro swaps in the new page.
  reflect(document);
  document.addEventListener("astro:before-swap", event => {
    transition?.skipTransition();
    clearTimeout(fallbackTimer);
    reflect(event.newDocument);
  });
  document.addEventListener("astro:page-load", () => reflect(document));

  function apply(next, persist) {
    theme = next;
    if (persist) {
      try {
        localStorage.setItem("theme", next);
      } catch {
        /* This tab still follows the choice. */
      }
    }
    reflect(document, true);
  }

  function toggle(origin) {
    if (transition) return;
    const root = document.documentElement;
    const next = theme === "light" ? "dark" : "light";
    if (reducedMotion.matches || document.visibilityState !== "visible") {
      apply(next, true);
      return;
    }
    if (!document.startViewTransition) {
      root.dataset.themeFade = "";
      apply(next, true);
      clearTimeout(fallbackTimer);
      fallbackTimer = setTimeout(() => delete root.dataset.themeFade, 180);
      return;
    }

    const x = origin?.x ?? innerWidth / 2;
    const y = origin?.y ?? innerHeight / 2;
    const radius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y)
    );
    root.dataset.themeTransition = "";
    transition = document.startViewTransition(() => apply(next, true));
    void transition.ready
      .then(() =>
        root.animate(
          {
            clipPath: [
              `circle(0 at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 350,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        )
      )
      .catch(() => {});
    void transition.finished.finally(() => {
      delete root.dataset.themeTransition;
      transition = undefined;
    });
  }

  document.addEventListener("click", event => {
    const button = event.target.closest?.("[data-theme-toggle]");
    if (!button) return;
    toggle(event.detail ? { x: event.clientX, y: event.clientY } : undefined);
  });
  document.addEventListener("yarrow:toggle-theme", event =>
    toggle(event.detail)
  );
  system.addEventListener("change", event => {
    if (!storedTheme()) apply(event.matches ? "dark" : "light", false);
  });
  window.addEventListener("storage", event => {
    if (event.key === "theme")
      apply(storedTheme() || (system.matches ? "dark" : "light"), false);
  });
})();
