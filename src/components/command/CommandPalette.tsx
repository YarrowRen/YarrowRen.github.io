import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import { navigate } from "astro:transitions/client";
import { icons, type IconName } from "../icons/registry";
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
interface Pagefind {
  search(term: string): Promise<{
    results: Array<{
      data(): Promise<{
        url: string;
        excerpt: string;
        meta: { title?: string };
      }>;
    }>;
  }>;
}
type Action = "theme" | "companion" | "copy" | "zen";
type Item =
  | { title: string; href: string; group: string; parts?: ExcerptPart[] }
  | {
      title: string;
      action: Action;
      group: "Actions";
      keywords: string;
      icon: IconName;
    };

const actions: Item[] = [
  {
    title: "Switch theme",
    action: "theme",
    group: "Actions",
    keywords: "dark light appearance 主题",
    icon: "theme-moon",
  },
  {
    title: "Toggle Yarrow companion",
    action: "companion",
    group: "Actions",
    keywords: "avatar live2d desk pet 看板娘",
    icon: "companion-yarrow",
  },
  {
    title: "Zen focus mode",
    action: "zen",
    group: "Actions",
    keywords: "reading distraction reader 专注",
    icon: "zen-expand",
  },
  {
    title: "Copy current page link",
    action: "copy",
    group: "Actions",
    keywords: "share url clipboard 链接",
    icon: "copy-code",
  },
];
const indexPath = "/pagefind/pagefind.js";
let index: Promise<Pagefind> | undefined;

function getPagefind() {
  index ??= import(/* @vite-ignore */ indexPath).catch(error => {
    index = undefined;
    throw error;
  });
  return index;
}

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
          .map(result => ({ ...result, group: "Articles" }))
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
      if (!element || element.open || typeof element.showModal !== "function")
        return false;
      document.querySelector<HTMLDialogElement>(".nav-drawer[open]")?.close();
      setIsReading(!!document.querySelector("main[data-reading]"));
      setQuery("");
      setFound(undefined);
      setFailedQuery("");
      setActive(0);
      setStatus("");
      element.showModal();
      input.current?.focus();
      setOpen(true);
      return true;
    }
    function click(event: globalThis.MouseEvent) {
      const trigger = (event.target as Element).closest(
        "[data-command-trigger]"
      );
      if (
        !trigger ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      if (show()) {
        // Prevent the link before Astro's delegated router processes it.
        event.preventDefault();
      }
    }
    function keydown(event: globalThis.KeyboardEvent) {
      const key = event.key.toLowerCase();
      const target = event.target as HTMLElement | null;
      const editing =
        target?.isContentEditable || target?.closest("input, textarea, select");
      if (event.defaultPrevented || event.repeat || event.isComposing) return;
      const shortcut =
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        !event.shiftKey &&
        key === "k";
      const slash =
        !editing &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        key === "/";
      if (!shortcut && !slash) return;
      event.preventDefault();
      if (!show() && dialog.current?.open) input.current?.focus();
    }
    function bindPage() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      page.current = signal;
      const trigger = document.querySelector("[data-command-trigger]");
      trigger?.setAttribute("aria-haspopup", "dialog");
      trigger?.setAttribute("aria-controls", "command-palette");
      document.addEventListener("click", click, { signal, capture: true });
      document.addEventListener("keydown", keydown, { signal });
    }
    bindPage();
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
      if (item.group === "Articles")
        sessionStorage.setItem(
          "backUrl",
          `/search/?${new URLSearchParams({ q: term })}`
        );
      dialog.current?.close();
      void navigate(item.href);
      return;
    }
    if (item.action === "copy") {
      void navigator.clipboard?.writeText(location.href).then(
        () => setStatus("Link copied"),
        () => setStatus("Could not copy the link")
      );
      if (!navigator.clipboard) setStatus("Could not copy the link");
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
    } else {
      document.dispatchEvent(new Event("yarrow:toggle-companion"));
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
      className="command-palette"
      aria-labelledby="command-title"
      data-pagefind-ignore
      onClose={() => setOpen(false)}
      onPointerDown={event => {
        backdropPointer.current = event.currentTarget === event.target;
      }}
      onClick={event => {
        if (backdropPointer.current && event.currentTarget === event.target)
          dialog.current?.close();
      }}
    >
      <div className="command-frame">
        <div className="command-bar">
          <label htmlFor="command-query" id="command-title" className="sr-only">
            Search and commands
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
            placeholder="Search or jump to…"
            autoComplete="off"
            value={query}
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
              className="command-close"
              type="submit"
              aria-label="Close commands"
            >
              <Glyph name="close-cross" />
            </button>
          </form>
        </div>
        <div className="command-scroll">
          <ul
            id="command-results"
            role="listbox"
            aria-label="Search results and commands"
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
                  <Glyph name={"icon" in item ? item.icon : "arrow-up-right"} />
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
                ? "Searching articles…"
                : failedQuery && failedQuery === term
                  ? "Article search is unavailable."
                  : term && !items.length
                    ? "No matches."
                    : "")}
          </p>
        </div>
        <div className="command-footer">
          <span className="command-keys" aria-hidden="true">
            <kbd>↑</kbd>
            <kbd>↓</kbd> Select <kbd>↵</kbd> Open <kbd>Esc</kbd> Close
          </span>
          <a
            href={
              term ? `/search/?${new URLSearchParams({ q: term })}` : "/search/"
            }
            onClick={() => dialog.current?.close()}
          >
            Full search <Glyph name="arrow-up-right" />
          </a>
        </div>
      </div>
    </dialog>
  );
}
