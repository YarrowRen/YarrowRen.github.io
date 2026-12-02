import assert from "node:assert/strict";

const dossierPreview = ".exhibition-lightbox";

export async function inspectEditorial(page, name, width) {
  if (name === "home") {
    await page
      .locator("#pixel-journey-root[data-pixel-ready] canvas")
      .waitFor();
    const home = await page.evaluate(() => {
      const world = document.querySelector("[data-pixel-world]");
      const slot = world.querySelector("#pixel-journey-root");
      const bounds = slot.getBoundingClientRect();
      const cabinet = world.querySelector(".px-cabinet").getBoundingClientRect();
      const resources = performance.getEntriesByType("resource").map(entry =>
        new URL(entry.name).pathname
      );
      return {
        height: world.getBoundingClientRect().height,
        viewport: innerHeight,
        scrollHeight: document.documentElement.scrollHeight,
        slot: { top: bounds.top, bottom: bounds.bottom, height: bounds.height },
        cabinet: { top: cabinet.top, bottom: cabinet.bottom },
        assets: slot.dataset.assetsBase,
        themeSync: slot.dataset.themeSync,
        placeholder: !!slot.querySelector("[data-pixel-placeholder]"),
        tools: world.querySelectorAll(".px-utility .px-button").length,
        dock: [...world.querySelectorAll(".px-dock .px-button")]
          .filter(button => button.getClientRects().length)
          .map(button => button.textContent.trim().replace(/\s+/g, " ")),
        links: [...world.querySelectorAll('#world-bag .px-bag-index-link, #world-gallery [data-gallery-direct], #world-profile a[href="/about/"]')]
          .map(link => link.getAttribute("href")),
        replaced: document.querySelectorAll(".site-header, .cover-filmstrip, [data-publication]").length,
        gameRequests: resources.filter(path => path.startsWith("/pixel-journey/")).length,
        originals: resources.filter(path => path.startsWith("/assets/gallery/")).length,
      };
    });
    assert.equal(home.height, home.viewport);
    assert.equal(home.scrollHeight, home.viewport);
    assert.equal(home.assets, "/pixel-journey/assets");
    assert.equal(home.themeSync, "true");
    assert(home.placeholder);
    assert.equal(home.replaced, 0);
    assert.equal(home.tools, 4);
    assert(home.gameRequests > 0);
    assert.equal(home.originals, 0);
    assert.deepEqual(home.links, ["/posts/", "/gallery/", "/about/"]);
    assert.deepEqual(home.dock, ["背包", "相册", "档案", width < 768 ? "地图" : "图鉴 0/5"]);
    if (width < 768) {
      assert(home.slot.top >= 44 && home.slot.bottom <= home.cabinet.top);
      assert(home.cabinet.bottom <= home.viewport);
    } else {
      assert.equal(home.slot.top, 0);
      assert.equal(home.slot.height, home.viewport);
    }
    return home;
  }

  if (name === "archive") {
    const titles = await page
      .locator(".archive-year-label h2")
      .allTextContents();
    const years = titles.map(Number);
    assert(years.length > 1);
    assert.deepEqual(
      years,
      [...years].sort((a, b) => b - a)
    );
    const rows = await page.locator("[data-publication=archive]").count();
    assert(rows >= 155);
    assert.equal(
      await page
        .locator(".archive-year-label")
        .first()
        .evaluate(el => getComputedStyle(el).position),
      width >= 768 ? "sticky" : "static"
    );
    return { years, rows };
  }

  if (name === "tags") {
    const counts = await page
      .locator("[data-topic-group]")
      .evaluateAll(groups =>
        groups.map(group => ({
          id: group.dataset.topicGroup,
          counts: [...group.querySelectorAll("[data-topic-count]")].map(item =>
            Number(item.dataset.topicCount)
          ),
        }))
      );
    const limits = {
      major: [10, Infinity],
      developing: [4, 9],
      references: [1, 3],
    };
    assert(counts.length > 1);
    for (const group of counts) {
      const [start, end] = limits[group.id];
      assert(group.counts.every(count => count >= start && count <= end));
      assert.deepEqual(
        group.counts,
        [...group.counts].sort((a, b) => b - a)
      );
    }
    return {
      groups: counts.map(group => ({
        id: group.id,
        topics: group.counts.length,
      })),
    };
  }

  if (name === "posts" || name === "posts-page-2") {
    assert(
      (await page
        .locator("[data-index-total]")
        .getAttribute("data-index-total")) >= 155
    );
    assert(
      (await page
        .getByRole("navigation", { name: "热门主题" })
        .locator("a")
        .count()) > 0
    );
    const rows = await page
      .locator("[data-publication=index] [data-reading-minutes]")
      .count();
    assert(rows > 0);
    return { rows };
  }

  if (name === "about") {
    const history = await page
      .locator(".about-chronology h3")
      .allTextContents();
    for (const organization of [
      "作业帮",
      "腾讯光子工作室群",
      "Hougarden",
      "奥克兰大学",
      "西南大学",
    ])
      assert(history.some(value => value.includes(organization)));
    assert((await page.locator(".about-stack dt").count()) >= 4);
    if (width >= 760) {
      const rows = await page
        .locator(".about-publication > section")
        .evaluateAll(sections =>
          sections.map(section =>
            Math.round(section.getBoundingClientRect().top)
          )
        );
      assert.equal(rows[0], rows[1]);
    }
    const profile = await page
      .locator(".profile-portrait")
      .evaluate(portrait => {
        const crop = portrait.querySelector(".portrait-crop");
        const image = portrait.querySelector("#hero-avatar");
        const cropBox = crop.getBoundingClientRect();
        const ring = portrait
          .querySelector(".portrait-ring")
          .getBoundingClientRect();
        return {
          links: [...portrait.querySelectorAll("nav a")].map(link =>
            link.getAttribute("href")
          ),
          fit: getComputedStyle(image).objectFit,
          radius: getComputedStyle(crop).borderRadius,
          overflow: getComputedStyle(crop).overflow,
          square: Math.abs(cropBox.width - cropBox.height) < 1,
          ringInsets: [
            cropBox.left - ring.left,
            cropBox.top - ring.top,
            ring.right - cropBox.right,
            ring.bottom - cropBox.bottom,
          ],
        };
      });
    assert.deepEqual(profile.links, [
      "https://github.com/YarrowRen",
      "https://www.linkedin.com/in/boyu-ren/",
      "mailto:yarrowren@gmail.com",
      "https://space.bilibili.com/353923033",
      "/rss.xml",
    ]);
    assert.equal(profile.fit, "cover");
    assert.equal(profile.radius, "50%");
    assert.equal(profile.overflow, "hidden");
    assert(
      profile.square &&
        profile.ringInsets.every(inset => Math.abs(inset - 5) < 1)
    );
    return { history, profile };
  }

  if (name === "character") {
    assert.equal(await page.locator(".dossier-intro .palette-chip").count(), 3);
    assert.equal(await page.getByRole("tab").count(), 5);
    assert.equal(await page.getByRole("tabpanel").count(), 1);
    assert.equal(
      await page.locator("#drawing-process video").getAttribute("preload"),
      "none"
    );
    if (width >= 720) {
      const plates = await page
        .locator(
          ".dossier-process [role=tabpanel]:not([hidden]) .character-image, .dossier-process video"
        )
        .evaluateAll(elements =>
          elements.map(element =>
            Math.round(element.getBoundingClientRect().height)
          )
        );
      assert.equal(plates.length, 2);
      assert.equal(plates[0], plates[1]);
    }
  }
}

