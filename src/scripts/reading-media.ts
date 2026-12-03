// Native HTML and MDX elements can reach the reader without passing through the
// Markdown transform. Upgrade just those elements as they approach the viewport.
export function initReadingMedia(article: HTMLElement, signal: AbortSignal) {
  function prepare(media: Element) {
    if (media instanceof HTMLTableElement) {
      const scroller = document.createElement("div");
      scroller.className = "reading-table-scroll";
      scroller.tabIndex = 0;
      scroller.setAttribute("role", "region");
      scroller.setAttribute("aria-label", "表格");
      media.before(scroller);
      scroller.append(media);
      return;
    }
    const image = media instanceof HTMLImageElement ? media : media.querySelector("img");
    if (!image) return;
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "reading-image-trigger";
    trigger.dataset.exhibitionOpen = "";
    trigger.dataset.exhibitionFrame = "";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-label", image.alt ? "放大图片 · " + image.alt : "放大图片");
    media.before(trigger);
    trigger.append(media);
  }

  const nearby = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      nearby.unobserve(target);
      prepare(target);
    }
  }, { rootMargin: "200px" });
  for (const table of article.querySelectorAll("table"))
    if (!table.closest(".reading-table-scroll")) nearby.observe(table);
  for (const image of article.querySelectorAll("img"))
    if (!image.closest("a, button")) nearby.observe(image.closest("picture") ?? image);
  signal.addEventListener("abort", () => nearby.disconnect(), { once: true });
}
