import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import { navigate } from "astro:transitions/client";
import { icons, type IconName } from "../icons/registry";
import { copyTextToClipboard } from "@/scripts/clipboard";
import { getPagefind } from "@/utils/pagefind";
import { openWorldHere, worldHref } from "@/utils/world-links";
import { mountPixelScrollbar } from "@/scripts/pixel-scrollbar";
import type { Destination } from "./navigation";

interface ExcerptPart {
  text: string;
  match: boolean;
}
interface SearchResult {
  title: string;
  href: string;
  parts: ExcerptPart[];
}
type Action = "theme" | "copy" | "zen";
type Item =
  | { title: string; href: string; group: string; parts?: ExcerptPart[] }
  | {
      title: string;
      action: Action;
      group: "操作";
      keywords: string;
      icon: IconName;
    };

const actions: Item[] = [
  {
    title: "切换浅色或深色主题",
    action: "theme",
    group: "操作",
    keywords: "dark light appearance 主题",
    icon: "theme-moon",
  },
  {
    title: "切换专注阅读模式",
    action: "zen",
    group: "操作",
    keywords: "reading distraction reader 专注",
    icon: "zen-expand",
  },
  {
    title: "复制当前页链接",
    action: "copy",
    group: "操作",
    keywords: "share url clipboard 链接",
    icon: "copy-code",
  },
];
function readExcerpt(html: string) {
  const document = new DOMParser().parseFromString(html, "text/html");
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const parts: ExcerptPart[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    parts.push({
      text: node.textContent || "",
      match: !!node.parentElement?.closest("mark"),
    });
  }
  return parts;
}

function Glyph({ name }: { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name]} />
    </svg>
  );
}

