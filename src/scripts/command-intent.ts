import type { ClientDirective } from "astro";
import { openWorldHere, worldHref } from "@/utils/world-links";

const onCommandIntent: ClientDirective = (load, _options, island) => {
  // Astro reconnects the same island when it preserves it across a swap.
  if (!island.isConnected || island.hasAttribute("data-command-bound")) return;
  island.setAttribute("data-command-bound", "");
  const lifecycle = new AbortController();
  let page: AbortController | undefined;
  let hydration: Promise<void> | undefined;
  let ready = false;
  let requested = false;

  function open() {
    if (ready) {
      document.dispatchEvent(new Event("yarrow:open-command"));
      return;
    }
    requested = true;
    hydration ??= load()
      .then(hydrate => hydrate())
      .catch(() => {
        hydration = undefined;
        if (!requested) return;
        requested = false;
        const href = worldHref({ panel: "bag", focusSearch: true });
        if (!openWorldHere(href)) location.assign(href);
      });
  }

  function bindPage() {
    page?.abort();
    page = new AbortController();
    const { signal } = page;
    const trigger = document.querySelector("[data-command-trigger]");
    trigger?.setAttribute("aria-haspopup", "dialog");
    trigger?.setAttribute("aria-controls", "command-palette");

    document.addEventListener(
      "click",
      event => {
        if (
          event.defaultPrevented ||
          event.button ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          !(event.target instanceof Element) ||
          !event.target.closest("[data-command-trigger]")
        )
          return;
        event.preventDefault();
        open();
      },
      { capture: true, signal }
    );

    document.addEventListener(
      "keydown",
      event => {
        if (event.defaultPrevented || event.repeat || event.isComposing) return;
        const target = event.target;
        const editing =
          target instanceof HTMLElement &&
          (target.isContentEditable ||
            !!target.closest("input, textarea, select"));
        const shortcut =
          (event.metaKey || event.ctrlKey) &&
          !event.altKey &&
          !event.shiftKey &&
          event.key.toLowerCase() === "k";
        const slash =
          !editing &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.altKey &&
          event.key === "/";
        if (!shortcut && !slash) return;
        event.preventDefault();
        open();
      },
      { signal }
    );
  }

  document.addEventListener(
    "yarrow:command-ready",
    () => {
      ready = true;
      if (requested) {
        requested = false;
        open();
      }
    },
    { signal: lifecycle.signal, once: true }
  );
  document.addEventListener("astro:page-load", bindPage, {
    signal: lifecycle.signal,
  });
  document.addEventListener(
    "astro:before-swap",
    () => {
      requested = false;
      page?.abort();
    },
    { signal: lifecycle.signal }
  );
  island.addEventListener(
    "astro:unmount",
    () => {
      lifecycle.abort();
      page?.abort();
      island.removeAttribute("data-command-bound");
    },
    { once: true }
  );
  // During a swap, Astro may briefly connect a fresh island before restoring
  // the existing one. Only the island left in the page should bind its trigger.
  queueMicrotask(() => {
    if (island.isConnected) bindPage();
  });
};

export default onCommandIntent;
