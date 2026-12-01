import assert from "node:assert/strict";

const canvas = "#pixel-journey-root[data-pixel-ready] canvas";

function watchGameResources() {
  window.journeyCLS = 0;
  const layout = new PerformanceObserver(list => {
    for (const entry of list.getEntries())
      if (!entry.hadRecentInput) window.journeyCLS += entry.value;
  });
  layout.observe({ type: "layout-shift", buffered: true });
  const nativeListen = EventTarget.prototype.addEventListener;
  const counts = new WeakMap();
  const gameSignals = new Set();
  EventTarget.prototype.addEventListener = function (type, listener, options) {
    const signal = options?.signal;
    if (signal && !signal.aborted && !options.once) {
      if (!counts.has(signal)) {
        counts.set(signal, 0);
        nativeListen.call(signal, "abort", () => counts.set(signal, 0), {
          once: true,
        });
      }
      counts.set(signal, counts.get(signal) + 1);
      if (this instanceof Element && this.matches(".pj-stage"))
        gameSignals.add(signal);
    }
    return nativeListen.call(this, type, listener, options);
  };

  const observers = {};
  for (const name of ["IntersectionObserver", "ResizeObserver"]) {
    const tracked = new Set();
    const Native = window[name];
    window[name] = class extends Native {
      observe(target, options) {
        if (target.matches(".pj-stage")) tracked.add(this);
        return super.observe(target, options);
      }
      disconnect() {
        tracked.delete(this);
        return super.disconnect();
      }
    };
    observers[name] = tracked;
  }

  const requests = new Set();
  const raf = window.requestAnimationFrame.bind(window);
  const cancel = window.cancelAnimationFrame.bind(window);
  let running = 0;
  let drawings = 0;
  window.requestAnimationFrame = callback => {
    const id = raf(time => {
      running = id;
      try {
        callback(time);
      } finally {
        requests.delete(id);
        running = 0;
      }
    });
    if (requests.has(running)) requests.add(id);
    return id;
  };
  window.cancelAnimationFrame = id => {
    requests.delete(id);
    cancel(id);
  };
  const draw = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (...args) {
    if (this.canvas.closest(".pj-stage")) {
      drawings++;
      if (running) requests.add(running);
    }
    return draw.apply(this, args);
  };
  window.journeyResources = () => ({
    listeners: [...gameSignals].reduce(
      (total, signal) => total + counts.get(signal),
      0
    ),
    intersection: observers.IntersectionObserver.size,
    resize: observers.ResizeObserver.size,
    raf: requests.size,
    drawings,
  });
}

