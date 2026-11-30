import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { request as httpRequest } from "node:http";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

const base = process.env.UX_BASE_URL || "http://127.0.0.1:4323";
const artifactDir =
  process.env.UX_ARTIFACT_DIR || "artifacts/redesign-v2/phase-0";
const viewports = [320, 390, 640, 768, 1024, 1280, 1440];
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
  wellington: "/gallery/NZ%20-%20Wellington/",
  character: "/character/",
  search: "/search/?q=Claude",
  404: "/404.html",
  memory: "/posts/claude-code-memory/",
  kairos: "/posts/claude-code-kairos/",
  autodream: "/posts/claude-code-autodream/",
  jlpt: "/posts/jlpt-n5/",
  slides: "/posts/claude-code-memory-slides/",
  "master-post": "/posts/master-posts/java-method-reference-guide-examples/",
};
const screenshotRoutes = new Set([
  "home",
  "posts",
  "archive",
  "about",
  "gallery",
  "wellington",
  "character",
  "search",
  "memory",
  "jlpt",
  "slides",
  "404",
]);
const report = {
  base,
  viewports,
  themes,
  routeChecks: [],
  interactions: [],
  screenshots: [],
  consoleErrors: [],
  pageErrors: [],
  brokenImages: [],
  requestFailures: [],
  fixtures: {},
};
const realServices = process.env.UX_REAL_SERVICES === "1";
let label = "setup";
let preview;
let browser;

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
  page.on("console", message => {
    if (message.type() === "error") {
      report.consoleErrors.push({
        check: label,
        text: message.text(),
        url: message.location().url,
      });
    }
  });
  page.on("pageerror", error =>
    report.pageErrors.push({ check: label, text: error.message })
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
              await new Promise(resolve => {
                img.addEventListener("load", resolve, { once: true });
                img.addEventListener("error", resolve, { once: true });
              });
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

async function inspectRoutes() {
  const widths = process.env.UX_WIDTHS?.split(",").map(Number) || viewports;
  const names = process.env.UX_ROUTES?.split(",") || Object.keys(routes);
  for (const theme of themes) {
    const context = await setupContext(theme, widths[0], 900);
    try {
      const page = await context.newPage();
      track(page);
      for (const width of widths) {
        await page.setViewportSize({ width, height: width <= 390 ? 844 : 900 });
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
              await pageGeometry(page, width === 390 || width === 1440)
            );
            assert.equal(
              result.overflow,
              0,
              `${result.documentWidth}px content in ${result.viewportWidth}px viewport`
            );
            assert.equal(result.broken, 0, "Broken images");
            if (
              !process.env.UX_NO_SCREENSHOTS &&
              [390, 1440].includes(width) &&
              screenshotRoutes.has(name)
            ) {
              const file = `${name}-${theme}-${width}.png`;
              await page.screenshot({
                path: join(artifactDir, file),
                animations: "disabled",
              });
              report.screenshots.push(file);
            }
          } catch (error) {
            result.error = error.message;
            process.stderr.write(`${label}: ${error.message}\n`);
          }
        }
      }
    } finally {
      await context.close();
    }
  }
}

