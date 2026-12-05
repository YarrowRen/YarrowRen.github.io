import assert from "node:assert/strict";

async function assertNoOldEntries(page) {
  const links = await page.locator("a[href]").evaluateAll(anchors =>
    anchors
      .map(anchor => new URL(anchor.href, location.origin))
      .filter(
        url =>
          url.origin === location.origin &&
          (/^\/posts(?:\/\d+)?\/?$/.test(url.pathname) ||
            /^\/(?:gallery|archives|about|search|tags)(?:\/|$)/.test(
              url.pathname
            ))
      )
      .map(url => url.pathname)
  );
  assert.deepEqual(links, []);
}

export async function checkReaderSeams(
  page,
  routes,
  visit,
  width,
  height,
  theme,
  capture
) {
  const cases = [
    [routes.jlpt, "standard", false],
    [routes.memory, "standard", true],
    [routes.slides, "wide", false],
  ];
  const results = [];
  const measures = () =>
    page.evaluate(() => {
      const rect = selector =>
        document.querySelector(selector).getBoundingClientRect();
      const bar = rect(".pixel-reader-bar");
      const tools = rect(".px-reader-tools");
      const main = rect(".reading-page");
      const heading = rect(".reading-heading");
      const article = rect(".reading-body");
      return {
        header: bar.left,
        headerTop: bar.top,
        headerWidth: bar.width,
        tools: tools.left,
        toolsWidth: tools.width,
        main: main.left,
        mainWidth: main.width,
        heading: heading.left,
        article: article.left,
        articleTop: article.top,
        paper: getComputedStyle(document.querySelector(".pixel-reader-bar"))
          .backgroundColor,
        insets: [".reading-heading", ".reading-body"].map(
          selector =>
            getComputedStyle(document.querySelector(selector), "::before").left
        ),
        viewport: document.documentElement.clientWidth,
        overflow:
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      };
    });

  for (const [route, layout, toc] of cases) {
    await visit(page, route);
    await page.locator("#article").waitFor();
    await page.evaluate(() => document.fonts.ready);
    const main = page.locator(".reading-page");
    assert.equal(await main.getAttribute("data-reading"), layout);
    assert.equal(
      (await main.getAttribute("data-reading-has-toc")) !== null,
      toc
    );
    const original = await measures();
    await page.evaluate(() => {
      window.yarrowCodexSeamScroll = Math.min(
        document.documentElement.scrollHeight - innerHeight,
        document.querySelector(".reading-body").getBoundingClientRect().top +
          scrollY +
          12
      );
      scrollTo({ top: window.yarrowCodexSeamScroll, behavior: "instant" });
    });
    await page.waitForFunction(
      () => scrollY > 0 && Math.abs(scrollY - window.yarrowCodexSeamScroll) <= 1
    );
    const after = await measures();
    for (const state of [original, after]) {
      assert(Math.abs(state.header) <= 1 && Math.abs(state.headerTop) <= 1);
      assert(Math.abs(state.headerWidth - state.viewport) <= 1);
      assert(Math.abs(state.toolsWidth - state.mainWidth) <= 1);
      for (const x of [state.main, state.heading, state.article])
        assert(Math.abs(state.tools - x) <= 1, JSON.stringify(state));
      assert.deepEqual(state.insets, ["0px", "0px"]);
      assert.equal(
        state.paper,
        theme === "dark" ? "rgb(24, 28, 34)" : "rgb(248, 247, 243)"
      );
      assert.equal(state.overflow, 0);
    }
    assert(await page.locator("button[data-command-trigger]").isVisible());
    await assertNoOldEntries(page);
    if ((width === 390 || width === 1440) && (toc || layout === "wide"))
      await capture?.(
        `codex-seam-${toc ? "toc" : layout}-${width}x${height}-${theme === "dark" ? "night" : "day"}.png`
      );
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
  await page
    .locator("#pixel-journey-root[data-pixel-ready]")
    .waitFor({ state: "attached" });
  await page.waitForFunction(() =>
    document
      .querySelector("[data-command-trigger]")
      ?.getAttribute("aria-controls")
  );
  const home = page.url();
  await page.evaluate(() => {
    window.phase35Home = true;
  });
  await page.keyboard.press("Control+k");
  await query.waitFor();
  await assertNoOldEntries(page);
  const entries = modal.getByRole("option");
  for (const title of [
    "像素旅途",
    "知识背包",
    "旅拍相册",
    "旅人档案",
    "世界地图",
    "御朱印帐图鉴",
  ])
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
  await page.waitForFunction(() =>
    document.activeElement?.matches("[data-bag-query]")
  );
  assert.equal(await bagSearch.inputValue(), fullText);
  assert.equal(page.url(), home);
  await bag.locator(`[data-bag-row][href="${routes.memory}"]`).waitFor();
  await assertNoOldEntries(page);

  await visit(page, routes.memory);
  const tags = page.locator('.reading-end a[href^="/?panel=bag&tag="]');
  const tagLink = tags.last();
  await tagLink.waitFor({ state: "attached" });
  const tag = new URL(
    await tagLink.getAttribute("href"),
    page.url()
  ).searchParams.get("tag");
  assert(tag);
  await tagLink.click();
  await page.waitForURL(/\/\?panel=bag&tag=/);
  await bag.locator("[data-bag-row]").first().waitFor();
  assert.equal(
    await bag
      .locator('.px-bag-filters [aria-pressed="true"]')
      .getAttribute("data-bag-filter"),
    "tag:" + tag
  );
  const index = await page.evaluate(() =>
    fetch("/posts-index.json").then(r => r.json())
  );
  const matches = new Set(
    index.filter(post => post.tags.includes(tag)).map(post => post.url)
  );
  assert(matches.size > 0);
  const rows = await bag
    .locator("[data-bag-row]")
    .evaluateAll(links => links.map(link => link.pathname));
  assert(rows.every(path => matches.has(decodeURI(path))));
  await assertNoOldEntries(page);
  return { retry: fetches, tag, results: matches.size, inPlace: true };
}

export async function checkPhase45(page, routes, visit, capture, width) {
  const desktop = width >= 768;
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem(
      "yarrow:pixel-rpg-v3",
      JSON.stringify({ collected: ["omamori", "takeuma"] })
    );
    document.addEventListener("pixel-journey:review", event => {
      window.reviewGame = event.detail;
    });
  });
  await visit(page, routes.home + "?pixel-journey-review");
  await page.waitForFunction(() => window.reviewGame);
  const stage = page.locator("#pixel-journey-root canvas");
  const box = page.locator("#world-book");
  const opener = name =>
    page.locator(`[data-world-open="world-${name}"]`).filter({ visible: true });
  let collected = 2;
  await page.evaluate(async () => {
    await document.fonts.load('16px "Fusion Pixel UI"', "图鉴");
  });
  assert.match(
    await opener("book").evaluate(el => getComputedStyle(el).fontFamily),
    /Fusion Pixel UI/
  );
  assert.equal(
    await stage.evaluate(el => getComputedStyle(el).userSelect),
    "none"
  );
  const assets = await page.evaluate(() => {
    const entry = document.querySelector("[data-train-entry]");
    const readyAt = performance.getEntriesByName("pixel-journey-ready")[0]
      .startTime;
    const requested = performance
      .getEntriesByType("resource")
      .filter(
        ({ name, responseEnd }) =>
          /(?:\/ui\/drop-|\/items\/drops\.png)/.test(name) &&
          responseEnd <= readyAt
      )
      .map(({ name }) => name);
    return {
      loaded: Number(entry.dataset.loaded),
      total: Number(entry.dataset.total),
      requested: [...new Set(requested)].sort(),
      expected: window.reviewGame.catalog.items.map(({ src }) => src).sort(),
    };
  });
  assert.deepEqual([assets.loaded, assets.total], [75, 75]);
  assert.equal(assets.expected.length, 16);
  assert.deepEqual(assets.requested, assets.expected);

  if (desktop) {
    const moon = await stage.evaluate(canvas => {
      const context = canvas.getContext("2d");
      const { skyRows } = window.reviewGame.inspect().view;
      const x = Math.round((canvas.width / 2) * 0.77) * 2;
      const y = (skyRows - Math.round(skyRows * 0.56)) * 2;
      const at = (px, py) => [...context.getImageData(px, py, 1, 1).data];
      return { center: at(x, y), shoulder: at(x + 10, y), sky: at(x + 25, y) };
    });
    assert(
      moon.center[0] > 185 && moon.shoulder[0] > 185 && moon.sky[0] < 130,
      JSON.stringify(moon)
    );
    assert(await page.evaluate(() => window.reviewGame.dropOnce()));
    await page.waitForFunction(
      () => window.reviewGame.inspect().drops.active[0]?.ready
    );
    await page.waitForFunction(() => {
      const { ready, id } = window.reviewGame.inspect().drops.active[0] ?? {};
      return (
        ready &&
        performance
          .getEntriesByType("resource")
          .some(({ name }) => name.endsWith("/drop-" + id + ".png"))
      );
    });
    const painted = await page.waitForFunction(() => {
      const canvas = document.querySelector("#pixel-journey-root canvas");
      const game = window.reviewGame.inspect();
      const drop = game.drops.active[0];
      if (!drop?.ready) return undefined;
      const x = Math.round(drop.x - game.cameraX);
      const y = Math.round(drop.y) + game.view.skyRows;
      const context = canvas.getContext("2d");
      const pixels = context.getImageData(
        (x - 12) * 2,
        (y - 16) * 2,
        50,
        34
      ).data;
      let highlight = 0;
      for (let i = 0; i < pixels.length; i += 4)
        if (pixels[i] >= 160 && pixels[i + 1] >= 190 && pixels[i + 2] >= 206)
          highlight++;
      if (highlight < 20) return undefined;
      window.reviewGame.pause();
      return {
        id: drop.id,
        highlight,
        direction: drop.x > game.travelX ? "ArrowRight" : "ArrowLeft",
      };
    });
    const bubble = await painted.jsonValue();
    assert(!["omamori", "takeuma"].includes(bubble.id));
    assert(bubble.highlight >= 20, JSON.stringify(bubble));
    await capture(`night-moon-drop-${width}.png`);
    await page.evaluate(() => window.reviewGame.resume());
    await stage.focus();
    await page.keyboard.down(bubble.direction);
    try {
      await page.waitForFunction(() => {
        const toast = document.querySelector(".pj-pickup");
        if (
          window.reviewGame.inspect().drops.collected !== 3 ||
          toast?.hidden !== false ||
          !toast.style.translate
        )
          return false;
        window.reviewGame.pause();
        return true;
      });
    } finally {
      await page.keyboard.up(bubble.direction);
    }
    assert(await page.locator(".pj-pickup").isVisible());
    await capture(`bubble-pickup-${width}.png`);
    await page.evaluate(() => window.reviewGame.resume());
    collected++;
  }

  const repeated = [];
  const watchIcon = request => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/pixel-journey/ui/drop-")) repeated.push(path);
  };
  page.on("request", watchIcon);
  try {
    await opener("book").click();
    const bookIcons = box.locator(".px-item-art img");
    await bookIcons.first().waitFor();
    assert.deepEqual(
      await bookIcons.evaluateAll(nodes => nodes.map(img => img.naturalWidth)),
      Array(16).fill(48)
    );
    await page.evaluate(
      () =>
        new Promise(resolve =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        )
    );
    assert.deepEqual(repeated, [], "The book must reuse its preloaded icons");
  } finally {
    page.off("request", watchIcon);
  }
  const grid = box.locator(".px-item-list");
  assert.equal(await grid.locator("li").count(), 16);
  assert.equal(
    await grid.locator('[data-collected="true"]').count(),
    collected
  );
  assert.equal(
    await box.locator("[data-world-count]").textContent(),
    collected + "/16"
  );
  assert.equal(
    await grid.evaluate(
      el => getComputedStyle(el).gridTemplateColumns.split(" ").length
    ),
    4
  );
  await capture(`book-16-${width}.png`);
  await page.keyboard.press("Escape");

  await opener("profile").click();
  const profile = page.locator('[data-travel-panel="profile"]');
  await profile.waitFor();
  const roles = await profile
    .locator(".px-profile-experience span")
    .allTextContents();
  for (const role of [
    "NLP算法工程师",
    "机器学习工程师（Intern）",
    "AI Scientist（PT）",
    "一等荣誉人工智能理学硕士",
  ])
    assert(roles.includes(role), role);
  assert.equal(await profile.locator(".px-profile-collection li").count(), 16);
  assert.equal(
    await profile
      .locator(".px-profile-collection")
      .evaluate(
        el => getComputedStyle(el).gridTemplateColumns.split(" ").length
      ),
    4
  );
  const external = await profile
    .locator(".px-profile-socials a")
    .evaluateAll(links =>
      links
        .filter(link => !link.href.startsWith("mailto:"))
        .map(link => [link.target, link.rel])
    );
  assert.deepEqual(
    external,
    Array.from({ length: 4 }, () => ["_blank", "noopener noreferrer"])
  );
  assert.equal(
    await profile.locator('a[href^="mailto:"]').getAttribute("target"),
    null
  );
  const chronology = profile.locator(".px-profile-chronology");
  await chronology.scrollIntoViewIfNeeded();
  await capture(`profile-emblems-${width}.png`);
  await page.keyboard.press("Escape");

  await page.keyboard.press("Control+k");
  const command = page.locator("#command-palette");
  const input = command.locator("input");
  await input.waitFor();
  assert.equal(
    await input.evaluate(el => getComputedStyle(el).userSelect),
    "text"
  );
  await input.fill("Claude");
  await command.locator("mark").first().waitFor();
  const geometry = await command.evaluate(el => ({
    bottom: el.getBoundingClientRect().bottom,
    height: innerHeight,
  }));
  assert(
    geometry.bottom <= geometry.height - 16 + 0.01,
    JSON.stringify(geometry)
  );
  await capture(`command-viewport-${width}.png`);
  await page.keyboard.press("Escape");

  await visit(page, routes.memory);
  const styles = await page.evaluate(() => {
    const read = name => {
      const css = getComputedStyle(document.querySelector(name));
      return [css.fontFamily, css.userSelect];
    };
    return {
      title: read(".reading-title"),
      prose: read(".reading-body"),
      code: read("pre"),
      top: read(".pixel-reader-bar .px-button"),
    };
  });
  for (const name of ["title", "prose", "code"]) {
    assert(!styles[name][0].includes("Fusion Pixel UI"));
    assert.equal(styles[name][1], "text");
  }
  assert.equal(styles.top[1], "none");
  assert.match(styles.top[0], /Fusion Pixel UI/);
  return {
    items: 16,
    assets: 5,
    selection: true,
    modalBottom: geometry.bottom,
  };
}
