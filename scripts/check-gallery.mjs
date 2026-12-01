import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const manifest = JSON.parse(
  readFileSync("src/generated/gallery-manifest.json", "utf8")
);
const box = ".exhibition-lightbox";
const stage = "[data-exhibition-stage]";
const toneOrder = ["darkroom", "white", "adaptive"];

function frames(page) {
  return page.locator(".exhibition-photo[data-exhibition-frame]");
}

async function closeBox(page, dialog) {
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await page.waitForFunction(
    () => !document.body.hasAttribute("data-lightbox-open")
  );
}

export async function captureGallery(page, name, theme, width, capture) {
  if (![390, 1440].includes(width)) return;
  if (name === "gallery" && width === 1440) {
    await page.getByRole("button", { name: "索引列表" }).click();
    await page.locator(".exhibition-table tbody a").nth(1).focus();
    await page
      .locator(".exhibition-index-preview[data-active] img")
      .evaluate(img => img.decode());
    await capture(page, `gallery-index-${theme}-${width}.png`);
  } else if (name === "asakusa") {
    const dialog = page.locator(box);
    const opener = frames(page).first();
    await opener.click();
    await dialog.waitFor();
    for (let index = 0; index < toneOrder.length; index++) {
      const mode = await dialog.getAttribute("data-tone");
      await dialog.locator(stage + " img").evaluate(img => img.decode());
      await capture(page, `lightbox-${mode}-${theme}-${width}.png`);
      await page.keyboard.press("b");
    }
    await dialog.getByRole("button", { name: "胶片带" }).click();
    await capture(page, `lightbox-filmstrip-${theme}-${width}.png`);
    await closeBox(page, dialog);
  }
}

export async function checkGalleryIndex(page, width) {
  const grid = page.locator("#exhibition-grid");
  const index = page.locator("#exhibition-index");
  const choose = name => page.getByRole("button", { name });
  const initial = await grid.locator("li").count();
  assert.equal(initial, 10);
  assert.equal(await page.getByRole("heading", { name: "画廊" }).count(), 1);
  assert.match(
    await page.locator(".exhibition-heading p").textContent(),
    /10 处旅程\s*·\s*332 张照片\s*·\s*日本与新西兰/
  );
  assert.equal(await page.locator("img[src^='/assets/gallery/']").count(), 0);
  assert.equal(
    await grid.locator("source[type='image/avif']").count(),
    initial
  );
  assert.equal(
    await grid.locator("picture[style*='data:image/webp;base64']").count(),
    initial
  );
  await choose(/^日本/).click();
  assert.equal(await grid.locator("li:visible").count(), 6);
  await choose("索引列表").click();
  await index.waitFor();
  assert.equal(await grid.isVisible(), false);
  assert.equal(await index.locator("tbody tr:visible").count(), 6);
  await choose(/^新西兰/).click();
  assert.equal(await index.locator("tbody tr:visible").count(), 4);
  assert.equal(await index.locator("thead th").count(), 5);
  const firstLink = index.locator("tbody tr:visible a").first();
  if (width >= 1024) {
    await firstLink.hover();
    const preview = index.locator(".exhibition-index-preview[data-active] img");
    await preview.waitFor();
    await preview.evaluate(img => img.decode());
    const first = await preview.evaluate(img => img.currentSrc);
    assert.match(first, /\/generated\/gallery\/nz-/);
    await index.locator("tbody tr:visible a").nth(1).focus();
    await page.waitForFunction(previous => {
      const image = document.querySelector(
        ".exhibition-index-preview[data-active] img"
      );
      return image?.complete && image.currentSrc !== previous;
    }, first);
  }
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth
    ),
    0
  );
  await choose("展厅视图").click();
  assert.equal(await grid.locator("li:visible").count(), 4);
  await choose(/^全部/).click();
  assert.equal(await grid.locator("li:visible").count(), initial);
}

