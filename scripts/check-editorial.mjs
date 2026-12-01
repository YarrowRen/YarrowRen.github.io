import assert from "node:assert/strict";

const dossierPreview = ".exhibition-lightbox";

export async function inspectEditorial(page, name, width) {
  if (name === "home") {
    const home = await page.evaluate(() => {
      const cover = document.querySelector(".home-cover");
      const portrait = cover.querySelector(".cover-portrait");
      const intro = cover.querySelector(".cover-intro");
      const introBox = intro.getBoundingClientRect();
      const portraitBox = portrait.getBoundingClientRect();
      const crop = portrait.querySelector(".portrait-crop");
      const image = crop.querySelector("img");
      const ring = portrait.querySelector(".portrait-ring");
      const cropBox = crop.getBoundingClientRect();
      const ringBox = ring.getBoundingClientRect();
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
        columns: getComputedStyle(
          cover.querySelector(".cover-hero")
        ).gridTemplateColumns.split(" ").length,
        clear:
          innerWidth >= 860
            ? introBox.right <= portraitBox.left
            : introBox.bottom <= portraitBox.top,
        portraitPriority: cover.querySelector("#hero-avatar").fetchPriority,
        feed: portrait
          .querySelector("a[href='/rss.xml']")
          ?.getAttribute("aria-label"),
        removedCoverElements: cover.querySelectorAll(
          ".cover-actions, .cover-secondary, .cover-signature, .portrait-register, .portrait-caption, .portrait-frame, .cover-persona"
        ).length,
        portraitFit: getComputedStyle(image).objectFit,
        clip: {
          radius: getComputedStyle(crop).borderRadius,
          overflow: getComputedStyle(crop).overflow,
          square: Math.abs(cropBox.width - cropBox.height) < 1,
          ringInsets: [
            cropBox.left - ringBox.left,
            cropBox.top - ringBox.top,
            ringBox.right - cropBox.right,
            ringBox.bottom - cropBox.bottom,
          ],
        },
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
      "signature",
      ...(home.featured ? ["featured"] : []),
      "latest",
      "visual-archive",
    ];
    assert.deepEqual(home.zones, zones);
    assert.equal(home.featuredRows, home.featured);
    assert(
      home.latest.length > 0 && home.latest.every(minutes => minutes >= 1)
    );
    assert.equal(home.columns, width >= 860 ? 12 : 1);
    assert(home.clear, "Cover intro overlaps the portrait");
    assert.equal(home.portraitPriority, "high");
    assert.equal(home.feed, "RSS feed");
    assert.equal(home.removedCoverElements, 0);
    assert.equal(home.portraitFit, "cover");
    assert.equal(home.clip.radius, "50%");
    assert.equal(home.clip.overflow, "hidden");
    assert(home.clip.square);
    assert(home.clip.ringInsets.every(inset => Math.abs(inset - 5) < 1));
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
      portrait: home.clip,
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
        .getByRole("navigation", { name: "Popular topics" })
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
      "Zuoyebang",
      "Tencent Lightspeed",
      "Hougarden",
      "University of Auckland",
      "Southwest University",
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
    return { history };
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
