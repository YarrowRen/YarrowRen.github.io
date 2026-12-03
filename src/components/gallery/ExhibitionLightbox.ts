const tones = ["darkroom", "white", "adaptive"] as const;
export type Tone = (typeof tones)[number];
const labels = {
  darkroom: "暗房",
  white: "白墙",
  adaptive: "氛围",
};
const toneKey = "yarrow-exhibition-tone";

interface Frame {
  src: string;
  avif?: string;
  full?: string;
  thumb?: string;
  color?: string;
  exif?: string;
  alt: string;
  caption: string;
  diagram?: string;
}

function preference(): Tone {
  try {
    const saved = localStorage.getItem(toneKey);
    if (tones.includes(saved as Tone)) return saved as Tone;
  } catch {
    // Browsing contexts can disable storage.
  }
  return "darkroom";
}

export function createLightbox(
  dialog: HTMLDialogElement,
  signal: AbortSignal,
  sessionTone: Tone | undefined,
  onToneChange: (tone: Tone) => void
) {
  function get<T extends Element>(selector: string) {
    return dialog.querySelector<T>(selector)!;
  }

  const stage = get<HTMLElement>("[data-exhibition-stage]");
  const image = get<HTMLImageElement>("[data-exhibition-stage] img");
  const avif = stage.querySelector("source");
  const count = get<HTMLElement>("[data-exhibition-count]");
  const caption = get<HTMLElement>("[data-exhibition-caption]");
  const exif = get<HTMLElement>("[data-exhibition-exif]");
  const exifToggle = get<HTMLButtonElement>("[data-exhibition-exif-toggle]");
  const film = get<HTMLElement>(".exhibition-filmstrip");
  const filmToggle = get<HTMLButtonElement>("[data-exhibition-strip-toggle]");
  const zoom = get<HTMLButtonElement>("[data-exhibition-zoom]");
  const zoomIn = get<HTMLElement>("[data-exhibition-zoom-in]");
  const zoomOut = get<HTMLElement>("[data-exhibition-zoom-out]");
  const originalSlot = get<HTMLTemplateElement>(
    "[data-exhibition-original-template]"
  );
  const original = originalSlot.content.querySelector<HTMLAnchorElement>(
    "[data-exhibition-original]"
  )!;
  const tone = get<HTMLButtonElement>("[data-exhibition-tone]");
  const toneLabel = get<HTMLElement>("[data-exhibition-tone-label]");
  const arrows = dialog.querySelectorAll<HTMLButtonElement>(
    "[data-exhibition-step]"
  );

  let mode = sessionTone ?? preference();
  let frames: Frame[] = [];
  let current = 0;
  let showExif = true;
  let scale = 1;
  const pointers = new Map<number, { x: number; y: number }>();
  let origin: { x: number; y: number } | undefined;
  let previousTap: { time: number; x: number; y: number } | undefined;
  let pinch: { distance: number; scale: number } | undefined;
  let multiTouch = false;
  let lastTouch = -Infinity;

  function setMode() {
    dialog.dataset.tone = mode;
    toneLabel.textContent = labels[mode];
    tone.setAttribute("aria-label", "背景 · " + labels[mode]);
  }

  function cycleMode() {
    mode = tones[(tones.indexOf(mode) + 1) % tones.length];
    onToneChange(mode);
    try {
      localStorage.setItem(toneKey, mode);
    } catch {
      // The in-memory setting still applies to this session.
    }
    setMode();
  }

  function frameNumber(index: number) {
    return String(index + 1).padStart(2, "0");
  }

  function updateExif() {
    exif.hidden = !showExif || !frames[current].exif;
    exifToggle.setAttribute("aria-pressed", String(showExif));
  }

  function setZoom(value: number, centered = true) {
    const wasZoomed = scale > 1;
    scale = Math.max(1, Math.min(value, 4));
    const zoomed = scale > 1;
    const frame = frames[current];
    const src = (zoomed && frame.full) || frame.src;
    if (image.getAttribute("src") !== src) image.src = src;
    if (avif) {
      if (!zoomed && frame.avif) avif.srcset = frame.avif;
      else avif.removeAttribute("srcset");
    }
    dialog.toggleAttribute("data-exhibition-zoomed", zoomed);
    stage.style.setProperty("--exhibition-scale", String(scale));
    zoom.setAttribute("aria-pressed", String(zoomed));
    zoom.setAttribute("aria-label", zoomed ? "适配" : "放大");
    zoom.title = zoomed ? "适配" : "放大";
    zoomIn.hidden = zoomed;
    zoomOut.hidden = !zoomed;
    if (!zoomed) stage.scrollTo(0, 0);
    else if (centered && !wasZoomed) {
      stage.scrollTo(
        (stage.scrollWidth - stage.clientWidth) / 2,
        (stage.scrollHeight - stage.clientHeight) / 2
      );
    }
  }

  function toggleZoom() {
    setZoom(scale > 1 ? 1 : 2);
  }

  function activateTile() {
    const previous = film.querySelector<HTMLButtonElement>("[aria-current]");
    previous?.removeAttribute("aria-current");
    const tile = film.children[current] as HTMLButtonElement | undefined;
    tile?.setAttribute("aria-current", "true");
    if (tile && !film.hidden) {
      film.scrollLeft =
        tile.offsetLeft + (tile.offsetWidth - film.clientWidth) / 2;
    }
  }

  function render(index: number) {
    current = (index + frames.length) % frames.length;
    const frame = frames[current];
    image.alt = frame.alt;
    caption.textContent = frame.caption;
    count.textContent = `第 ${frameNumber(current)} / ${String(frames.length).padStart(2, "0")} 张`;
    const color =
      frame.color && /^#[a-f\d]{6}$/i.test(frame.color)
        ? frame.color
        : "#77808b";
    dialog.style.setProperty("--exhibition-color", color);
    stage.dataset.diagram = frame.diagram ?? "";
    if (frame.full) {
      original.href = frame.full;
      if (!original.isConnected) originalSlot.after(original);
    } else {
      original.remove();
    }
    exif.textContent = frame.exif ?? "";
    exifToggle.hidden = !frame.exif;
    updateExif();
    setZoom(1);
    activateTile();
  }

  function showFilm(visible: boolean) {
    if (visible && !film.childElementCount) {
      film.replaceChildren(
        ...frames.map((frame, index) => {
          const tile = document.createElement("button");
          tile.type = "button";
          tile.dataset.exhibitionJump = String(index);
          tile.setAttribute(
            "aria-label",
            `第 ${frameNumber(index)} 张${frame.caption ? " · " + frame.caption : ""}`
          );
          if (frame.thumb) {
            const thumb = document.createElement("img");
            thumb.draggable = false;
            thumb.src = frame.thumb;
            thumb.alt = "";
            thumb.loading = "lazy";
            thumb.decoding = "async";
            tile.append(thumb);
          } else {
            tile.textContent = frameNumber(index);
          }
          return tile;
        })
      );
    }
    film.hidden = !visible;
    filmToggle.setAttribute("aria-pressed", String(visible));
    if (visible) activateTile();
  }

  function open(items: Frame[], index: number) {
    frames = items;
    showExif = true;
    previousTap = undefined;
    film.replaceChildren();
    showFilm(false);
    filmToggle.hidden = frames.length < 2;
    arrows.forEach(arrow => {
      arrow.hidden = frames.length < 2;
    });
    setMode();
    render(index);
    dialog.showModal();
    document.body.dataset.lightboxOpen = "true";
  }

  function cleanup() {
    delete document.body.dataset.lightboxOpen;
    image.removeAttribute("src");
    avif?.removeAttribute("srcset");
    original.remove();
    film.replaceChildren();
    pointers.clear();
    origin = undefined;
    pinch = undefined;
    multiTouch = false;
    frames = [];
  }

  dialog.addEventListener(
    "close",
    () => {
      if (!dialog.open) cleanup();
    },
    { signal }
  );
  signal.addEventListener(
    "abort",
    () => {
      if (dialog.open) dialog.close();
      cleanup();
    },
    { once: true }
  );

  tone.addEventListener("click", cycleMode, { signal });
  zoom.addEventListener("click", toggleZoom, { signal });
  const toggleExif = () => {
    if (exifToggle.hidden) return;
    showExif = !showExif;
    updateExif();
  };
  exifToggle.addEventListener("click", toggleExif, { signal });
  filmToggle.addEventListener("click", () => showFilm(film.hidden), { signal });
  film.addEventListener(
    "click",
    event => {
      const tile = (event.target as Element).closest<HTMLElement>(
        "[data-exhibition-jump]"
      );
      if (tile) render(Number(tile.dataset.exhibitionJump));
    },
    { signal }
  );
  arrows.forEach(arrow =>
    arrow.addEventListener(
      "click",
      () => {
        render(current + Number(arrow.dataset.exhibitionStep));
      },
      { signal }
    )
  );

  dialog.addEventListener(
    "keydown",
    event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (
        (event.key === "ArrowLeft" || event.key === "ArrowRight") &&
        frames.length > 1
      ) {
        event.preventDefault();
        render(current + (event.key === "ArrowLeft" ? -1 : 1));
      } else if (event.key.toLowerCase() === "b") {
        event.preventDefault();
        if (!event.repeat) cycleMode();
      } else if (
        event.code === "Space" &&
        !(event.target instanceof HTMLButtonElement)
      ) {
        event.preventDefault();
        if (!event.repeat) toggleExif();
      }
    },
    { signal }
  );

  stage.addEventListener(
    "dblclick",
    () => {
      if (performance.now() - lastTouch < 420) return;
      toggleZoom();
    },
    { signal }
  );

  function distance() {
    const [first, second] = pointers.values();
    return Math.hypot(first.x - second.x, first.y - second.y);
  }

  stage.addEventListener(
    "pointerdown",
    event => {
      if (event.pointerType === "mouse") return;
      const point = { x: event.clientX, y: event.clientY };
      pointers.set(event.pointerId, point);
      stage.setPointerCapture(event.pointerId);
      if (pointers.size === 1) origin = point;
      if (pointers.size === 2) {
        multiTouch = true;
        pinch = { distance: Math.max(1, distance()), scale };
      }
    },
    { signal }
  );
  stage.addEventListener(
    "pointermove",
    event => {
      const previous = pointers.get(event.pointerId);
      if (!previous) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pinch && pointers.size === 2)
        setZoom((pinch.scale * distance()) / pinch.distance);
      else if (scale > 1 && !multiTouch)
        stage.scrollBy(previous.x - event.clientX, previous.y - event.clientY);
    },
    { signal }
  );
  function endPointer(event: PointerEvent) {
    if (!pointers.delete(event.pointerId) || pointers.size) return;
    lastTouch = performance.now();
    const start = origin;
    origin = undefined;
    pinch = undefined;
    if (multiTouch || event.type === "pointercancel" || !start) {
      multiTouch = false;
      return;
    }
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (scale === 1 && y > 78 && y > Math.abs(x) * 1.25) dialog.close();
    else if (
      scale === 1 &&
      frames.length > 1 &&
      Math.abs(x) > 52 &&
      Math.abs(x) > Math.abs(y) * 1.25
    ) {
      render(current + (x < 0 ? 1 : -1));
    } else if (Math.hypot(x, y) < 12) {
      const next = {
        time: performance.now(),
        x: event.clientX,
        y: event.clientY,
      };
      if (
        previousTap &&
        next.time - previousTap.time < 320 &&
        Math.hypot(next.x - previousTap.x, next.y - previousTap.y) < 30
      ) {
        toggleZoom();
        previousTap = undefined;
      } else previousTap = next;
    }
  }
  stage.addEventListener("pointerup", endPointer, { signal });
  stage.addEventListener("pointercancel", endPointer, { signal });

  return { open };
}
