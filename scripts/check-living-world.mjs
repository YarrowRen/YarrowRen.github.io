import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";
import { staticPreview } from "./serve-static.mjs";

const directory = "artifacts/redesign-v2/v3-1";
await mkdir(directory, { recursive: true });
const server = staticPreview("dist");
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const base = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch();
const problems = [];
const results = [];
const screenshot = async (page, name) => {
  await page.screenshot({ path: `${directory}/${name}.png` });
  results.push(name);
};
const snapshot = page => page.evaluate(() => window.journey.inspect());
const wait = (page, predicate, arg) => page.waitForFunction(predicate, arg);
const click = (page, selector) =>
  page.locator(selector).filter({ visible: true }).first().click();
async function walkToProp(page, id) {
  const prop = (await snapshot(page)).living.props.find(prop => prop.id === id);
  assert(prop, id + " was missing");
  await page.evaluate(
    ({ city, localX }) => window.journey.jumpTo(city, localX),
    prop
  );
  await wait(page, id => window.journey.inspect().living.target === id, id);
  const hit = await page.locator(".pj-action").boundingBox();
  assert(hit.width >= 44 && hit.height >= 44, "interaction hit area");
  // Wait for the just-entered city's art and the on-demand prop sprite.
  await page.evaluate(async id => {
    const image = new Image();
    image.src = "/pixel-journey/props/" + id + ".png";
    await image.decode();
    await new Promise(requestAnimationFrame);
  }, id);
  return prop;
}