async function checkInteractions() {
  for (const width of [390, 1440]) {
    const context = await setupContext("light", width, 900);
    try {
      const page = await context.newPage();
      track(page);
      async function check(name, work) {
        label = `${width} ${name}`;
        const result = { width, name };
        report.interactions.push(result);
        try {
          await work();
          result.passed = true;
        } catch (error) {
          result.error = error.message;
          process.stderr.write(`${label}: ${error.message}\n`);
        }
      }

      await check("navigation and theme persistence", async () => {
        await visit(page, routes.home);
        const menu = page.locator("#menu-btn");
        if (width < 768) {
          await menu.click();
          assert.equal(await menu.getAttribute("aria-expanded"), "true");
          await menu.click();
          assert.equal(await menu.getAttribute("aria-expanded"), "false");
          await menu.click();
        }
        await page.locator("#theme-btn").click();
        assert.equal(
          await page.locator("html").getAttribute("data-theme"),
          "dark"
        );
        await page.locator('#menu-items a[href="/posts"]').click();
        await page.waitForURL(/\/posts\/?$/);
        assert.equal(
          await page.locator("html").getAttribute("data-theme"),
          "dark"
        );
        assert.equal(await page.locator("#blog-avatar").count(), 1);
        if (width < 768) {
          assert.equal(
            await page
              .locator('#blog-avatar button[aria-label="展开看板娘"]')
              .count(),
            1
          );
        }
        if (width < 768)
          assert.equal(
            await page.locator("#menu-btn").getAttribute("aria-expanded"),
            "false"
          );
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
          .filter({ hasText: /no results|0 results/i })
          .waitFor();
        await page.locator(".pagefind-ui__search-clear").click();
        await page.waitForFunction(() => !location.search);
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

      await check("reader TOC, anchor, copy, and hideToc", async () => {
        await visit(page, routes.memory);
        const tab = page.locator(".toc-toggle-tab");
        const toc = page.locator("#toc-sidebar");
        await tab.click();
        assert.doesNotMatch(await toc.getAttribute("class"), /toc-user-hidden/);
        assert.equal(await tab.getAttribute("aria-expanded"), "true");
        const heading = toc.locator("a").first();
        const hash = await heading.getAttribute("href");
        await heading.click();
        await page.waitForFunction(
          value =>
            decodeURIComponent(location.hash) === decodeURIComponent(value),
          hash
        );
        await tab.click();
        assert.match(await toc.getAttribute("class"), /toc-user-hidden/);
        assert.equal(await tab.getAttribute("aria-expanded"), "false");
        const copy = page.locator(".copy-code").first();
        await copy.evaluate(button => button.click());
        await copy.filter({ hasText: "Copied" }).waitFor();
        assert(await page.evaluate(() => navigator.clipboard.readText()));
        await visit(page, routes.jlpt);
        assert.equal(await page.locator(".toc-toggle-tab").count(), 0);
        assert((await page.locator('#article a[href^="#"]').count()) > 0);
      });

      await check("character lightbox and carousel", async () => {
        await visit(page, routes.character);
        const modal = page.locator("#image-modal");
        const image = page.locator("#modal-image");
        await page.locator(".character-image").first().click();
        await modal.waitFor();
        const first = await image.getAttribute("src");
        await page.keyboard.press("ArrowRight");
        assert.notEqual(await image.getAttribute("src"), first);
        await page.keyboard.press("Escape");
        await modal.waitFor({ state: "hidden" });
        await page.locator("#carousel-next").click();
        assert.equal(
          await page
            .locator(".carousel-indicator.active")
            .getAttribute("data-slide"),
          "1"
        );
      });

      await check("gallery lightbox and background", async () => {
        await visit(page, routes.wellington);
        const gallery = page.locator("#gallery-container a").first();
        await gallery.click();
        const outer = page.locator(".lg-container.lg-show .lg-outer");
        await outer.waitFor();
        const toggle = page.locator(".lg-bg-toggle");
        await toggle.click();
        assert.equal(
          await page.evaluate(() =>
            localStorage.getItem("lightgallery-background-mode")
          ),
          "black"
        );
        await page.locator(".lg-next").click();
        await page
          .locator(".lg-current[data-lg-slide-id], .lg-current .lg-image")
          .first()
          .waitFor();
        await page.keyboard.press("Escape");
        await outer.waitFor({ state: "hidden" });
        await pageGeometry(page, false);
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

      await check("avatar triple-click and Konami sequence", async () => {
        await visit(page, routes.home);
        const avatar = page.locator("#hero-avatar");
        const initial = await avatar.getAttribute("src");
        await avatar.evaluate(image => {
          for (let count = 0; count < 3; count++) image.click();
        });
        await page.waitForFunction(
          src =>
            document.querySelector("#hero-avatar")?.getAttribute("src") !== src,
          initial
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
  browser = await chromium.launch();
  report.chromium = browser.version();
  if (!process.env.UX_INTERACTIONS_ONLY) await inspectRoutes();
  if (!process.env.UX_ROUTES_ONLY) await checkInteractions();

  const failures = [...report.routeChecks, ...report.interactions].filter(
    check => check.error
  );
  const overflows = report.routeChecks.filter(
    check => check.overflow > 0
  ).length;
  process.stdout.write(
    `${report.routeChecks.length} route checks, ${report.interactions.length} interaction checks, ${report.screenshots.length} screenshots.\n` +
      `${overflows} overflows, ${report.consoleErrors.length} console errors, ${report.pageErrors.length} page errors, ${report.brokenImages.length} broken images, ${report.requestFailures.length} failed requests.\n`
  );
  assert.equal(
    failures.length +
      report.consoleErrors.length +
      report.pageErrors.length +
      report.brokenImages.length +
      report.requestFailures.length,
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
