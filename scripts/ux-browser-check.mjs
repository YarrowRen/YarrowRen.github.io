import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import { staticPreview } from "./serve-static.mjs";
import { checkBackpack } from "./check-backpack.mjs";
import { checkTravelPanels } from "./check-travel-panels.mjs";
import {
  checkPhase45,
  checkReaderSeams,
  checkWorldLinks,
} from "./check-v3-refinements.mjs";
import { checkReader } from "./check-reader.mjs";
import {
  checkDeferredAnalytics,
  checkNativeGameCache,
  checkPixelJourney,
} from "./check-pixel-journey.mjs";

const quick = process.argv.includes("--quick");
const screenshots = !quick && !process.env.UX_NO_SCREENSHOTS;
const artifactDir =
  process.env.UX_ARTIFACT_DIR ||
  (quick
    ? "artifacts/redesign-v2/v3-phase-4-5/quick"
    : "artifacts/redesign-v2/v3-phase-4-5");
const dimensions = [
  [390, 844],
  [768, 900],
  [1288, 640],
  [1440, 900],
];
const themes = ["light", "dark"];
const routes = {
  home: "/",
  memory: "/posts/claude-code-memory/",
  kairos: "/posts/claude-code-kairos/",
  autodream: "/posts/claude-code-autodream/",
  jlpt: "/posts/jlpt-n5/",
  "jp-manga-guide": "/posts/jp-manga-guide/#mandarake",
  slides: "/posts/claude-code-memory-slides/",
  "wide-math-table":
    "/posts/master-posts/media-access-control-multiplexing-protocols/",
  "master-post": "/posts/master-posts/java-method-reference-guide-examples/",
  404: "/404.html",
};
const retired = [
  "/posts/",
  "/posts/2/",
  "/about/",
  "/archives/",
  "/gallery/",
  "/gallery/NZ%20-%20Wellington/",
  "/tags/",
  "/tags/claude-code/",
  "/search/",
  "/character/",
];
const report = {
  mode: quick ? "quick" : "full",
  routeChecks: [],
  interactions: [],
  screenshots: [],
  consoleErrors: [],
  pageErrors: [],
  brokenImages: [],
  requestFailures: [],
  live2dRequests: [],
};
const started = performance.now();
const jobs = [];
const articlePictures = new Map();
let browser;
let server;
let base = process.env.UX_BASE_URL;

async function shareArticlePictures(context) {
  await context.route(
    /^https:\/\/(?:github\.com\/YarrowRen\/picx-images-hosting\/raw\/|raw\.githubusercontent\.com\/YarrowRen\/FileBackup\/)/,
    async route => {
      const url = route.request().url();
      if (!articlePictures.has(url)) {
        articlePictures.set(
          url,
          fetch(url, { signal: AbortSignal.timeout(15_000) })
            .then(async response => {
              const contentType = response.headers.get("content-type");
              if (!response.ok || !contentType?.startsWith("image/"))
                throw new Error(
                  `Image response ${response.status} ${contentType}: ${url}`
                );
              return {
                contentType,
                body: Buffer.from(await response.arrayBuffer()),
              };
            })
            .catch(() => null)
        );
      }
      const picture = await articlePictures.get(url);
      if (picture) await route.fulfill(picture);
      else await route.continue();
    }
  );
}

