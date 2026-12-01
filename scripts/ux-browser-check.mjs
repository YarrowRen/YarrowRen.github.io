import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { request as httpRequest } from "node:http";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";
import { captureReader, checkReader } from "./check-reader.mjs";
import {
  captureEditorial,
  checkDossier,
  checkSlideContrast,
  inspectEditorial,
} from "./check-editorial.mjs";

const base = process.env.UX_BASE_URL || "http://127.0.0.1:4323";
const artifactDir =
  process.env.UX_ARTIFACT_DIR || "artifacts/redesign-v2/phase-3";
const viewports = [320, 390, 640, 768, 1024, 1280, 1440, 1920];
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
  contrast: [],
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
    for (const surface of [
      "--bg-canvas",
      "--bg-surface",
      "--bg-elevated",
      "--bg-overlay",
      "--bg-subtle",
      "--bg-glass",
    ]) {
      for (const [ink, minimum] of [
        ["--ink-primary", 7],
        ["--ink-secondary", 4.5],
        ["--ink-tertiary", 4.5],
        ["--accent-primary", 4.5],
      ]) {
        const background = luminance(pixel(base, token(surface)));
        const foreground = luminance(pixel(base, token(surface), token(ink)));
        const ratio =
          (Math.max(background, foreground) + 0.05) /
          (Math.min(background, foreground) + 0.05);
        ratios.push({ surface, ink, ratio: Number(ratio.toFixed(3)), minimum });
      }
    }
    const actualInk = getComputedStyle(document.querySelector("#hero p")).color;
    const canvasColor = getComputedStyle(document.body).backgroundColor;
    const bg = luminance(pixel(canvasColor));
    const fg = luminance(pixel(canvasColor, actualInk));
    ratios.push({
      surface: "home canvas",
      ink: "hero secondary line",
      ratio: Number(
        ((Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05)).toFixed(3)
      ),
      minimum: 4.5,
    });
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
  await trigger.click();
  const input = page.locator("#command-query");
  await input.fill("Claude");
  await page.locator("#command-results mark").first().waitFor();
  await capture(page, `command-${theme}-${width}.png`);
  await page.keyboard.press("Escape");
  await page.locator("#command-palette").waitFor({ state: "hidden" });
  if (width === 390) {
    await page.locator("#menu-btn").click();
    await page.locator("#menu-items[open]").waitFor();
    await capture(page, `navigation-${theme}-${width}.png`);
    await page.keyboard.press("Escape");
    await page.locator("#menu-items").waitFor({ state: "hidden" });
  }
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
            if (name === "slides")
              result.fullscreenContrast = await checkSlideContrast(page);
            if (name === "home" && width === widths[0])
              await checkContrast(page, theme);
            if (
              !process.env.UX_NO_SCREENSHOTS &&
              [390, 1440].includes(width) &&
              screenshotRoutes.has(name)
            ) {
              await capture(page, `${name}-${theme}-${width}.png`);
              if (name === "home") await captureShell(page, theme, width);
              await captureEditorial(page, name, theme, width, capture);
            }
            if (name === "memory" && !process.env.UX_NO_SCREENSHOTS)
              await captureReader(page, theme, width, capture);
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
    process.stderr.write(`${label}: ${error.message}\n`);
  }
}

async function checkInteractions() {
  for (const width of [390, 1440]) {
    const context = await setupContext("light", width, 900);
    try {
      const page = await context.newPage();
      track(page);
      const check = (name, work) => runCheck(width, name, work);

      await check("navigation, scroll and theme persistence", async () => {
        await visit(page, routes.home);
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
          "#0d1015"
        );
        const nav = width < 768 ? "#menu-items" : ".chapter-nav";
        await page.locator(`${nav} a[href="/posts/"]`).click();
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
          await trigger.focus();
          await page.keyboard.press("Meta+k");
          await dialog.waitFor();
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
          assert(await trigger.evaluate(el => document.activeElement === el));
          await page.keyboard.press("Control+k");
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
          await page
            .getByRole("option", { name: /Wellington, Albums/ })
            .waitFor();
          await page.keyboard.press("Enter");
          await page.waitForURL(/\/gallery\/NZ%20-%20Wellington\//);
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
        await trigger.click();
        await input.fill("Copy current page");
        await page.getByRole("option", { name: /Copy current page/ }).waitFor();
        await page.keyboard.press("Enter");
        await page
          .getByRole("status")
          .filter({ hasText: "Link copied" })
          .waitFor();
        assert.equal(
          await page.evaluate(() => navigator.clipboard.readText()),
          new URL("/", base).href
        );
        await input.fill("Switch theme");
        await page.getByRole("option", { name: /Switch theme/ }).waitFor();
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
          .filter({ hasText: /no results|0 results/i })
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

      await check("publication index topic shortcuts", async () => {
        await visit(page, routes.posts);
        const link = page
          .getByRole("navigation", { name: "Popular topics" })
          .locator("a")
          .first();
        await link.click();
        await page.waitForURL(/\/tags\/[^/]+\//);
        await page.locator("[data-publication=index]").first().waitFor();
        await page
          .getByRole("link", { name: "All topics", exact: true })
          .click();
        await page.waitForURL(/\/tags\/$/);
        await page.locator("[data-topic-group]").first().waitFor();
      });

      if (width === 390) {
        await check(
          "home companion shortcut starts the existing widget",
          async () => {
            await visit(page, routes.home);
            const mount = page.locator("#blog-avatar");
            await page.waitForFunction(
              () =>
                document.querySelector("#blog-avatar")?.dataset.state ===
                "deferred"
            );
            await page
              .locator("[data-home-zone=persona] [data-companion-toggle]")
              .click();
            await page.waitForFunction(() =>
              ["loading", "ready"].includes(
                document.querySelector("#blog-avatar")?.dataset.state
              )
            );
            assert.equal(await mount.count(), 1);
          }
        );
      }

      if (width === 1440) {
        await check(
          "home persona actions remain clickable beside the companion",
          async () => {
            await visit(page, routes.home);
            await page.evaluate(() =>
              scrollTo({
                top: document.documentElement.scrollHeight,
                behavior: "instant",
              })
            );
            await page.waitForFunction(() =>
              [
                ...document.querySelectorAll("body > div, #blog-avatar > div"),
              ].some(host => host.shadowRoot?.querySelector(".panel .desk"))
            );
            const hits = await page
              .locator(".cover-persona-actions :is(a, button)")
              .evaluateAll(actions =>
                actions.map(action => {
                  const bounds = action.getBoundingClientRect();
                  return action.contains(
                    document.elementFromPoint(
                      bounds.x + bounds.width / 2,
                      bounds.y + bounds.height / 2
                    )
                  );
                })
              );
            assert.deepEqual(hits, [true, true]);
          }
        );
      }

      await check("avatar triple-click and Konami sequence", async () => {
        await visit(page, routes.home);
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
  if (!process.env.UX_ROUTES_ONLY) {
    if (!process.env.UX_READER_ONLY) await checkInteractions();
    await checkReader({ routes, setupContext, visit, track, check: runCheck });
  }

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
