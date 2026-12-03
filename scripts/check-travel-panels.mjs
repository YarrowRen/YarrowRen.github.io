import assert from "node:assert/strict";

const prefsKey = "yarrow:pixel-rpg-v3";

async function readyImages(panel) {
  const broken = await panel
    .locator("picture img")
    .evaluateAll(async images => {
      await Promise.allSettled(images.map(image => image.decode()));
      return images
        .filter(image => !image.naturalWidth)
        .map(image => image.src);
    });
  assert.deepEqual(broken, []);
}

export async function checkTravelPanels(
  page,
  routes,
  visit,
  width,
  height,
  theme,
  capture
) {
  const mobile = width < 768;
  const screenshot = name =>
    capture?.(
      `travel-${name}-${width}x${height}-${theme === "dark" ? "night" : "day"}.png`
    );
  const watch = [];
  const requests = request => {
    const path = new URL(request.url()).pathname;
    if (
      path === "/gallery-index.json" ||
      path === "/posts-index.json" ||
      /^\/(?:generated\/gallery|assets\/gallery)\//.test(path)
    )
      watch.push(path);
  };
  page.on("request", requests);
  await page.addInitScript(() => {
    window.travelDraws = 0;
    window.travelCLS = 0;
    window.travelShifts = [];
    document.addEventListener("pixel-journey:review", ({ detail }) => {
      window.travelGame = detail;
    });
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (...args) {
      if (this.canvas.hasAttribute("data-profile-sprite")) window.travelDraws++;
      return draw.apply(this, args);
    };
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) {
        if (entry.hadRecentInput) continue;
        window.travelCLS += entry.value;
        window.travelShifts.push({
          time: entry.startTime,
          value: entry.value,
          sources: entry.sources.map(({ node, previousRect, currentRect }) => ({
            element: node?.nodeName,
            className: node?.getAttribute?.("class"),
            from: [
              previousRect.x,
              previousRect.y,
              previousRect.width,
              previousRect.height,
            ],
            to: [
              currentRect.x,
              currentRect.y,
              currentRect.width,
              currentRect.height,
            ],
          })),
        });
      }
    }).observe({ type: "layout-shift", buffered: true });
  });

  const nativeDialog = name =>
    page.locator("#world-" + (mobile ? "bag" : name));
  const opener = name =>
    page.locator(`[data-world-open="world-${name}"]`).filter({ visible: true });
  const gallery = page.locator('[data-travel-panel="gallery"]');
  const profile = page.locator('[data-travel-panel="profile"]');
  const darkroom = page.locator("[data-pixel-exhibition]");
  const active = async dialog =>
    assert(await dialog.evaluate(el => el.matches(":modal")));
  const close = async dialog => {
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
  };
  async function noOverflow(panel) {
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width
    );
    const sizes = await panel.evaluate(el => [el.clientWidth, el.scrollWidth]);
    assert.equal(sizes[0], sizes[1]);
  }
  async function noNativeScrollbar(area) {
    assert.deepEqual(
      await area.evaluate(el => [
        getComputedStyle(el).scrollbarWidth,
        getComputedStyle(el, "::-webkit-scrollbar").display,
      ]),
      ["none", "none"]
    );
  }

  try {
    await visit(page, routes.home + "?pixel-journey-review");
    const sprite = profile.locator("[data-profile-sprite]");
    await page.locator("#pixel-journey-root[data-pixel-ready]").waitFor();
    await page.waitForFunction(() => !!window.travelGame);
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(watch, []);
    const startupCLS = await page.evaluate(() => ({
      score: window.travelCLS,
      shifts: window.travelShifts,
    }));
    assert.equal(startupCLS.score, 0, JSON.stringify(startupCLS.shifts));

    // Opening the profile first must leave both content indexes deferred.
    await opener("profile").click();
    await active(nativeDialog("profile"));
    assert.equal(await gallery.isVisible(), false);
    await sprite.waitFor();
    await page.waitForFunction(() => window.travelDraws >= 2);
    assert.deepEqual(watch, []);
    await close(nativeDialog("profile"));
    assert(
      await opener("profile").evaluate(el => el === document.activeElement)
    );

    await page.evaluate(() => window.travelGame.jumpTo("kyoto"));
    await page.waitForFunction(
      () => window.travelGame.inspect().zone?.id === "kyoto"
    );
    const response = page.waitForResponse(
      response => new URL(response.url()).pathname === "/gallery-index.json"
    );
    await opener("gallery").click();
    const index = await (await response).json();
    assert.equal(index.length, 10);
    assert.equal(
      index.reduce((sum, entry) => sum + entry.photos.length, 0),
      332
    );
    await active(nativeDialog("gallery"));
    const cards = gallery.locator("[data-gallery-album]");
    const photos = gallery.locator("[data-gallery-photo]");
    const scrollArea = gallery.locator("[data-gallery-scroll]");
    const region = id => gallery.locator(`[data-gallery-region="${id}"]`);
    const city = gallery.locator("[data-gallery-city]");
    const previous = gallery.locator("[data-gallery-prev]");
    const next = gallery.locator("[data-gallery-next]");
    const pageNumber = gallery.locator("[data-gallery-page]");
    await cards.first().waitFor();
    assert.equal(await cards.count(), mobile ? 4 : 6);
    assert.equal(
      await cards.first().getAttribute("data-gallery-album"),
      "japan-kyoto"
    );
    assert.match(await city.innerText(), /京都/);
    await readyImages(gallery);
    await noOverflow(gallery);
    await noNativeScrollbar(scrollArea);
    await screenshot("albums");

    await region("nz").click();
    assert.equal(await region("nz").getAttribute("aria-pressed"), "true");
    assert.equal(await region("nz").innerText(), "新西兰 · 4");
    assert.equal(await cards.count(), 4);
    for (const id of await cards.evaluateAll(items =>
      items.map(item => item.dataset.galleryAlbum)
    ))
      assert.match(id, /^nz-/);
    await city.click();
    assert.equal(await region("japan").getAttribute("aria-pressed"), "true");
    assert.equal(await region("japan").innerText(), "日本 · 6");
    assert.equal(
      await cards.first().getAttribute("data-gallery-album"),
      "japan-kyoto"
    );
    assert.equal(
      await cards.locator("xpath=self::*[@data-gallery-nearby]").count(),
      1
    );
    await cards.first().click();
    await photos.first().waitFor();
    assert.equal(
      await gallery.locator("[data-gallery-name]").textContent(),
      "京都"
    );
    assert.equal(await photos.count(), mobile ? 8 : 12);
    const originalPage = await pageNumber.textContent();
    await next.click();
    assert.match(await pageNumber.textContent(), /^2 \/ /);
    assert.equal(
      await photos.first().getAttribute("data-gallery-photo"),
      mobile ? "8" : "12"
    );
    await previous.click();
    assert.equal(await pageNumber.textContent(), originalPage);
    await gallery.locator(".px-scroll-rail").waitFor();
    const footer = await gallery.locator(".px-gallery-lower").evaluate(el => {
      const rect = selector =>
        el.querySelector(selector).getBoundingClientRect();
      return {
        divider: getComputedStyle(el).borderBlockStartWidth,
        exifBottom: rect(".px-gallery-exif").bottom,
        exifLeft: rect(".px-gallery-exif").left,
        pagerTop: rect(".px-gallery-pager").top,
        pagerLeft: rect(".px-gallery-pager").left,
        actionLeft: rect(".px-gallery-darkroom").left,
        buttons: [...el.querySelectorAll("button")].map(button => [
          button.offsetWidth,
          button.offsetHeight,
        ]),
      };
    });
    assert.equal(footer.divider, "2px");
    assert(footer.buttons.every(([w, h]) => w >= 44 && h >= 44));
    assert(footer.actionLeft > footer.pagerLeft);
    assert(
      mobile
        ? footer.exifBottom <= footer.pagerTop + 1
        : footer.exifLeft < footer.pagerLeft &&
            footer.exifBottom > footer.pagerTop
    );
    await readyImages(gallery);
    await screenshot("gallery-grid");

    const kyoto = index.find(entry => entry.id === "japan-kyoto");
    const firstWithExif = kyoto.photos.findIndex(photo => photo.exif?.camera);
    assert(firstWithExif >= 0);
    for (let i = 0; i < Math.floor(firstWithExif / (mobile ? 8 : 12)); i++)
      await next.click();
    const trigger = gallery.locator(`[data-gallery-photo="${firstWithExif}"]`);
    await trigger.focus();
    assert.match(
      await gallery.locator("[data-gallery-exif]").innerText(),
      /ISO/
    );
    await trigger.click();
    await darkroom.waitFor();
    await active(darkroom);
    const count = darkroom.locator("[data-exhibition-count]");
    const exif = darkroom.locator("[data-exhibition-exif]");
    const roomImage = darkroom.locator("[data-exhibition-stage] img");
    const initial = await count.textContent();
    assert.match(await exif.innerText(), /ISO/);
    assert.match(
      await darkroom.locator("[data-exhibition-original]").getAttribute("href"),
      /\.(jpg|jpeg|png)$/i
    );
    assert(
      await roomImage.evaluate(async image => {
        await image.decode();
        return image.naturalWidth >= 640;
      })
    );
    await noOverflow(darkroom);
    await noNativeScrollbar(darkroom.locator("[data-exhibition-stage]"));
    await screenshot("darkroom");
    await page.keyboard.press("ArrowRight");
    assert.notEqual(await count.textContent(), initial);
    await darkroom.locator('[data-exhibition-step="-1"]').click();
    assert.equal(await count.textContent(), initial);
    await close(darkroom);
    assert(await trigger.evaluate(el => el === document.activeElement));
    assert(await nativeDialog("gallery").evaluate(dialog => dialog.open));
    assert.equal(
      watch.filter(path => path === "/gallery-index.json").length,
      1
    );
    assert.equal(watch.filter(path => path === "/posts-index.json").length, 0);

    if (mobile) {
      const drawer = nativeDialog("gallery");
      const albumTab = drawer.getByRole("tab", { name: "相册" });
      const profileTab = drawer.getByRole("tab", { name: "档案" });
      await albumTab.focus();
      await page.keyboard.press("Home");
      await drawer.getByRole("searchbox", { name: "搜索文章" }).waitFor();
      await albumTab.click();
      assert.equal(await albumTab.getAttribute("aria-selected"), "true");
      assert(
        await photos.first().isVisible(),
        "The photo page persists between mobile tabs"
      );
      await profileTab.click();
      assert.equal(await profileTab.getAttribute("aria-selected"), "true");
      assert.equal(
        await page.locator("#world-gallery").evaluate(dialog => dialog.open),
        false
      );
      assert.equal(
        await page.locator("#world-profile").evaluate(dialog => dialog.open),
        false
      );
      assert(
        await drawer.getByRole("button", { name: "返回像素旅途" }).isVisible()
      );
    } else {
      await close(nativeDialog("gallery"));
      assert(
        await opener("gallery").evaluate(el => el === document.activeElement)
      );
      await opener("profile").click();
    }
    await profile.waitFor();
    await active(nativeDialog("profile"));
    await noOverflow(profile);
    await noNativeScrollbar(profile.locator(".px-profile-content"));
    assert.equal(await profile.locator("[data-profile-equipment]").count(), 3);
    assert.equal(await profile.locator(".px-profile-chronology li").count(), 5);
    assert.equal(await profile.locator(".px-profile-socials a").count(), 5);
    assert.equal(await profile.locator("#busuanzi-stats").count(), 1);

    // A real storage event from another same-origin tab updates the visible shelf.
    const syncPage = await page.context().newPage();
    try {
      await syncPage.goto(new URL("/gallery-index.json", page.url()).href);
      await syncPage.evaluate(key => {
        const prefs = JSON.parse(localStorage.getItem(key) ?? "{}");
        localStorage.setItem(
          key,
          JSON.stringify({ ...prefs, collected: ["omamori"] })
        );
      }, prefsKey);
      const omamori = profile.locator('[data-world-item="omamori"]');
      await omamori.locator("small", { hasText: "已收集" }).waitFor();
      assert.equal(await omamori.getAttribute("data-collected"), "true");
      assert.equal(
        await profile.locator("[data-world-count]").textContent(),
        "1/16"
      );
      await omamori.click();
      assert.match(
        await profile.locator("[data-profile-hint]").innerText(),
        /织袋/
      );
      await profile.locator(".px-profile-content").evaluate(el => {
        el.scrollTop = 0;
      });
    } finally {
      await syncPage.close();
    }

    const figure = profile.locator("[data-profile-figure]");
    await page.waitForFunction(() => {
      const canvas = document.querySelector("[data-profile-sprite]");
      return canvas
        .getContext("2d")
        .getImageData(0, 0, canvas.width, canvas.height)
        .data.some((value, i) => i % 4 === 3 && value > 0);
    });
    await screenshot("profile");
    const chronology = profile.locator(".px-profile-chronology");
    const columns = await chronology.locator("li").evaluateAll(rows =>
      rows.map(row => {
        const date = row
          .querySelector(".px-profile-date")
          .getBoundingClientRect();
        const badge = row.querySelector(".px-profile-org");
        const title = row
          .querySelector(".px-profile-experience strong")
          .getBoundingClientRect();
        return [
          date.left,
          badge.getBoundingClientRect().left,
          title.left,
          date.top - title.bottom,
          getComputedStyle(badge).backgroundImage,
        ];
      })
    );
    for (const [date, badge, title, dateAfterTitle, image] of columns) {
      assert(
        [date, badge, title].every((x, i) => Math.abs(x - columns[0][i]) <= 1)
      );
      assert(
        mobile
          ? title > badge && Math.abs(date - title) <= 1 && dateAfterTitle >= 0
          : date < badge && badge < title
      );
      assert.match(image, /org-(zuoyebang|lightspeed|hougarden|uoa|swu)\.png/);
    }
    assert.equal(new Set(columns.map(row => row[4])).size, 5);
    await chronology.evaluate(el => el.scrollIntoView({ block: "center" }));
    await screenshot("chronology");
    await profile.locator(".px-profile-content").evaluate(el => {
      el.scrollTop = 0;
    });
    if (mobile) {
      const content = profile.locator(".px-profile-content");
      await content.evaluate(el => {
        el.scrollTop = el.scrollHeight;
      });
      await screenshot("profile-collection");
      await content.evaluate(el => {
        el.scrollTop = 0;
      });
    }
    for (let i = 0; i < 3; i++) await figure.click();
    assert.equal(await figure.getAttribute("aria-pressed"), "true");
    const hiddenAvatar = profile.locator("[data-profile-reveal]");
    await hiddenAvatar.waitFor();
    assert.match(
      await hiddenAvatar.evaluate(el => getComputedStyle(el).backgroundImage),
      /avatar-reveal\.svg/
    );
    for (let i = 0; i < 3; i++) await figure.click();
    assert.equal(await figure.getAttribute("aria-pressed"), "false");
    await close(nativeDialog("profile"));
    const stopped = await page.evaluate(() => window.travelDraws);
    await page.evaluate(
      () =>
        new Promise(resolve =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        )
    );
    assert.equal(await page.evaluate(() => window.travelDraws), stopped);
    const travelCLS = await page.evaluate(() => ({
      score: window.travelCLS,
      shifts: window.travelShifts,
    }));
    assert.equal(travelCLS.score, 0, JSON.stringify(travelCLS.shifts));
    return {
      albums: index.length,
      photos: 332,
      firstLoad: watch[0],
      collection: "1/16",
      cls: 0,
    };
  } finally {
    page.off("request", requests);
  }
}