async function setupContext(
  theme,
  width,
  height,
  label = `reader ${width}`,
  engine = browser
) {
  const context = await engine.newContext({
    viewport: { width, height },
    colorScheme: theme,
    permissions: ["clipboard-read", "clipboard-write"],
  });
  context.setDefaultTimeout(18_000);
  context.on("page", page => {
    page.on("console", message => {
      if (message.type() === "error")
        report.consoleErrors.push({
          label,
          url: page.url(),
          message: message.text(),
        });
    });
    page.on("pageerror", error =>
      report.pageErrors.push({ label, url: page.url(), stack: error.stack })
    );
    page.on("request", request => {
      if (new URL(request.url()).pathname.startsWith("/avatar-widget/"))
        report.live2dRequests.push({ label, url: request.url() });
    });
    page.on("requestfailed", request => {
      if (request.failure()?.errorText !== "net::ERR_ABORTED")
        report.requestFailures.push({
          label,
          url: request.url(),
          error: request.failure()?.errorText,
        });
    });
    page.on("response", response => {
      if (
        response.status() >= 400 &&
        /^\/(?:generated\/gallery|assets\/gallery|pixel-journey)\//.test(
          new URL(response.url()).pathname
        )
      )
        report.requestFailures.push({
          label,
          url: response.url(),
          error: response.status(),
        });
    });
  });
  if (process.env.UX_REAL_SERVICES !== "1") {
    await context.route("https://www.googletagmanager.com/gtag/js?**", route =>
      route.fulfill({ contentType: "application/javascript", body: "" })
    );
    await context.route("https://giscus.app/**", route =>
      route.fulfill({
        contentType: "text/html",
        body: "<!doctype html><title>Giscus</title>",
      })
    );
    await context.route("https://maps.google.com/maps?**", route =>
      route.fulfill({
        contentType: "text/html",
        body: "<!doctype html><title>Google Maps</title>",
      })
    );
    await context.route("https://busuanzi.ibruce.info/busuanzi?**", route => {
      const callback = new URL(route.request().url()).searchParams.get(
        "jsonpCallback"
      );
      assert.match(callback, /^YarrowBusuanzi_\d+_\d+$/);
      return route.fulfill({
        contentType: "application/javascript",
        body: `${callback}({site_pv:123,site_uv:45})`,
      });
    });
  }
  return context;
}

async function visit(page, route) {
  const response = await page.goto(new URL(route, base).href, {
    waitUntil: "domcontentloaded",
  });
  assert.equal(response?.status() ?? 200, 200, route);
  await page.locator("h1").first().waitFor();
}

async function capture(page, name) {
  if (!screenshots) return;
  await page.mouse.move(0, 0);
  await page.evaluate(async () => {
    await document.fonts.ready;
    const visible = [...document.images].filter(image => {
      const rect = image.getBoundingClientRect();
      return (
        (image.currentSrc || image.getAttribute("src")) &&
        rect.width &&
        rect.height &&
        rect.bottom > 0 &&
        rect.top < innerHeight
      );
    });
    await Promise.allSettled(visible.map(image => image.decode()));
    await new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    );
  });
  await page.screenshot({
    path: join(artifactDir, name),
    animations: "disabled",
  });
  report.screenshots.push(name);
}

async function result(bucket, info, work) {
  const time = performance.now();
  try {
    info.details = await work();
    info.passed = true;
  } catch (error) {
    info.error = error.stack || String(error);
    process.stderr.write(`${JSON.stringify(info)}\n`);
  }
  info.seconds = (performance.now() - time) / 1000;
  bucket.push(info);
}

function enqueue(name, width, height, theme, work) {
  jobs.push(async () => {
    await result(report.interactions, { name, width, theme }, async () => {
      const context = await setupContext(theme, width, height, name);
      try {
        const page = await context.newPage();
        return await work(page);
      } finally {
        await context.close();
      }
    });
  });
}

const modernLinks = () =>
  [...document.querySelectorAll("a[href]")]
    .filter(link => {
      const url = new URL(link.href, location.href);
      return (
        url.origin === location.origin &&
        (/^\/posts(?:\/\d+)?\/?$/.test(url.pathname) ||
          /^\/(?:gallery|archives|about|search|tags|character)(?:[\/#]|$)/.test(
            url.pathname
          ))
      );
    })
    .map(link => link.href);

async function inspectRoute(page, id, path, width, theme) {
  await visit(page, path);
  assert.equal(await page.locator("html").getAttribute("data-theme"), theme);
  assert.deepEqual(await page.evaluate(modernLinks), []);
  const body = await page.evaluate(async () => {
    const images = [...document.images].filter(
      img => img.currentSrc || img.getAttribute("src")
    );
    const visible = images.filter(img => {
      const rect = img.getBoundingClientRect();
      return (
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom > 0 &&
        rect.top < innerHeight
      );
    });
    await Promise.allSettled(visible.map(img => img.decode()));
    return {
      overflow:
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
      bad: visible
        .filter(img => !img.naturalWidth)
        .map(img => img.currentSrc || img.src),
    };
  });
  report.brokenImages.push(...body.bad.map(src => ({ id, width, theme, src })));
  assert.equal(body.overflow, 0);
  assert.deepEqual(body.bad, []);
  if (id === "home") {
    await page.locator("#pixel-journey-root[data-pixel-ready]").waitFor();
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollHeight),
      await page.evaluate(() => innerHeight)
    );
  } else if (id === "404") {
    assert(await page.locator("[data-pixel-404] .px-frame").isVisible());
    assert.equal(
      await page.locator("[data-pixel-404] a.px-button").getAttribute("href"),
      "/"
    );
  } else {
    assert(await page.locator("#article").isVisible());
    assert.equal(
      await page.locator("[data-pixel-reader-footer].px-frame").count(),
      1
    );
    assert.equal(
      await page.locator(".reading-neighbors a:not(.px-button)").count(),
      0
    );
    if (id === "slides")
      assert.match(
        await page.locator("iframe[title*='Memory']").getAttribute("src"),
        /\/slides\//
      );
    if (id === "jlpt") assert(await page.locator("#toc-manual").isVisible());
    if (id === "wide-math-table")
      assert((await page.locator(".katex").count()) > 0);
  }
  if (id === "404" && (width === 390 || width === 1440))
    await capture(page, `404-${width}-${theme}.png`);
  return { overflow: body.overflow };
}

