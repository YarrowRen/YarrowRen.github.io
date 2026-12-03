import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { join } from "node:path";

const dist = "dist";
const articlePattern =
  /<article\b[^>]*\bid="article"[^>]*>([\s\S]*?)<\/article>/;
const mermaidPosts = [
  "claude-code-memory",
  "claude-code-kairos",
  "claude-code-autodream",
];
const sitemap = readFileSync(join(dist, "sitemap-0.xml"), "utf8");
const sitemapPaths = new Set(
  [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, url]) => new URL(url).pathname
  )
);

function filesIn(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? filesIn(path) : [path];
  });
}

function contentOf(html) {
  return html.match(articlePattern)?.[1];
}

function hasRenderedSvg(body) {
  const paths = [
    ...body.matchAll(
      /<(?:img|source)\b[^>]*\b(?:src|srcset)="(\/generated\/reading-diagrams\/[a-f0-9]+\.svg)"/g
    ),
  ];
  const diagrams = [...body.matchAll(/<picture>([\s\S]*?)<\/picture>/g)].filter(
    ([, picture]) => picture.includes('id="mermaid-dark-')
  );
  assert(diagrams.length > 0);
  for (const [, picture] of diagrams) {
    assert.doesNotMatch(
      picture,
      /<button\b/,
      "The enlargement trigger must wrap both picture sources"
    );
    assert.match(picture, /<img\b[^>]*\bloading="lazy"/);
  }
  return (
    paths.length > 0 &&
    paths.every(([, asset]) => {
      const svg = readFileSync(join(dist, asset), "utf8");
      return (
        /<svg\b[^>]*\bviewBox=/.test(svg) &&
        /<(?:path|rect|text)\b/.test(svg) &&
        /<\/svg>\s*$/.test(svg)
      );
    })
  );
}

