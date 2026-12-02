import { getCollection, render } from "astro:content";
import { SITE } from "@/config";
import { buildTocTree } from "@/components/toc/tree";
import type { BackpackCategory, BackpackPost } from "@/utils/backpack-index";
import { getPath } from "@/utils/getPath";
import getSortedPosts from "@/utils/getSortedPosts";
import { estimateReadingTime } from "@/utils/readingTime";

const starterPicks = new Set([
  "claude-code-memory",
  "claude-code-kairos",
  "claude-code-autodream",
  "wechat-ilink-llm-bridge-guide",
  "jlpt-n5",
  "jp-manga-guide",
]);

const formatDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: SITE.timezone,
});

export async function GET() {
  const posts = getSortedPosts(await getCollection("blog"));
  const hasFeatured = posts.some(({ data }) => data.featured);
  const index = await Promise.all(
    posts.map(async (post): Promise<BackpackPost> => {
      const { data } = post;
      const { headings } = await render(post);
      const sections = buildTocTree(headings);
      const outline =
        sections.length === 1
          ? [sections[0], ...sections[0].children]
          : sections;
      const slug = getPath(post.id, post.filePath, false).replace(/^\//, "");
      const subjects = data.tags.join(" ");
      const categories: BackpackCategory[] = [];
      if (
        /LLM|Claude Code|Agent|Dify|OpenClaw|Kairos|模型|提示词/i.test(subjects)
      )
        categories.push("llm");
      if (
        slug.startsWith("master-posts/") ||
        /训练|CUDA|PyTorch/i.test(subjects)
      )
        categories.push("training");
      if (/Agent|OpenClaw|Kairos|多智能体/i.test(subjects))
        categories.push("mas");
      return {
        title: data.title,
        slug,
        url: "/posts/" + slug + "/",
        date: formatDate.format(data.pubDatetime),
        minutes: estimateReadingTime(post.body ?? "").minutes,
        tags: data.tags,
        categories,
        featured: hasFeatured ? data.featured === true : starterPicks.has(slug),
        summary: data.description.trim(),
        outline: outline.slice(0, 5).map(({ text, slug }) => ({ text, slug })),
      };
    })
  );
  return Response.json(index);
}
