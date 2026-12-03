import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";
import { staticPreview } from "./serve-static.mjs";

const directory = "artifacts/redesign-v2/v3-1-music-weather";
const prefsKey = "yarrow:pixel-music";
const { world } = JSON.parse(
  await readFile("src/lib/pixel-journey/manifest.json", "utf8")
);
await mkdir(directory, { recursive: true });
const server = staticPreview("dist");
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const base = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch();

function watchWorld({ theme, prefsKey }) {
  localStorage.setItem("theme", theme);
  if (localStorage.getItem(prefsKey) === null) {
    localStorage.setItem(
      prefsKey,
      JSON.stringify({ mode: "single", volume: 0.57, effects: true })
    );
  }
  window.addEventListener("pixel-journey:review", event => {
    window.journey = event.detail;
  });
  window.cls = 0;
  const shifts = new PerformanceObserver(list => {
    for (const entry of list.getEntries())
      if (!entry.hadRecentInput) window.cls += entry.value;
  });
  shifts.observe({ type: "layout-shift", buffered: true });
}

async function checkWeather(page, theme, mode) {
  const profile = world.weather.profiles[mode];
  const colors = (
    theme === "dark" && profile.nightColors
      ? profile.nightColors
      : profile.colors
  ).map(color => (world.palette[color] ?? color).toLowerCase());
  const streetOnly = mode === "breeze" && theme === "dark";
  const result = await page.evaluate(
    ({ mode, colors, opacity, streetOnly }) => {
      const ctx = document.querySelector(".pj-stage canvas").getContext("2d");
      const { skyRows } = window.journey.inspect().view;
      const rows = [];
      const fillRect = ctx.fillRect;
      ctx.fillRect = function (x, y, width, height) {
        const alphaMatches = streetOnly
          ? this.globalAlpha >= opacity * 0.55 - 0.001 &&
            this.globalAlpha <= opacity + 0.001
          : Math.abs(this.globalAlpha - opacity) < 0.001;
        if (
          width <= 4 &&
          height <= 2 &&
          alphaMatches &&
          colors.includes(this.fillStyle)
        )
          rows.push([y, width, height]);
        fillRect.call(this, x, y, width, height);
      };
      try {
        window.journey.setWeather(mode);
      } finally {
        ctx.fillRect = fillRect;
      }
      return { skyRows, rows };
    },
    { mode, colors, opacity: profile.opacity ?? 0.88, streetOnly }
  );
  const { skyRows, rows } = result;
  assert(skyRows >= 30, "fixture must have extended sky");
  const lowest = Math.max(...rows.map(([y]) => y));
  const highest = Math.min(...rows.map(([y]) => y));
  const upper = rows.filter(([y]) => y >= -skyRows && y < -skyRows / 2);
  if (streetOnly) {
    assert.equal(rows.length, profile.count);
    assert(
      highest >= 89 && lowest <= 134,
      "fireflies should stay at street level"
    );
  } else {
    const marksPerParticle = { rain: 5, sakura: 2, snow: 1, breeze: 1 }[mode];
    assert(
      rows.length > profile.count * marksPerParticle,
      mode + " must gain particles"
    );
    assert(
      upper.length > 0,
      mode + " must reach the top half of the extended sky"
    );
    assert(lowest >= 125, mode + " should also reach street level");
    if (mode === "rain") {
      assert(
        rows.some(([y, width]) => y >= world.groundY && width >= 2),
        "rain should splash on pavement"
      );
    }
  }
  return {
    skyRows,
    highest,
    lowest,
    upperMarks: upper.length,
    marks: rows.length,
  };
}

async function metrics(page) {
  const measured = await page.evaluate(() => ({
    CLS: window.cls,
    overflow: document.documentElement.scrollWidth - innerWidth,
    broken: [...document.images]
      .filter(
        image => image.complete && image.currentSrc && !image.naturalWidth
      )
      .map(image => image.currentSrc),
    runtime: !!document.querySelector(
      "[data-pixel-error], [data-pixel-journey-error]"
    ),
  }));
  assert.deepEqual(measured, {
    CLS: 0,
    overflow: 0,
    broken: [],
    runtime: false,
  });
  return measured;
}

