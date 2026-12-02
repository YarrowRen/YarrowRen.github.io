import { mountPixelScrollbar } from "./pixel-scrollbar";
import { backpackCategories, type BackpackPost } from "@/utils/backpack-index";
import { getPagefind } from "@/utils/pagefind";
import { slugifyStr } from "@/utils/slugify";
import type { WorldRequest } from "@/utils/world-links";
import "@/styles/pixel-backpack.css";

let index: Promise<BackpackPost[]> | undefined;

function loadIndex() {
  index ??= fetch("/posts-index.json")
    .then(response => {
      if (!response.ok) throw new Error("文章索引加载失败");
      return response.json() as Promise<BackpackPost[]>;
    })
    .catch(error => {
      index = undefined;
      throw error;
    });
  return index;
}

const allFilters = [
  { id: "all", label: "全部文章", short: "全部", icon: "scroll" },
  { id: "featured", label: "精选推荐", short: "精选", icon: "book" },
  ...Object.entries(backpackCategories).map(([id, details]) => ({
    id,
    ...details,
    icon:
      id === "llm" ? "equip-llm" : id === "mas" ? "equip-mas" : "equip-train",
  })),
  { id: "timeline", label: "归档时光", short: "时间线", icon: "backpack" },
];

function node<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function icon(name: string) {
  const image = node("img", "px-icon px-icon-img");
  image.src = "/pixel-journey/ui/" + name + ".png";
  image.width = image.height = 48;
  image.alt = "";
  image.decoding = "async";
  image.draggable = false;
  return image;
}

function filterButton(
  id: string,
  label: string,
  short = label,
  glyph?: string
) {
  const button = node("button", "px-button px-bag-filter");
  button.type = "button";
  button.dataset.bagFilter = id;
  button.setAttribute("aria-pressed", String(id === "all"));
  if (glyph) button.append(icon(glyph));
  button.append(node("span", "px-bag-filter-label", label));
  button.append(node("span", "px-bag-filter-short", short));
  return button;
}

export function mountBackpack(dialog: HTMLDialogElement, signal: AbortSignal) {
  const host = dialog.querySelector<HTMLElement>("[data-bag-host]")!;
  const loading =
    host.querySelector<HTMLElement>("[data-bag-loading]") ?? node("p");
  loading.dataset.bagLoading = "";
  loading.setAttribute("role", "status");
  let pending: WorldRequest | undefined;
  let configure: ((request: WorldRequest) => void) | undefined;
  const open = () => {
    if (signal.aborted) return;
    host.setAttribute("aria-busy", "true");
    loading.textContent = "正在打开文章手账…";
    host.replaceChildren(loading);
    void loadIndex()
      .then(posts => {
        if (signal.aborted) return;
        configure = renderBackpack(host, posts, signal);
        if (pending) configure(pending);
        pending = undefined;
        host.setAttribute("aria-busy", "false");
      })
      .catch(() => {
        if (signal.aborted) return;
        host.setAttribute("aria-busy", "false");
        const retry = node("button", "px-button", "重新加载");
        retry.type = "button";
        retry.addEventListener("click", open, { once: true, signal });
        loading.replaceChildren(
          document.createTextNode("文章索引暂时无法读取。"),
          retry
        );
      });
  };
  open();
  return (request: WorldRequest) => {
    if (configure) configure(request);
    else pending = request;
  };
}