const legacyEntry =
  /<a\b[^>]*\bhref="(?:https?:\/\/yarrow\.ren)?\/(?:posts(?:\/\d+)?\/?(?:[?#][^"]*)?|(?:gallery|archives|about|search|tags|character)(?:[/?#][^"]*)?)"/i;

const articles = [];
let tocPages = 0;
for (const path of filesIn(join(dist, "posts")).filter(file =>
  file.endsWith("/index.html")
)) {
  const route = path.slice(dist.length, -"index.html".length);
  const html = readFileSync(path, "utf8");

  const body = contentOf(html);
  assert(body, `Missing article container: ${route}`);
  assert.match(
    html,
    /data-pixel-reader-footer/,
    `Missing codex footer: ${route}`
  );
  assert.match(
    html,
    /data-pixel-reader-bar/,
    `Missing codex toolbar: ${route}`
  );
  assert.doesNotMatch(
    html,
    legacyEntry,
    `Link to a retired V2 entry: ${route}`
  );
  assert.match(
    html,
    /<button\b[^>]*data-command-trigger/,
    `Missing reader search button: ${route}`
  );
  assert.match(
    html,
    /href="\/"[^>]*data-reader-home/,
    `Missing way back to world: ${route}`
  );
  const text = body
    .replace(
      /<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1>|<[^>]+>/g,
      " "
    )
    .trim();
  assert(
    text.length >= 20 || /<(?:img|svg|iframe|video)\b/.test(body),
    `Empty article: ${route}`
  );

  assert.match(
    html,
    /data-reading-words="\d+"/,
    `Missing reading stats: ${route}`
  );
  const links = [...html.matchAll(/<a href="#([^"]+)" data-toc-target=/g)];
  if (links.length) {
    tocPages++;
    assert.equal(links.length % 3, 0, `Incomplete responsive TOC: ${route}`);
    const headingIds = [...body.matchAll(/<h[2-4]\b[^>]* id="([^"]+)"/g)].map(
      ([, id]) => id
    );
    for (const [, link] of links) {
      const escapedId = decodeURIComponent(link)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;");
      assert.equal(
        headingIds.filter(id => id === escapedId).length,
        1,
        `Invalid TOC target ${link}: ${route}`
      );
    }
  }

  const encodedRoute = route.split("/").map(encodeURIComponent).join("/");
  assert(
    sitemapPaths.has(encodedRoute),
    `Article missing from sitemap: ${route}`
  );
  articles.push(encodedRoute);
}

assert(
  articles.length >= 155,
  `Expected at least 155 articles, found ${articles.length}`
);
// Only compare the locked route set. Future articles may add routes.
const baseline = readFileSync(
  new URL("./baseline-post-routes.txt", import.meta.url),
  "utf8"
)
  .trim()
  .split("\n");
assert.equal(baseline.length, 155);
const articleRoutes = new Set(articles);
for (const route of baseline) {
  assert(articleRoutes.has(route), `Baseline article URL missing: ${route}`);
}

assert.deepEqual(sitemapPaths, new Set(["/", ...articles]));
for (const entry of [
  "about",
  "archives",
  "gallery",
  "tags",
  "search",
  "character",
  "posts/index.html",
])
  assert(!existsSync(join(dist, entry)), "Retired route in dist: " + entry);
assert.deepEqual(
  new Set(
    filesIn(dist)
      .filter(path => path.endsWith(".html"))
      .map(path => path.slice(5))
  ),
  new Set([
    "index.html",
    "404.html",
    "slides/powerpoint-report/index.html",
    ...articles.map(route => decodeURIComponent(route.slice(1)) + "index.html"),
  ])
);
const missing = readFileSync(join(dist, "404.html"), "utf8");
assert.match(missing, /<meta name="robots" content="noindex,/);
assert.doesNotMatch(
  missing,
  /<meta name="(?:bingbot|googlebot)" content="index/
);
assert.match(missing, /data-pixel-404/);
assert.match(missing, /<button[^>]*data-command-trigger/);
assert.doesNotMatch(missing, legacyEntry);
assert.equal(readFileSync(join(dist, "CNAME"), "utf8").trim(), "yarrow.ren");
assert.match(
  readFileSync(join(dist, "sitemap-index.xml"), "utf8"),
  /sitemap-0\.xml/
);
assert.match(
  readFileSync(join(dist, "robots.txt"), "utf8"),
  /Sitemap: https:\/\/yarrow\.ren\/sitemap-index\.xml/
);
assert(existsSync(join(dist, "pagefind/pagefind.js")));

for (const slug of mermaidPosts) {
  const body = contentOf(
    readFileSync(join(dist, "posts", slug, "index.html"), "utf8")
  );
  assert(body && hasRenderedSvg(body), `Missing rendered Mermaid SVG: ${slug}`);
}

const slides = readFileSync(
  join(dist, "posts/claude-code-memory-slides/index.html"),
  "utf8"
);
assert.match(
  slides,
  /<iframe\b[^>]*src="\/slides\/powerpoint-report\/index\.html"/
);
assert(
  readFileSync(join(dist, "slides/powerpoint-report/index.html"), "utf8")
    .length > 0
);
const jlpt = readFileSync(join(dist, "posts/jlpt-n5/index.html"), "utf8");
assert.match(slides, /\bdata-reading="wide"/);
assert.doesNotMatch(slides, /\bdata-reading-has-toc/);
assert.match(jlpt, /\bid="toc-manual"/);
assert.doesNotMatch(jlpt, /\bdata-reading-has-toc/);
assert.match(jlpt, /data-reading-words="[1-9]\d{2,}"/);
assert(tocPages > 0);

const home = readFileSync(join(dist, "index.html"), "utf8");
assert.match(home, /<html\b[^>]*\blang="zh-CN"/);
assert.match(home, /id="pixel-journey-root"/);
assert.doesNotMatch(home, /id="avatar-wrapper"/);
assert.doesNotMatch(home, legacyEntry, "Homepage links to a retired V2 entry");
assert.match(
  home,
  /<button\b[^>]*data-command-trigger/,
  "Missing homepage search button"
);
for (const id of ["bag", "gallery", "profile", "map", "book"]) {
  assert(
    home.includes(`<dialog id="world-${id}"`),
    `Missing homepage ${id} dialog`
  );
}
const backpackBytes = readFileSync(join(dist, "posts-index.json"));
const backpack = JSON.parse(backpackBytes);
assert.equal(backpack.length, 155);
assert.deepEqual(
  backpack.map(post => new URL(post.url, "https://yarrow.ren").pathname).sort(),
  [...articles].sort()
);
assert(
  backpack.some(post => post.featured),
  "The featured collection must be browsable"
);
for (const post of backpack) {
  assert.equal(post.url, "/posts/" + post.slug + "/");
  assert.match(post.date, /^\d{4}-\d{2}-\d{2}$/);
  assert(post.title && post.summary && post.minutes >= 1);
  assert(Array.isArray(post.tags) && Array.isArray(post.categories));
  assert.equal(typeof post.featured, "boolean");
  assert(
    post.outline.length <= 5 &&
      post.outline.every(item => item.text && item.slug)
  );
}
assert.doesNotMatch(home, /(?:href|src)="[^"]*posts-index\.json/);
process.stdout.write(
  `Verified ${backpack.length} lazy backpack entries, ${gzipSync(backpackBytes).length} gzip bytes.\n`
);
const galleryBytes = readFileSync(join(dist, "gallery-index.json"));
assert.doesNotMatch(
  home,
  /(?:href|src)="[^"]*(?:gallery-index\.json|generated\/gallery\/|assets\/gallery\/)/
);
process.stdout.write(
  `Verified the lazy gallery catalog, ${gzipSync(galleryBytes).length} gzip bytes.\n`
);
const readingSamples = [];
for (const slug of ["jlpt-n5", "claude-code-memory"]) {
  const detail = readFileSync(join(dist, "posts", slug, "index.html"), "utf8");
  const minutes = detail.match(/\bdata-reading-minutes="(\d+)"/)?.[1];
  assert(Number(minutes) > 0, `Missing reading duration: ${slug}`);
  assert.equal(
    String(backpack.find(post => post.slug === slug)?.minutes),
    minutes,
    `Reading duration differs in the backpack: ${slug}`
  );
  readingSamples.push(`${slug} ${minutes} min`);
}
process.stdout.write(
  `Verified matching reading durations on backpack and article pages (${readingSamples.join(", ")}).\n`
);

