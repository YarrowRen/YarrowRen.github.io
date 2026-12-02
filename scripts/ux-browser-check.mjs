import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { request as httpRequest } from "node:http";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";
import {
  captureGallery,
  checkGalleryIndex,
  checkGalleryLightbox,
  checkGalleryRoom,
  installLayoutShiftObserver,
  measureGallery,
} from "./check-gallery.mjs";
import { checkBackpack } from "./check-backpack.mjs";
import { checkTravelPanels } from "./check-travel-panels.mjs";
import { checkReaderSeams, checkWorldLinks } from "./check-v3-refinements.mjs";
import { captureReader, checkReader } from "./check-reader.mjs";
import {
  checkDeferredAnalytics,
  checkPixelJourney,
  checkWorldHud,
} from "./check-pixel-journey.mjs";
import {
  captureEditorial,
  checkDossier,
  checkSlideContrast,
  inspectEditorial,
} from "./check-editorial.mjs";

const base = process.env.UX_BASE_URL || "http://127.0.0.1:4323";
const copyHostname = "yarrow-copy.test";
const artifactDir =
  process.env.UX_ARTIFACT_DIR || "artifacts/redesign-v2/phase-5-5";
const laptopViewport = { width: 1288, height: 640 };
const viewports = [
  320,
  390,
  640,
  768,
  1024,
  1280,
  laptopViewport.width,
  1440,
  1920,
];
const themes = ["light", "dark"];
const routes = {
  home: "/",
  posts: "/posts/",
  "posts-page-2": "/posts/2/",
  tags: "/tags/",
  "tag-claude-code": "/tags/claude-code/",
  archive: "/archives/",
  about: "/about/",
  gallery: "/gallery/",
  asakusa: "/gallery/Japan%20-%20Asakusa/",
  wellington: "/gallery/NZ%20-%20Wellington/",
  character: "/character/",
  search: "/search/?q=Claude",
  404: "/404.html",
  memory: "/posts/claude-code-memory/",
  kairos: "/posts/claude-code-kairos/",
  autodream: "/posts/claude-code-autodream/",
  jlpt: "/posts/jlpt-n5/",
  "jp-manga-guide": "/posts/jp-manga-guide/#mandarake",
  slides: "/posts/claude-code-memory-slides/",
  "wide-math-table":
    "/posts/master-posts/media-access-control-multiplexing-protocols/",
  "master-post": "/posts/master-posts/java-method-reference-guide-examples/",
};
const screenshotRoutes = new Set([
  "home",
  "posts",
  "tags",
  "tag-claude-code",
  "archive",
  "about",
  "gallery",
  "wellington",
  "asakusa",
  "character",
  "search",
  "memory",
  "jlpt",
  "jp-manga-guide",
  "slides",
  "404",
]);
const laptopScreenshots = new Set([
  "home",
  "posts",
  "tags",
  "archive",
  "about",
  "gallery",
  "asakusa",
  "memory",
]);
const report = {
  base,
  viewports,
  themes,
  routeChecks: [],
  contrast: [],
  interactions: [],
  screenshots: [],
  consoleErrors: [],
  pageErrors: [],
  brokenImages: [],
  requestFailures: [],
  live2dRequests: [],
  fixtures: {},
};
const realServices = process.env.UX_REAL_SERVICES === "1";
let label = "setup";
let preview;
let browser;
const pagefindRequests = new WeakMap();

function probe(url) {
  return new Promise(resolve => {
    const request = httpRequest(url, { timeout: 2000 }, response => {
      response.resume();
      resolve(response.statusCode === 200);
    });
    request.on("error", () => resolve(false));
    request.on("timeout", () => request.destroy());
    request.end();
  });
}

async function startPreview() {
  if (process.env.UX_BASE_URL) return;
  preview = spawn(
    process.execPath,
    [
      "node_modules/astro/astro.js",
      "preview",
      "--host",
      "127.0.0.1",
      "--port",
      "4323",
      "--allowed-hosts",
      copyHostname,
    ],
    { stdio: ["ignore", "ignore", "inherit"] }
  );
  for (let attempt = 0; attempt < 120; attempt++) {
    assert.equal(preview.exitCode, null, "Astro preview exited during startup");
    if (await probe(base)) return;
    await delay(250);
  }
  assert.fail(
    "Astro preview did not start. Run npm run build before this check."
  );
}

function track(page) {
  const search = { pending: new Set(), lastActivity: 0 };
  pagefindRequests.set(page, search);
  page.on("request", request => {
    if (new URL(request.url()).pathname.startsWith("/avatar-widget/")) {
      report.live2dRequests.push({ check: label, url: request.url() });
    }
    if (!request.url().startsWith(new URL("/pagefind/", base).href)) return;
    search.pending.add(request);
    search.lastActivity = Date.now();
  });
  function settle(request) {
    if (search.pending.delete(request)) search.lastActivity = Date.now();
  }
  page.on("requestfinished", settle);
  page.on("requestfailed", settle);
  page.on("console", message => {
    if (message.type() === "error") {
      report.consoleErrors.push({
        check: label,
        page: page.url(),
        text: message.text(),
        url: message.location().url,
      });
    }
  });
  page.on("pageerror", error =>
    report.pageErrors.push({
      check: label,
      page: page.url(),
      text: error.message,
      stack: error.stack,
    })
  );
  page.on("requestfailed", request => {
    if (request.failure()?.errorText !== "net::ERR_ABORTED") {
      report.requestFailures.push({
        check: label,
        url: request.url(),
        error: request.failure()?.errorText,
      });
    }
  });
  page.on("response", response => {
    if (
      response.status() >= 400 &&
      new URL(response.url()).pathname.startsWith("/pixel-journey/assets/")
    )
      report.requestFailures.push({
        check: label,
        url: response.url(),
        error: "HTTP " + response.status(),
      });
  });
}