export async function checkGalleryRoom(page, width) {
  const photos = frames(page);
  const layout = await photos.evaluateAll(items =>
    items.map(item => {
      const bounds = item.getBoundingClientRect();
      const picture = item.querySelector("picture");
      return {
        index: Number(item.dataset.photoIndex),
        top: bounds.top,
        left: bounds.left,
        ratio: bounds.width / bounds.height,
        expected: parseFloat(item.style.getPropertyValue("--photo-ratio")),
        avif: picture.querySelector("source").srcset,
        webp: picture.querySelector("img").src,
        placeholder: picture.style.getPropertyValue("--gallery-lqip"),
      };
    })
  );
  assert(layout.length > 1);
  for (const [index, frame] of layout.entries()) {
    assert.equal(frame.index, index);
    assert(Math.abs(frame.ratio - frame.expected) < 0.01);
    assert.match(frame.avif, /\/generated\/gallery\/.*-640\.avif$/);
    assert.match(frame.webp, /\/generated\/gallery\/.*-640\.webp$/);
    assert.match(frame.placeholder, /^url\("data:image\/webp;base64,/);
    const previous = layout[index - 1];
    if (previous) {
      assert(frame.top >= previous.top - 0.5);
      if (Math.abs(frame.top - previous.top) < 0.5)
        assert(frame.left > previous.left);
    }
  }
  if (width >= 768) assert(Math.abs(layout[0].top - layout[1].top) < 0.5);
  const cover = page.locator(".exhibition-opening-image img");
  assert.match(await cover.getAttribute("src"), /-1440\.webp$/);
  const coverSrc = await cover.evaluate(async image => {
    await image.decode();
    return image.currentSrc;
  });
  assert.match(coverSrc, width < 768 ? /-640\.avif$/ : /-1440\.avif$/);

  const map = page.getByRole("button", { name: "查看交互地图" });
  assert.equal(await page.locator("#exhibition-map iframe").count(), 0);
  const hasMapRequest = () =>
    page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .some(entry => entry.name.startsWith("https://maps.google.com/"))
    );
  assert.equal(await hasMapRequest(), false);
  await map.click();
  const iframe = page.locator("#exhibition-map iframe");
  await iframe.waitFor();
  assert.match(
    await iframe.getAttribute("src"),
    /^https:\/\/maps\.google\.com\/maps\?q=/
  );
  await page.waitForFunction(() =>
    performance
      .getEntriesByType("resource")
      .some(entry => entry.name.startsWith("https://maps.google.com/"))
  );
  await page.getByRole("button", { name: "收起地图" }).click();
  assert.equal(await iframe.isVisible(), false);
  return {
    coverSrc,
    frames: layout.length,
    horizontalRows: layout.some(
      (frame, index) =>
        index && Math.abs(frame.top - layout[index - 1].top) < 0.5
    ),
  };
}

async function dispatchTouch(page, points) {
  const session = await page.context().newCDPSession(page);
  try {
    let active = false;
    for (const touchPoints of points) {
      const type = !touchPoints.length
        ? "touchEnd"
        : active
          ? "touchMove"
          : "touchStart";
      await session.send("Input.dispatchTouchEvent", { type, touchPoints });
      active = touchPoints.length > 0;
    }
  } finally {
    await session.detach();
  }
}

export async function checkGalleryLightbox(page, routes, visit, width) {
  await visit(page, routes.asakusa);
  const opener = frames(page).first();
  const imageUrl = () => dialog.locator(stage + " img").getAttribute("src");
  const dialog = page.locator(box);
  const count = dialog.locator("[data-exhibition-count]");
  const defaultImage = await opener.getAttribute("data-medium");
  const fullImage = await opener.getAttribute("data-full");
  assert.equal(
    await page.locator("body").getAttribute("data-lightbox-open"),
    null
  );
  await opener.hover();
  await opener.focus();
  // Astro's hover/focus prefetch timer runs after 80ms.
  await page.waitForTimeout(220);
  assert.equal(
    await page.evaluate(
      path =>
        performance
          .getEntriesByType("resource")
          .some(entry => new URL(entry.name).pathname === path),
      defaultImage
    ),
    false
  );
  await opener.click();
  await dialog.waitFor();
  await page.waitForFunction(
    () => document.body.dataset.lightboxOpen === "true"
  );
  assert.equal(await imageUrl(), defaultImage);
  const original = dialog.getByRole("link", { name: "查看原图" });
  assert.equal(await original.getAttribute("href"), fullImage);
  const link = await original.boundingBox();
  const closeButton = dialog.getByRole("button", { name: "关闭", exact: true });
  assert(await closeButton.evaluate(el => document.activeElement === el));
  const close = await closeButton.boundingBox();
  assert.deepEqual([link.width, link.height], [44, 44]);
  assert.equal(link.y + link.height / 2, close.y + close.height / 2);
  await page.keyboard.press("Tab");
  await original.focus();
  assert.equal(
    await original.evaluate(el => getComputedStyle(el).outlineStyle),
    "solid"
  );
  assert.equal(
    await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .some(entry =>
          new URL(entry.name).pathname.startsWith("/assets/gallery/")
        )
    ),
    false
  );
  assert.match(await count.textContent(), /^第 01 \/ 58 张$/);

  const exif = dialog.locator("[data-exhibition-exif]");
  assert(await exif.isVisible());
  assert.match(await exif.textContent(), /mm.*ƒ\/.*s.*ISO /);
  assert.equal(await dialog.locator("h2#exhibition-lightbox-title").count(), 1);
  await dialog.locator(stage).focus();
  await page.keyboard.press("Space");
  assert.equal(await exif.isVisible(), false);
  await page.keyboard.press("Space");
  assert(await exif.isVisible());

  const backgrounds = {};
  for (const tone of toneOrder) {
    assert.equal(await dialog.getAttribute("data-tone"), tone);
    backgrounds[tone] = await dialog.evaluate(
      el => getComputedStyle(el).backgroundColor
    );
    if (tone !== toneOrder.at(-1)) await page.keyboard.press("b");
  }
  assert.equal(backgrounds.white, "rgb(248, 247, 243)");
  assert.equal(new Set(Object.values(backgrounds)).size, 3);
  assert.equal(
    await page.evaluate(() => localStorage.getItem("yarrow-exhibition-tone")),
    "adaptive"
  );

  const strip = dialog.locator(".exhibition-filmstrip");
  const showStrip = dialog.getByRole("button", {
    name: "胶片带",
    exact: true,
  });
  assert.equal(await strip.isVisible(), false);
  await showStrip.click();
  assert.equal(
    await strip.locator("button").count(),
    await frames(page).count()
  );
  await strip.locator("button").nth(6).click();
  assert.match(await count.textContent(), /^第 07/);
  assert.equal(
    await strip
      .locator('button[aria-current="true"]')
      .getAttribute("data-exhibition-jump"),
    "6"
  );
  await showStrip.click();
  assert.equal(await strip.isVisible(), false);
  await page.keyboard.press("ArrowRight");
  assert.match(await count.textContent(), /^第 08/);
  assert.notEqual(
    await dialog.evaluate(el => getComputedStyle(el).backgroundColor),
    backgrounds.adaptive
  );
  await page.keyboard.press("ArrowLeft");
  assert.match(await count.textContent(), /^第 07/);
  await closeBox(page, dialog);
  assert(await opener.evaluate(el => el === document.activeElement));

  await opener.click();
  await dialog.waitFor();
  assert.equal(await dialog.getAttribute("data-tone"), "adaptive");
  assert.equal(await imageUrl(), defaultImage);
  const fullRequest = page.waitForRequest(
    request => new URL(request.url()).pathname === fullImage
  );
  await dialog.getByRole("button", { name: "放大" }).click();
  await fullRequest;
  assert.equal(await imageUrl(), fullImage);
  assert.equal(
    await dialog
      .getByRole("button", { name: "适配" })
      .getAttribute("aria-pressed"),
    "true"
  );
  await dialog.getByRole("button", { name: "适配" }).click();
  assert.equal(await imageUrl(), defaultImage);
  await dialog.locator(stage).dblclick();
  assert.equal(await imageUrl(), fullImage);
  await dialog.locator(stage).dblclick();
  assert.equal(await imageUrl(), defaultImage);

  if (width === 390) {
    const bounds = await dialog.locator(stage).boundingBox();
    const x = Math.round(bounds.x + bounds.width / 2);
    const y = Math.round(bounds.y + bounds.height / 2);
    await dispatchTouch(page, [[{ x: x + 65, y }], [{ x: x - 85, y }], []]);
    await page.waitForFunction(() =>
      document
        .querySelector("[data-exhibition-count]")
        .textContent.startsWith("第 02")
    );
    await dispatchTouch(page, [[{ x, y }], [], [{ x, y }], []]);
    await dialog.getByRole("button", { name: "适配" }).click();
    await dispatchTouch(page, [
      [
        { x: x - 26, y, id: 1 },
        { x: x + 26, y, id: 2 },
      ],
      [
        { x: x - 66, y, id: 1 },
        { x: x + 66, y, id: 2 },
      ],
      [],
    ]);
    await dialog.getByRole("button", { name: "适配" }).waitFor();
    await dialog.getByRole("button", { name: "适配" }).click();
    await dispatchTouch(page, [[{ x, y: y - 50 }], [{ x, y: y + 97 }], []]);
    await dialog.waitFor({ state: "hidden" });
  } else {
    await closeBox(page, dialog);
  }
  await page.waitForFunction(
    () => !document.body.hasAttribute("data-lightbox-open")
  );
  assert(await opener.evaluate(el => el === document.activeElement));

  await visit(page, routes.wellington);
  const noExif = frames(page).first();
  await noExif.click();
  await dialog.waitFor();
  assert.equal(await dialog.getAttribute("data-tone"), "adaptive");
  assert.equal(await exif.isVisible(), false);
  assert.equal(
    await dialog.getByRole("button", { name: "拍摄信息" }).count(),
    0
  );
  await closeBox(page, dialog);
  return { backgrounds, gestureTests: width === 390 };
}

