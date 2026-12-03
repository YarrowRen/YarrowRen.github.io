import assert from "node:assert/strict";

const memoryUrl = "/posts/claude-code-memory/";

async function checkPixelRail(page, area, rail, theme) {
  const thumb = rail.locator(".px-scroll-thumb");
  await rail.waitFor();
  assert.equal(await rail.getAttribute("aria-hidden"), "true");
  assert.deepEqual(
    await area.evaluate(el => [
      getComputedStyle(el).scrollbarWidth,
      getComputedStyle(el, "::-webkit-scrollbar").display,
    ]),
    ["none", "none"]
  );
  const skin = theme === "dark" ? "night" : "day";
  assert.match(
    await rail.evaluate(
      el => getComputedStyle(el, "::before").borderImageSource
    ),
    new RegExp(`scrollbar-track-${skin}\\.png`)
  );
  assert.match(
    await thumb.evaluate(
      el => getComputedStyle(el, "::before").borderImageSource
    ),
    new RegExp(`scrollbar-thumb-${skin}\\.png`)
  );

  await area.evaluate(el => {
    el.scrollTop = 0;
  });
  const start = await thumb.boundingBox();
  const track = await rail.boundingBox();
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  try {
    await page.mouse.move(
      start.x - 20,
      start.y + start.height / 2 + (track.height - start.height) * 0.68,
      { steps: 8 }
    );
    await area.evaluate(el => {
      if (el.scrollTop <= (el.scrollHeight - el.clientHeight) * 0.5)
        throw new Error("Pointer capture lost outside the scrollbar");
    });
  } finally {
    await page.mouse.up();
  }
  await rail.click({ position: { x: 5, y: 3 } });
  assert.equal(await area.evaluate(el => el.scrollTop), 0);
  await area.hover({ position: { x: 20, y: 22 } });
  await page.mouse.wheel(0, 100);
  await page.waitForFunction(
    () => document.querySelector("[data-bag-list]").scrollTop > 0
  );
  await page.waitForFunction(() => {
    const el = document.querySelector(".px-bag-results .px-scroll-thumb");
    return new DOMMatrix(getComputedStyle(el).transform).m42 > 0;
  });
  await area.evaluate(el => {
    el.scrollTop = 0;
  });
}