async function worldViews(page, width, height, theme) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await visit(page, routes.home);
  await page.locator("#pixel-journey-root[data-pixel-ready]").waitFor();
  const stamp = `${width}x${height}-${theme}`;
  await capture(page, `world-${stamp}.png`);
  const panels = [
    ["bag", "[data-bag-query]"],
    ["gallery", "[data-gallery-album]"],
    ["profile", "[data-profile-figure]"],
    ["map", "[data-world-teleport]"],
    ["book", ".px-item-list"],
  ];
  const rounds = theme === (width < 768 ? "light" : "dark") ? 2 : 1;
  for (let round = 0; round < rounds; round++) {
    for (const [id, ready] of panels) {
      const opener = page
        .locator(`[data-world-open="world-${id}"]`)
        .filter({ visible: true });
      await opener.click();
      const pocket = width < 768 && ["gallery", "profile"].includes(id);
      const panel = page.locator(`#world-${pocket ? "bag" : id}`);
      await panel.locator(ready).first().waitFor();
      assert(await panel.evaluate(element => element.matches(":modal")));
      assert.deepEqual(await page.evaluate(modernLinks), []);
      if (!round) await capture(page, `panel-${id}-${stamp}.png`);
      await page.keyboard.press("Escape");
      await panel.waitFor({ state: "hidden" });
      assert(await opener.evaluate(el => el === document.activeElement));
    }
    if (rounds === 2) {
      const toggle = page
        .locator("[data-theme-toggle]")
        .filter({ visible: true })
        .first();
      await toggle.click();
      const target = round ? theme : theme === "dark" ? "light" : "dark";
      await page.locator(`.pj-stage[data-theme="${target}"]`).waitFor();
    }
  }
}

async function commandFooter404(page, width, theme) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await visit(page, routes[404]);
  const trigger = page.locator("[data-pixel-404] button[data-command-trigger]");
  await trigger.click();
  const palette = page.locator("#command-palette");
  const query = palette.locator("#command-query");
  await query.waitFor();
  assert(await query.evaluate(el => document.activeElement === el));
  const frame = palette.locator(".command-frame.px-frame");
  assert.match(
    await frame.evaluate(
      el => getComputedStyle(el, "::before").borderImageSource
    ),
    /frame-(day|night)\.png/
  );
  const area = palette.locator(".command-scroll");
  await area.evaluate(el => {
    el.style.maxBlockSize = "160px";
  });
  await palette.locator(".px-scroll-rail").waitFor();
  assert.equal(
    await area.evaluate(el => getComputedStyle(el).scrollbarWidth),
    "none"
  );
  await area.evaluate(el => {
    el.style.maxBlockSize = "";
  });
  await query.fill("Claude");
  await palette.locator("#command-results mark").first().waitFor();
  await capture(page, `command-${width}-${theme}.png`);
  await page.keyboard.press("Escape");
  await palette.waitFor({ state: "hidden" });
  assert(await trigger.evaluate(el => document.activeElement === el));
  if (theme === (width < 768 ? "light" : "dark")) {
    await trigger.click();
    await query.fill("Claude");
    await palette.getByRole("button", { name: "在背包中搜索" }).click();
    await page.waitForURL(
      url => url.pathname === "/" && url.searchParams.get("panel") === "bag"
    );
    assert.equal(new URL(page.url()).searchParams.get("q"), "Claude");
    await page.waitForFunction(() => {
      const search = document.querySelector("#world-bag [data-bag-query]");
      return search?.value === "Claude" && document.activeElement === search;
    });
    await page.keyboard.press("Escape");
  }
  await visit(page, routes.memory);
  const footer = page.locator("[data-pixel-reader-footer]");
  assert.match(
    await footer.evaluate(
      el => getComputedStyle(el, "::before").borderImageSource
    ),
    /frame-(day|night)\.png/
  );
  assert.equal(await footer.locator('a[href="/rss.xml"].px-button').count(), 1);
  assert(await page.locator(".reading-zen-exit").isHidden());
  assert((await page.locator(".px-reader-tags a.px-button").count()) > 0);
  assert.equal(
    await page
      .locator('.reading-share a[href="#reading-top"].px-button')
      .count(),
    1
  );
  if (screenshots) {
    await page
      .locator(".reading-end")
      .evaluate(el =>
        el.scrollIntoView({ block: "start", behavior: "instant" })
      );
    await capture(page, `reader-end-${width}-${theme}.png`);
    if (width < 768) {
      await page.evaluate(() =>
        scrollTo({
          top: document.documentElement.scrollHeight,
          behavior: "instant",
        })
      );
      await footer.locator('a[href="/rss.xml"]').click({ trial: true });
    }
    const name = `reader-footer-${width}-${theme}.png`;
    await footer.screenshot({
      path: join(artifactDir, name),
      animations: "disabled",
    });
    report.screenshots.push(name);
  }
}