export async function installLayoutShiftObserver(page) {
  await page.addInitScript(() => {
    let session = 0;
    let firstTime = -Infinity;
    let lastTime = -Infinity;
    window.galleryCLS = 0;
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) {
        if (entry.hadRecentInput) continue;
        if (
          entry.startTime - lastTime >= 1000 ||
          entry.startTime - firstTime >= 5000
        ) {
          session = 0;
          firstTime = entry.startTime;
        }
        session += entry.value;
        lastTime = entry.startTime;
        window.galleryCLS = Math.max(window.galleryCLS, session);
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
}

const originalByDerived = new Map(
  manifest.albums.flatMap(album =>
    album.photos.flatMap(photo =>
      [photo.avif.src, photo.webp.src, photo.medium.src, photo.mediumAvif?.src]
        .filter(Boolean)
        .map(src => [src, photo.full])
    )
  )
);

export async function measureGallery(page) {
  const current = await page.evaluate(async () => {
    await document.fonts.ready;
    const photos = [
      ...document.querySelectorAll("picture[data-gallery-media] img"),
    ];
    await Promise.all(
      photos
        .filter(img => {
          const bounds = img.getBoundingClientRect();
          return bounds.bottom > 0 && bounds.top < innerHeight;
        })
        .map(img => img.decode())
    );
    await new Promise(resolve => setTimeout(resolve, 300));
    const media = performance.getEntriesByType("resource").flatMap(entry => {
      const path = new URL(entry.name).pathname;
      return /^\/(generated\/gallery|assets\/gallery)\//.test(path)
        ? [{ path, transfer: entry.transferSize, body: entry.encodedBodySize }]
        : [];
    });
    return { cls: window.galleryCLS, media };
  });
  assert(current.cls <= 0.02, `Gallery CLS ${current.cls}`);
  assert(current.media.length > 0);
  assert(
    current.media.every(({ path }) => path.startsWith("/generated/gallery/")),
    "First view requested originals"
  );
  assert(
    current.media.every(({ transfer }) => transfer > 0),
    "Cold-load gallery transfer is missing"
  );
  const originals = [
    ...new Set(current.media.map(({ path }) => originalByDerived.get(path))),
  ];
  assert(originals.every(Boolean), "Missing reference original");
  const bytes = current.media.reduce((total, item) => total + item.transfer, 0);
  const baseline = await page.evaluate(async originals => {
    await Promise.all(
      originals.map(src =>
        fetch(src, { cache: "no-store" }).then(response => {
          if (!response.ok)
            throw Error(`Original baseline HTTP ${response.status} for ${src}`);
          return response.arrayBuffer();
        })
      )
    );
    const urls = new Set(
      originals.map(src => new URL(src, location.href).href)
    );
    return performance
      .getEntriesByType("resource")
      .filter(entry => urls.has(entry.name))
      .reduce((total, item) => total + item.transferSize, 0);
  }, originals);
  assert(baseline > 0, "Original baseline missing");
  const reduction = 1 - bytes / baseline;
  assert(
    reduction >= 0.75,
    `Gallery transfer reduction ${(reduction * 100).toFixed(2)}% (${bytes} / ${baseline})`
  );
  return {
    cls: current.cls,
    bytes,
    baseline,
    reduction,
    requested: current.media.length,
    matchedOriginals: originals.length,
  };
}
