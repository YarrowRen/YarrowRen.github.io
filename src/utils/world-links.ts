export const worldPanels = [
  "bag",
  "gallery",
  "profile",
  "map",
  "book",
] as const;

export type WorldPanel = (typeof worldPanels)[number];

export interface WorldRequest {
  panel: WorldPanel;
  tag?: string;
  query?: string;
  focusSearch?: boolean;
  timeline?: boolean;
  album?: string;
}

export const worldOpenEvent = "yarrow:open-world-panel";

export function worldHref({
  panel,
  tag,
  query,
  focusSearch,
  timeline,
  album,
}: WorldRequest) {
  const params = new URLSearchParams({ panel });
  if (panel === "bag") {
    if (tag) params.set("tag", tag);
    if (query) params.set("q", query);
    if (focusSearch) params.set("focus", "search");
    if (timeline) params.set("view", "timeline");
  }
  if (panel === "gallery" && album) params.set("album", album);
  return "/?" + params;
}

export function readWorldRequest(
  params: URLSearchParams
): WorldRequest | undefined {
  const panel = worldPanels.find(name => name === params.get("panel"));
  if (panel === "bag")
    return {
      panel,
      tag: params.get("tag") || undefined,
      query: params.get("q") || undefined,
      focusSearch: params.get("focus") === "search",
      timeline: params.get("view") === "timeline",
    };
  if (panel === "gallery")
    return { panel, album: params.get("album") || undefined };
  if (panel) return { panel };
}

export function openWorldHere(href: string) {
  if (location.pathname !== "/") return false;
  const url = new URL(href, location.origin);
  if (url.origin !== location.origin || url.pathname !== "/") return false;
  const detail = readWorldRequest(url.searchParams);
  if (!detail)
    return !url.search && !url.hash && !location.search && !location.hash;
  return !document.dispatchEvent(
    new CustomEvent(worldOpenEvent, { detail, cancelable: true })
  );
}