async function setupContext(theme, width, height) {
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme: theme,
    permissions: ["clipboard-read", "clipboard-write"],
  });
  function fixture(pattern, name, response) {
    return context.route(pattern, route => {
      report.fixtures[name] = (report.fixtures[name] || 0) + 1;
      return route.fulfill(
        typeof response === "function" ? response(route) : response
      );
    });
  }
  if (!realServices) {
    await fixture("https://www.googletagmanager.com/gtag/js?**", "GA4", {
      contentType: "application/javascript",
      body: "",
    });
    await fixture("https://giscus.app/**", "Giscus", {
      contentType: "text/html",
      body: "<!doctype html><title>Giscus</title>",
    });
    await fixture("https://maps.google.com/maps?**", "Google Maps", {
      contentType: "text/html",
      body: '<!doctype html><title>Google Maps</title><body style="background:#e8e9e5"></body>',
    });
    await fixture(
      "https://busuanzi.ibruce.info/busuanzi?**",
      "Busuanzi",
      route => {
        const callback = new URL(route.request().url()).searchParams.get(
          "jsonpCallback"
        );
        assert.match(callback, /^YarrowBusuanzi_\d+_\d+$/);
        return {
          contentType: "application/javascript",
          body: `${callback}({site_pv:123,site_uv:45})`,
        };
      }
    );
  }
  return context;
}

async function visit(page, route) {
  // The suite uses full document loads between scenarios. Drain Pagefind's
  // chunk fetches so the outgoing document can finish its active search.
  const search = pagefindRequests.get(page);
  const deadline = Date.now() + 10_000;
  while (
    search &&
    (search.pending.size || Date.now() - search.lastActivity < 400)
  ) {
    assert(
      Date.now() < deadline,
      "Pagefind requests did not settle before navigation"
    );
    await delay(50);
  }
  const response = await page.goto(new URL(route, base).href, {
    waitUntil: "domcontentloaded",
  });
  assert.equal(response?.status(), 200, route);
  await page.locator("h1").first().waitFor();
}

async function pageGeometry(page, loadAllImages) {
  const { documentWidth, viewportWidth, images, broken } = await page.evaluate(
    async loadAll => {
      await document.fonts.ready;
      const images = [...document.images].filter(
        img => img.getAttribute("src") || img.getAttribute("srcset")
      );
      const loaded = images.filter(
        img =>
          loadAll ||
          img.complete ||
          img.getBoundingClientRect().top <= innerHeight
      );
      const broken = (
        await Promise.all(
          loaded.map(async img => {
            img.loading = "eager";
            if (!img.complete) {
              let timer;
              try {
                await Promise.race([
                  img.decode(),
                  new Promise(resolve => {
                    timer = setTimeout(resolve, 20_000);
                  }),
                ]);
              } catch {
                // A failed decode is reported with its source below.
              } finally {
                clearTimeout(timer);
              }
            }
            return img.naturalWidth ? null : img.currentSrc || img.src;
          })
        )
      ).filter(Boolean);
      return {
        documentWidth: document.documentElement.scrollWidth,
        viewportWidth: document.documentElement.clientWidth,
        images: loaded.length,
        broken,
      };
    },
    loadAllImages
  );
  report.brokenImages.push(
    ...broken.map(src => ({ check: label, src: src.slice(0, 250) }))
  );
  return {
    documentWidth,
    viewportWidth,
    images,
    overflow: documentWidth - viewportWidth,
    broken: broken.length,
  };
}

