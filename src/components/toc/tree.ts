import type { MarkdownHeading } from "astro";

export interface TocHeading extends MarkdownHeading {
  children: TocHeading[];
}

export function buildTocTree(headings: MarkdownHeading[]): TocHeading[] {
  const roots: TocHeading[] = [];
  const ancestors: TocHeading[] = [];
  for (const heading of headings) {
    if (
      heading.depth < 2 ||
      heading.depth > 4 ||
      heading.slug === "table-of-contents"
    )
      continue;
    const entry = { ...heading, children: [] as TocHeading[] };
    while (
      ancestors.length &&
      ancestors[ancestors.length - 1].depth >= heading.depth
    ) {
      ancestors.pop();
    }
    const siblings = ancestors[ancestors.length - 1]?.children ?? roots;
    siblings.push(entry);
    ancestors.push(entry);
  }
  return roots;
}