export default function CommandPalette({
  destinations,
}: {
  destinations: Destination[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const scrollArea = useRef<HTMLDivElement>(null);
  const page = useRef<AbortSignal | null>(null);
  const backdropPointer = useRef(false);
  const [open, setOpen] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [found, setFound] = useState<{
    query: string;
    results: SearchResult[];
  }>();
  const [failedQuery, setFailedQuery] = useState("");
  const [status, setStatus] = useState("");
  const term = query.trim();
  const normalized = term.toLocaleLowerCase();
  const shortcuts: Item[] = destinations
    .filter(
      place =>
        !term ||
        `${place.title} ${place.keywords || ""}`
          .toLocaleLowerCase()
          .includes(normalized)
    )
    .slice(0, term ? 5 : 7)
    .map(place => ({
      title: place.title,
      href: place.href,
      group: place.section,
    }));
  const matches: Item[] =
    found?.query === term
      ? found.results
          .filter(
            result =>
              !shortcuts.some(
                item => "href" in item && item.href === result.href
              )
          )
          .map(result => ({ ...result, group: "文章" }))
      : [];
  const items = [
    ...shortcuts,
    ...actions.filter(
      item =>
        "keywords" in item &&
        (item.action !== "zen" || isReading) &&
        `${item.title} ${item.keywords}`
          .toLocaleLowerCase()
          .includes(normalized)
    ),
    ...matches,
  ];
  const selected = Math.min(active, items.length - 1);
  const looking = !!term && found?.query !== term && failedQuery !== term;

  useEffect(() => {
    const lifecycle = new AbortController();
    let controller: AbortController | undefined;
    function show() {
      const element = dialog.current;
      if (
        !element || element.open || typeof element.showModal !== "function" ||
        document.querySelector("[data-pixel-world][inert]")
      )
        return false;
      document
        .querySelector<HTMLDialogElement>("[data-pixel-window][open]")
        ?.close();
      setIsReading(!!document.querySelector("main[data-reading]"));
      setQuery("");
      setFound(undefined);
      setFailedQuery("");
      setActive(0);
      setStatus("");
      element.showModal();
      if (input.current) {
        input.current.value = "";
        input.current.focus();
      }
      setOpen(true);
      return true;
    }
    function bindPage() {
      if (controller && !controller.signal.aborted) return;
      controller = new AbortController();
      const { signal } = controller;
      page.current = signal;
      document.addEventListener(
        "yarrow:open-command",
        () => {
          if (!show() && dialog.current?.open) input.current?.focus();
        },
        { signal }
      );
    }
    bindPage();
    document.dispatchEvent(new Event("yarrow:command-ready"));
    document.addEventListener("astro:page-load", bindPage, {
      signal: lifecycle.signal,
    });
    document.addEventListener(
      "astro:before-swap",
      () => {
        dialog.current?.close();
        setOpen(false);
        controller?.abort();
      },
      { signal: lifecycle.signal }
    );
    return () => {
      controller?.abort();
      lifecycle.abort();
    };
  }, []);

  useEffect(() => {
    if (!open || !scrollArea.current) return;
    const controller = new AbortController();
    mountPixelScrollbar(scrollArea.current, controller.signal);
    return () => controller.abort();
  }, [open]);

  useEffect(() => {
    if (!open || !term) return;
    const controller = new AbortController();
    const pageSignal = page.current;
    const abort = () => controller.abort();
    pageSignal?.addEventListener("abort", abort, { once: true });
    const timer = window.setTimeout(async () => {
      if (controller.signal.aborted) return;
      try {
        const result = await (await getPagefind()).search(term);
        if (controller.signal.aborted) return;
        const results = await Promise.all(
          result.results.slice(0, 7).map(async result => {
            const data = await result.data();
            const url = new URL(data.url, location.origin);
            return {
              title: data.meta.title || url.pathname,
              href: url.pathname + url.search + url.hash,
              parts: readExcerpt(data.excerpt),
            };
          })
        );
        if (!controller.signal.aborted) setFound({ query: term, results });
      } catch {
        if (!controller.signal.aborted) setFailedQuery(term);
      }
    }, 160);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
      pageSignal?.removeEventListener("abort", abort);
    };
  }, [open, term]);

  function run(item: Item | undefined, origin?: MouseEvent | KeyboardEvent) {
    if (!item) return;
    if ("href" in item) {
      dialog.current?.close();
      if (!openWorldHere(item.href)) void navigate(item.href);
      return;
    }
    if (item.action === "copy") {
      void copyTextToClipboard(location.href).then(copied =>
        setStatus(copied ? "链接已复制" : "链接复制失败")
      );
      return;
    }
    dialog.current?.close();
    if (item.action === "theme") {
      document.dispatchEvent(
        new CustomEvent("yarrow:toggle-theme", {
          detail:
            origin && "clientX" in origin && origin.detail
              ? { x: origin.clientX, y: origin.clientY }
              : undefined,
        })
      );
    } else if (item.action === "zen") {
      document.dispatchEvent(new Event("yarrow:toggle-zen"));
    }
  }

  function onListKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      run(items[selected], event);
    } else if (["ArrowDown", "ArrowUp"].includes(event.key) && items.length) {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      const position = (selected + step + items.length) % items.length;
      setActive(position);
      document
        .getElementById(`command-option-${position}`)
        ?.scrollIntoView({ block: "nearest" });
    }
  }

  return (
    <dialog
      ref={dialog}
      id="command-palette"
      className="px-window command-palette"
      aria-labelledby="command-title"
      data-pagefind-ignore
      onClose={event => {
        // A queued native close event can arrive after a shortcut reopens it.
        if (!event.currentTarget.open) setOpen(false);
      }}
      onPointerDown={event => {
        backdropPointer.current = event.currentTarget === event.target;
      }}
      onClick={event => {
        if (backdropPointer.current && event.currentTarget === event.target)
          dialog.current?.close();
      }}
    >
      <div className="command-frame px-frame">
        <div className="command-bar">
          <label htmlFor="command-query" id="command-title" className="sr-only">
            搜索与快捷操作
          </label>
          <Glyph name="cmd-search" />
          <input
            id="command-query"
            ref={input}
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-controls="command-results"
            aria-expanded={open && items.length > 0}
            aria-activedescendant={
              open && selected >= 0 ? `command-option-${selected}` : undefined
            }
            placeholder="搜索文章或打开面板…"
            autoComplete="off"
            onChange={event => {
              setQuery(event.target.value);
              setActive(0);
              setStatus("");
              setFailedQuery("");
            }}
            onKeyDown={onListKey}
          />
          <form method="dialog">
            <button
              className="px-button command-close"
              type="submit"
              aria-label="关闭面板"
            >
              <Glyph name="close-cross" />
            </button>
          </form>
        </div>
        <div className="command-results-frame">
          <div className="command-scroll" ref={scrollArea} tabIndex={-1}>
            <ul
              id="command-results"
              role="listbox"
              aria-label="搜索结果和快捷操作"
            >
              {items.map((item, index) => (
                <li
                  key={"href" in item ? item.href : item.action}
                  id={`command-option-${index}`}
                  role="option"
                  aria-label={`${item.title}, ${item.group}`}
                  aria-selected={selected === index}
                  className="command-option"
                  onMouseMove={() => setActive(index)}
                  onMouseDown={event => event.preventDefault()}
                  onClick={event => run(item, event)}
                >
                  <span className="command-option-icon">
                    <Glyph
                      name={"icon" in item ? item.icon : "arrow-up-right"}
                    />
                  </span>
                  <span className="command-option-copy">
                    <span className="command-option-title">{item.title}</span>
                    {"parts" in item && item.parts?.length ? (
                      <span className="command-excerpt">
                        {item.parts.map((part, n) =>
                          part.match ? (
                            <mark key={n}>{part.text}</mark>
                          ) : (
                            part.text
                          )
                        )}
                      </span>
                    ) : null}
                  </span>
                  <span className="command-group">{item.group}</span>
                </li>
              ))}
            </ul>
            <p className="command-status" role="status">
              {status ||
                (looking
                  ? "正在搜索文章…"
                  : failedQuery && failedQuery === term
                    ? "暂时无法搜索文章。"
                    : term && !items.length
                      ? "没有匹配结果。"
                      : "")}
            </p>
          </div>
        </div>
        <div className="command-footer">
          <span className="command-keys" aria-hidden="true">
            <kbd>↑</kbd>
            <kbd>↓</kbd> 选择 <kbd>↵</kbd> 打开 <kbd>Esc</kbd> 关闭
          </span>
          <button
            className="px-button"
            data-variant="blue"
            type="button"
            onClick={() => {
              const href = worldHref({
                panel: "bag",
                query: input.current?.value.trim(),
                focusSearch: true,
              });
              dialog.current?.close();
              if (!openWorldHere(href)) void navigate(href);
            }}
          >
            在背包中搜索 <Glyph name="arrow-up-right" />
          </button>
        </div>
      </div>
    </dialog>
  );
}