assert.match(
  home,
  /<meta property="og:image" content="https:\/\/yarrow\.ren\/og\.png"/
);
assert.match(home, /gtag\('config', 'G-YZZS8PX2DQ'\)/);
assert.doesNotMatch(
  home,
  /<script\b[^>]*\bsrc="https:\/\/www\.googletagmanager\.com\/gtag\/js/
);
assert.match(home, /<script\b[^>]*src="\/busuanzi-stats\.js/);

for (const file of [
  "og.png",
  ...articles.map(route => decodeURIComponent(route.slice(1)) + "index.png"),
]) {
  const png = readFileSync(join(dist, file));
  assert(
    png.length > 1000 &&
      png.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")),
    file
  );
  assert.equal(png.readUInt32BE(16), 1200, file);
  assert.equal(png.readUInt32BE(20), 630, file);
}

const rss = readFileSync(join(dist, "rss.xml"), "utf8");
assert.match(rss, /<rss\s/);
assert.equal([...rss.matchAll(/<item>/g)].length, 155);

const hash = createHash("sha256")
  .update(articles.sort().join("\n"))
  .digest("hex");
assert.equal(
  hash,
  "ae2bf8dd04f69ad57d8b85e4bc7dda9ac2fb06fed0654f2c62239444690e50db"
);
process.stdout.write(
  `Verified ${articles.length} nonempty articles, all ${baseline.length} baseline URLs, and 3 rendered Mermaid SVGs.\n`
);
process.stdout.write(
  `Checked sitemap/noindex, RSS, OG PNGs, slides, JLPT TOC, GA4 and Busuanzi. Article URL SHA-256: ${hash}\n`
);
process.stdout.write(
  `Verified pixel 404, removed routes, and server-rendered TOC targets on ${tocPages} articles.\n`
);
