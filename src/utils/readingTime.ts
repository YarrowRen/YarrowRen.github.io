import type { RemarkPlugin } from "@astrojs/markdown-remark";

interface ContentNode {
  type: string;
  value?: string;
  name?: string | null;
  children?: ContentNode[];
}

export interface ReadingTime {
  words: number;
  minutes: number;
}

const segmenter = new Intl.Segmenter("en", { granularity: "word" });
const eastAsianCharacters =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu;
const englishWordsPerMinute = 225;
const eastAsianCharactersPerMinute = 500;

export function estimateReadingTime(text: string): ReadingTime {
  let eastAsian = 0;
  let words = 0;
  const otherText = text.normalize("NFC").replace(eastAsianCharacters, () => {
    eastAsian++;
    return " ";
  });
  for (const segment of segmenter.segment(otherText)) {
    if (segment.isWordLike) words++;
  }
  return {
    words: words + eastAsian,
    minutes: Math.max(
      1,
      Math.ceil(
        words / englishWordsPerMinute + eastAsian / eastAsianCharactersPerMinute
      )
    ),
  };
}

export const remarkReadingTime: RemarkPlugin<[]> = () => (tree, file) => {
  const parts: string[] = [];
  function collect(node: ContentNode) {
    if (node.name === "style" || node.name === "script") return;
    if (node.type === "text" || node.type === "inlineCode") {
      parts.push(node.value ?? "");
    }
    node.children?.forEach(collect);
  }
  collect(tree);
  const astro = file.data.astro as
    | { frontmatter: Record<string, unknown> }
    | undefined;
  if (astro)
    astro.frontmatter.readingTime = estimateReadingTime(parts.join(" "));
};