async function checkContrast(page, theme) {
  const values = await page.evaluate(() => {
    const styles = getComputedStyle(document.documentElement);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const draw = canvas.getContext("2d", { willReadFrequently: true });
    function pixel(...colors) {
      draw.clearRect(0, 0, 1, 1);
      for (const color of colors) {
        draw.fillStyle = color;
        draw.fillRect(0, 0, 1, 1);
      }
      return [...draw.getImageData(0, 0, 1, 1).data].slice(0, 3);
    }
    function luminance(rgb) {
      const [red, green, blue] = rgb.map(value => {
        const channel = value / 255;
        return channel <= 0.04045
          ? channel / 12.92
          : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    }
    const token = name => styles.getPropertyValue(name).trim();
    const base = token("--bg-canvas");
    const ratios = [];
    const dark = document.documentElement.dataset.theme === "dark";
    for (const surface of [
      "--bg-canvas",
      "--bg-surface",
      "--bg-elevated",
      "--bg-overlay",
      "--bg-subtle",
      "--bg-glass",
    ]) {
      const thresholds = [
        ["--ink-primary", dark ? 10 : 7],
        ["--ink-secondary", dark ? 5.5 : 4.5],
        ["--accent-primary", 4.5],
      ];
      if (dark) thresholds.push(["--accent-signal", 4.5]);
      if (!dark || !["--bg-elevated", "--bg-subtle"].includes(surface)) {
        thresholds.push(["--ink-tertiary", 4.5]);
      }
      for (const [ink, minimum] of thresholds) {
        const background = luminance(pixel(base, token(surface)));
        const foreground = luminance(pixel(base, token(surface), token(ink)));
        const ratio =
          (Math.max(background, foreground) + 0.05) /
          (Math.min(background, foreground) + 0.05);
        ratios.push({ surface, ink, ratio: Number(ratio.toFixed(3)), minimum });
      }
    }
    for (const [surface, ink, minimum] of [
      ["--px-panel", "--px-text", dark ? 10 : 7],
      ["--px-paper", "--px-text", dark ? 10 : 7],
      ["--px-panel", "--px-muted", dark ? 5.5 : 4.5],
      ["--px-paper", "--px-selected", 4.5],
    ]) {
      const bg = luminance(pixel(token(surface)));
      const fg = luminance(pixel(token(ink)));
      ratios.push({
        surface, ink, minimum,
        ratio: Number(((Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05)).toFixed(3)),
      });
    }
    return ratios;
  });
  report.contrast.push({ theme, values });
  for (const { surface, ink, ratio, minimum } of values) {
    assert(
      ratio >= minimum,
      `${theme} ${ink} on ${surface}: ${ratio}:1 < ${minimum}:1`
    );
  }
}

async function capture(page, file) {
  await page.mouse.move(0, 0);
  await page.evaluate(async () => {
    const visible = [...document.images].filter(image => {
      if (!(image.currentSrc || image.getAttribute("src"))) return false;
      const bounds = image.getBoundingClientRect();
      return (
        bounds.width > 0 &&
        bounds.height > 0 &&
        bounds.right > 0 &&
        bounds.left < innerWidth &&
        bounds.bottom > 0 &&
        bounds.top < innerHeight
      );
    });
    await Promise.allSettled(visible.map(image => image.decode()));
    await new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    );
  });
  await page.screenshot({
    path: join(artifactDir, file),
    animations: "disabled",
  });
  report.screenshots.push(file);
}

async function captureShell(page, theme, width) {
  const trigger = page.locator("[data-command-trigger]");
  await page.waitForFunction(
    () =>
      document
        .querySelector("[data-command-trigger]")
        ?.getAttribute("aria-haspopup") === "dialog"
  );
  if (width === 390) await page.keyboard.press("Control+k");
  else await trigger.click();
  const input = page.locator("#command-query");
  await input.fill("Claude");
  await page.locator("#command-results mark").first().waitFor();
  await capture(page, `command-${theme}-${width}.png`);
  await page.keyboard.press("Escape");
  await page.locator("#command-palette").waitFor({ state: "hidden" });
  if (width === 390) {
    await visit(page, routes.posts);
    await page.locator("#menu-btn").click();
    await page.locator("#menu-items[open]").waitFor();
    await capture(page, `navigation-${theme}-${width}.png`);
    await page.keyboard.press("Escape");
    await page.locator("#menu-items").waitFor({ state: "hidden" });
  }
}

async function scrollToElement(page, selector, block = "start") {
  await page
    .locator(selector)
    .evaluate(
      (el, block) => el.scrollIntoView({ block, behavior: "instant" }),
      block
    );
}

async function checkHiddenEntries(page) {
  const retired = page.locator(
    '#blog-avatar, script[src*="/avatar-widget/"], [data-companion-toggle], .cover-persona, a:is([href="/character"], [href="/character/"])'
  );
  const count = await retired.count();
  assert.equal(count, 0, "Live2D or Character entry remains in the page shell");
  return count;
}

const mangaLogo = 'img.blog_img_logo[alt="mandarake-logo"]';
const mangaPhoto = 'img.blog_img[alt="mandarake_inner"]';

async function inspectMangaImages(page) {
  const results = [];
  for (const [selector, expectedWidth] of [
    [mangaLogo, 0.4],
    [mangaPhoto, 0.7],
  ]) {
    const image = page.locator(".reading-image-trigger > " + selector);
    const geometry = await image.evaluate(img => {
      const article = img.closest(".prose");
      const frame = article.getBoundingClientRect();
      const { paddingLeft, paddingRight } = getComputedStyle(article);
      const contentLeft = frame.left + parseFloat(paddingLeft);
      const contentWidth = frame.width - parseFloat(paddingLeft) - parseFloat(paddingRight);
      const trigger = img.parentElement;
      const box = img.getBoundingClientRect();
      return {
        widthRatio: box.width / contentWidth,
        centerOffset: box.x + box.width / 2 - (contentLeft + contentWidth / 2),
        triggerWidthRatio:
          trigger.getBoundingClientRect().width / contentWidth,
        triggerPointer: getComputedStyle(trigger).pointerEvents,
        imagePointer: getComputedStyle(img).pointerEvents,
      };
    });
    assert(Math.abs(geometry.widthRatio - expectedWidth) <= 0.04, selector);
    assert(Math.abs(geometry.centerOffset) <= 2, selector + " is off center");
    assert(Math.abs(geometry.triggerWidthRatio - 1) < 0.01, selector);
    assert.equal(geometry.triggerPointer, "none");
    assert.equal(geometry.imagePointer, "auto");
    results.push({ selector, expectedWidth, ...geometry });
  }
  return results;
}

async function checkMangaPreview(page) {
  const image = page.locator(".reading-image-trigger > " + mangaLogo);
  const button = image.locator("..");
  const dialog = page.locator(".exhibition-lightbox");
  await image.scrollIntoViewIfNeeded();
  const [row, logo] = await Promise.all([
    button.boundingBox(),
    image.boundingBox(),
  ]);
  assert(logo.x - row.x > 4, "Missing space outside the logo");
  await page.mouse.click(row.x + 3, logo.y + logo.height / 2);
  assert.equal(
    await dialog.isVisible(),
    false,
    "Blank image row opened preview"
  );
  await image.click();
  await dialog.waitFor();
  assert.equal(
    await dialog.locator("img").evaluate(img => img.src),
    await image.evaluate(img => img.currentSrc)
  );
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert(await button.evaluate(el => el === document.activeElement));
  await page.keyboard.press("Enter");
  await dialog.waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert(await button.evaluate(el => el === document.activeElement));
}

async function captureAvatarProgress(page, theme, width) {
  const trigger = page.locator(".portrait-trigger");
  await trigger.evaluate(button => {
    button.click();
    button.click();
  });
  assert.equal(await trigger.getAttribute("data-avatar-progress"), "");
  assert(await page.locator(".portrait-ring").isVisible());
  await capture(page, "avatar-progress-" + theme + "-" + width + ".png");
}

async function inspectChineseShell(page, name, width) {
  assert.equal(await page.locator("html").getAttribute("lang"), "zh-CN");
  const menu = await page.locator(".chapter-nav a").allTextContents();
  assert.deepEqual(
    menu.map(label => label.replace(/\s/g, "")),
    name === "home" || (await page.locator("main[data-reading]").count())
      ? []
      : ["01文章", "02画廊", "03归档", "04关于"]
  );
  assert.equal(
    await page
      .locator("[data-publication] .publication-meta a[href^='/tags/']")
      .count(),
    0
  );
  const pageTitles = {
    home: "像素旅途",
    posts: "文章",
    "posts-page-2": "文章",
    archive: "归档",
    about: "关于",
    gallery: "画廊",
    search: "搜索",
    tags: "标签",
  };
  if (pageTitles[name])
    assert.equal(
      (await page.locator("main h1").first().textContent()).trim(),
      pageTitles[name]
    );
  if (name === "memory" || name === "jlpt") {
    const headline = await page.locator(".reading-heading h1").evaluate(el => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const computed = getComputedStyle(el);
      return {
        rows: new Set(
          [...range.getClientRects()].map(rect => Math.round(rect.top / 5))
        ).size,
        height: el.getBoundingClientRect().height,
        font: parseFloat(computed.fontSize),
        wrap: computed.textWrap,
      };
    });
    assert.notEqual(headline.wrap, "balance");
    if (width === 1440 || width === laptopViewport.width)
      assert(headline.height < 1.6 * headline.font, JSON.stringify(headline));
    return headline;
  }
  return true;
}

