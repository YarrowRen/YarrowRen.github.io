import type { CollectionEntry } from "astro:content";
import { slugifyStr } from "./slugify";
import postFilter from "./postFilter";

interface Tag {
  tag: string;
  tagName: string;
  count: number;
}

const getUniqueTags = (posts: CollectionEntry<"blog">[]) => {
  const tags = new Map<string, Tag>();
  for (const post of posts.filter(postFilter)) {
    const counted = new Set<string>();
    for (const tagName of post.data.tags) {
      const tag = slugifyStr(tagName);
      if (counted.has(tag)) continue;
      counted.add(tag);
      const entry = tags.get(tag);
      if (entry) entry.count++;
      else tags.set(tag, { tag, tagName, count: 1 });
    }
  }
  return [...tags.values()].sort((a, b) => a.tag.localeCompare(b.tag));
};

export default getUniqueTags;