export async function checkPixelJourney(page, routes, visit, width) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(watchGameResources);
  await visit(page, routes.home);
  const surface = page.locator(canvas);
  await surface.waitFor();
  const coverage = await surface.evaluate(el => {
    const area = el.parentElement.getBoundingClientRect();
    const image = el.getBoundingClientRect();
    return image.top <= area.top && image.bottom >= area.bottom;
  });
  assert(coverage, "The canvas covers the full stage without empty bands");
  await page.waitForFunction(
    () => performance.getEntriesByName("first-contentful-paint").length
  );
  const initial = await page.evaluate(() => {
    const firstPaint = performance.getEntriesByName("first-contentful-paint")[0]
      .startTime;
    const ready = performance.getEntriesByName("pixel-journey-ready")[0]
      .startTime;
    const assets = performance
      .getEntriesByType("resource")
      .filter(entry =>
        new URL(entry.name).pathname.startsWith("/pixel-journey/assets/")
      )
      .map(entry => ({
        path: new URL(entry.name).pathname,
        started: entry.startTime,
      }));
    return { firstPaint, ready, assets, cls: window.journeyCLS };
  });
  assert(initial.ready >= initial.firstPaint, "The placeholder painted first");
  assert(initial.ready - initial.firstPaint <= 1000, JSON.stringify(initial));
  assert.equal(initial.cls, 0);
  const startup = initial.assets.filter(
    asset => asset.started < initial.ready + 1000
  );
  assert(startup.length >= 4);
  assert(
    startup.every(({ path }) =>
      /\/(segments\/tokyo-east|characters\/yarrow|shared)\//.test(path)
    )
  );
  assert(initial.assets.every(({ path }) => !path.endsWith(".json")));
  await surface.focus();
  const frame = await surface.evaluate(el => el.toDataURL());
  await page.keyboard.down("ArrowRight");
  try {
    await page.waitForFunction(
      first => document.querySelector(".pj-stage canvas").toDataURL() !== first,
      frame
    );
  } finally {
    await page.keyboard.up("ArrowRight");
  }

  const sample = () =>
    surface.evaluate(el => [
      ...el.getContext("2d").getImageData(0, 0, 1, 1).data,
    ]);
  const light = await sample();
  const themeButton = page
    .locator(".site-header [data-theme-toggle]:visible")
    .first();
  if (!(await themeButton.count())) {
    await page.locator("#menu-btn").click();
    await page.locator(".nav-drawer [data-theme-toggle]").click();
    await page.keyboard.press("Escape");
  } else await themeButton.click();
  await page.locator('.pj-stage[data-theme="dark"]').waitFor();
  const dark = await sample();
  assert.notDeepEqual(dark, light);

  const themeToggle = () =>
    page.evaluate(() =>
      document.dispatchEvent(new CustomEvent("yarrow:toggle-theme"))
    );
  await themeToggle();
  await page.locator('.pj-stage[data-theme="light"]').waitFor();
  assert.deepEqual(await sample(), light);
  if (width < 640) {
    const buttons = await page
      .locator(".pj-touch button")
      .evaluateAll(elements =>
        elements.map(el => [el.offsetWidth, el.offsetHeight])
      );
    assert.deepEqual(buttons, [
      [44, 44],
      [44, 44],
      [44, 44],
    ]);
  }

  await surface.focus();
  await page.keyboard.press("Control+k");
  const query = page.locator("#command-query");
  await query.waitFor();
  await query.fill("京都");
  await page.keyboard.press("ArrowLeft");
  assert.equal(await query.inputValue(), "京都");
  assert(await query.evaluate(el => el === document.activeElement));
  await page.keyboard.press("Escape");
  await page.locator("#command-palette").waitFor({ state: "hidden" });
  await page.waitForFunction(() =>
    performance
      .getEntriesByType("resource")
      .some(entry => entry.name.includes("/segments/osaka/"))
  );
  assert.equal(await page.locator(".pj-stage[data-pixel-error]").count(), 0);

  const snapshot = () => page.evaluate(() => window.journeyResources());
  await page.waitForFunction(() => window.journeyResources().raf === 1);
  const active = await snapshot();
  assert(active.listeners > 0 && active.drawings > 0);
  assert.equal(active.intersection, 1);
  assert.equal(active.resize, 1);
  const navigationKey = await page.evaluate(() => {
    window.pixelSpaMarker = true;
    return window.pixelSpaMarker;
  });
  await page
    .locator('.chapter-nav a[href="/posts/"]')
    .evaluate(link => link.click());
  await page.waitForURL(/\/posts\/$/);
  await surface.waitFor({ state: "detached" });
  assert.equal(await page.evaluate(() => window.pixelSpaMarker), navigationKey);
  const afterSwap = await snapshot();
  assert.equal(afterSwap.raf, 0);
  assert.equal(afterSwap.listeners, 0);
  assert.equal(afterSwap.intersection, 0);
  assert.equal(afterSwap.resize, 0);
  return { ...initial, startup, active, afterSwap, light, dark };
}

export async function checkDeferredAnalytics(page, routes, visit) {
  const requests = { ga4: 0, counts: 0 };
  const count = request => {
    const url = new URL(request.url());
    if (
      url.hostname === "www.googletagmanager.com" &&
      url.pathname === "/gtag/js"
    )
      requests.ga4++;
    if (url.hostname === "busuanzi.ibruce.info") requests.counts++;
  };
  page.on("request", count);
  try {
    await visit(page, routes.home);
    await page.locator(canvas).waitFor();
    assert.deepEqual(requests, { ga4: 0, counts: 0 });
    await Promise.all([
      page.waitForRequest(/www\.googletagmanager\.com\/gtag\/js/),
      page.waitForRequest(/busuanzi\.ibruce\.info\/busuanzi/),
      page.keyboard.press("Shift"),
    ]);
    await page.locator("#busuanzi-stats").waitFor();
    assert.deepEqual(requests, { ga4: 1, counts: 1 });
    await page
      .locator('.chapter-nav a[href="/posts/"]')
      .evaluate(link => link.click());
    await page.waitForURL(/\/posts\/$/);
    await page.locator(".publication-index").first().waitFor();
    await page.keyboard.press("Shift");
    await page.locator("#busuanzi-stats").waitFor();
    assert.deepEqual(requests, { ga4: 1, counts: 2 });
    await visit(page, routes.about);
    await page.evaluate(
      () =>
        new Promise(resolve =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        )
    );
    assert.deepEqual(
      requests,
      { ga4: 1, counts: 2 },
      "Quiet initial About page"
    );
    await Promise.all([
      page.waitForRequest(/www\.googletagmanager\.com\/gtag\/js/),
      page.keyboard.press("Shift"),
    ]);
    await page.locator("#busuanzi-stats").waitFor();
    assert.deepEqual(requests, { ga4: 2, counts: 3 });
    return requests;
  } finally {
    page.off("request", count);
  }
}