async function inspectLaptopLayout(page, name) {
  const layout = await page.locator("#main-content").evaluate(main => {
    const body = main.getBoundingClientRect();
    const articleElement = main.querySelector(".reading-body");
    const { paddingLeft, paddingRight } = getComputedStyle(articleElement ?? main);
    const article = articleElement?.getBoundingClientRect();
    const rail = main.querySelector(".reading-rail")?.getBoundingClientRect();
    return {
      outerWidth: body.width,
      left: body.left + parseFloat(paddingLeft),
      right:
        document.documentElement.clientWidth -
        body.right +
        parseFloat(paddingRight),
      railWidth: rail?.width,
      railGap: rail && article ? rail.left - article.right : undefined,
    };
  });
  if (name === "home") {
    assert.equal(layout.left, 0);
    assert.equal(layout.right, 0);
    assert.equal(layout.outerWidth, laptopViewport.width);
    return layout;
  }
  assert(layout.left >= 85 && layout.right >= 85, "Laptop content gutters");
  assert(Math.abs(layout.left - layout.right) < 1, "Centered laptop layout");
  if (
    [
      "posts",
      "posts-page-2",
      "tags",
      "tag-claude-code",
      "archive",
      "about",
    ].includes(name)
  )
    assert.equal(layout.outerWidth, 1080, "Standard editorial measure");
  if (name === "memory") {
    assert.equal(layout.railWidth, 240);
    assert.equal(layout.railGap, 48);
  }
  return layout;
}