async function session({ mobile, theme }) {
  const label = (mobile ? "390" : "1440") + "-" + theme;
  const context = await browser.newContext({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 },
    hasTouch: mobile,
    colorScheme: theme,
  });
  await context.addInitScript(
    ({ theme }) => {
      localStorage.setItem("theme", theme);
      window.addEventListener("pixel-journey:review", event => {
        window.journey = event.detail;
      });
      window.audioTargets = [];
      const update = AudioParam.prototype.setTargetAtTime;
      AudioParam.prototype.setTargetAtTime = function (...args) {
        window.audioTargets.push(args[0]);
        return update.apply(this, args);
      };
      window.livingCLS = 0;
      window.livingShifts = [];
      new PerformanceObserver(list => {
        for (const entry of list.getEntries())
          if (!entry.hadRecentInput) {
            window.livingCLS += entry.value;
            window.livingShifts.push({
              at: entry.startTime,
              value: entry.value,
              sources: entry.sources.map(
                ({ node }) => node && node.nodeName + "." + node.className
              ),
            });
          }
      }).observe({ type: "layout-shift", buffered: true });
    },
    { theme }
  );
  const page = await context.newPage();
  page.on("pageerror", error => problems.push(label + " " + error.message));
  page.on("console", message => {
    if (message.type() === "error") problems.push(label + " " + message.text());
  });
  page.on("response", response => {
    if (response.url().startsWith(base) && response.status() >= 400)
      problems.push(label + " " + response.url() + " " + response.status());
  });
  try {
    await page.goto(base + "/?pixel-journey-review");
    await wait(
      page,
      () => !!window.journey && document.querySelector("[data-pixel-ready]")
    );
    assert.equal(
      await page.evaluate(() => document.documentElement.dataset.theme),
      theme
    );
    await page.evaluate(() => window.journey.setWeather("clear"));
    const { width, living } = await snapshot(page);
    const activated = living.props;
    assert.equal(activated.length, 5);
    assert.equal(new Set(activated.map(({ id }) => id)).size, 4);
    const cityTotals = new Map();
    for (const [i, prop] of activated.entries()) {
      cityTotals.set(prop.city, (cityTotals.get(prop.city) ?? 0) + 1);
      for (const other of activated.slice(i + 1)) {
        const delta = Math.abs(prop.x - other.x);
        assert(Math.min(delta, width - delta) >= 260, "unsafe ring spacing");
      }
    }
    assert.equal(cityTotals.size, 4);
    assert(Math.max(...cityTotals.values()) <= 2);

    const machine = await walkToProp(page, "vending");
    assert(
      (await snapshot(page)).living.props.filter(prop => prop.visible).length <=
        1
    );
    const cleanDrop = await page.evaluate(() => {
      window.journey.dropOnce();
      return window.journey.inspect().drops.active.every(({ x }) => {
        const { width, living } = window.journey.inspect();
        return living.props.every(prop => {
          const delta = ((Math.abs(prop.x - x) % width) + width) % width;
          return Math.min(delta, width - delta) > 36;
        });
      });
    });
    assert(cleanDrop, "collectible overlaps a prop");
    await screenshot(page, "vending-grounded-" + label);
    if (mobile) {
      const b = page.locator("[data-world-ability][data-action=down]");
      const hit = await b.boundingBox();
      const point = { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 };
      const cdp = await context.newCDPSession(page);
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [point],
      });
      await wait(page, () => window.journey.inspect().crouched);
      await page.evaluate(
        () => new Promise(resolve => setTimeout(resolve, 220))
      );
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await wait(page, () => !window.journey.inspect().crouched);
      assert.equal(
        (await snapshot(page)).living.drink,
        undefined,
        "long-press B opened the machine"
      );
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [point],
      });
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await cdp.detach();
    } else {
      await page.keyboard.press("Enter");
    }
    await wait(page, () => !!window.journey.inspect().living.drink);
    await screenshot(page, "vending-drink-" + label);
    await wait(page, () => window.journey.inspect().living.boost);
    assert.equal(
      (await snapshot(page)).living.props.find(prop => prop.id === "vending")
        .localX,
      machine.localX
    );

    await walkToProp(page, "torii");
    await click(page, ".pj-action");
    await wait(page, () => window.journey.inspect().weather.bloom > 0);
    await screenshot(page, "torii-sakura-" + label);

    await walkToProp(page, "shrine");
    await click(page, ".pj-action");
    const fortune = page.locator('.pj-living-dialog[data-variant="fortune"]');
    await fortune.waitFor({ state: "visible" });
    assert.match(await fortune.locator(".pj-fortune-grade").innerText(), /吉/);
    const article = await fortune.locator("a").getAttribute("href");
    assert((await page.request.get(base + article)).ok(), article);
    await screenshot(page, "omikuji-" + label);
    await page.keyboard.press("Escape");
    await fortune.waitFor({ state: "hidden" });

    await walkToProp(page, "bus-stop");
    await click(page, ".pj-action");
    await wait(page, () => {
      const { living, anchor } = window.journey.inspect();
      return living.bus?.moving && Math.abs(living.bus.x - (anchor + 21)) < 12;
    });
    assert.equal((await snapshot(page)).living.bus.wheelBottomY, 146);
    await screenshot(page, "bus-foreground-" + label);
    await wait(page, () => !window.journey.inspect().living.bus);

    await page.evaluate(() => window.journey.jumpTo("kyoto", 360));
    await wait(page, () =>
      window.journey.inspect().npcs.some(npc => npc.id === "kimono-woman")
    );
    await page.evaluate(() => {
      const npc = window.journey
        .inspect()
        .npcs.find(npc => npc.id === "kimono-woman");
      const kyoto = window.journey.catalog.pieces.find(
        piece => piece.config.id === "kyoto"
      );
      window.journey.jumpTo("kyoto", npc.x - kyoto.start);
    });
    await wait(
      page,
      () => window.journey.inspect().living.target === "kimono-woman"
    );
    if (mobile) {
      const hit = await page.locator(".pj-action").boundingBox();
      await page.touchscreen.tap(hit.x + hit.width / 2, hit.y + hit.height / 2);
    } else {
      await page.locator(".pj-stage canvas").focus();
      await page.keyboard.press("KeyE");
    }
    const dialogue = page.locator('.pj-living-dialog[data-variant="dialogue"]');
    await dialogue.waitFor({ state: "visible" });
    await wait(page, () => {
      const portrait = document.querySelector(".pj-living-copy img");
      return portrait?.complete && portrait.naturalWidth === 48;
    });
    const before = (await snapshot(page)).npcs.find(
      npc => npc.id === "kimono-woman"
    );
    await wait(
      page,
      () => document.querySelector(".pj-dialogue-line")?.textContent.length > 15
    );
    assert.equal(
      (await snapshot(page)).npcs.find(npc => npc.id === "kimono-woman").x,
      before.x
    );
    await screenshot(page, "npc-dialogue-" + label);
    await page.keyboard.press("KeyE");
    await page.keyboard.press("KeyE");
    await page.keyboard.press("Escape");
    await dialogue.waitFor({ state: "hidden" });

    assert.equal(
      await page
        .locator("[data-pixel-world]")
        .getAttribute("data-music-playing"),
      "false"
    );
    await click(page, "[data-music-toggle]");
    const panel = page.locator("[data-music-panel]");
    await panel.waitFor({ state: "visible" });
    await wait(
      page,
      () =>
        document.querySelector("[data-pixel-world]").dataset.musicPlaying ===
        "true"
    );
    await screenshot(page, "music-expanded-" + label);
    await page.evaluate(() => window.journey.setWeather("rain"));
    await wait(page, () =>
      window.audioTargets.some(value => value > 0.08 && value < 0.09)
    );
    await page.evaluate(() => window.journey.setWeather("clear"));
    const mode = panel.locator("[data-music-mode]");
    await mode.selectOption("sequence");
    const previousTrack = await panel.getAttribute("data-track");
    await click(page, "[data-music-next]");
    await wait(
      page,
      previous =>
        document.querySelector("[data-music-panel]").dataset.track !== previous,
      previousTrack
    );
    await click(page, "[data-music-toggle]");
    await panel.waitFor({ state: "hidden" });
    await screenshot(page, "music-folded-" + label);
    await click(page, '[data-world-open="world-bag"]');
    await wait(
      page,
      () =>
        document.querySelector("[data-music-panel]").dataset.muffled ===
          "true" && window.audioTargets.includes(760)
    );
    await page.keyboard.press("Escape");
    await wait(
      page,
      () =>
        document.querySelector("[data-music-panel]").dataset.muffled === "false"
    );

    const skies =
      theme === "dark"
        ? ["witch"]
        : mobile
          ? ["plane-ana"]
          : ["plane-ana", "plane-jal"];
    for (const id of skies) {
      await page.evaluate(id => window.journey.reviewSky(id), id);
      await wait(
        page,
        id => {
          const { living, viewWidth } = window.journey.inspect();
          const flight = living.sky.flight;
          return (
            flight?.id === id &&
            Math.abs(
              flight.x - viewWidth * (flight.direction > 0 ? 0.25 : 0.75)
            ) < 12
          );
        },
        id
      );
      const current = await snapshot(page);
      const expected =
        current.view.skyRows < 30
          ? [8, 22]
          : [Math.max(-current.view.skyRows + 16, -68), -14];
      assert(
        current.living.sky.flight.y >= expected[0] &&
          current.living.sky.flight.y <= expected[1]
      );
      await screenshot(page, id + "-" + label);
    }

    const metrics = await page.evaluate(() => ({
      CLS: window.livingCLS,
      shifts: window.livingShifts,
      broken: [...document.images]
        .filter(img => img.complete && img.currentSrc && !img.naturalWidth)
        .map(img => img.currentSrc),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      runtime:
        document.querySelector("[data-pixel-error], [data-pixel-journey-error]")
          ?.outerHTML ?? "",
    }));
    assert.deepEqual(metrics.broken, []);
    assert.equal(metrics.runtime, "");
    assert.equal(metrics.overflow, 0);
    assert.equal(metrics.CLS, 0, JSON.stringify(metrics));
    return { label, metrics, cityTotals: Object.fromEntries(cityTotals) };
  } finally {
    await context.close();
  }
}

try {
  const runs = [];
  for (const mobile of [true, false]) {
    runs.push(
      ...(await Promise.allSettled([
        session({ mobile, theme: "light" }),
        session({ mobile, theme: "dark" }),
      ]))
    );
  }
  await writeFile(
    `${directory}/living-world-report.json`,
    JSON.stringify(
      {
        runs: runs.map(run =>
          run.status === "rejected"
            ? {
                status: run.status,
                error: String(run.reason.stack ?? run.reason),
              }
            : run
        ),
        problems,
        screenshots: results,
      },
      null,
      2
    ) + "\n"
  );
  for (const run of runs) if (run.status === "rejected") throw run.reason;
  assert.deepEqual(problems, []);
  process.stdout.write(
    `Verified four desktop/mobile day/night runs and ${results.length} screenshots.\n`
  );
} finally {
  await browser.close();
  server.close();
}
