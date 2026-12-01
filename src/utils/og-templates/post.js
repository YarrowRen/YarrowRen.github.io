import { SITE } from "@/config";
import { YARROW_MARK } from "@/components/icons/registry";

const paper = "#f8f7f3";
const ink = "#181c22";
const secondary = "#525864";
const hairline = "#e0ddd5";
const cobalt = "#2147b0";
const amber = "#c78b1e";

const words = new Intl.Segmenter("en", { granularity: "word" });
const characters = new Intl.Segmenter("en", { granularity: "grapheme" });
const closingPunctuation = /^[,.;:!?%…，、。！？：；）》」』】”’]$/u;
const sans = "Plus Jakarta Sans, Noto Sans CJK SC, WenQuanYi Zen Hei, DejaVu Sans, sans-serif";
const mono = "IBM Plex Mono, DejaVu Sans Mono, monospace";

const xml = value =>
  String(value).replace(
    /[&<>"']/g,
    character =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[character]
  );

function units(text) {
  let length = 0;
  for (const { segment } of characters.segment(text)) {
    if (/^\s$/.test(segment)) length += 0.35;
    else if (/^[a-z0-9.,:!?()[\]{}-]$/i.test(segment))
      length += /[MWmw@]/.test(segment) ? 1.1 : 0.76;
    else length++;
  }
  return length;
}

function wrapTitle(title, limit) {
  const lines = [];
  let line = "";
  for (const { segment } of words.segment(title)) {
    const pieces =
      units(segment) <= limit
        ? [segment]
        : [...characters.segment(segment)].map(part => part.segment);
    for (const piece of pieces) {
      if (
        line &&
        units(line + piece) > limit &&
        !closingPunctuation.test(piece)
      ) {
        lines.push(line.trimEnd());
        line = "";
      }
      line = (line + piece).trimStart();
    }
  }
  if (line) lines.push(line.trimEnd());
  return lines;
}

export default function postOgImage(post) {
  const { title, author, pubDatetime, timezone } = post.data;
  const formattedDate = new Intl.DateTimeFormat("sv-SE", {
    dateStyle: "medium",
    timeZone: timezone ?? SITE.timezone,
  }).format(pubDatetime);
  let size = 68;
  let lines = wrapTitle(title, 1000 / size);
  while (lines.length > 4 && size > 38) {
    size = Math.max(38, size - 4);
    lines = wrapTitle(title, 1000 / size);
  }
  if (lines.length > 5)
    lines = [...lines.slice(0, 4), lines[4].slice(0, -1) + "…"];
  const lineHeight = Math.round(size * 1.17);
  const baseline = Math.round(
    330 - ((lines.length - 1) * lineHeight) / 2 + size * 0.29
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="${paper}"/>
    <path d="M72 132h1056M72 518h1056" stroke="${hairline}"/>
    <path d="M72 557h24" stroke="${amber}" stroke-width="3"/>
    <g transform="translate(65 58) scale(1.38)" stroke="${cobalt}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="${YARROW_MARK}"/>
      <circle cx="12" cy="20" r="1.25" fill="${cobalt}" stroke="none"/>
    </g>
    <text x="112" y="82" font-family="${mono}" font-size="20" fill="${cobalt}">${xml(SITE.brand)}</text>
    <text x="1128" y="82" text-anchor="end" font-family="${mono}" font-size="20" fill="${secondary}">文章</text>
    <text font-family="${sans}" font-weight="700" font-size="${size}" fill="${ink}">
      ${lines.map((line, index) => `<tspan x="72" y="${baseline + index * lineHeight}">${xml(line)}</tspan>`).join("")}
    </text>
    <text x="113" y="565" font-family="${mono}" font-size="21" fill="${secondary}">${xml(author)}</text>
    <text x="1128" y="565" text-anchor="end" font-family="${mono}" font-size="21" fill="${secondary}">${xml(formattedDate)}</text>
  </svg>`;
}
