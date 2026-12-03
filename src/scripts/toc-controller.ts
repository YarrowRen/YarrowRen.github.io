import { bindReadingDialog } from "./reading-dialog";

const root = document.documentElement;
const tablet = matchMedia("(min-width: 768px) and (max-width: 1279px)");
function readingProgress({ bottom, height, top }: DOMRect, offset: number) {
  return bottom <= innerHeight + 2
    ? 100
    : Math.min(
        100,
        Math.max(
          0,
          Math.round(
            ((offset - top) / Math.max(1, height - innerHeight + offset)) * 100
          )
        )
      );
}

export function initReadingToc(
  page: HTMLElement,
  article: HTMLElement,
  signal: AbortSignal
) {
  const exit = page.querySelector<HTMLButtonElement>(".reading-zen-exit");
  const toc = page.querySelector<HTMLElement>(".reading-toc");
  const section = toc?.querySelector<HTMLDetailsElement>(".reading-section");
  const summary = section?.querySelector<HTMLElement>("summary");
  const sheet = toc?.querySelector<HTMLDialogElement>(".reading-sheet");
  const pill = toc?.querySelector<HTMLButtonElement>(".reading-pill");
  const topBar = document.querySelector<HTMLElement>("[data-pixel-reader-bar]");
  const triggers = [
    pill,
    topBar?.querySelector<HTMLButtonElement>("[data-reader-toc-trigger]"),
  ].filter((button): button is HTMLButtonElement => !!button);
  let sheetInvoker: HTMLButtonElement | undefined;
  const handle = sheet?.querySelector<HTMLElement>(".reading-sheet-handle");
  const toggles = page.querySelectorAll<HTMLButtonElement>(
    "[data-reading-zen-toggle][aria-pressed]"
  );
  let focusBeforeZen: HTMLElement | null = null;
  let refresh = () => {};

  function closeSurfaces() {
    if (section) section.open = false;
    sheet?.close();
  }

  function toggleZen() {
    const exiting = root.hasAttribute("data-reading-zen");
    const focus = document.activeElement as HTMLElement | null;
    const stableAnchor = entries[active]?.target ?? article;
    const headingTop = stableAnchor.getBoundingClientRect().top;
    closeSurfaces();
    root.toggleAttribute("data-reading-zen", !exiting);
    toggles.forEach(toggle =>
      toggle.setAttribute("aria-pressed", String(!exiting))
    );
    if (exiting) {
      const restore = focusBeforeZen?.getClientRects().length
        ? focusBeforeZen
        : page.querySelector<HTMLElement>(".reading-heading h1");
      restore?.focus({ preventScroll: true });
    } else {
      focusBeforeZen = focus?.closest(".reading-sheet")
        ? (sheetInvoker ?? pill ?? null)
        : focus?.closest(".reading-section")
          ? (summary ?? null)
          : focus;
      exit?.focus({ preventScroll: true });
    }
    if (window.scrollY > 0) {
      window.scrollBy({
        top: stableAnchor.getBoundingClientRect().top - headingTop,
        behavior: "instant",
      });
    }
    refresh();
  }

  document.addEventListener("yarrow:toggle-zen", toggleZen, { signal });
  page.addEventListener(
    "click",
    event => {
      if (
        event.target instanceof Element &&
        event.target.closest("[data-reading-zen-toggle]")
      )
        toggleZen();
    },
    { signal }
  );
  document.addEventListener(
    "keydown",
    event => {
      if (
        event.defaultPrevented ||
        event.key !== "Escape" ||
        document.querySelector("dialog[open]")
      )
        return;
      if (section?.open) {
        section.open = false;
        summary?.focus({ preventScroll: true });
      } else if (root.hasAttribute("data-reading-zen")) {
        toggleZen();
      }
    },
    { signal }
  );

  const bySlug = new Map<
    string,
    { target: HTMLElement; section: HTMLElement | null; links: HTMLAnchorElement[] }
  >();
  let active = -1;
  for (const link of toc?.querySelectorAll<HTMLAnchorElement>(
    "[data-toc-target]"
  ) ?? []) {
    const slug = link.dataset.tocTarget ?? "";
    const entry = bySlug.get(slug);
    if (entry) {
      entry.links.push(link);
    } else {
      const target = document.getElementById(slug);
      if (target && article.contains(target))
        bySlug.set(slug, {
          target, section: target.closest(".reading-late-section"), links: [link],
        });
    }
  }
  const entries = [...bySlug.values()];
  signal.addEventListener(
    "abort",
    () => {
      root.removeAttribute("data-reading-zen");
    },
    { once: true }
  );
  if (!entries.length || !toc || !section || !sheet || !pill || !handle) {
    const output = topBar?.querySelector("[data-reading-progress]");
    if (!output) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const offset = parseFloat(getComputedStyle(root).scrollPaddingBlockStart);
      output.textContent = readingProgress(article.getBoundingClientRect(), offset) + "%";
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", queue, { passive: true, signal });
    window.addEventListener("resize", queue, { signal });
    signal.addEventListener("abort", () => cancelAnimationFrame(frame), {
      once: true,
    });
    queue();
    return;
  }

  bindReadingDialog(sheet, signal);
  for (const trigger of triggers) {
    trigger.addEventListener(
      "click",
      () => {
        sheetInvoker = trigger;
        sheet.showModal();
        trigger.setAttribute("aria-expanded", "true");
      },
      { signal }
    );
  }
  sheet.addEventListener(
    "close",
    () => {
      for (const trigger of triggers)
        trigger.setAttribute("aria-expanded", "false");
      sheetInvoker = undefined;
      resetDrag();
    },
    { signal }
  );
  document.addEventListener(
    "pointerdown",
    event => {
      if (
        section.open &&
        event.target instanceof Node &&
        !section.contains(event.target)
      )
        section.open = false;
    },
    { signal }
  );

  let drag: { id: number; y: number } | undefined;
  const resetDrag = () => {
    drag = undefined;
    sheet.style.removeProperty("--reading-sheet-drag");
  };
  handle.addEventListener(
    "pointerdown",
    event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, y: event.clientY };
      handle.setPointerCapture(event.pointerId);
    },
    { signal }
  );
  handle.addEventListener(
    "pointermove",
    event => {
      if (drag?.id !== event.pointerId) return;
      sheet.style.setProperty(
        "--reading-sheet-drag",
        `${Math.max(0, event.clientY - drag.y)}px`
      );
    },
    { signal }
  );
  handle.addEventListener(
    "pointerup",
    event => {
      if (drag?.id !== event.pointerId) return;
      if (event.clientY - drag.y > 72) sheet.close();
      resetDrag();
    },
    { signal }
  );
  handle.addEventListener("lostpointercapture", resetDrag, { signal });

  function revealThrough(target: HTMLElement) {
    let revealed = false;
    for (const section of article.querySelectorAll(".reading-late-section:not([data-reading-revealed])")) {
      if (!(section.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING))
        break;
      section.setAttribute("data-reading-revealed", "");
      revealed = true;
    }
    return revealed;
  }

  let anchorFrame = 0;
  toc.addEventListener(
    "click",
    event => {
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>("a[href^='#']")
          : null;
      if (
        !link ||
        event.button ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey
      )
        return;
      const target = document.getElementById(
        decodeURIComponent(link.hash.slice(1))
      );
      closeSurfaces();
      if (target) {
        const revealed = revealThrough(target);
        if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
        target.focus({ preventScroll: true });
        if (revealed) {
          // Let the fragment update history before aligning the newly expanded content.
          cancelAnimationFrame(anchorFrame);
          anchorFrame = requestAnimationFrame(() => {
            if (location.hash === link.hash)
              target.scrollIntoView({ block: "start", behavior: "instant" });
          });
        }
      }
    },
    { signal }
  );

  const title = page.querySelector<HTMLElement>(".reading-heading")!;
  const current = toc.querySelectorAll<HTMLElement>("[data-reading-current]");
  const percent = [
    ...toc.querySelectorAll<HTMLElement>("[data-reading-progress]"),
  ];
  const barProgress = topBar?.querySelector<HTMLElement>(
    "[data-reading-progress]"
  );
  if (barProgress) percent.push(barProgress);
  const rail = toc.querySelector<HTMLElement>(".reading-rail-scroll")!;
  const track = rail.querySelector<HTMLElement>(".reading-rail-track")!;
  let frame = 0;
  let lastProgress = -1;
  let railHeight = 0;

  const update = () => {
    frame = 0;
    const offset =
      parseFloat(getComputedStyle(root).scrollPaddingBlockStart) + 2;
    const articleBox = article.getBoundingClientRect();
    const bottom = articleBox.bottom <= innerHeight + 2;
    const progress = readingProgress(articleBox, offset);
    const pastTitle = title.getBoundingClientRect().bottom <= offset;
    const closeSheet = sheet.open && !sheetInvoker?.getClientRects().length;

    // Select the last heading above the sticky chrome, even when several short headings share a frame.
    let lo = 0;
    let hi = entries.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      const { target, section } = entries[mid];
      const measured = section?.checkVisibility?.({ contentVisibilityAuto: true }) === false
        ? section : target;
      if (measured.getBoundingClientRect().top <= offset)
        lo = mid + 1;
      else hi = mid;
    }
    const next = bottom ? entries.length - 1 : Math.max(0, lo - 1);
    const activeChanged = next !== active;
    const nextRailHeight = rail.clientHeight;
    const resizedRail = nextRailHeight !== railHeight;
    railHeight = nextRailHeight;
    const marker = railHeight ? {
      item: entries[next].links[0].getBoundingClientRect(),
      rail: rail.getBoundingClientRect(),
      trackTop: track.getBoundingClientRect().top,
    } : undefined;

    if (progress !== lastProgress) {
      lastProgress = progress;
      percent.forEach(element => {
        element.textContent = `${progress}%`;
      });
      pill.style.setProperty("--reading-progress", String(progress / 100));
    }
    page.toggleAttribute("data-reading-past-title", pastTitle);
    if (closeSheet) sheet.close();
    if (activeChanged) {
      entries[active]?.links.forEach(link => link.removeAttribute("aria-current"));
      active = next;
      entries[active].links.forEach(link => link.setAttribute("aria-current", "location"));
      const label = entries[active].links[0].textContent?.trim() ?? "";
      current.forEach(element => {
        element.textContent = label;
      });
    }
    if (!marker) return;
    track.style.setProperty("--reading-marker-top", `${marker.item.top - marker.trackTop}px`);
    track.style.setProperty("--reading-marker-height", `${marker.item.height}px`);
    if (activeChanged || resizedRail) {
      const gap = 4;
      const overflow = marker.item.bottom - marker.rail.bottom + gap;
      const underflow = marker.item.top - marker.rail.top - gap;
      if (overflow > 0 || underflow < 0)
        rail.scrollBy({ top: overflow > 0 ? overflow : underflow, behavior: "instant" });
    }
  };

  refresh = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  const observer = new IntersectionObserver(refresh, {
    rootMargin: "-80px 0px -65% 0px",
  });
  observer.observe(title);
  entries.forEach(({ target }) => observer.observe(target));
  const resize = new ResizeObserver(refresh);
  resize.observe(article);
  resize.observe(rail);
  window.addEventListener("scroll", refresh, { passive: true, signal });
  window.addEventListener(
    "resize",
    () => {
      if (!tablet.matches && page.dataset.reading !== "wide")
        section.open = false;
      refresh();
    },
    { signal }
  );
  function revealFragment() {
    if (location.hash) {
      try {
        const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (target && article.contains(target) && revealThrough(target))
          target.scrollIntoView({ block: "start", behavior: "instant" });
      } catch {
        // Leave malformed fragment escapes to native navigation.
      }
    }
    refresh();
  }
  window.addEventListener("hashchange", revealFragment, { signal });
  signal.addEventListener(
    "abort",
    () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(anchorFrame);
      observer.disconnect();
      resize.disconnect();
    },
    { once: true }
  );
  revealFragment();
}
