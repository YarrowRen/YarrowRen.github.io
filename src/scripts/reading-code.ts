import { icons } from "@/components/icons/registry";
import { copyTextToClipboard } from "./clipboard";

export function initReadingCode(article: HTMLElement, signal: AbortSignal) {
  const measured = new Set<HTMLElement>();
  const timers = new Map<HTMLButtonElement, number>();
  let frame = 0;

  function measure() {
    frame = 0;
    const edges = [...measured].map(pre => ({
      frame: pre.parentElement,
      start: pre.scrollLeft > 1,
      end: pre.scrollLeft + pre.clientWidth < pre.scrollWidth - 1,
    }));
    measured.clear();
    for (const edge of edges) {
      edge.frame?.toggleAttribute("data-code-start", edge.start);
      edge.frame?.toggleAttribute("data-code-end", edge.end);
    }
  }

  function queue(pre: HTMLElement) {
    measured.add(pre);
    if (!frame) frame = requestAnimationFrame(measure);
  }

  const resize = new ResizeObserver(entries => {
    for (const { target } of entries) queue(target as HTMLElement);
  });
  const nearby = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) resize.observe(target);
      else resize.unobserve(target);
    }
  }, { rootMargin: "160px" });
  for (const pre of article.querySelectorAll(".reading-code-frame > pre"))
    nearby.observe(pre);

  article.addEventListener("scroll", event => {
    const pre = event.target;
    if (pre instanceof HTMLElement && pre.matches(".reading-code-frame > pre"))
      queue(pre);
  }, { capture: true, passive: true, signal });

  article.addEventListener("click", async event => {
    const button = event.target instanceof Element
      ? event.target.closest<HTMLButtonElement>(".reading-code-copy")
      : null;
    if (!button) return;
    const code = button.closest(".reading-code-frame")?.querySelector("pre > code");
    const path = button.querySelector("path");
    const label = button.querySelector("span");
    const status = button.parentElement?.querySelector('[role="status"]');
    if (!code || !path || !label || !status) return;
    clearTimeout(timers.get(button));
    const copied = await copyTextToClipboard(code.textContent ?? "");
    if (signal.aborted) return;
    path.setAttribute("d", icons[copied ? "check-done" : "copy-code"]);
    label.textContent = copied ? "已复制" : "复制失败";
    status.textContent = label.textContent;
    timers.set(button, window.setTimeout(() => {
      path.setAttribute("d", icons["copy-code"]);
      label.textContent = "复制";
      status.textContent = "";
      timers.delete(button);
    }, 2400));
  }, { signal });

  signal.addEventListener("abort", () => {
    nearby.disconnect();
    resize.disconnect();
    cancelAnimationFrame(frame);
    for (const timer of timers.values()) clearTimeout(timer);
  }, { once: true });
}