async function runJobs(count) {
  let next = 0;
  await Promise.all(
    Array.from({ length: count }, async () => {
      while (next < jobs.length) await jobs[next++]();
    })
  );
}

await mkdir(artifactDir, { recursive: true });
try {
  if (!base) {
    server = staticPreview("dist");
    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });
    base = `http://127.0.0.1:${server.address().port}`;
  }
  report.base = base;
  browser = await chromium.launch({
    args: ["--no-proxy-server"],
    ignoreDefaultArgs: ["--disable-back-forward-cache"],
  });
  report.chromium = browser.version();

  await result(
    report.interactions,
    { name: "Retired URLs return the pixel 404" },
    async () => {
      for (const path of [...retired, "/404"]) {
        const response = await fetch(base + path, { redirect: "manual" });
        assert.equal(response.status, 404, path);
        assert.match(await response.text(), /data-pixel-404/, path);
      }
      return { retired: retired.length };
    }
  );

  // Timing-sensitive jumps and the lifecycle probe run before concurrent page groups.
  enqueue(
    "World controls, secret flight and bfcache cleanup",
    390,
    844,
    "light",
    page =>
      checkPixelJourney(
        page,
        routes,
        visit,
        390,
        screenshots ? artifactDir : undefined
      )
  );
  await runJobs(1);
  jobs.length = 0;
  await result(
    report.interactions,
    { name: "Native browser back-forward cache after secret flight" },
    async () => {
      const chrome = await chromium.launch({
        channel: "chromium",
        args: ["--no-proxy-server"],
        ignoreDefaultArgs: ["--disable-back-forward-cache"],
      });
      try {
        const context = await setupContext(
          "light",
          390,
          844,
          "Native bfcache",
          chrome
        );
        return await checkNativeGameCache(
          await context.newPage(),
          routes,
          visit
        );
      } finally {
        await chrome.close();
      }
    }
  );
  if (!quick) {
    // The CLS check uses the browser's 500 ms input grace period during dialog transitions.
    enqueue(
      "Travel albums, darkroom, NPC profile and collection",
      390,
      844,
      "dark",
      page =>
        checkTravelPanels(page, routes, visit, 390, 844, "dark", file =>
          file.startsWith("travel-darkroom") ? capture(page, file) : undefined
        )
    );
    await runJobs(1);
    jobs.length = 0;
  }

  for (const [width, height] of [dimensions[0], dimensions.at(-1)]) {
    for (const theme of quick ? [width === 390 ? "light" : "dark"] : themes) {
      enqueue(
        "World and five repeatedly opened dialogs",
        width,
        height,
        theme,
        page => worldViews(page, width, height, theme)
      );
      enqueue(
        "Pixel command, 404 and reader footer",
        width,
        height,
        theme,
        page => commandFooter404(page, width, theme)
      );
    }
  }
  enqueue(
    "Pixel deep links, article tags and gallery retry",
    390,
    844,
    "light",
    page => checkWorldLinks(page, routes, visit)
  );

  if (!quick) {
    for (const [width, height] of [
      [390, 844],
      [1288, 640],
      [1440, 720],
    ]) {
      enqueue(
        "Phase 4.5 pixel refinements",
        width,
        height,
        width === 390 ? "light" : "dark",
        page =>
          checkPhase45(page, routes, visit, file => capture(page, file), width)
      );
    }
    enqueue(
      "Backpack, Pagefind, paging, TOC and pixel scrollbars",
      1440,
      900,
      "light",
      page => checkBackpack(page, routes, visit, 1440, 900, "light")
    );
    enqueue("Deferred GA4 and Busuanzi", 1440, 900, "light", page =>
      checkDeferredAnalytics(page, routes, visit)
    );
    jobs.push(() =>
      checkReader({
        routes,
        setupContext,
        visit,
        track: () => {},
        check: (width, name, work) =>
          result(report.interactions, { name, width }, work),
      })
    );
    for (const [width, height] of dimensions) {
      jobs.push(async () => {
        const context = await setupContext(
          "light",
          width,
          height,
          "Codex alignment"
        );
        try {
          const page = await context.newPage();
          await result(
            report.interactions,
            { name: "Codex frame alignment", width },
            () => checkReaderSeams(page, routes, visit, width, height, "light")
          );
        } finally {
          await context.close();
        }
      });
      for (const theme of themes) {
        jobs.push(async () => {
          const context = await setupContext(
            theme,
            width,
            height,
            `Routes ${width} ${theme}`
          );
          try {
            if (process.env.UX_REAL_SERVICES !== "1")
              await shareArticlePictures(context);
            const page = await context.newPage();
            for (const [id, path] of Object.entries(routes))
              await result(report.routeChecks, { id, path, width, theme }, () =>
                inspectRoute(page, id, path, width, theme)
              );
          } finally {
            await context.close();
          }
        });
      }
    }
  }
  const workers = Number(process.env.UX_WORKERS || 2);
  assert(Number.isInteger(workers) && workers > 0);
  await runJobs(Math.min(4, workers));
} finally {
  await browser?.close();
  server?.close();
  report.seconds = (performance.now() - started) / 1000;
  await writeFile(
    join(artifactDir, "browser-report.json"),
    JSON.stringify(report, null, 2) + "\n"
  );
}
const failures = [...report.routeChecks, ...report.interactions].filter(
  entry => !entry.passed
);
const errors =
  report.consoleErrors.length +
  report.pageErrors.length +
  report.brokenImages.length +
  report.requestFailures.length +
  report.live2dRequests.length;
