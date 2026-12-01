import assert from "node:assert/strict";

const dossierPreview = ".exhibition-lightbox";

export async function inspectEditorial(page, name, width) {
  if (name === "home") {
    await page
      .locator("#pixel-journey-root[data-pixel-ready] canvas")
      .waitFor();
    const home = await page.evaluate(() => {
      const cover = document.querySelector(".home-cover");
      const slot = cover.querySelector("#pixel-journey-root");
      const bounds = slot.getBoundingClientRect();
      return {
        zones: [...cover.querySelectorAll("[data-home-zone]")].map(
          zone => zone.dataset.homeZone
        ),
        featured: Number(cover.dataset.featuredCount),
        featuredRows: cover.querySelectorAll("[data-publication=featured]")
          .length,
        latest: [
          ...cover.querySelectorAll(
            "[data-home-zone=latest] [data-reading-minutes]"
          ),
        ].map(item => Number(item.dataset.readingMinutes)),
        slot: {
          height: bounds.height,
          radius: getComputedStyle(slot).borderRadius,
          assets: slot.dataset.assetsBase,
          themeSync: slot.dataset.themeSync,
          placeholder: slot
            .querySelector("[data-pixel-placeholder]")
            .textContent.trim(),
        },
        removedCoverElements: cover.querySelectorAll(
          "#hero-avatar, .portrait-socials, .cover-intro, .cover-persona"
        ).length,
        gameRequests: performance
          .getEntriesByType("resource")
          .filter(entry =>
            new URL(entry.name).pathname.startsWith("/pixel-journey/")
          ).length,
        film: [...cover.querySelectorAll(".cover-filmstrip .cover-frame")].map(
          frame => ({
            href: frame.getAttribute("href"),
            avif: frame.querySelector("source").getAttribute("srcset"),
            webp: frame.querySelector("img").getAttribute("src"),
            current: frame.querySelector("img").currentSrc,
            lqip: frame
              .querySelector("picture")
              .style.backgroundImage.startsWith('url("data:image/webp;base64,'),
          })
        ),
        originals: performance
          .getEntriesByType("resource")
          .filter(resource =>
            new URL(resource.name).pathname.startsWith("/assets/gallery/")
          ).length,
      };
    });
    const zones = [
      "journey",
      ...(home.featured ? ["featured"] : []),
      "latest",
      "visual-archive",
    ];
    assert.deepEqual(home.zones, zones);
    assert.equal(home.featuredRows, home.featured);
    assert(
      home.latest.length > 0 && home.latest.every(minutes => minutes >= 1)
    );
    const viewportHeight = page.viewportSize().height;
    const height =
      width < 768
        ? Math.min(280, Math.max(220, width * 0.54))
        : Math.min(
            380,
            Math.max(
              260,
              width >= 1024 && viewportHeight <= 768
                ? Math.min(width * 0.3, viewportHeight * 0.5)
                : width * 0.3
            )
          );
    assert(
      Math.abs(home.slot.height - height) < 1,
      "Game slot height contract"
    );
    assert.equal(home.slot.radius, "10px");
    assert.equal(home.slot.assets, "/pixel-journey/assets");
    assert.equal(home.slot.themeSync, "true");
    assert.match(home.slot.placeholder, /东京 · 横滨 · 京都 · 大阪/);
    assert.equal(home.removedCoverElements, 0);
    assert(home.gameRequests > 0);
    assert.equal(home.film.length, 4);
    assert.equal(home.originals, 0);
    for (const frame of home.film) {
      assert.match(frame.href, /^\/gallery\/[^/]+\/$/);
      assert.match(frame.avif, /^\/generated\/gallery\/.*-640\.avif$/);
      assert.match(frame.webp, /^\/generated\/gallery\/.*-640\.webp$/);
      assert(frame.lqip, "Missing filmstrip LQIP");
      if (width === 390 || width === 1440)
        assert.match(
          new URL(frame.current).pathname,
          /\/generated\/gallery\/.*-640\.(avif|webp)$/
        );
    }
    return {
      zones,
      featured: home.featured,
      latest: home.latest.length,
      slot: home.slot,
      previews: home.film.map(frame => frame.href),
    };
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
    home: [
      ["home-latest", "[data-home-zone=latest]"],
      ["home-visual-archive", "[data-home-zone=visual-archive]"],
    ],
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
