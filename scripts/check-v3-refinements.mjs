import assert from "node:assert/strict";

async function assertNoOldEntries(page) {
  const links = await page.locator("a[href]").evaluateAll(anchors =>
    anchors.map(anchor => new URL(anchor.href, location.origin))
      .filter(url => url.origin === location.origin &&
        (/^\/posts(?:\/\d+)?\/?$/.test(url.pathname) ||
          /^\/(?:gallery|archives|about|search|tags)(?:\/|$)/.test(url.pathname)))
      .map(url => url.pathname)
  );
  assert.deepEqual(links, []);
}

export async function checkReaderSeams(page, routes, visit, width, height, theme, capture) {
  const cases = [
    [routes.jlpt, "standard", false],
    [routes.memory, "standard", true],
    [routes.slides, "wide", false],
  ];
  const results = [];
  const measures = () => page.evaluate(() => {
    const rect = selector => document.querySelector(selector).getBoundingClientRect();
    const bar = rect(".pixel-reader-bar");
    const tools = rect(".px-reader-tools");
    const main = rect(".reading-page");
    const heading = rect(".reading-heading");
    const article = rect(".reading-body");
    return {
      header: bar.left, headerTop: bar.top, headerWidth: bar.width,
      tools: tools.left, toolsWidth: tools.width, main: main.left, mainWidth: main.width,
      heading: heading.left, article: article.left, articleTop: article.top,
      paper: getComputedStyle(document.querySelector(".pixel-reader-bar")).backgroundColor,
      insets: [".reading-heading", ".reading-body"].map(selector =>
        getComputedStyle(document.querySelector(selector), "::before").left
      ),
      viewport: document.documentElement.clientWidth,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });

  for (const [route, layout, toc] of cases) {
    await visit(page, route);
    await page.locator("#article").waitFor();
    await page.evaluate(() => document.fonts.ready);
    const main = page.locator(".reading-page");
    assert.equal(await main.getAttribute("data-reading"), layout);
    assert.equal((await main.getAttribute("data-reading-has-toc")) !== null, toc);
    const original = await measures();
    await page.evaluate(() => {
      window.yarrowCodexSeamScroll = Math.min(
        document.documentElement.scrollHeight - innerHeight,
        document.querySelector(".reading-body").getBoundingClientRect().top + scrollY + 12
      );
      scrollTo({ top: window.yarrowCodexSeamScroll, behavior: "instant" });
    });
    await page.waitForFunction(() => scrollY > 0 &&
      Math.abs(scrollY - window.yarrowCodexSeamScroll) <= 1);
    const after = await measures();
    for (const state of [original, after]) {
      assert(Math.abs(state.header) <= 1 && Math.abs(state.headerTop) <= 1);
      assert(Math.abs(state.headerWidth - state.viewport) <= 1);
      assert(Math.abs(state.toolsWidth - state.mainWidth) <= 1);
      for (const x of [state.main, state.heading, state.article])
        assert(Math.abs(state.tools - x) <= 1, JSON.stringify(state));
      assert.deepEqual(state.insets, ["0px", "0px"]);
      assert.equal(state.paper, theme === "dark" ? "rgb(24, 28, 34)" : "rgb(248, 247, 243)");
      assert.equal(state.overflow, 0);
    }
    assert(await page.locator("button[data-command-trigger]").isVisible());
    await assertNoOldEntries(page);
    if ((width === 390 || width === 1440) && (toc || layout === "wide"))
      await capture?.(`codex-seam-${toc ? "toc" : layout}-${width}x${height}-${theme === "dark" ? "night" : "day"}.png`);
    results.push({ layout, toc, error: Math.abs(after.tools - after.article) });
  }
  return results;
}

export async function checkWorldLinks(page, routes, visit) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const gallery = page.locator('[data-travel-panel="gallery"]');
  const profile = page.locator('[data-travel-panel="profile"]');
  const bag = page.locator("#world-bag");
  const query = page.locator("#command-query");
  const modal = page.locator("#command-palette");
  let fetches = 0;
  const indexPath = "**/gallery-index.json";
  await page.route(indexPath, route => {
    fetches++;
    return fetches === 1
      ? route.fulfill({ contentType: "application/json", body: "" })
      : route.continue();
  });

  try {
    await visit(page, "/?panel=gallery");
    await gallery.getByRole("button", { name: "重新加载" }).click();
    await gallery.locator("[data-gallery-album]").first().waitFor();
    assert.equal(fetches, 2);
    assert.equal(new URL(page.url()).search, "?panel=gallery");
    await assertNoOldEntries(page);
    await page.keyboard.press("Escape");
    await gallery.waitFor({ state: "hidden" });
  } finally {
    await page.unroute(indexPath);
  }

  await visit(page, "/?panel=map");
  await page.locator("#world-map[open]").waitFor();
  await page.keyboard.press("Escape");
  await visit(page, "/?panel=book");
  await page.locator("#world-book[open]").waitFor();
  await page.keyboard.press("Escape");
  await visit(page, "/?panel=profile");
  await profile.locator("[data-profile-figure]").waitFor();
  await assertNoOldEntries(page);
  await page.keyboard.press("Escape");

  await visit(page, routes.home);
  await page.waitForFunction(() => document.querySelector("[data-command-trigger]")?.getAttribute("aria-controls"));
  const home = page.url();
  await page.evaluate(() => { window.phase35Home = true; });
  await page.keyboard.press("Control+k");
  await query.waitFor();
  await assertNoOldEntries(page);
  const entries = modal.getByRole("option");
  for (const title of ["像素旅途", "知识背包", "旅拍相册", "旅人档案", "世界地图", "御朱印帐图鉴"])
    await entries.filter({ hasText: title }).waitFor();
  await entries.filter({ hasText: "旅人档案" }).click();
  await profile.waitFor();
  assert.equal(page.url(), home);
  assert(await page.evaluate(() => window.phase35Home));
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+k");
  const fullText = "memdir.ts";
  await query.fill(fullText);
  await modal.getByRole("button", { name: "在背包中搜索" }).click();
  const bagSearch = bag.getByRole("searchbox", { name: "搜索文章" });
  await bagSearch.waitFor();
  await page.waitForFunction(() => document.activeElement?.matches("[data-bag-query]"));
  assert.equal(await bagSearch.inputValue(), fullText);
  assert.equal(page.url(), home);
  await bag.locator(`[data-bag-row][href="${routes.memory}"]`).waitFor();
  await assertNoOldEntries(page);

  await visit(page, routes.memory);
  const tags = page.locator('.reading-end a[href^="/?panel=bag&tag="]');
  const tagLink = tags.last();
  await tagLink.waitFor({ state: "attached" });
  const tag = new URL(await tagLink.getAttribute("href"), page.url()).searchParams.get("tag");
  assert(tag);
  await tagLink.click();
  await page.waitForURL(/\/\?panel=bag&tag=/);
  await bag.locator("[data-bag-row]").first().waitFor();
  assert.equal(await bag.locator('.px-bag-filters [aria-pressed="true"]').getAttribute("data-bag-filter"), "tag:" + tag);
  const index = await page.evaluate(() => fetch("/posts-index.json").then(r => r.json()));
  const matches = new Set(index.filter(post => post.tags.includes(tag)).map(post => post.url));
  assert(matches.size > 0);
  const rows = await bag.locator("[data-bag-row]").evaluateAll(links => links.map(link => link.pathname));
  assert(rows.every(path => matches.has(decodeURI(path))));
  await assertNoOldEntries(page);
  return { retry: fetches, tag, results: matches.size, inPlace: true };
}
