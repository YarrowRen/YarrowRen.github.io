import { icons } from "@/components/icons/registry";

function element<K extends keyof HTMLElementTagNameMap>(
  name: K,
  className: string
) {
  const node = document.createElement(name);
  node.className = className;
  return node;
}

export function initReadingCode(article: HTMLElement, signal: AbortSignal) {
  const resize = new ResizeObserver(entries => {
    for (const { target } of entries) {
      if (target instanceof HTMLElement) updateEdges(target);
    }
  });
  signal.addEventListener("abort", () => resize.disconnect(), { once: true });

  function updateEdges(pre: HTMLElement) {
    const frame = pre.parentElement;
    frame?.toggleAttribute("data-code-start", pre.scrollLeft > 1);
    frame?.toggleAttribute(
      "data-code-end",
      pre.scrollLeft + pre.clientWidth < pre.scrollWidth - 1
    );
  }

  for (const pre of article.querySelectorAll("pre")) {
    const code = pre.querySelector("code");
    if (!code) continue;

    const frame = element("div", "reading-code-frame");
    const bar = element("div", "reading-code-bar");
    const language = element("span", "numeric");
    language.textContent =
      pre.dataset.language ??
      code.className.match(/\blanguage-([\w+#-]+)/)?.[1] ??
      "text";
    const button = element("button", "reading-code-copy");
    button.type = "button";
    button.setAttribute("aria-label", "Copy code");

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.5");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", icons["copy-code"]);
    svg.append(path);
    const status = document.createElement("span");
    status.setAttribute("aria-live", "polite");
    status.textContent = "Copy";
    button.append(svg, status);
    bar.append(language, button);
    pre.before(frame);
    frame.append(bar, pre);
    pre.tabIndex = 0;
    resize.observe(pre);
    pre.addEventListener("scroll", () => updateEdges(pre), {
      signal,
      passive: true,
    });

    let feedback = 0;
    button.addEventListener(
      "click",
      async () => {
        clearTimeout(feedback);
        try {
          await navigator.clipboard.writeText(code.textContent ?? "");
          if (signal.aborted) return;
          path.setAttribute("d", icons["check-done"]);
          status.textContent = "Copied";
        } catch {
          if (signal.aborted) return;
          pre.focus({ preventScroll: true });
          const range = document.createRange();
          range.selectNodeContents(code);
          const selection = window.getSelection();
          selection?.removeAllRanges();
          selection?.addRange(range);
          status.textContent = "Selected";
        }
        feedback = window.setTimeout(() => {
          path.setAttribute("d", icons["copy-code"]);
          status.textContent = "Copy";
        }, 2400);
      },
      { signal }
    );
    signal.addEventListener("abort", () => clearTimeout(feedback), {
      once: true,
    });
  }

  for (const table of article.querySelectorAll("table")) {
    const viewport = element("div", "reading-table-scroll");
    viewport.tabIndex = 0;
    viewport.setAttribute("role", "region");
    viewport.setAttribute("aria-label", "Table");
    table.before(viewport);
    viewport.append(table);
  }
  for (const formula of article.querySelectorAll<HTMLElement>(".katex-display"))
    formula.tabIndex = 0;
}
