const railWidth = 12;
const minimumThumb = 28;
const clamp = (value: number, max: number) => Math.max(0, Math.min(max, value));

export function mountPixelScrollbar(area: HTMLElement, signal: AbortSignal) {
  const host = area.parentElement;
  if (!host || signal.aborted || area.hasAttribute("data-pixel-scroll-area"))
    return;

  if (getComputedStyle(host).position === "static")
    host.dataset.pixelScrollHost = "";
  area.dataset.pixelScrollArea = "";
  const rail = document.createElement("div");
  rail.className = "px-scroll-rail";
  rail.setAttribute("aria-hidden", "true");
  rail.hidden = true;
  const thumb = document.createElement("div");
  thumb.className = "px-scroll-thumb";
  rail.append(thumb);
  host.append(rail);

  const hadTabIndex = area.hasAttribute("tabindex");
  let frame = 0;
  let pointer: { id: number; offset: number } | undefined;
  let maxScroll = 0;
  let travel = 0;
  let thumbSize = 0;

  function update() {
    frame = 0;
    const height = area.clientHeight;
    maxScroll = area.scrollHeight - height;
    const overflow = getComputedStyle(area).overflowY;
    const visible =
      height > 0 && maxScroll > 0 && /^(auto|scroll)$/.test(overflow);
    rail.hidden = !visible;
    if (!hadTabIndex) {
      if (visible) area.tabIndex = 0;
      else area.removeAttribute("tabindex");
    }
    if (!visible) return;

    const innerHeight = Math.max(0, height - 4);
    thumbSize = clamp(
      Math.max(
        minimumThumb,
        Math.round((innerHeight * height) / area.scrollHeight)
      ),
      innerHeight
    );
    travel = innerHeight - thumbSize;
    rail.style.top = area.offsetTop + area.clientTop + 2 + "px";
    rail.style.left =
      area.offsetLeft +
      area.clientLeft +
      area.clientWidth -
      railWidth -
      2 +
      "px";
    rail.style.height = innerHeight + "px";
    thumb.style.height = thumbSize + "px";
    thumb.style.transform = `translateY(${Math.round((travel * clamp(area.scrollTop, maxScroll)) / maxScroll)}px)`;
  }

  const queue = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  const resize = new ResizeObserver(queue);
  const children = new Set<Element>();
  function watchChildren() {
    const next = new Set(area.children);
    for (const child of children) {
      if (!next.has(child)) {
        resize.unobserve(child);
        children.delete(child);
      }
    }
    for (const child of next) {
      if (!children.has(child)) {
        resize.observe(child);
        children.add(child);
      }
    }
    queue();
  }
  resize.observe(area);
  resize.observe(host);
  const content = new MutationObserver(watchChildren);
  content.observe(area, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  watchChildren();

  function position(event: PointerEvent) {
    const bounds = rail.getBoundingClientRect();
    return ((event.clientY - bounds.top) * rail.offsetHeight) / bounds.height;
  }
  function moveTo(y: number) {
    if (travel > 0) area.scrollTop = (clamp(y, travel) * maxScroll) / travel;
  }

  area.addEventListener("scroll", queue, { passive: true, signal });
  rail.addEventListener(
    "pointerdown",
    event => {
      if (!event.isPrimary || event.button !== 0 || !travel) return;
      event.preventDefault();
      const y = position(event);
      if (!thumb.contains(event.target as Node)) {
        moveTo(y - thumbSize / 2);
        return;
      }
      pointer = {
        id: event.pointerId,
        offset: y - (travel * clamp(area.scrollTop, maxScroll)) / maxScroll,
      };
      thumb.setPointerCapture(event.pointerId);
      thumb.dataset.dragging = "";
    },
    { signal }
  );
  thumb.addEventListener(
    "pointermove",
    event => {
      if (pointer?.id === event.pointerId)
        moveTo(position(event) - pointer.offset);
    },
    { signal }
  );
  thumb.addEventListener(
    "lostpointercapture",
    () => {
      pointer = undefined;
      delete thumb.dataset.dragging;
    },
    { signal }
  );
  rail.addEventListener(
    "wheel",
    event => {
      if (event.ctrlKey || !event.deltaY) return;
      event.preventDefault();
      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? area.clientHeight
            : 1;
      area.scrollTop += event.deltaY * unit;
    },
    { passive: false, signal }
  );

  signal.addEventListener(
    "abort",
    () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      content.disconnect();
      rail.remove();
      delete area.dataset.pixelScrollArea;
      if (!hadTabIndex) area.removeAttribute("tabindex");
      if (!host.querySelector(":scope > .px-scroll-rail"))
        delete host.dataset.pixelScrollHost;
    },
    { once: true }
  );
}