async function inspectRoutes() {
  const widths = process.env.UX_WIDTHS?.split(",").map(Number) || viewports;
  const names = process.env.UX_ROUTES?.split(",") || Object.keys(routes);
  for (const theme of themes) {
    const context = await setupContext(theme, widths[0], 900);
    try {
      const page = await context.newPage();
      track(page);
      for (const width of widths) {
        const laptop = width === laptopViewport.width;
        const height = laptop
          ? laptopViewport.height
          : width <= 390
            ? 844
            : 900;
        process.stdout.write(`Checking ${theme} at ${width}×${height}px.\n`);
        await page.setViewportSize({ width, height });
        for (const name of names) {
          const route = routes[name];
          label = `${theme} ${width} ${route}`;
          const result = { theme, width, route };
          report.routeChecks.push(result);
          try {
            await visit(page, route);
            assert.equal(
              await page.locator("html").getAttribute("data-theme"),
              theme
            );
            result.retiredEntries = await checkHiddenEntries(page);
            result.chineseShell = await inspectChineseShell(page, name, width);
            if (name === "search")
              await page.locator(".pagefind-ui__result").first().waitFor();
            if (name === "slides")
              await page
                .frameLocator('iframe[title*="Memory"]')
                .locator(".slide")
                .first()
                .waitFor({ state: "attached" });
            Object.assign(
              result,
              await pageGeometry(
                page,
                width === 390 ||
                  width === 1440 ||
                  (name === "memory" && width === 1024)
              )
            );
            assert.equal(
              result.overflow,
              0,
              `${result.documentWidth}px content in ${result.viewportWidth}px viewport`
            );
            assert.equal(result.broken, 0, "Broken images");
            result.editorial = await inspectEditorial(page, name, width);
            if (laptop)
              result.laptopLayout = await inspectLaptopLayout(page, name);
            if (name === "jp-manga-guide")
              result.imageGeometry = await inspectMangaImages(page);
            if (name === "slides")
              result.fullscreenContrast = await checkSlideContrast(page);
            if (name === "home" && width === widths[0])
              await checkContrast(page, theme);
            if (
              !process.env.UX_NO_SCREENSHOTS &&
              [390, 1440].includes(width) &&
              screenshotRoutes.has(name)
            ) {
              if (name === "jp-manga-guide")
                await scrollToElement(page, "#mandarake");
              await capture(page, `${name}-${theme}-${width}.png`);
              if (name === "about")
                await captureAvatarProgress(page, theme, width);
              if (name === "home") await captureShell(page, theme, width);
              if (name === "memory") {
                await page
                  .locator(".reading-code-frame")
                  .first()
                  .evaluate(el =>
                    el.scrollIntoView({ block: "start", behavior: "instant" })
                  );
                await capture(page, `reader-code-${theme}-${width}.png`);
              }
              if (name === "jp-manga-guide") {
                await scrollToElement(page, mangaPhoto, "center");
                await capture(
                  page,
                  "mandarake-photo-" + theme + "-" + width + ".png"
                );
              }
              await captureEditorial(page, name, theme, width, capture);
              await captureGallery(page, name, theme, width, capture);
            }
            if (
              laptop &&
              laptopScreenshots.has(name) &&
              !process.env.UX_NO_SCREENSHOTS
            )
              await capture(page, `${name}-${theme}-${width}.png`);
            if (name === "memory" && !process.env.UX_NO_SCREENSHOTS)
              await captureReader(page, theme, width, capture);
          } catch (error) {
            result.error = error.message;
            result.stack = error.stack;
            process.stderr.write(`${label}: ${error.stack ?? error.message}\n`);
          }
        }
      }
    } finally {
      await context.close();
    }
  }
}

async function runCheck(width, name, work) {
  label = `${width} ${name}`;
  const result = { width, name };
  report.interactions.push(result);
  try {
    const details = await work();
    if (details) result.details = details;
    result.passed = true;
  } catch (error) {
    result.error = error.message;
    result.stack = error.stack;
    process.stderr.write(`${label}: ${error.stack ?? error.message}\n`);
  }
}

async function checkClipboardOnHttp(page) {
  const insecure = new URL(process.env.UX_COPY_BASE_URL || base);
  if (["127.0.0.1", "localhost"].includes(insecure.hostname)) {
    insecure.hostname = copyHostname;
  }
  await visit(page, routes.home);
  const canVerifyClipboard = await page.evaluate(() => window.isSecureContext);
  if (canVerifyClipboard) {
    await page.evaluate(() =>
      navigator.clipboard.writeText("phase-5-http-probe")
    );
  }
  const response = await page.goto(new URL(routes.memory, insecure).href, {
    waitUntil: "domcontentloaded",
  });
  assert.equal(response?.status(), 200);
  assert.equal(await page.evaluate(() => window.isSecureContext), false);
  assert.equal(
    await page.evaluate(() => typeof navigator.clipboard),
    "undefined"
  );
  const copy = page
    .getByRole("button", { name: "复制代码", exact: true })
    .first();
  await copy.waitFor();
  const code = await page
    .locator(".reading-code-frame code")
    .first()
    .textContent();
  await page.evaluate(() => {
    document.addEventListener(
      "copy",
      () => {
        const active = document.activeElement;
        document.body.dataset.clipboardFrom =
          active instanceof HTMLTextAreaElement
            ? active.value.slice(active.selectionStart, active.selectionEnd)
            : "";
      },
      { once: true }
    );
  });
  await copy.click();
  await copy.getByText("已复制", { exact: true }).waitFor();
  assert.equal(
    await page.locator("body").getAttribute("data-clipboard-from"),
    code
  );
  assert.equal(await page.evaluate(() => window.getSelection().toString()), "");
  assert.equal(await page.locator("textarea[readonly]").count(), 0);
  assert(await copy.evaluate(button => button === document.activeElement));
  if (canVerifyClipboard) {
    await visit(page, routes.home);
    assert.equal(
      await page.evaluate(() => navigator.clipboard.readText()),
      code
    );
  }
  return {
    protocol: insecure.protocol,
    secureContext: false,
    selection: "",
    clipboardVerified: canVerifyClipboard,
  };
}

async function checkPixelWorldViews() {
  for (const [width, height] of [[1440, 900], [1288, 720], [390, 844]]) {
    const context = await setupContext("light", width, height);
    label = `Pixel RPG ${width}×${height}`;
    try {
      const page = await context.newPage();
      track(page);
      const take = process.env.UX_NO_SCREENSHOTS ? undefined : file => capture(page, file);
      await runCheck(width, "V3 fullscreen, Pocket and world windows", () =>
        checkWorldHud(page, routes, visit, width, height, take)
      );
    } finally {
      await context.close();
    }
  }
}