process.stdout.write(
  `${report.routeChecks.length} routes, ${report.interactions.length} interactions, ${report.screenshots.length} screenshots in ${report.seconds.toFixed(1)}s.\n`
);
process.stdout.write(
  `${failures.length} failed checks, ${report.consoleErrors.length} console errors, ${report.pageErrors.length} page errors, ${report.brokenImages.length} bad images, ${report.requestFailures.length} failed requests, ${report.live2dRequests.length} Live2D requests.\n`
);
if (process.env.GITHUB_ACTIONS === "true" && failures.length + errors > 0) {
  const diagnostics = [
    ...failures.map(
      ({ name, path, width, theme, error }) =>
        `${name ?? path} (${[width, theme].filter(Boolean).join(" ") || "all"}): ${error
          .split("\n")
          .filter(Boolean)
          .slice(0, 7)
          .join(" | ")}`
    ),
    ...report.consoleErrors.map(({ label, message }) => `${label}: ${message}`),
    ...report.pageErrors.map(({ label, stack }) => `${label}: ${stack}`),
    ...report.brokenImages.map(
      ({ src }) => `Broken image: ${src.split("?")[0]}`
    ),
    ...report.requestFailures.map(
      ({ url, error }) => `Request failed: ${error} ${url.split("?")[0]}`
    ),
    ...report.live2dRequests.map(
      ({ url }) => `Unexpected Live2D request: ${url.split("?")[0]}`
    ),
  ];
  for (const message of [
    ...new Set(diagnostics.map(detail => detail.split("\n")[0])),
  ].slice(0, 8)) {
    process.stderr.write(
      "::error::" +
        message.replaceAll("%", "%25").replaceAll("\r", "%0D") +
        "\n"
    );
  }
}
assert.equal(
  failures.length + errors,
  0,
  "See " + join(artifactDir, "browser-report.json")
);
