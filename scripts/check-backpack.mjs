import assert from "node:assert/strict";

const memoryUrl = "/posts/claude-code-memory/";

export async function checkBackpack(page, routes, visit, width, height, theme, capture) {
  const mobile = width < 768;
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    window.backpackCLS = 0;
    new PerformanceObserver(list => {
      for (const entry of list.getEntries())
        if (!entry.hadRecentInput) window.backpackCLS += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  const requests = [];
  const onRequest = request => {
    const path = new URL(request.url()).pathname;
    if (path.endsWith("/posts-index.json") || path.startsWith("/pagefind/"))
      requests.push(path);
  };
  const fit = () => page.evaluate(() => ({
    viewport: innerWidth,
    document: document.documentElement.scrollWidth,
  }));
  page.on("request", onRequest);
  try {
    await visit(page, routes.home);
    await page.locator("#pixel-journey-root[data-pixel-ready] canvas").waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(requests, []);
    assert.equal(await page.evaluate(() => window.backpackCLS), 0);
    const open = page.locator('[data-world-open="world-bag"]');
    const response = page.waitForResponse(url => new URL(url.url()).pathname === "/posts-index.json");
    await open.click();
    const index = await (await response).json();
    assert.equal(index.length, 155);
    const bag = page.locator("#world-bag");
    const rows = bag.locator("[data-bag-row]");
    const search = bag.getByRole("searchbox", { name: "搜索文章" });
    const filter = name => bag.locator(`[data-bag-filter="${name}"]`);
    await search.waitFor();
    assert(await bag.evaluate(el => el.matches(":modal")));
    assert(await bag.evaluate(el => el.contains(document.activeElement)));
    assert.deepEqual(await fit(), { viewport: width, document: width });
    const box = await bag.boundingBox();
    if (mobile) {
      assert(Math.abs(box.y - height * 0.13) < 2 && Math.abs(box.width - width) < 1);
      assert(Math.abs(box.y + box.height - height) < 1);
      assert(await bag.getByRole("button", { name: "返回像素旅途" }).isVisible());
      assert(await bag.locator(".px-bag-filters").evaluate(el => el.scrollWidth > el.clientWidth));
    } else {
      assert(box.width >= 960 && box.width <= 1080);
      for (const col of [".px-bag-sidebar", ".px-bag-results", ".px-bag-preview"])
        assert(await bag.locator(col).isVisible());
    }
    assert.equal(await rows.count(), 155);
    assert(await bag.locator(".px-bag-list").evaluate(el => el.scrollHeight > el.clientHeight));

    const memory = () => bag.locator(`[data-bag-row][href="${memoryUrl}"]`);
    if (!mobile) {
      await memory().click();
      assert.match(await bag.locator("[data-bag-preview] h3").textContent(), /Memory/);
      assert(await bag.locator(".px-bag-outline li").count() > 0);
    }
    await capture?.(`backpack-${width}x${height}-${theme === "dark" ? "night" : "day"}.png`);

    if (mobile) {
      const bagTab = bag.getByRole("tab", { name: "背包" });
      await bagTab.focus();
      await page.keyboard.press("ArrowRight");
      const photo = bag.getByRole("tab", { name: "相册" });
      assert.equal(await photo.getAttribute("aria-selected"), "true");
      assert(await bag.locator("#bag-panel-gallery a[href='/gallery/']").isVisible());
      await bag.getByRole("tab", { name: "档案" }).click();
      assert(await bag.locator("#bag-panel-profile a[href='/about/']").isVisible());
      await bagTab.click();
    }

    await filter("featured").click();
    assert.equal(await filter("featured").getAttribute("aria-pressed"), "true");
    assert.equal(await rows.count(), index.filter(post => post.featured).length);
    assert(await rows.count() < 155);
    await filter("llm").click();
    assert.equal(await rows.count(), index.filter(post => post.categories.includes("llm")).length);

    await filter("timeline").click();
    assert(await bag.locator(".px-bag-year").count() >= 2);
    const tag = bag.locator('.px-bag-tags [data-bag-filter]').first();
    const tagName = (await tag.getAttribute("data-bag-filter")).slice(4);
    await tag.click();
    assert.equal(await rows.count(), index.filter(post => post.tags.includes(tagName)).length);
    await filter("all").click();

    // This term appears in the full article body, outside the lightweight index.
    const term = "memdir.ts";
    const entry = index.find(post => post.url === memoryUrl);
    assert(!JSON.stringify(entry).toLowerCase().includes(term));
    await search.fill(term);
    await memory().waitFor();
    assert(requests.includes("/pagefind/pagefind.js"));

    await search.fill("");
    if (!mobile) {
      await page.keyboard.press("ArrowDown");
      assert(await rows.first().evaluate(el => document.activeElement === el));
      await page.keyboard.press("ArrowDown");
      assert.equal(await rows.nth(1).getAttribute("aria-current"), "true");
      assert(await rows.nth(1).evaluate(el => document.activeElement === el));
      const target = await rows.nth(1).getAttribute("href");
      assert.equal(await bag.getByRole("link", { name: "展开全文阅读 ↗" }).getAttribute("href"), target);
    }

    await page.keyboard.press("Escape");
    await bag.waitFor({ state: "hidden" });
    assert(await open.evaluate(el => document.activeElement === el));
    await open.click();
    assert.equal(requests.filter(request => request === "/posts-index.json").length, 1);
    await search.fill("Claude Code");
    await memory().waitFor();
    if (mobile) {
      await memory().click();
    } else {
      await memory().click();
      await bag.getByRole("link", { name: "展开全文阅读 ↗" }).click();
    }

    await page.waitForURL(url => url.pathname === memoryUrl);
    await page.locator("#article").waitFor();
    const top = page.locator("[data-pixel-reader-bar]");
    assert.equal(await page.locator("html").getAttribute("data-theme"), theme);
    assert.deepEqual(await fit(), { viewport: width, document: width });
    assert.equal(await top.locator("[data-reader-home]").getAttribute("href"), "/");
    const themeButton = top.locator("[data-theme-toggle]");
    assert(await themeButton.isVisible());
    assert(await page.getByRole("button", { name: "复制代码", exact: true }).count() > 0);
    await capture?.(`codex-${width}x${height}-${theme === "dark" ? "night" : "day"}.png`);

    await themeButton.click();
    await page.waitForFunction(original => document.documentElement.dataset.theme !== original, theme);
    await themeButton.click();
    await page.waitForFunction(expected => document.documentElement.dataset.theme === expected, theme);
    const toc = top.locator("[data-reader-toc-trigger]");
    await toc.click();
    assert.equal(await toc.getAttribute("aria-expanded"), "true");
    await page.locator("#reading-sheet[open]").waitFor();
    assert(await page.locator("#reading-sheet [data-toc-target]").count() > 4);
    await page.keyboard.press("Escape");
    await page.locator("#reading-sheet").waitFor({ state: "hidden" });
    assert(await toc.evaluate(el => document.activeElement === el));
    await page.evaluate(() => scrollTo({ top: document.getElementById("article").offsetTop + 840, behavior: "instant" }));
    await page.waitForFunction(() => parseInt(document.querySelector("[data-pixel-reader-bar] [data-reading-progress]").textContent) > 0);
    await top.locator("[data-reader-home]").click();
    await page.waitForURL(url => url.pathname === "/");
    await page.locator("#pixel-journey-root[data-pixel-ready] canvas").waitFor();
    assert.equal(requests.filter(request => request === "/posts-index.json").length, 1);
    return { entries: index.length, lazyRequests: 1, drawerTop: box.y, fullText: term, readerReturn: true };
  } finally {
    page.off("request", onRequest);
  }
}