async function session(width, theme) {
  const key = width + "-" + theme;
  const context = await browser.newContext({
    viewport: { width, height: width === 390 ? 844 : 900 },
    hasTouch: width === 390,
    reducedMotion: "reduce",
    colorScheme: theme,
  });
  await context.addInitScript(watchWorld, { theme, prefsKey });
  const page = await context.newPage();
  const errors = [];
  const screenshots = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", msg => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("response", response => {
    if (response.url().startsWith(base) && response.status() >= 400)
      errors.push(response.status() + " " + response.url());
  });
  async function capture(name) {
    const filename = name + "-" + key + ".png";
    await page.screenshot({ path: directory + "/" + filename });
    screenshots.push(filename);
  }
  const ready = () =>
    page.waitForFunction(
      () => window.journey && document.querySelector("[data-pixel-ready]")
    );
  const stored = () =>
    page.evaluate(key => JSON.parse(localStorage.getItem(key)), prefsKey);
  try {
    await page.goto(base + "/?pixel-journey-review");
    await ready();
    assert.equal(await page.locator("html").getAttribute("data-theme"), theme);
    await page.evaluate(() => document.fonts.ready);
    const weather = {};
    for (const mode of ["rain", "snow", "sakura", "breeze"]) {
      weather[mode] = await checkWeather(page, theme, mode);
      if (mode === "rain" || mode === "snow") await capture(mode);
    }
    await page.evaluate(() => window.journey.setWeather("clear"));

    assert.deepEqual(await stored(), {
      mode: "shuffle",
      volume: 0.57,
      effects: true,
    });
    const trigger = page
      .locator("[data-music-toggle]")
      .filter({ visible: true });
    const panel = page.locator("#world-music");
    await trigger.press("Enter");
    await page.waitForFunction(
      () =>
        document.querySelector("[data-pixel-world]").dataset.musicPlaying ===
        "true"
    );
    assert.deepEqual(
      await panel
        .locator(".px-music-transport > button")
        .allTextContents()
        .then(labels => labels.map(label => label.trim())),
      ["暂停", "下一首"]
    );
    assert.equal(await panel.locator("select").count(), 0);
    assert.equal(await panel.getByRole("radio").count(), 2);
    assert.equal(
      await panel.getByRole("group", { name: "播放顺序" }).count(),
      1
    );
    const shuffle = panel.getByRole("radio", { name: "随机" });
    const sequence = panel.getByRole("radio", { name: "顺序" });
    assert(await shuffle.isChecked(), "legacy single must open as shuffle");
    await capture("music-shuffle");
    await shuffle.focus();
    await page.keyboard.press("ArrowRight");
    assert(
      await sequence.isChecked(),
      "radio group must support native keyboard arrows"
    );
    assert.equal(
      await sequence.evaluate(el => el.matches(":focus-visible")),
      true
    );
    assert.equal((await stored()).mode, "sequence");
    await panel.locator('label[for="world-music-shuffle"]').click();
    assert(await shuffle.isChecked());
    assert.equal((await stored()).mode, "shuffle");
    await panel.locator('label[for="world-music-sequence"]').click();
    assert(await sequence.isChecked());
    assert(await panel.getByRole("switch", { name: "互动音效" }).isChecked());
    await capture("music-sequence");
    assert.equal(await panel.getAttribute("data-track"), "gensokyo_breeze");
    await panel.getByRole("button", { name: "下一首" }).click();
    await page.waitForFunction(
      () =>
        document.querySelector("#world-music").dataset.track === "sakura_signal"
    );

    const beforeReload = await metrics(page);
    await page.reload();
    await ready();
    assert.equal((await stored()).mode, "sequence");
    await trigger.press("Enter");
    assert(
      await sequence.isChecked(),
      "selection must survive reload and engine startup"
    );
    await page.waitForFunction(
      () =>
        document.querySelector("[data-pixel-world]").dataset.musicPlaying ===
        "true"
    );
    await metrics(page);
    assert.deepEqual(errors, []);
    return { width, theme, weather, metrics: beforeReload, screenshots };
  } finally {
    await context.close();
  }
}

try {
  const cases = [];
  // Keyboard and mobile clicks need focus in the current browser window.
  for (const theme of ["light", "dark"]) {
    for (const width of [1440, 390]) {
      cases.push(...(await Promise.allSettled([session(width, theme)])));
    }
  }
  await writeFile(
    directory + "/report.json",
    JSON.stringify(
      cases.map(entry =>
        entry.status === "fulfilled"
          ? entry.value
          : { error: String(entry.reason.stack ?? entry.reason) }
      ),
      null,
      2
    ) + "\n"
  );
  for (const entry of cases)
    if (entry.status === "rejected") throw entry.reason;
  process.stdout.write(
    "Verified music selection and weather in four viewport/theme combinations.\n"
  );
} finally {
  await browser.close();
  server.close();
}
