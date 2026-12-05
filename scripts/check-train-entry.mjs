import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { chromium } from "playwright";
import { staticPreview } from "./serve-static.mjs";

const directory =
  process.env.TRAIN_ARTIFACT_DIR ?? "artifacts/redesign-v2/v3-2-train-entry";
await mkdir(directory, { recursive: true });
const bundle = JSON.parse(
  await readFile("src/lib/pixel-journey/manifest.json", "utf8")
);
const living = JSON.parse(
  await readFile("src/lib/pixel-journey/living-data.json", "utf8")
);
const prefix = "/pixel-journey/";
const expected = new Set(
  [
    ...Object.values(bundle.segments).flatMap(({ id, layers }) =>
      Object.values(layers).map(file => `assets/segments/${id}/${file}`)
    ),
    ...Object.values(bundle.connectors).flatMap(({ id, layers }) =>
      Object.values(layers).map(file => `assets/connectors/${id}/${file}`)
    ),
    `assets/characters/yarrow/${bundle.characters.yarrow.sprite}`,
    `assets/gear/${bundle.umbrella.sprite}`,
    ...Object.values(bundle.npcs).flatMap(({ id, sprite }) => [
      `assets/npcs/${id}/${sprite}`,
      `portraits/${id}.png`,
    ]),
    ...Object.keys(living.props).map(id => `props/${id}.png`),
    ...[...new Set(Object.values(living.liveries))].map(
      id => `props/bus-${id}.png`
    ),
    ...Object.keys(living.sky).map(id => `sky/${id}.png`),
    ...bundle.items.items.map(({ icon }) => icon.replace("../", "")),
  ].map(path => new URL(prefix + path, "https://example.test").pathname)
);
expected.add("/fonts/fusion-pixel-12px-ui.woff2");