async function checkBackpackViews() {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    for (const theme of themes) {
      const context = await setupContext(theme, width, height);
      label = `Pixel Backpack ${theme} ${width}×${height}`;
      try {
        const page = await context.newPage();
        track(page);
        const take = process.env.UX_NO_SCREENSHOTS ? undefined : file => capture(page, file);
        await runCheck(width, `Phase 2 backpack and codex ${theme}`, () =>
          checkBackpack(page, routes, visit, width, height, theme, take)
        );
      } finally {
        await context.close();
      }
    }
  }
}

async function checkTravelViews() {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    for (const theme of themes) {
      const context = await setupContext(theme, width, height);
      label = `Pixel Travel ${theme} ${width}×${height}`;
      try {
        const page = await context.newPage();
        track(page);
        const take = process.env.UX_NO_SCREENSHOTS ? undefined : file => capture(page, file);
        await runCheck(width, `Phase 3 travel gallery and profile ${theme}`, () =>
          checkTravelPanels(page, routes, visit, width, height, theme, take)
        );
      } finally {
        await context.close();
      }
    }
  }
}

async function checkV3Refinements() {
  for (const width of [390, 768, 1024, 1280, 1440]) {
    const height = width === 390 ? 844 : 900;
    for (const theme of (width === 390 || width === 1440 ? themes : ["light"])) {
      const context = await setupContext(theme, width, height);
      try {
        const page = await context.newPage();
        track(page);
        const take = process.env.UX_NO_SCREENSHOTS ? undefined : file => capture(page, file);
        await runCheck(width, `Phase 3.5 codex frame alignment ${theme}`, () =>
          checkReaderSeams(page, routes, visit, width, height, theme, take)
        );
        if (theme === "light" && (width === 390 || width === 1440))
          await runCheck(width, "Phase 3.5 pixel destinations and gallery retry", () =>
            checkWorldLinks(page, routes, visit)
          );
      } finally {
        await context.close();
      }
    }
  }
}

