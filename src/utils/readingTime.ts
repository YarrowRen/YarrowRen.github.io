export interface ReadingTime {
  words: number;
  minutes: number;
}

const segmenter = new Intl.Segmenter("en", { granularity: "word" });
const eastAsianCharacters =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu;
const englishWordsPerMinute = 225;
const eastAsianCharactersPerMinute = 500;

function visibleMarkdown(markdown: string): string {
  const prose: string[] = [];
  let fence: string | undefined;

  for (const line of markdown.split(/\r?\n/)) {
    const marker = line.match(/^[ \t]*(?:>[ \t]*)*(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (
        marker &&
        marker[1][0] === fence[0] &&
        marker[1].length >= fence.length &&
        !marker[2].trim()
      ) {
        fence = undefined;
      }
      continue;
    }
    if (marker && (marker[1][0] === "~" || !marker[2].includes("`"))) {
      fence = marker[1];
      continue;
    }
    prose.push(line);
  }

  return prose
    .join("\n")
    .replace(/<!--[^]*?-->/g, " ")
    .replace(/<(style|script)\b[^>]*>[^]*?<\/\1\s*>/gi, " ")
    .replace(/<\/?[a-z][\w:-]*(?=[\s/>])(?:[^<>"']|"[^"]*"|'[^']*')*>/gi, " ")
    .replace(/\]\((?:[^()\n]|\([^()\n]*\))*\)/g, "]");
}

export function estimateReadingTime(markdown: string): ReadingTime {
  let eastAsian = 0;
  let words = 0;
  const otherText = visibleMarkdown(markdown)
    .normalize("NFC")
    .replace(eastAsianCharacters, () => {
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