export async function captureEditorial(page, name, theme, width, capture) {
  if (width !== 390 && width !== 1440) return;
  const scenes = {
    character: [["character-process", "#drawing-process"]],
  };
  for (const [file, selector] of scenes[name] ?? []) {
    await page
      .locator(selector)
      .evaluate(element =>
        element.scrollIntoView({ block: "start", behavior: "instant" })
      );
    if (name === "character") {
      await page.waitForFunction(
        () => !!document.querySelector("#drawing-process video").poster
      );
    }
    await capture(page, `${file}-${theme}-${width}.png`);
  }
}

export async function checkDossier(page) {
  await page.locator("[data-dossier][data-exhibition-ready]").waitFor();
  const preview = page.locator(dossierPreview);
  const image = page.locator("[data-exhibition-stage] img");
  const portrait = page.locator(".dossier-intro .character-image");
  await portrait.focus();
  await page.keyboard.press("Enter");
  await preview.waitFor();
  assert(await preview.evaluate(dialog => dialog.matches(":modal")));
  const first = await image.getAttribute("src");
  await page.keyboard.press("ArrowRight");
  assert.notEqual(await image.getAttribute("src"), first);
  for (let index = 0; index < 4; index++) {
    await page.keyboard.press("Tab");
    const inModalOrBrowser = await preview.evaluate(
      element =>
        element.contains(document.activeElement) ||
        document.activeElement === document.body
    );
    assert(inModalOrBrowser, "Focus escaped to interactive page content");
  }
  await page.keyboard.press("Escape");
  await preview.waitFor({ state: "hidden" });
  assert(await portrait.evaluate(plate => plate === document.activeElement));

  const tabs = page.getByRole("tab");
  const selected = index => tabs.nth(index).getAttribute("aria-selected");
  await tabs.first().focus();
  await page.keyboard.press("ArrowRight");
  assert(await tabs.nth(1).evaluate(tab => tab === document.activeElement));
  assert.equal(await selected(0), "true");
  await page.keyboard.press("Enter");
  assert.equal(await selected(1), "true");
  const active = page.getByRole("tabpanel");
  assert.equal(await active.getAttribute("data-step-panel"), "1");
  await page.keyboard.press("End");
  await page.keyboard.press("Space");
  assert.equal(await selected(4), "true");
  assert.equal(await active.getAttribute("data-step-panel"), "4");
}

export async function checkSlideContrast(page) {
  const ratio = await page
    .locator("[data-slides-fullscreen]")
    .evaluate(link => {
      const style = getComputedStyle(link);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      function luminance(color) {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        const values = [...ctx.getImageData(0, 0, 1, 1).data]
          .slice(0, 3)
          .map(byte => {
            const channel = byte / 255;
            return channel <= 0.04045
              ? channel / 12.92
              : ((channel + 0.055) / 1.055) ** 2.4;
          });
        return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
      }
      const ink = luminance(style.color);
      const paper = luminance(style.backgroundColor);
      return Number(
        ((Math.max(ink, paper) + 0.05) / (Math.min(ink, paper) + 0.05)).toFixed(
          3
        )
      );
    });
  assert(ratio >= 4.5, `Fullscreen link contrast ${ratio}:1 is below WCAG AA`);
  return ratio;
}