function renderBackpack(
  host: HTMLElement,
  posts: BackpackPost[],
  signal: AbortSignal
) {
  const pocket = matchMedia("(max-width: 767px)");
  const collator = new Intl.Collator("zh-CN");
  const tagCounts = new Map<string, number>();
  for (const { tags } of posts) {
    for (const tag of new Set(tags))
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  }
  const popular = [...tagCounts]
    .sort(
      ([tagA, countA], [tagB, countB]) =>
        countB - countA || collator.compare(tagA, tagB)
    )
    .slice(0, 7);

  host.innerHTML = `
    <div class="px-bag-layout">
      <div class="px-bag-sidebar">
        <label class="px-bag-search px-button">
          <span class="sr-only">搜索文章</span>
          <input data-bag-query type="search" autocomplete="off" spellcheck="false">
        </label>
        <div class="px-bag-filter-rail">
          <nav class="px-bag-filters" aria-label="文章筛选"></nav>
        </div>
      </div>
      <div class="px-bag-results">
        <h3 class="px-bag-results-title" data-bag-result-heading>文章列表 <span data-bag-count></span></h3>
        <p class="sr-only" data-bag-status role="status"></p>
        <p class="px-bag-empty" data-bag-empty hidden>未找到相符的文章。试试其他关键词或筛选。</p>
        <ul class="px-bag-list" role="list" aria-labelledby="world-bag-title" data-bag-list></ul>
        <nav class="px-bag-pagination" aria-label="文章分页">
          <button type="button" class="px-button" data-bag-prev aria-disabled="true">‹ 上一页</button>
          <span class="px-bag-page" data-bag-page>第 1 / 1 页</span>
          <button type="button" class="px-button" data-bag-next aria-disabled="true">下一页 ›</button>
        </nav>
      </div>
      <div class="px-bag-preview px-frame" role="region" aria-label="典籍预览" data-bag-preview></div>
    </div>`;
  const query = host.querySelector<HTMLInputElement>("[data-bag-query]")!;
  query.placeholder = "搜索 " + posts.length + " 篇文章…";
  host.querySelector(".px-bag-search")!.prepend(icon("search"));
  const filters = host.querySelector<HTMLElement>(".px-bag-filters")!;
  const tagsTitle = node("span", "px-bag-tags-label", "热门标签");
  const tags = node("div", "px-bag-tags");
  for (const filter of allFilters)
    filters.append(
      filterButton(filter.id, filter.label, filter.short, filter.icon)
    );
  const topicButtons = new Map<string, HTMLButtonElement>();
  for (const [tag] of popular) {
    const button = filterButton("tag:" + tag, tag);
    topicButtons.set(tag, button);
    tags.append(button);
  }
  let linkedTopic: HTMLButtonElement | undefined;
  filters.append(tagsTitle, tags);

  const list = host.querySelector<HTMLUListElement>("[data-bag-list]")!;
  const preview = host.querySelector<HTMLElement>("[data-bag-preview]")!;
  const previewContents = node("div", "px-bag-preview-content");
  const readLink = node("a", "px-button px-bag-read", "展开全文阅读 ↗");
  readLink.dataset.variant = "blue";
  preview.append(previewContents, readLink);
  for (const area of [
    host.querySelector<HTMLElement>(".px-bag-sidebar")!,
    list,
    previewContents,
  ])
    mountPixelScrollbar(area, signal);

  const filterRail = filters.parentElement!;
  const updateFilterHints = () => {
    filterRail.toggleAttribute("data-more-left", filters.scrollLeft > 1);
    filterRail.toggleAttribute(
      "data-more-right",
      filters.scrollLeft + filters.clientWidth < filters.scrollWidth - 1
    );
  };
  filters.addEventListener("scroll", updateFilterHints, {
    passive: true,
    signal,
  });
  const filterResize = new ResizeObserver(updateFilterHints);
  filterResize.observe(filters);
  filterResize.observe(tags);
  signal.addEventListener("abort", () => filterResize.disconnect(), {
    once: true,
  });

  const pager = host.querySelector<HTMLElement>(".px-bag-pagination")!;
  const previous = host.querySelector<HTMLButtonElement>("[data-bag-prev]")!;
  const next = host.querySelector<HTMLButtonElement>("[data-bag-next]")!;
  const pageLabel = host.querySelector<HTMLElement>("[data-bag-page]")!;
  const count = host.querySelector<HTMLElement>("[data-bag-count]")!;
  const status = host.querySelector<HTMLElement>("[data-bag-status]")!;
  const empty = host.querySelector<HTMLElement>("[data-bag-empty]")!;
  const matches = posts.map(post => ({
    post,
    searchable: [
      post.title,
      post.summary,
      post.slug,
      ...post.tags,
      ...post.outline.map(item => item.text),
    ]
      .join(" ")
      .toLocaleLowerCase(),
  }));
  const positions = new Map<string, number>();
  const pageSize = () => (pocket.matches ? 6 : 8);
  const pageCount = () => Math.max(1, Math.ceil(results.length / pageSize()));
  let page = 0;
  let pagePosts: BackpackPost[] = [];
  let filter = "all";
  let term = "";
  let results: BackpackPost[] = [];
  let links: HTMLAnchorElement[] = [];
  let searchId = 0;
  let timer = 0;

  function drawPreview(post?: BackpackPost) {
    previewContents.replaceChildren();
    previewContents.scrollTop = 0;
    if (!post) return;
    const header = node("div", "px-bag-preview-title");
    header.append(icon("scroll"), node("h3", undefined, post.title));
    const meta = node(
      "p",
      "px-bag-preview-meta",
      post.date + " · " + post.minutes + " 分钟"
    );
    const labels = node("div", "px-bag-preview-tags");
    for (const tag of post.tags)
      labels.append(node("span", "px-bag-label", tag));
    previewContents.append(
      header,
      meta,
      labels,
      node("p", "px-bag-summary", post.summary)
    );
    if (post.outline.length) {
      const outline = node("ol", "px-bag-outline");
      for (const item of post.outline)
        outline.append(
          node(
            "li",
            undefined,
            item.text.replace(/^\d+(?:\.\d+)*[.、)]\s*/, "")
          )
        );
      previewContents.append(
        node("h4", "px-bag-outline-label", "目录"),
        outline
      );
    }
    readLink.href = post.url;
  }

  function select(row: number, focus = false) {
    const post = pagePosts[row];
    if (!post) return;
    const before = links.find(link => link.hasAttribute("aria-current"));
    before?.removeAttribute("aria-current");
    if (before && !pocket.matches) before.tabIndex = -1;
    const link = links[row];
    link.setAttribute("aria-current", "true");
    link.tabIndex = 0;
    drawPreview(post);
    if (focus) link.focus();
  }

  function inFilter(post: BackpackPost) {
    if (filter === "all" || filter === "timeline") return true;
    if (filter === "featured") return post.featured;
    if (filter.startsWith("tag:")) return post.tags.includes(filter.slice(4));
    return post.categories.some(category => category === filter);
  }

  function refreshResults() {
    results = matches
      .filter(
        ({ post, searchable }) =>
          inFilter(post) &&
          (!term ||
            positions.has(post.url) ||
            term.split(/\s+/).every(word => searchable.includes(word)))
      )
      .map(({ post }) => post);
    if (filter === "timeline")
      results.sort((a, b) => b.date.localeCompare(a.date));
    else if (positions.size)
      results.sort(
        (a, b) =>
          (positions.get(a.url) ?? posts.length) -
          (positions.get(b.url) ?? posts.length)
      );
    page = 0;
    drawPage();
  }

  function drawPage(row = 0) {
    const restoreFocus = list.contains(document.activeElement);
    pagePosts = results.slice(page * pageSize(), (page + 1) * pageSize());
    const rows = document.createDocumentFragment();
    let lastYear = "";
    links = pagePosts.map((post, i) => {
      const year = post.date.slice(0, 4);
      if (filter === "timeline" && year !== lastYear) {
        rows.append(node("li", "px-bag-year", year));
        lastYear = year;
      }
      const row = node("li", "px-bag-entry");
      const link = node("a", "px-bag-row");
      link.href = post.url;
      link.dataset.bagRow = String(i);
      link.tabIndex = pocket.matches ? 0 : -1;
      const details = node("span", "px-bag-row-details");
      const meta = node(
        "span",
        "px-bag-row-meta",
        post.date + " · " + post.minutes + " 分钟"
      );
      const chips = node("span", "px-bag-row-chips");
      for (const tag of post.tags.slice(0, 3))
        chips.append(node("span", "px-bag-label", tag));
      details.append(
        node("strong", "px-bag-row-title", post.title),
        node("span", "px-bag-row-summary", post.summary),
        meta,
        chips
      );
      link.append(
        icon("scroll"),
        details,
        node("span", "px-bag-row-arrow", "→")
      );
      row.append(link);
      rows.append(row);
      return link;
    });
    list.replaceChildren(rows);
    list.scrollTop = 0;
    const pages = pageCount();
    const label = `第 ${page + 1} / ${pages} 页`;
    pageLabel.textContent = label;
    previous.setAttribute("aria-disabled", String(page === 0));
    next.setAttribute("aria-disabled", String(page === pages - 1));
    count.textContent = "· " + results.length + " 篇";
    status.textContent = `${label}，本页 ${pagePosts.length} 篇，共 ${results.length} 篇文章`;
    empty.hidden = results.length > 0;
    preview.hidden = !results.length;
    if (links.length) select(row, restoreFocus);
    else if (restoreFocus) query.focus({ preventScroll: true });
  }

  function turnPage(step: number, edge: "first" | "last" = "first") {
    const target = page + step;
    if (target < 0 || target >= pageCount()) return;
    page = target;
    const length = Math.min(pageSize(), results.length - page * pageSize());
    drawPage(edge === "last" ? length - 1 : 0);
  }

  previous.addEventListener("click", () => turnPage(-1), { signal });
  next.addEventListener("click", () => turnPage(1), { signal });

  function pageKey(event: KeyboardEvent) {
    if (event.key !== "PageUp" && event.key !== "PageDown") return false;
    event.preventDefault();
    turnPage(event.key === "PageUp" ? -1 : 1);
    return true;
  }
  pager.addEventListener("keydown", pageKey, { signal });

  function search() {
    window.clearTimeout(timer);
    const id = ++searchId;
    term = query.value.trim().toLocaleLowerCase();
    positions.clear();
    refreshResults();
    if (!term) return;
    timer = window.setTimeout(async () => {
      try {
        const pagefind = await getPagefind();
        if (id !== searchId || signal.aborted) return;
        const { results } = await pagefind.search(term);
        for (let i = 0; i < results.length; i += 18) {
          if (id !== searchId || signal.aborted) return;
          const hits = await Promise.allSettled(
            results.slice(i, i + 18).map(hit => hit.data())
          );
          if (id !== searchId || signal.aborted) return;
          hits.forEach((hit, position) => {
            if (hit.status === "rejected") return;
            const url = new URL(hit.value.url, location.origin);
            if (url.origin === location.origin)
              positions.set(
                decodeURI(url.pathname).replace(/\/?$/, "/"),
                i + position
              );
          });
        }
        if (positions.size) refreshResults();
      } catch {
        // The static index already provides immediate search and remains usable offline.
      }
    }, 240);
  }

  query.addEventListener(
    "input",
    event => {
      if (!(event as InputEvent).isComposing) search();
    },
    { signal }
  );
  query.addEventListener("compositionend", search, { signal });
  function selectFilter(id: string) {
    filter = id;
    for (const button of filters.querySelectorAll<HTMLButtonElement>(
      "[data-bag-filter]"
    ))
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.bagFilter === id)
      );
  }

  filters.addEventListener(
    "click",
    event => {
      if (!(event.target instanceof Element)) return;
      const button =
        event.target.closest<HTMLButtonElement>("[data-bag-filter]");
      if (!button) return;
      selectFilter(button.dataset.bagFilter!);
      refreshResults();
    },
    { signal }
  );
  list.addEventListener(
    "click",
    event => {
      const link =
        event.target instanceof Element &&
        event.target.closest<HTMLAnchorElement>("[data-bag-row]");
      if (
        pocket.matches ||
        !link ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey ||
        event.button
      )
        return;
      event.preventDefault();
      select(Number(link.dataset.bagRow), true);
    },
    { signal }
  );
  list.addEventListener(
    "keydown",
    event => {
      if (pageKey(event)) return;
      if (
        !(event.target instanceof HTMLAnchorElement) ||
        !event.target.hasAttribute("data-bag-row")
      )
        return;
      const row = Number(event.target.dataset.bagRow);
      const shortcuts: Record<string, number | undefined> = {
        ArrowUp: row - 1,
        ArrowDown: row + 1,
        Home: 0,
        End: pagePosts.length - 1,
      };
      const target = shortcuts[event.key];
      if (target === undefined) return;
      event.preventDefault();
      if (target < 0 && page > 0) turnPage(-1, "last");
      else if (target >= links.length && page + 1 < pageCount()) turnPage(1);
      else select(Math.min(links.length - 1, Math.max(0, target)), true);
    },
    { signal }
  );
  query.addEventListener(
    "keydown",
    event => {
      if (event.key !== "ArrowDown" || !links.length) return;
      event.preventDefault();
      select(0, true);
    },
    { signal }
  );
  pocket.addEventListener("change", () => refreshResults(), { signal });
  signal.addEventListener("abort", () => window.clearTimeout(timer), {
    once: true,
  });
  refreshResults();
  return ({ tag, query: text, timeline, focusSearch }: WorldRequest) => {
    let choice = timeline ? "timeline" : "all";
    linkedTopic?.remove();
    linkedTopic = undefined;
    if (tag) {
      const normalized = slugifyStr(tag);
      const topic = tagCounts.has(tag)
        ? tag
        : ([...tagCounts.keys()].find(
            name => slugifyStr(name) === normalized
          ) ?? tag);
      choice = "tag:" + topic;
      if (!topicButtons.has(topic)) {
        linkedTopic = filterButton(choice, topic);
        tags.prepend(linkedTopic);
      }
    }
    selectFilter(choice);
    query.value = text ?? "";
    search();
    if (pocket.matches && tag)
      filters
        .querySelector('[aria-pressed="true"]')
        ?.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (focusSearch && query.getClientRects().length)
      query.focus({ preventScroll: true });
  };
}