export async function checkBackpack(
  page,
  routes,
  visit,
  width,
  height,
  theme,
  capture
) {
  const mobile = width < 768;
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route(
    "**/fonts/fusion-pixel-12px-ui.woff2",
    async route => {
      await new Promise(resolve => setTimeout(resolve, 450));
      await route.continue();
    },
    { times: 1 }
  );
  await page.addInitScript(() => {
    window.backpackShifts = [];
    new PerformanceObserver(list => {
      for (const { hadRecentInput, value, sources } of list.getEntries()) {
        if (hadRecentInput) continue;
        window.backpackShifts.push({
          value,
          sources: sources.map(({ node, previousRect, currentRect }) => ({
            element: node?.nodeName,
            id: node?.id,
            classes: node?.getAttribute?.("class"),
            from: previousRect.toJSON(),
            to: currentRect.toJSON(),
          })),
        });
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  const requests = [];
  const onRequest = request => {
    const path = new URL(request.url()).pathname;
    if (path.endsWith("/posts-index.json") || path.startsWith("/pagefind/"))
      requests.push(path);
  };
  const fit = () =>
    page.evaluate(() => ({
      viewport: innerWidth,
      document: document.documentElement.scrollWidth,
      layout: document.documentElement.clientWidth,
    }));
  page.on("request", onRequest);
  try {
    await visit(page, routes.home);
    await page
      .locator("#pixel-journey-root[data-pixel-ready] canvas")
      .waitFor();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );
    });
    assert.deepEqual(requests, []);
    const shifts = await page.evaluate(() => window.backpackShifts);
    assert.equal(
      shifts.reduce((total, { value }) => total + value, 0),
      0,
      `Homepage layout shifts: ${JSON.stringify(shifts)}`
    );
    const open = page.locator('[data-world-open="world-bag"]');
    const response = page.waitForResponse(
      url => new URL(url.url()).pathname === "/posts-index.json"
    );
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
    assert.deepEqual(await fit(), {
      viewport: width,
      layout: width,
      document: width,
    });
    const box = await bag.boundingBox();
    if (mobile) {
      assert(
        Math.abs(box.y - height * 0.13) < 2 && Math.abs(box.width - width) < 1
      );
      assert(Math.abs(box.y + box.height - height) < 1);
      assert(
        await bag.getByRole("button", { name: "返回像素旅途" }).isVisible()
      );
      assert(
        await bag
          .locator(".px-bag-filters")
          .evaluate(el => el.scrollWidth > el.clientWidth)
      );
    } else {
      assert(box.width >= 960 && box.width <= 1080);
      for (const col of [
        ".px-bag-sidebar",
        ".px-bag-results",
        ".px-bag-preview",
      ])
        assert(await bag.locator(col).isVisible());
    }
    const size = mobile ? 6 : 8;
    const totalPages = Math.ceil(index.length / size);
    const pager = bag.getByRole("navigation", { name: "文章分页" });
    const prev = pager.locator("[data-bag-prev]");
    const next = pager.locator("[data-bag-next]");
    const list = bag.locator("[data-bag-list]");
    const rail = bag.locator(".px-bag-results > .px-scroll-rail");
    const pageLabel = () => pager.locator("[data-bag-page]").textContent();
    const label = (n, total = totalPages) => `第 ${n} / ${total} 页`;
    const counts = async expected => {
      assert.equal(await rows.count(), Math.min(expected, size));
      assert.equal(
        await pageLabel(),
        label(1, Math.max(1, Math.ceil(expected / size)))
      );
      assert.equal(
        await bag.locator("[data-bag-count]").textContent(),
        `· ${expected} 篇`
      );
    };
    assert.equal(await rows.count(), size);
    assert.equal(await pageLabel(), label(1));
    assert.equal(await prev.getAttribute("aria-disabled"), "true");
    for (const button of [prev, next]) {
      const target = await button.boundingBox();
      assert(target.height >= 44 && target.width >= 44);
    }
    const listBox = await list.boundingBox();
    const pagerBox = await pager.boundingBox();
    assert(listBox.y + listBox.height <= pagerBox.y);
    if (mobile) {
      assert(
        pagerBox.y + pagerBox.height <
          (
            await bag
              .getByRole("button", { name: "返回像素旅途" })
              .boundingBox()
          ).y
      );
      await bag.locator(".px-bag-filter-rail[data-more-right]").waitFor();
      assert.equal(
        await bag
          .locator(".px-bag-filters")
          .evaluate(el => getComputedStyle(el).scrollbarWidth),
        "none"
      );
    }
    await checkPixelRail(page, list, rail, theme);

    const memory = () => bag.locator(`[data-bag-row][href="${memoryUrl}"]`);
    if (!mobile) {
      await memory().click();
      assert.match(
        await bag.locator("[data-bag-preview] h3").textContent(),
        /Memory/
      );
      assert((await bag.locator(".px-bag-outline li").count()) > 0);
    }
    await capture?.(
      `backpack-${width}x${height}-${theme === "dark" ? "night" : "day"}.png`
    );

    await next.click();
    assert.equal(await pageLabel(), label(2));
    assert.equal(await list.evaluate(el => el.scrollTop), 0);
    assert.equal(await rows.first().getAttribute("href"), index[size].url);
    assert.match(
      await bag.locator("[data-bag-status]").textContent(),
      new RegExp(`第 2 / ${totalPages} 页.*本页 ${size} 篇.*155 篇`)
    );
    if (!mobile)
      assert.equal(
        await bag
          .getByRole("link", { name: "展开全文阅读 ↗" })
          .getAttribute("href"),
        index[size].url
      );
    await prev.click();
    assert.equal(await pageLabel(), label(1));
    await prev.evaluate(el => el.click());
    assert.equal(await pageLabel(), label(1));

    await rows.first().focus();
    await page.keyboard.press("End");
    assert(await rows.last().evaluate(el => document.activeElement === el));
    await page.keyboard.press("ArrowDown");
    assert.equal(await pageLabel(), label(2));
    assert(await rows.first().evaluate(el => document.activeElement === el));
    await page.keyboard.press("ArrowUp");
    assert.equal(await pageLabel(), label(1));
    assert(await rows.last().evaluate(el => document.activeElement === el));
    await page.keyboard.press("PageDown");
    assert.equal(await pageLabel(), label(2));
    assert(await rows.first().evaluate(el => document.activeElement === el));
    await page.keyboard.press("PageUp");
    assert.equal(await pageLabel(), label(1));
    assert(await rows.first().evaluate(el => document.activeElement === el));

    await next.evaluate((el, pages) => {
      for (let i = 1; i < pages; i++) el.click();
      // An aria-disabled control remains focusable at the boundary.
      el.focus();
      el.click();
    }, totalPages);
    assert.equal(await pageLabel(), label(totalPages));
    assert.equal(await rows.count(), index.length % size);
    assert(await next.evaluate(el => el === document.activeElement));

    if (mobile) {
      const bagTab = bag.getByRole("tab", { name: "背包" });
      await bagTab.focus();
      await page.keyboard.press("ArrowRight");
      const photo = bag.getByRole("tab", { name: "相册" });
      assert.equal(await photo.getAttribute("aria-selected"), "true");
      await bag
        .locator("#bag-panel-gallery [data-gallery-album]")
        .first()
        .waitFor();
      await bag.getByRole("tab", { name: "档案" }).click();
      await bag.locator("#bag-panel-profile [data-profile-figure]").waitFor();
      await bagTab.click();
    }

    await filter("featured").click();
    assert.equal(await filter("featured").getAttribute("aria-pressed"), "true");
    await counts(index.filter(post => post.featured).length);
    await filter("llm").click();
    await counts(index.filter(post => post.categories.includes("llm")).length);

    await filter("timeline").click();
    const timeline = [...index].sort((a, b) => b.date.localeCompare(a.date));
    assert.equal(await pageLabel(), label(1));
    await next.click();
    assert.equal(await pageLabel(), label(2));
    assert.equal(
      await list.locator("li").first().textContent(),
      timeline[size].date.slice(0, 4)
    );
    assert.equal(await rows.first().getAttribute("href"), timeline[size].url);
    const tag = bag.locator(".px-bag-tags [data-bag-filter]").first();
    const tagName = (await tag.getAttribute("data-bag-filter")).slice(4);
    await tag.click();
    await counts(index.filter(post => post.tags.includes(tagName)).length);
    await filter("all").click();

    if (!mobile && theme === "light") {
      let release;
      const blocked = new Promise(resolve => {
        release = resolve;
      });
      const module = "**/pagefind/pagefind.js";
      await page.route(module, async route => {
        await blocked;
        await route.continue();
      });
      try {
        await next.click();
        await search.fill("Java");
        assert.match(await pageLabel(), /^第 1 \/ [2-9]|^第 1 \/ \d{2}/);
        await next.click();
        assert.match(await pageLabel(), /^第 2 \/ /);
        release();
        await page.waitForFunction(() =>
          document
            .querySelector("[data-bag-page]")
            .textContent.startsWith("第 1 /")
        );
        assert.equal(await list.evaluate(el => el.scrollTop), 0);
      } finally {
        release();
        await page.unroute(module);
      }
      await search.fill("");
    }
    await next.click();
    assert.equal(await pageLabel(), label(2));

    // This term appears in the full article body, outside the lightweight index.
    const term = "memdir.ts";
    const entry = index.find(post => post.url === memoryUrl);
    assert(!JSON.stringify(entry).toLowerCase().includes(term));
    await search.fill(term);
    await memory().waitFor();
    assert.equal(await pageLabel(), label(1, 1));
    assert(requests.includes("/pagefind/pagefind.js"));
    assert(await list.evaluate(el => el.scrollHeight <= el.clientHeight));
    await rail.waitFor({ state: "hidden" });

    await search.fill("");
    if (!mobile) {
      await page.keyboard.press("ArrowDown");
      assert(await rows.first().evaluate(el => document.activeElement === el));
      await page.keyboard.press("ArrowDown");
      assert.equal(await rows.nth(1).getAttribute("aria-current"), "true");
      assert(await rows.nth(1).evaluate(el => document.activeElement === el));
      const target = await rows.nth(1).getAttribute("href");
      assert.equal(
        await bag
          .getByRole("link", { name: "展开全文阅读 ↗" })
          .getAttribute("href"),
        target
      );
    }

    await page.keyboard.press("Escape");
    await bag.waitFor({ state: "hidden" });
    assert(await open.evaluate(el => document.activeElement === el));
    await open.click();
    assert.equal(
      requests.filter(request => request === "/posts-index.json").length,
      1
    );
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
    const readerFit = await fit();
    assert.equal(readerFit.viewport, width);
    assert.equal(readerFit.document, readerFit.layout);
    assert.equal(
      await top.locator("[data-reader-home]").getAttribute("href"),
      "/"
    );
    const themeButton = top.locator("[data-theme-toggle]");
    assert(await themeButton.isVisible());
    await page
      .getByRole("button", { name: "复制代码", exact: true })
      .first()
      .waitFor({ state: "attached" });
    const native = await page.evaluate(() => {
      const root = getComputedStyle(
        document.documentElement,
        "::-webkit-scrollbar-thumb"
      );
      const code = getComputedStyle(
        document.querySelector("#article pre"),
        "::-webkit-scrollbar-thumb"
      );
      return [
        getComputedStyle(document.documentElement).scrollbarWidth,
        root.borderTopLeftRadius,
        code.borderTopLeftRadius,
        root.backgroundImage,
        code.backgroundImage,
      ];
    });
    assert.deepEqual(native.slice(0, 3), ["auto", "0px", "0px"]);
    assert(
      native.slice(3).every(css => css.includes("repeating-linear-gradient"))
    );
    await capture?.(
      `codex-${width}x${height}-${theme === "dark" ? "night" : "day"}.png`
    );

    await themeButton.click();
    await page.waitForFunction(
      original => document.documentElement.dataset.theme !== original,
      theme
    );
    await themeButton.click();
    await page.waitForFunction(
      expected => document.documentElement.dataset.theme === expected,
      theme
    );
    const toc = top.locator("[data-reader-toc-trigger]");
    await toc.click();
    assert.equal(await toc.getAttribute("aria-expanded"), "true");
    await page.locator("#reading-sheet[open]").waitFor();
    assert(
      (await page.locator("#reading-sheet [data-toc-target]").count()) > 4
    );
    const sheet = page.locator("#reading-sheet");
    const sheetRail = sheet.locator(".px-scroll-rail");
    await sheetRail.waitFor();
    assert.equal(
      await sheet
        .locator(".reading-sheet-list")
        .evaluate(el => getComputedStyle(el).scrollbarWidth),
      "none"
    );
    await capture?.(
      `codex-toc-${width}x${height}-${theme === "dark" ? "night" : "day"}.png`
    );
    await page.keyboard.press("Escape");
    await page.locator("#reading-sheet").waitFor({ state: "hidden" });
    assert(await toc.evaluate(el => document.activeElement === el));
    await page.evaluate(() =>
      scrollTo({
        top: document.getElementById("article").offsetTop + 840,
        behavior: "instant",
      })
    );
    await page.waitForFunction(
      () =>
        parseInt(
          document.querySelector(
            "[data-pixel-reader-bar] [data-reading-progress]"
          ).textContent
        ) > 0
    );
    await top.locator("[data-reader-home]").click();
    await page.waitForURL(url => url.pathname === "/");
    await page
      .locator("#pixel-journey-root[data-pixel-ready] canvas")
      .waitFor();
    assert.equal(
      requests.filter(request => request === "/posts-index.json").length,
      1
    );
    return {
      entries: index.length,
      pageSize: size,
      totalPages,
      pixelScrollbar: true,
      lazyRequests: 1,
      drawerTop: box.y,
      fullText: term,
      readerReturn: true,
    };
  } finally {
    page.off("request", onRequest);
  }
}
