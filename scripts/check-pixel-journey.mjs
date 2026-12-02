import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const canvas = "#pixel-journey-root[data-pixel-ready] canvas";

function watchGameResources() {
  window.journeyCLS = 0;
  document.addEventListener("pixel-journey:review", event => {
    window.journeyGame = event.detail;
  });
  window.journeyNavigation = [];
  document.addEventListener("pixel-journey:secret-navigate", event => {
    event.preventDefault();
    window.journeyNavigation.push({ url: event.detail.url, time: performance.now() });
  });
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
  let holdGlow = false;
  let parkedFrame;
  window.journeyHoldGlow = () => { holdGlow = true; };
  window.journeyGlowHeld = () => !!parkedFrame;
  window.journeyReleaseGlow = () => {
    holdGlow = false;
    parkedFrame?.();
    parkedFrame = undefined;
  };
  window.requestAnimationFrame = callback => {
    const drawFrame = time => {
      if (holdGlow && requests.has(id)) {
        const overlay = document.querySelector(".pj-secret-overlay");
        if (Number(overlay?.style.getPropertyValue("--pj-glow-scale")) >= 0.13) {
          parkedFrame = () => {
            if (requests.has(id)) raf(drawFrame);
          };
          return;
        }
      }
      running = id;
      try {
        callback(time);
      } finally {
        requests.delete(id);
        running = 0;
      }
    };
    const id = raf(drawFrame);
    if (requests.has(running)) requests.add(id);
    return id;
  };
  window.cancelAnimationFrame = id => {
    requests.delete(id);
    cancel(id);
  };
  const draw = CanvasRenderingContext2D.prototype.drawImage;
  const darkSources = new WeakMap();
  let lastFrame = 0;
  let frameDraws = [];
  window.journeyDraws = () => frameDraws;
  CanvasRenderingContext2D.prototype.drawImage = function (...args) {
    const [image, sx] = args;
    const src = image instanceof HTMLImageElement ? image.src : darkSources.get(image);
    if (this.canvas.closest(".pj-stage")) {
      drawings++;
      if (running) requests.add(running);
      if (lastFrame !== running) {
        lastFrame = running;
        frameDraws = [];
      }
      if (src && frameDraws.length < 80)
        frameDraws.push({ src, sx, sourceWidth: args[3], drawWidth: args[7] });
    } else if (src) {
      darkSources.set(this.canvas, src);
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

export async function checkPixelJourney(page, routes, visit, width, artifactDir) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(watchGameResources);
  await visit(page, routes.home + "?pixel-journey-review");
  const surface = page.locator(canvas);
  await surface.waitFor();
  const crop = await surface.evaluate(el => {
    const area = el.parentElement.getBoundingClientRect();
    const image = el.getBoundingClientRect();
    const scale = image.height / 160;
    return { height: area.height, scale, top: (area.top - image.top) / scale,
      bottom: (image.bottom - area.bottom) / scale };
  });
  assert(crop.top >= 0 && crop.bottom >= 0, "The canvas covers the full stage without empty bands");
  assert.equal(crop.scale, 2);
  if (width >= 768) assert.deepEqual(crop, { height: 320, scale: 2, top: 0, bottom: 0 });
  else assert(crop.top <= 7 && crop.top < 9, "Mobile crop must leave the Skytree tip at y=9 visible");
  const backing = await surface.evaluate(el => {
    const ctx = el.getContext("2d");
    return { height: el.height, scale: ctx.getTransform().a, smoothing: ctx.imageSmoothingEnabled };
  });
  assert.deepEqual(backing, { height: 320, scale: 2, smoothing: false });
  await page.waitForFunction(() => window.journeyDraws().some(
    ({ src, sourceWidth, drawWidth }) => src.endsWith("/characters/yarrow/sheet.png") &&
      sourceWidth === 64 && drawWidth === 32
  ));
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
  assert.ok(initial.assets.every(({ path }) => !path.includes("heroine-")));
  assert(initial.ready >= initial.firstPaint, "The placeholder painted first");
  assert(initial.ready - initial.firstPaint <= 1000, JSON.stringify(initial));
  assert.equal(initial.cls, 0);
  const startup = initial.assets.filter(
    asset => asset.started < initial.ready + 1000
  );
  assert(startup.length >= 4);
  assert(
    startup.every(({ path }) =>
      /\/(segments\/tokyo-east|characters\/yarrow|shared|gear|npcs\/(akiba-maid|salaryman))\//.test(path)
    )
  );
  assert(initial.assets.every(({ path }) => !path.endsWith(".json")));
  for (const name of ["gear/umbrella.png", "npcs/akiba-maid/sheet.png", "npcs/salaryman/sheet.png"])
    assert(startup.some(({ path }) => path.endsWith(name)), name + " was not prioritized");
  const frame = await surface.evaluate(el => el.toDataURL());
  await page.keyboard.down("ArrowRight");
  try {
    await page.waitForFunction(
      first => document.querySelector(".pj-stage canvas").toDataURL() !== first,
      frame
    );
    assert(await surface.evaluate(el => el === document.activeElement));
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

  const upgrades = await checkJourneyUpgrades(page, surface, width, artifactDir);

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
  assert.equal(await page.locator(".pj-secret-overlay").count(), 0);
  await surface.waitFor({ state: "detached" });
  assert.equal(await page.evaluate(() => window.pixelSpaMarker), navigationKey);
  const afterSwap = await snapshot();
  assert.equal(afterSwap.raf, 0);
  assert.equal(afterSwap.listeners, 0);
  assert.equal(afterSwap.intersection, 0);
  assert.equal(afterSwap.resize, 0);
  return { ...initial, crop, startup, active, afterSwap, light, dark, upgrades };
}

async function captureSheets(directory) {
  const base = "public/pixel-journey/assets";
  const manifest = JSON.parse(await readFile("src/lib/pixel-journey/manifest.json", "utf8"));
  const entries = Object.values(manifest.npcs);
  const matte = "#e0e5e4";
  const crop = (file, box, scale = 6) => sharp(join(base, file)).extract(box)
    .resize(box.width * scale, box.height * scale, { kernel: "nearest" }).flatten({ background: matte }).png().toBuffer();
  const { frameWidth, frameHeight, animations } = manifest.characters.yarrow;
  const { frameSize, sprite } = manifest.umbrella;
  const crouch = animations.crouch;
  const poseWidth = frameWidth * crouch.frames;
  const pose = await crop("characters/yarrow/sheet.png", {
    left: 0, top: frameHeight * crouch.row, width: poseWidth, height: frameHeight,
  });
  const umbrella = await crop("gear/" + sprite, { left: 0, top: 0, width: frameSize * 2, height: frameSize }, 12);
  await sharp({ create: {
    width: poseWidth * 6 + frameSize * 24 + 32, height: frameHeight * 6 + 32,
    channels: 3, background: matte,
  } })
    .composite([{ input: pose, left: 12, top: 16 }, { input: umbrella, left: poseWidth * 6 + 20, top: 16 }])
    .png().toFile(join(directory, "yarrow-crouch-umbrella-6x.png"));
  const tiles = [];
  const strideX = Math.max(...entries.map(({ frameWidth, frames }) => frameWidth * frames)) * 6 + 20;
  const strideY = Math.max(...entries.map(({ frameHeight }) => frameHeight)) * 6 + 34;
  for (const [index, config] of entries.entries()) {
    const left = 12 + index % 2 * strideX;
    const top = 12 + Math.floor(index / 2) * strideY;
    const file = "npcs/" + config.id + "/" + config.sprite;
    tiles.push({ input: await crop(file, { left: 0, top: 0, width: config.frameWidth * config.frames,
      height: config.frameHeight }), left, top: top + 22 });
    const label = await sharp({ text: { text: `<span foreground="#263749">${config.label}  ${config.id}</span>`, font: "sans 12", rgba: true } }).png().toBuffer();
    tiles.push({ input: label, left, top });
  }
  await sharp({ create: { width: strideX * 2 + 4, height: strideY * Math.ceil(entries.length / 2) + 14,
    channels: 3, background: matte } })
    .composite(tiles).png().toFile(join(directory, "four-cities-npcs-6x.png"));
}

async function captureTowers(page, width, go, screenshot) {
  const disk = "public/pixel-journey/assets/segments";
  const manifest = JSON.parse(await readFile("src/lib/pixel-journey/manifest.json", "utf8"));
  const towers = [
    ["tokyo-east", "skytree", 479, 9, 315, 560],
    ["tokyo-yokohama", "tokyo-tower", 124, 11, 219, 78],
    ["kyoto", "kyoto-tower", 151, 20, 230, 130],
    ["osaka", "tsutenkaku", 348, 22, 237, 343],
  ];
  for (const [id, name, x, y, desktop, mobile] of towers) {
    const local = width >= 768 ? desktop : mobile;
    const theme = id === "kyoto" ? "dark" : "light";
    const { data } = await sharp(join(disk, id, "mid.png"))
      .extract({ left: x, top: y, width: 1, height: 1 }).ensureAlpha().raw()
      .toBuffer({ resolveWithObject: true });
    assert.equal(data[3], 255, name + " tip exists in the atlas");
    const original = "#" + data.subarray(0, 3).toString("hex").toUpperCase();
    const colorName = Object.keys(manifest.world.palette).find(key => manifest.world.palette[key] === original);
    const mapped = theme === "dark" ? (manifest.world.themes.dark.remap[colorName] ?? original) : original;
    const expected = [...Buffer.from(mapped.slice(1), "hex")];
    await go(id, local);
    await page.evaluate(theme => {
      if (document.documentElement.dataset.theme !== theme)
        document.dispatchEvent(new CustomEvent("yarrow:toggle-theme"));
    }, theme);
    await page.waitForFunction(({ x, y, local, theme, expected }) => {
      const game = window.journeyGame.inspect();
      if (game.theme !== theme) return false;
      const canvas = document.querySelector(".pj-stage canvas");
      const stage = canvas.parentElement.getBoundingClientRect();
      const box = canvas.getBoundingClientRect();
      const zoom = box.height / 160;
      const dx = game.travelX - local + x - Math.round(game.offsets.mid);
      const screenX = box.left + dx * zoom;
      const screenY = box.top + y * zoom;
      if (screenX < stage.left || screenX + zoom > stage.right ||
        screenY < stage.top || screenY + zoom > stage.bottom) return false;
      const hud = document.querySelector(".pj-city").getBoundingClientRect();
      if (screenX < hud.right && screenX + zoom > hud.left &&
        screenY < hud.bottom && screenY + zoom > hud.top) return false;
      const pixel = canvas.getContext("2d").getImageData(dx * 2, y * 2, 1, 1).data;
      return expected.every((channel, i) => pixel[i] === channel);
    }, { x, y, local, theme, expected }, { timeout: 5000 });
    await screenshot(name);
    if (id === "kyoto" && width >= 768) {
      await go(id, 480);
      await screenshot("kyoto-east-pines");
    }
  }
  return towers.map(([, name]) => name);
}

async function checkJourneyUpgrades(page, surface, width, directory) {
  const wait = (predicate, value) => page.waitForFunction(predicate, value);
  const inspect = () => page.evaluate(() => window.journeyGame.inspect());
  const go = (id, x) => page.evaluate(({ id, x }) => window.journeyGame.jumpTo(id, x), { id, x });
  const setWeather = mode => page.evaluate(mode => window.journeyGame.setWeather(mode), mode);
  const screenshot = name => directory && page.screenshot({ path: join(directory, name + "-" + width + ".png") });
  const touch = width < 640;
  if (directory && !touch) await captureSheets(directory);
  await wait(() => !!window.journeyGame);

  // The body starts at the top of the page. A key can activate play, and a
  // wheel or outside click gives the same keys back to the document.
  await page.evaluate(() => scrollTo(0, 0));
  await surface.click();
  await page.keyboard.down("ArrowDown");
  await wait(() => window.journeyGame.inspect().crouched);
  const crouched = await inspect();
  await page.keyboard.down("ArrowRight");
  assert.equal(await page.evaluate(() => scrollY), 0);
  await wait(x => window.journeyGame.inspect().crouched && window.journeyGame.inspect().x === x, crouched.x);
  await setWeather("rain");
  await wait(() => window.journeyGame.inspect().umbrella?.pose === "crouch");
  const crouchedUmbrella = (await inspect()).umbrella;
  await page.keyboard.up("ArrowRight");
  await page.keyboard.up("ArrowDown");
  await wait(() => window.journeyGame.inspect().umbrella?.pose === "idle");
  assert.ok(crouchedUmbrella.y > (await inspect()).umbrella.y);
  await wait(() => window.journeyDraws().some(({ src, sx, sourceWidth, drawWidth }) =>
    src.endsWith("/gear/umbrella.png") && sx === 0 && sourceWidth === 24 && drawWidth === 24));
  await screenshot("rain-umbrella");
  await setWeather("snow");
  await wait(() => window.journeyGame.inspect().umbrella?.weather === "snow" &&
    window.journeyDraws().some(({ src, sx, sourceWidth, drawWidth }) =>
      src.endsWith("/gear/umbrella.png") && sx === 24 && sourceWidth === 24 && drawWidth === 24));
  await setWeather("clear");
  await wait(() => !window.journeyGame.inspect().umbrella);
  await wait(() => window.journeyGame.inspect().npcs.some(npc => npc.id === "salaryman" && npc.y === 137));
  await screenshot(touch ? "mobile-dpad" : "tokyo-npcs");

  await page.locator(".site-header").click({ position: { x: 2, y: 2 } });
  assert.equal((await inspect()).focused, false);
  await page.keyboard.press("ArrowDown");
  await wait(() => scrollY > 0);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await surface.click();
  await page.mouse.wheel(0, 280);
  await wait(() => scrollY > 0 && !window.journeyGame.inspect().focused);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await wait(() => window.journeyGame.inspect().visible);
  await surface.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Escape");
  assert.equal((await inspect()).focused, false);

  if (touch) {
    assert.deepEqual(await surface.evaluate(el => [
      el.parentElement.scrollTop, el.closest(".pixel-hero-stage").scrollTop,
    ]), [0, 0], "Canvas focus keeps both clipping containers at their original offsets");
    const buttons = await page.locator(".pj-touch button").evaluateAll(elements => elements.map(button => {
      const box = button.getBoundingClientRect();
      const stage = button.closest(".pj-stage").getBoundingClientRect();
      return { direction: button.dataset.action, w: box.width, h: box.height,
        x: box.left, y: box.top - stage.top, right: stage.right - box.right,
        bottom: stage.bottom - box.bottom, inset: parseFloat(getComputedStyle(button, "::before").top) };
    }));
    assert.equal(buttons.length, 4);
    assert.ok(buttons.every(({ w, h }) => w >= 44 && h >= 44));
    const byDirection = Object.fromEntries(buttons.map(button => [button.direction, button]));
    assert.ok(byDirection.left.x < byDirection.down.x && byDirection.down.x < byDirection.right.x);
    assert.ok(byDirection.up.x - byDirection.right.x > 100 && byDirection.up.right <= 6);
    assert.ok(buttons.every(({ y, bottom, inset }) =>
      Math.abs(y - byDirection.up.y) <= 0.25 && bottom >= 0 && bottom <= 4 && inset >= 6),
    JSON.stringify(buttons));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  }

  const cities = [
    ["tokyo-east", 648, ["akiba-maid"]],
    ["tokyo-yokohama", undefined, ["harbor-visitor"]],
    ["kyoto", 375, ["kimono-woman", "kimono-man"]],
    ["osaka", 520, ["osaka-local"]],
  ];
  const observed = {};
  for (const [id, x, ids] of cities) {
    await go(id, x);
    const theme = id === "kyoto" ? "dark" : "light";
    await page.evaluate(theme => {
      if (document.documentElement.dataset.theme !== theme)
        document.dispatchEvent(new CustomEvent("yarrow:toggle-theme"));
    }, theme);
    await wait(({ ids, theme }) => {
      const state = window.journeyGame.inspect();
      const draws = window.journeyDraws();
      const hero = draws.findIndex(({ src }) => src.endsWith("/characters/yarrow/sheet.png"));
      return ids.every(id => state.npcs.some(npc => npc.id === id && (npc.y === state.groundY - 3 || (id.startsWith("kimono-") && npc.y === state.groundY - 6)) &&
        npc.lantern === (theme === "dark")) && draws.slice(0, hero).some(({ src, sourceWidth, drawWidth }) =>
          src.endsWith("/npcs/" + id + "/sheet.png") && sourceWidth === 64 && drawWidth === 32));
    }, { ids, theme });
    observed[id] = (await inspect()).npcs;
    if (id === "kyoto") await screenshot("kyoto-npc-lanterns");
    if (id === "tokyo-yokohama") await screenshot("yokohama-npc");
    if (id === "osaka") await screenshot("osaka-npc");
    if (id === "tokyo-east") await screenshot("akihabara-npc");
  }
  const towers = await captureTowers(page, width, go, screenshot);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  if (!touch) {
    // Start behind Osaka's moving NPC and cross above him during a second jump.
    await go("osaka", 520);
    const local = await inspect();
    const npc = local.npcs.find(({ id }) => id === "osaka-local");
    await go("osaka", 520 + npc.x - local.x - 18);
    await surface.focus();
    await page.keyboard.down("Space");
    await wait(() => window.journeyGame.inspect().y < 119);
    await page.keyboard.up("Space");
    await page.keyboard.down("w");
    await wait(() => window.journeyGame.inspect().airJumpUsed);
    await page.keyboard.down("ArrowRight");
    await page.waitForFunction(() => window.journeyGame.inspect().npcs.some(({ flash }) => flash), null, { timeout: 2500 });
    await page.keyboard.up("ArrowRight");
    await page.keyboard.up("w");
    await wait(() => window.journeyGame.inspect().npcs.every(({ flash }) => !flash));
  }
  await go("tokyo-east");
  await surface.focus();
  await page.keyboard.down("Space");
  await wait(() => {
    const { y, vy, grounded } = window.journeyGame.inspect();
    return !grounded && y < 125 && vy >= 0;
  });
  const firstApex = (await inspect()).y;
  await page.keyboard.up("Space");
  await wait(() => window.journeyGame.inspect().grounded);
  await page.keyboard.down("ArrowUp");
  await wait(() => {
    const { vy, grounded } = window.journeyGame.inspect();
    return !grounded && vy > -15;
  });
  await page.keyboard.up("ArrowUp");
  await page.keyboard.down("w");
  await wait(() => window.journeyGame.inspect().airJumpUsed);
  assert.ok((await inspect()).particles >= 4, "air-jump ring did not appear");
  await page.keyboard.down("a");
  await wait(() => window.journeyGame.inspect().facing === -1);
  await page.keyboard.up("a");
  await wait(() => {
    const { vy, grounded } = window.journeyGame.inspect();
    return !grounded && vy >= 0;
  });
  const secondApex = await inspect();
  assert.ok(secondApex.y < firstApex - 12 && secondApex.y >= secondApex.frameHeight);
  await page.keyboard.up("w");
  await page.keyboard.press("Space");
  assert.ok((await inspect()).vy >= 0, "a third jump fired");
  await wait(() => window.journeyGame.inspect().grounded && !window.journeyGame.inspect().airJumpUsed);

  await setWeather("rain");
  await wait(() => window.journeyGame.inspect().umbrella?.weather === "rain");
  await surface.focus();
  await page.keyboard.down("Space");
  await wait(() => window.journeyGame.inspect().umbrella?.pose === "jump");
  await page.keyboard.up("Space");
  await wait(() => window.journeyGame.inspect().grounded && window.journeyGame.inspect().particles === 3);

  if (!touch) {
    await surface.click();
    await wait(() => window.journeyGame.inspect().focused && !window.journeyGame.inspect().auto);
    await wait(() => !window.journeyGame.inspect().focused && window.journeyGame.inspect().auto);
  }

  const arrows = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight"];
  const controllerButtons = ["up", "up", "down", "down", "left", "right", "left", "right"];
  const cdp = touch ? await page.context().newCDPSession(page) : undefined;
  if (cdp) await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
  async function enterSecret() {
    await go("tokyo-east");
    if (!cdp) {
      await surface.focus();
      for (const key of arrows) await page.keyboard.press(key);
      return;
    }
    for (const direction of controllerButtons) {
      const box = await page.locator('.pj-touch [data-action="' + direction + '"]').boundingBox();
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart", touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }],
      });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    }
  }

  const capture = directory && (cdp || await page.context().newCDPSession(page));
  await page.evaluate(() => document.fonts.ready.then(() => {}));
  if (capture) await page.evaluate(() => window.journeyHoldGlow());
  await enterSecret();
  const triggered = await page.evaluate(() => performance.now());
  await wait(() => window.journeyGame.inspect().flight);
  const overlay = page.locator("body > .pj-secret-overlay");
  await overlay.waitFor();
  const glow = await overlay.evaluate(el => {
    const bounds = el.getBoundingClientRect();
    const css = getComputedStyle(el);
    return { full: bounds.width === innerWidth && bounds.height === innerHeight && bounds.left === 0 &&
      bounds.top === 0, depth: css.zIndex, pointer: css.pointerEvents, reduced: el.hasAttribute("data-reduced") };
  });
  assert.deepEqual(glow, { full: true, depth: "9999", pointer: "none", reduced: false });
  const flight = await inspect();
  assert.ok(!flight.umbrella && flight.y < flight.groundY - 30);
  if (capture) {
    await wait(() => window.journeyGlowHeld());
    const { data } = await capture.send("Page.captureScreenshot", { format: "png" })
      .finally(() => page.evaluate(() => window.journeyReleaseGlow()));
    const image = Buffer.from(data, "base64");
    assert.ok((await sharp(image).stats()).entropy > 1, "flight evidence missed the scene");
    await writeFile(join(directory, "secret-flight-" + width + ".png"), image);
  }
  await wait(() => window.journeyNavigation.length === 1);
  const navigation = await page.evaluate(() => window.journeyNavigation[0]);
  assert.equal(navigation.url, "https://nohentai.com");
  const duration = navigation.time - triggered;
  assert.ok(duration >= 2000 && duration < 2850, "flight duration " + duration);
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
  assert.equal(await overlay.count(), 0);
  assert.ok((await inspect()).grounded && !(await inspect()).flight);

  if (touch) {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await enterSecret();
    const reducedStart = await page.evaluate(() => performance.now());
    await overlay.waitFor();
    assert.equal(await overlay.getAttribute("data-reduced"), "");
    const reducedFlight = await inspect();
    assert.equal(reducedFlight.y, reducedFlight.groundY);
    await wait(() => window.journeyNavigation.length === 2);
    const reducedDuration = await page.evaluate(start => window.journeyNavigation[1].time - start, reducedStart);
    assert.ok(reducedDuration >= 480 && reducedDuration < 1000, "reduced flight duration " + reducedDuration);
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
  }

  // Exercise the cache lifecycle separately from the direct reset above.
  await enterSecret();
  await overlay.waitFor();
  const unloaded = await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true }));
    return window.journeyResources();
  });
  assert.deepEqual([unloaded.raf, unloaded.listeners, unloaded.intersection, unloaded.resize], [0, 0, 0, 0]);
  assert.equal(await overlay.count(), 0);
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
  await wait(() => !window.journeyGame.inspect().destroyed && !!document.querySelector(".pj-stage"));
  assert.ok((await inspect()).grounded);
  await enterSecret();
  await overlay.waitFor();
  return { firstApex, secondApex: secondApex.y, observed, towers, glow, navigation, unloaded };
}

export async function checkDeferredAnalytics(page, routes, visit) {
  await page.addInitScript(() => {
    document.addEventListener("astro:page-load", () => {
      window.analyticsPageLoad = location.pathname + location.search;
    });
  });
  const waitForPageLoad = () => page.waitForFunction(() =>
    window.analyticsPageLoad === location.pathname + location.search
  );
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
    await waitForPageLoad();
    await page.keyboard.press("Shift");
    await page.locator("#busuanzi-stats").waitFor();
    assert.deepEqual(requests, { ga4: 1, counts: 2 });
    await visit(page, routes.about);
    await waitForPageLoad();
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