const html = await readFile("dist/index.html", "utf8");
const start = html.indexOf('<section class="train-entry"');
assert(start >= 0);
const markup = html.slice(start, html.indexOf("</section>", start) + 10);
const [css] =
  html.match(/<style>\s*\.train-entry\s*\{(?:(?!<\/style>)[\s\S])*<\/style>/) ??
  [];
assert(css && markup.includes('shape-rendering="crispEdges"'));
assert(
  !/<(?:img|image|button)\b/.test(markup),
  "loader art must be inline and control-free"
);
const gzipBytes = gzipSync(css + markup).length;
assert(gzipBytes < 6 * 1024, "The SSR art and critical styles exceed 6 KiB");

const server = staticPreview("dist").listen(0, "127.0.0.1");
await once(server, "listening");
const base =
  process.env.TRAIN_BASE_URL ?? `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const cases = [];
const pageUrl = suffix => base + "/" + suffix;
const loader = page => page.locator("[data-train-entry]");
const state = page =>
  page.evaluate(() => {
    const entry = document.querySelector("[data-train-entry]");
    const world = document.querySelector("[data-pixel-world]");
    return {
      hidden: getComputedStyle(entry).display === "none",
      loaded: Number(entry.dataset.loaded),
      total: Number(entry.dataset.total),
      result: entry.dataset.result,
      inert: world.inert,
      busy: world.getAttribute("aria-busy"),
      mode: document.documentElement.dataset.trainEntryState,
      started: Number(entry.dataset.started),
      events: window.entryEvents,
      cls: window.entryCLS,
      shifts: window.entryShifts,
      overflow: document.documentElement.scrollWidth - innerWidth,
      broken: [...document.images]
        .filter(img => img.complete && img.currentSrc && !img.naturalWidth)
        .map(img => img.currentSrc),
    };
  });

async function session(options, run) {
  const {
    width = 1440,
    theme = "light",
    reduced = false,
    warm = false,
    zone,
  } = options;
  const context = await browser.newContext({
    viewport: { width, height: width === 390 ? 844 : 900 },
    hasTouch: width === 390,
    isMobile: width === 390,
    reducedMotion: reduced ? "reduce" : "no-preference",
    colorScheme: theme,
  });
  await context.addInitScript(
    ({ theme, warm, zone }) => {
      localStorage.setItem("theme", theme);
      if (warm) sessionStorage.setItem("yarrow:world-loaded", "1");
      if (zone)
        localStorage.setItem("yarrow:pixel-rpg-v3", JSON.stringify({ zone }));
      window.entryEvents = [];
      window.entryCLS = 0;
      window.entryShifts = [];
      document.addEventListener("pixel-journey:review", event => {
        window.entryGame = event.detail;
      });
      const record = () => {
        const mode =
          document.documentElement?.dataset.trainEntryState ?? "none";
        const previous = window.entryEvents.at(-1)?.mode;
        if (mode !== previous)
          window.entryEvents.push({ mode, at: performance.now() });
      };
      new MutationObserver(record).observe(document, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["data-train-entry-state"],
      });
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          if (entry.hadRecentInput || location.pathname !== "/") continue;
          window.entryCLS += entry.value;
          window.entryShifts.push({
            at: entry.startTime,
            value: entry.value,
            nodes: entry.sources.map(({ node }) =>
              node instanceof Element
                ? node.className
                : node?.parentElement?.className
            ),
          });
        }
      }).observe({ type: "layout-shift", buffered: true });
    },
    { theme, warm, zone }
  );

  const page = await context.newPage();
  const problems = [];
  const finished = new Set();
  page.on("console", item => {
    if (item.type() === "error") problems.push(item.text());
  });
  page.on("pageerror", error => problems.push(error.message));
  page.on("response", response => {
    const url = new URL(response.url());
    if (url.origin === new URL(base).origin && response.ok())
      finished.add(url.pathname);
  });
  try {
    await run(page, { finished, problems });
    const info = await state(page);
    assert.equal(info.cls, 0, JSON.stringify(info.shifts));
    assert.equal(info.overflow, 0);
    assert.deepEqual(info.broken, []);
    assert.deepEqual(problems, []);
    cases.push({ ...options, ...info });
  } finally {
    await context.close();
  }
}

async function waitForReady(page) {
  await page
    .locator("[data-pixel-ready]")
    .waitFor({ state: "attached", timeout: 15_000 });
  assert(await loader(page).isHidden());
  const current = await state(page);
  assert.equal(current.inert, false);
  assert.equal(current.busy, null);
  return current;
}

function verifyAssets(finished) {
  assert.deepEqual(
    [...expected].filter(api => !finished.has(api)),
    []
  );
}

try {
  for (const width of [1440, 390]) {
    for (const theme of ["dark", "light"]) {
      await session(
        { type: "art-and-barrier", width, theme },
        async (page, { finished }) => {
          let allow;
          const wait = new Promise(resolve => {
            allow = resolve;
          });
          await page.route("**/pixel-journey/ui/drop-*.png", async route => {
            await wait;
            await route.continue();
          });
          try {
            await page.goto(pageUrl("?loading=hold"), {
              waitUntil: "domcontentloaded",
            });
            await loader(page).waitFor({ state: "visible" });
            await page.waitForFunction(() => {
              const value = document.querySelector(
                "[data-train-progress]"
              ).value;
              return value >= 62 && value < 100;
            });
            await page.evaluate(() => document.fonts.ready);
            if (width === 1440 && theme === "light") {
              await page.waitForFunction(
                () =>
                  document
                    .querySelector("[data-command-trigger]")
                    ?.getAttribute("aria-haspopup") === "dialog"
              );
              assert(
                await page
                  .locator("[data-pixel-world]")
                  .evaluate(world => world.inert)
              );
              await page.keyboard.press("Control+k");
              assert(await page.locator("#command-palette").isHidden());
            }
            const art = await page.evaluate(() => {
              const windowArt = document.querySelector(
                ".train-entry__window" +
                  (innerWidth === 390 ? "--tall" : "--wide")
              );
              const { width, height } = windowArt.getBoundingClientRect();
              const { width: cellsX, height: cellsY } =
                windowArt.viewBox.baseVal;
              const contours = [
                ...document.querySelectorAll(
                  '#te-ridge path, [id^="te-fuji-"] path, [id^="te-peak-"], #te-seat path, [id^="te-outline-"]'
                ),
              ];
              const embedded = [...windowArt.querySelectorAll("use")].filter(
                node =>
                  /^#te-(fuji|ridge|moon|cloud|matcha)/.test(
                    node.getAttribute("href")
                  )
              );
              const seats = [
                ...document.querySelectorAll(".train-entry__seat"),
              ];
              const track = document
                .querySelector(".train-entry__footer")
                .getBoundingClientRect();
              return {
                scaleX: width / cellsX,
                scaleY: height / cellsY,
                contours: contours.length,
                orthogonal: contours.every(path =>
                  /^[MmHhVvZz\d\s-]+$/.test(path.getAttribute("d"))
                ),
                aligned: embedded.every(node =>
                  /^translate\(-?\d+ -?\d+\)$/.test(
                    node.getAttribute("transform")
                  )
                ),
                seatVisible: seats.some(
                  seat => seat.getBoundingClientRect().width > 0
                ),
                clearance: Math.min(
                  track.left - seats[0].getBoundingClientRect().right,
                  seats[1].getBoundingClientRect().left - track.right
                ),
              };
            });
            assert(
              art.contours > 0 && art.orthogonal && art.aligned,
              JSON.stringify(art)
            );
            assert(
              Number.isInteger(art.scaleX) && art.scaleX === art.scaleY,
              JSON.stringify(art)
            );
            assert.equal(art.seatVisible, width === 1440);
            if (art.seatVisible)
              assert(
                art.clearance >= 24,
                "Track labels need clear space beside both seats"
              );
            await page.screenshot({
              path: join(directory, `loading-${width}-${theme}.png`),
            });
          } finally {
            allow();
          }
          await page.waitForFunction(
            () => document.querySelector("[data-train-progress]").value === 100
          );
          assert(
            await loader(page).isVisible(),
            "hold keeps the finished scene visible for review"
          );
          verifyAssets(finished);
          assert(
            await page.evaluate(() => {
              const canvas = document.querySelector(
                "#pixel-journey-root canvas"
              );
              const alpha = canvas.getContext("2d").getImageData(2, 2, 1, 1)
                .data[3];
              return (
                alpha > 0 &&
                document.fonts.check('12px "Fusion Pixel UI"', "YARROW.REN")
              );
            })
          );
        }
      );
    }
  }

  await session({ type: "unhydrated-first-paint", width: 390 }, async page => {
    let allow;
    const gate = new Promise(resolve => {
      allow = resolve;
    });
    await page.route(/\/_astro\/[^/]+\.js(?:\?|$)/, async route => {
      await gate;
      await route.continue();
    });
    try {
      await page.goto(pageUrl("?loading=1"), { waitUntil: "commit" });
      const art = page.locator(".train-entry__window--tall");
      await art.waitFor({ state: "visible" });
      assert.equal(
        await page.locator("[data-train-progress]").getAttribute("value"),
        "0"
      );
      assert.equal(await page.locator("#pixel-journey-root canvas").count(), 0);
      assert.equal((await loader(page).boundingBox()).width, 390);
    } finally {
      allow();
    }
    await waitForReady(page);
  });

  await session(
    { type: "cold-then-warm", zone: "tokyo-yokohama" },
    async (page, { finished }) => {
      await page.goto(pageUrl("?pixel-journey-review"), {
        waitUntil: "domcontentloaded",
      });
      await page.waitForFunction(
        () =>
          document.querySelector("[data-train-station]").textContent ===
          "横滨港站"
      );
      const cold = await waitForReady(page);
      assert.equal(cold.cls, 0, JSON.stringify(cold.shifts));
      verifyAssets(finished);
      const fade = cold.events.find(({ mode }) => mode === "leaving");
      const end = cold.events.at(-1);
      assert(fade.at - cold.started >= 640, JSON.stringify(cold));
      assert(end.at - fade.at >= 350, JSON.stringify(cold));
      assert.equal(cold.loaded, cold.total);
      const late = [];
      const detect = request => {
        if (expected.has(new URL(request.url()).pathname))
          late.push(request.url());
      };
      page.on("request", detect);
      for (const zone of bundle.world.route) {
        await page.evaluate(id => window.entryGame.jumpTo(id), zone);
        assert.equal(
          await page.evaluate(() => window.entryGame.inspect().zone?.id),
          zone
        );
      }
      page.off("request", detect);
      assert.deepEqual(
        late,
        [],
        "Teleporting should use the decoded scene assets"
      );
      assert.equal(
        await page.evaluate(() =>
          sessionStorage.getItem("yarrow:world-loaded")
        ),
        "1"
      );

      await page
        .locator('[data-world-open="world-bag"]:visible')
        .first()
        .click();
      await page.locator("[data-bag-query]").fill("Memory系统深度解析");
      await page
        .locator('[data-bag-row][href="/posts/claude-code-memory/"]')
        .click();
      await page
        .locator('.px-bag-preview a[href="/posts/claude-code-memory/"]')
        .click();
      await page.waitForURL("**/posts/claude-code-memory/");
      const beforeReturn = await page.evaluate(() => ({
        at: performance.now(),
        eventCount: window.entryEvents.length,
      }));
      await page.locator('a[href="/"]').first().click();
      await page.waitForURL(url => url.pathname === "/");
      const warm = await waitForReady(page);
      const returnShifts = warm.shifts.filter(
        ({ at }) => at >= beforeReturn.at
      );
      assert.deepEqual(returnShifts, []);
      const returnEvents = warm.events.slice(beforeReturn.eventCount);
      assert(returnEvents.some(({ mode }) => mode === "warm"));
      assert(
        !returnEvents.some(({ mode }) =>
          ["cold", "visible", "leaving"].includes(mode)
        ),
        JSON.stringify(warm)
      );

      await page.goto(pageUrl("?loading=1"), { waitUntil: "domcontentloaded" });
      const forced = await waitForReady(page);
      assert(forced.events.some(({ mode }) => mode === "cold"));
    }
  );

  await session(
    { type: "music-readout-font-swap", reduced: true },
    async page => {
      let allow;
      const gate = new Promise(resolve => {
        allow = resolve;
      });
      await page.route("**/fonts/fusion-pixel-12px-ui.woff2", async route => {
        await gate;
        await route.continue();
      });
      const measure = () =>
        page.evaluate(() => {
          const readout = document.querySelector(".px-music-readout");
          const title = readout.querySelector("[data-music-title]");
          return [readout, title].map(element => ({
            rect: element.getBoundingClientRect().toJSON(),
            lineHeight: getComputedStyle(element).lineHeight,
          }));
        });
      let fallback;
      try {
        await page.goto(pageUrl("?loading=1"), {
          waitUntil: "domcontentloaded",
        });
        assert.equal(
          await page.evaluate(() =>
            document.fonts.check('12px "Fusion Pixel UI"', "音乐盒")
          ),
          false
        );
        fallback = await measure();
        assert.equal(fallback[0].rect.height, 24);
        assert.equal(fallback[1].rect.height, 16);
      } finally {
        allow();
      }
      await waitForReady(page);
      assert.deepEqual(await measure(), fallback);
    }
  );

  await session(
    { type: "portrait-font-swap", width: 390, reduced: true },
    async page => {
      let allow;
      const gate = new Promise(resolve => {
        allow = resolve;
      });
      await page.route("**/fonts/fusion-pixel-12px-ui.woff2", async route => {
        await gate;
        await route.continue();
      });
      const measure = () =>
        page
          .locator(".train-entry__stations, .train-entry__message")
          .evaluateAll(nodes =>
            nodes.map(element => element.getBoundingClientRect().toJSON())
          );
      let fallback;
      try {
        await page.goto(pageUrl("?loading=hold"), {
          waitUntil: "domcontentloaded",
        });
        await loader(page).waitFor({ state: "visible" });
        assert.equal(
          await page
            .locator("[data-pixel-world]")
            .evaluate(world => getComputedStyle(world).visibility),
          "hidden"
        );
        await page.evaluate(
          () =>
            new Promise(resolve =>
              requestAnimationFrame(() => requestAnimationFrame(resolve))
            )
        );
        fallback = await measure();
      } finally {
        allow();
      }
      await page.waitForFunction(
        () => document.querySelector("[data-train-progress]").value === 100
      );
      assert.deepEqual(await measure(), fallback);
    }
  );

  await session(
    { type: "warm-slow", warm: true, zone: "kyoto" },
    async page => {
      await page.route("**/sky/witch.png", async route => {
        await new Promise(resolve => setTimeout(resolve, 520));
        await route.continue();
      });
      await page.goto(pageUrl(""), { waitUntil: "domcontentloaded" });
      const result = await waitForReady(page);
      const shown = result.events.find(({ mode }) => mode === "visible");
      assert(shown && shown.at - result.started >= 208, JSON.stringify(result));
      assert.equal(result.result, "complete");
    }
  );

  await session(
    { type: "reduced-motion", width: 390, zone: "osaka", reduced: true },
    async page => {
      await page.goto(pageUrl("?loading=1"), { waitUntil: "domcontentloaded" });
      await loader(page).waitFor({ state: "visible" });
      const animations = await loader(page).evaluate(
        entry => entry.getAnimations({ subtree: true }).length
      );
      assert.equal(animations, 0);
      assert.equal(
        await page.locator("[data-train-station]").textContent(),
        "新世界站"
      );
      assert(
        !(await waitForReady(page)).events.some(
          ({ mode }) => mode === "leaving"
        )
      );
    }
  );

  await session(
    { type: "soft-timeout", width: 390, reduced: true },
    async page => {
      let allow;
      const wait = new Promise(resolve => {
        allow = resolve;
      });
      await page.route("**/sky/witch.png", async route => {
        await wait;
        await route.continue();
      });
      try {
        await page.goto(pageUrl("?loading=1"), {
          waitUntil: "domcontentloaded",
        });
        const state = await waitForReady(page);
        assert.equal(state.result, "timeout");
        assert(state.loaded < state.total);
        assert(
          state.events.at(-1).at - state.started >= 7900,
          JSON.stringify(state)
        );
        assert.equal(
          await page.evaluate(() =>
            sessionStorage.getItem("yarrow:world-loaded")
          ),
          null
        );
      } finally {
        allow();
      }
    }
  );

  await writeFile(
    join(directory, "train-entry-report.json"),
    JSON.stringify(
      {
        cases,
        preloadedRequests: [...expected].sort(),
        inlineBytes: gzipBytes,
      },
      null,
      2
    ) + "\n"
  );
  process.stdout.write(
    `${cases.length} train entry scenarios · ${expected.size} verified resource URLs · ${gzipBytes} bytes gzip inline.\n`
  );
} finally {
  await browser.close();
  server.close();
}