async function checkInteractions() {
  for (const width of [390, 1440]) {
    const context = await setupContext("light", width, 900);
    try {
      const page = await context.newPage();
      track(page);
      const check = (name, work) => runCheck(width, name, work);
      const journeyPage = await context.newPage();
      track(journeyPage);
      try {
        await check(
          "pixel journey canvas, theme, loading and SPA cleanup",
          () => checkPixelJourney(journeyPage, routes, visit, width, artifactDir)
        );
      } finally {
        await journeyPage.close();
      }
      const analyticsPage = await context.newPage();
      track(analyticsPage);
      try {
        await check("GA4 and visit counts defer until interaction", () =>
          checkDeferredAnalytics(analyticsPage, routes, visit)
        );
      } finally {
        await analyticsPage.close();
      }

      await check("navigation, scroll and theme persistence", async () => {
        await visit(page, routes.about);
        const menu = page.locator("#menu-btn");
        const drawer = page.locator("#menu-items");
        await page.evaluate(() => scrollTo(0, 80));
        await page.locator(".site-header[data-scrolled]").waitFor();
        assert.equal(
          await page
            .locator(".site-header")
            .evaluate(el => Math.round(el.getBoundingClientRect().top)),
          0
        );
        if (width < 768) {
          await menu.click();
          await drawer.waitFor();
          assert.equal(await menu.getAttribute("aria-expanded"), "true");
          await page.keyboard.press("Escape");
          await page.waitForFunction(
            () =>
              document
                .querySelector("#menu-btn")
                ?.getAttribute("aria-expanded") === "false"
          );
          assert.equal(
            await page.evaluate(() => document.activeElement?.id),
            "menu-btn"
          );
          await menu.click();
        }
        await page.evaluate(() =>
          document.addEventListener(
            "yarrow:theme-change",
            event => {
              document.documentElement.dataset.testThemeEvent =
                event.detail.theme;
            },
            { once: true }
          )
        );
        await page
          .locator(
            width < 768 ? "#menu-items [data-theme-toggle]" : "#theme-btn"
          )
          .click();
        await page.waitForFunction(
          () => document.documentElement.dataset.testThemeEvent === "dark"
        );
        assert.equal(
          await page
            .locator('meta[name="theme-color"]')
            .getAttribute("content"),
          "#181c22"
        );
        const nav = width < 768 ? ".drawer-nav" : ".chapter-nav";
        assert.deepEqual(
          await page
            .locator(nav + " a")
            .evaluateAll(links => links.map(link => link.getAttribute("href"))),
          ["/posts/", "/gallery/", "/archives/", "/about/"]
        );
        await page.locator(`${nav} a[href="/posts/"]`).click();
        await page.waitForURL(/\/posts\/?$/);
        assert.equal(
          await page.locator("html").getAttribute("data-theme"),
          "dark"
        );
        await checkHiddenEntries(page);
        if (width < 768) {
          assert.equal(
            await page.locator("#menu-btn").getAttribute("aria-expanded"),
            "false"
          );
        }
        await visit(page, routes.memory);
        assert.equal(
          await page
            .locator('source[id^="mermaid-dark-"]')
            .first()
            .getAttribute("media"),
          "all"
        );
      });

      await check(
        "command search, selection, shortcuts and Escape",
        async () => {
          await visit(page, routes.home);
          const trigger = page.locator("[data-command-trigger]");
          const input = page.locator("#command-query");
          const dialog = page.locator("#command-palette");
          await page.waitForFunction(
            () =>
              document
                .querySelector("[data-command-trigger]")
                ?.getAttribute("aria-haspopup") === "dialog"
          );
          const invoker = width < 768 ? page.locator('[data-world-open="world-bag"]') : trigger;
          await invoker.focus();
          await page.keyboard.press("Meta+k");
          await dialog.waitFor();
          assert.equal(
            await dialog
              .getByText(/^(Persona|.*companion|角色档案|.*看板娘)$/i)
              .count(),
            0,
            "Retired command entry"
          );
          assert.equal(
            await page.evaluate(() => document.activeElement?.id),
            "command-query"
          );
          assert(
            !(await page.evaluate(() =>
              performance
                .getEntriesByType("resource")
                .some(resource =>
                  resource.name.endsWith("/pagefind/pagefind.js")
                )
            )),
            "Pagefind must load on query"
          );
          await input.fill("Claude");
          await page.locator("#command-results mark").first().waitFor();
          const before = await input.getAttribute("aria-activedescendant");
          await page.keyboard.press("ArrowDown");
          assert.notEqual(
            await input.getAttribute("aria-activedescendant"),
            before
          );
          await page.keyboard.press("ArrowUp");
          assert.equal(
            await input.getAttribute("aria-activedescendant"),
            before
          );
          await page.keyboard.press("Escape");
          await dialog.waitFor({ state: "hidden" });
          assert(await invoker.evaluate(el => document.activeElement === el));
          await page.keyboard.press("Control+k");
          await input.waitFor();
          await dialog.evaluate(element => {
            element.close();
            document.dispatchEvent(new Event("yarrow:open-command"));
          });
          await input.fill("Claude");
          await page.locator("#command-results mark").first().waitFor();
          await page.keyboard.press("ArrowDown");
          await page.keyboard.press("Enter");
          await page.waitForURL(/\/posts\/[^/]+/);
          await page.locator("#article").waitFor();
          await page.waitForFunction(
            () =>
              document
                .querySelector("[data-command-trigger]")
                ?.getAttribute("aria-haspopup") === "dialog"
          );
          await page.keyboard.press("/");
          await input.fill("Wellington");
          await page.getByRole("option", { name: /惠灵顿, 相册/ }).waitFor();
          await page.keyboard.press("Enter");
          await page.waitForURL(/\/\?panel=gallery&album=nz-wellington$/);
          await page.locator("[data-gallery-name]", { hasText: "惠灵顿" }).waitFor();
        }
      );

      await check("command theme and copy actions", async () => {
        await visit(page, routes.home);
        const trigger = page.locator("[data-command-trigger]");
        const input = page.locator("#command-query");
        await page.waitForFunction(
          () =>
            document
              .querySelector("[data-command-trigger]")
              ?.getAttribute("aria-haspopup") === "dialog"
        );
        if (width < 768) await page.keyboard.press("Control+k");
        else await trigger.click();
        await input.fill("复制当前页链接");
        await page.getByRole("option", { name: /复制当前页链接/ }).waitFor();
        await page.keyboard.press("Enter");
        await page
          .getByRole("status")
          .filter({ hasText: "链接已复制" })
          .waitFor();
        assert.equal(
          await page.evaluate(() => navigator.clipboard.readText()),
          new URL("/", base).href
        );
        await input.fill("切换浅色或深色主题");
        await page
          .getByRole("option", { name: /切换浅色或深色主题/ })
          .waitFor();
        const theme = await page.locator("html").getAttribute("data-theme");
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          original => document.documentElement.dataset.theme !== original,
          theme
        );
        await page.locator("#command-palette").waitFor({ state: "hidden" });
      });

      await check("Pagefind search and result navigation", async () => {
        await visit(page, routes.search);
        const input = page.locator(".pagefind-ui__search-input");
        const result = page.locator(".pagefind-ui__result-title a").first();
        await result.waitFor();
        assert.equal(await input.inputValue(), "Claude");
        await input.fill('"uxqvjkzxqvjkz"');
        await page
          .locator(".pagefind-ui__message")
          .filter({ hasText: /未找到/ })
          .waitFor();
        await page.locator(".pagefind-ui__search-clear").click();
        await page.waitForFunction(
          () =>
            !location.search && sessionStorage.getItem("backUrl") === "/search/"
        );
        await input.fill("Claude");
        await result.waitFor();
        await input.fill("");
        await page.waitForFunction(
          () =>
            !location.search && sessionStorage.getItem("backUrl") === "/search/"
        );
        await visit(page, "/search/?q=&view=full");
        await input.waitFor();
        await page.waitForFunction(
          () =>
            location.search === "?view=full" &&
            sessionStorage.getItem("backUrl") === "/search/?view=full"
        );
        await visit(page, "/search/");
        await input.fill("Claude");
        await result.waitFor();
        await result.click();
        await page.waitForURL(/\/posts\//);
        await page.locator("#article").waitFor();
        assert.match(
          await page.evaluate(() => sessionStorage.getItem("backUrl")),
          /^\/search\/?\?q=Claude/
        );
      });

      await check(
        "character keyboard preview and five drawing steps",
        async () => {
          await visit(page, routes.character);
          await checkDossier(page);
        }
      );

      await check("gallery filter and index preview", async () => {
        await visit(page, routes.gallery);
        await checkGalleryIndex(page, width);
      });

      await check("album composition and on-demand map", async () => {
        await context.route("https://maps.google.com/maps?**", route => {
          report.fixtures["Google Maps"] =
            (report.fixtures["Google Maps"] || 0) + 1;
          return route.fulfill({
            contentType: "text/html",
            body: "<title>Interactive map fixture</title>",
          });
        });
        await visit(page, routes.asakusa);
        return checkGalleryRoom(page, width);
      });

      await check(
        "exhibition lightbox tones, filmstrip, EXIF, zoom and gestures",
        () => checkGalleryLightbox(page, routes, visit, width)
      );

      await check("cold gallery transfer and CLS", async () => {
        await installLayoutShiftObserver(page);
        const results = {};
        for (const name of ["gallery", "asakusa", "wellington"]) {
          await visit(page, routes[name]);
          results[name] = await measureGallery(page);
        }
        return results;
      });

      await check("slides iframe and controls", async () => {
        await visit(page, routes.slides);
        const frame = page.frameLocator('iframe[title*="Memory"]');
        await frame.locator(".slide").first().waitFor({ state: "attached" });
        const counter = frame.locator("#slide-counter");
        const initial = await counter.textContent();
        await frame.locator("#btn-next").click();
        assert.notEqual(await counter.textContent(), initial);
      });

      await check("publication index topic shortcuts", async () => {
        await visit(page, routes.posts);
        const link = page
          .getByRole("navigation", { name: "热门主题" })
          .locator("a")
          .first();
        await link.click();
        await page.waitForURL(/\/tags\/[^/]+\//);
        await page.locator("[data-publication=index]").first().waitFor();
        await page.getByRole("link", { name: "全部标签", exact: true }).click();
        await page.waitForURL(/\/tags\/$/);
        await page.locator("[data-topic-group]").first().waitFor();
      });

      await check(
        "Mandarake image click, blank space and keyboard preview",
        async () => {
          await visit(page, routes["jp-manga-guide"]);
          await checkMangaPreview(page);
        }
      );

      await check("HTTP clipboard copies directly without selecting code", () =>
        checkClipboardOnHttp(page)
      );

      await check("about avatar triple-click and Konami sequence", async () => {
        await visit(page, routes.about);
        const avatar = page.locator("#hero-avatar");
        const initial = await avatar.getAttribute("src");
        const ring = page.locator("#avatar-ring-circle");
        await avatar.evaluate(image => image.click());
        assert.notEqual(
          await ring.evaluate(circle => circle.style.strokeDashoffset),
          "1"
        );
        await ring.evaluate(
          circle =>
            new Promise(resolve => {
              if (circle.style.strokeDashoffset === "1") return resolve();
              new MutationObserver((_, observer) => {
                if (circle.style.strokeDashoffset !== "1") return;
                observer.disconnect();
                resolve();
              }).observe(circle, {
                attributes: true,
                attributeFilter: ["style"],
              });
            })
        );
        await avatar.evaluate(image => {
          for (let count = 0; count < 3; count++) image.click();
        });
        await page.waitForFunction(
          src =>
            document.querySelector("#hero-avatar")?.getAttribute("src") !== src,
          initial
        );
        assert.equal(await avatar.getAttribute("src"), "/avatar-reveal.svg");
        await avatar.evaluate(img => img.decode());
        assert.equal(
          await avatar.evaluate(img => getComputedStyle(img).objectFit),
          "cover"
        );
        const dest = "https://nohentai.com/";
        await page.route(dest, route =>
          route.fulfill({
            contentType: "text/html",
            body: "<title>Konami destination</title>",
          })
        );
        for (const key of [
          "ArrowUp",
          "ArrowUp",
          "ArrowDown",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "ArrowLeft",
          "ArrowRight",
        ]) {
          await page.keyboard.press(key);
        }
        await page.waitForURL(dest);
        await page.unroute(dest);
      });
    } finally {
      await context.close();
    }
  }
}

await mkdir(artifactDir, { recursive: true });
try {
  await startPreview();
  browser = await chromium.launch({
    args: [
      `--host-resolver-rules=MAP ${copyHostname} 127.0.0.1`,
      "--no-proxy-server",
    ],
  });
  report.chromium = browser.version();
  if (!process.env.UX_ROUTES_ONLY) {
    process.stdout.write(
      "Checking keyboard, navigation and reader interactions.\n"
    );
    if (!process.env.UX_READER_ONLY) {
      await checkPixelWorldViews();
      await checkBackpackViews();
      await checkTravelViews();
      await checkV3Refinements();
      await checkInteractions();
    }
    await checkReader({ routes, setupContext, visit, track, check: runCheck });
  }
  if (!process.env.UX_INTERACTIONS_ONLY) await inspectRoutes();

  const failures = [...report.routeChecks, ...report.interactions].filter(
    check => check.error
  );
  const overflows = report.routeChecks.filter(
    check => check.overflow > 0
  ).length;
  process.stdout.write(
    `${report.routeChecks.length} route checks, ${report.interactions.length} interaction checks, ${report.screenshots.length} screenshots.\n` +
      `${overflows} overflows, ${report.consoleErrors.length} console errors, ${report.pageErrors.length} page errors, ${report.brokenImages.length} broken images, ${report.requestFailures.length} failed requests, ${report.live2dRequests.length} Live2D requests.\n`
  );
  assert.equal(
    failures.length +
      report.consoleErrors.length +
      report.pageErrors.length +
      report.brokenImages.length +
      report.requestFailures.length +
      report.live2dRequests.length,
    0,
    `Browser regression failures. See ${artifactDir}/browser-report.json`
  );
} finally {
  await browser?.close();
  preview?.kill();
  await writeFile(
    join(artifactDir, "browser-report.json"),
    JSON.stringify(report, null, 2) + "\n"
  );
}
