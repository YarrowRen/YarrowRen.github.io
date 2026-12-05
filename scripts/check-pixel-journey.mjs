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
    window.journeyNavigation.push({
      url: event.detail.url,
      time: performance.now(),
    });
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
      if (
        this instanceof Element &&
        this.matches(".pj-stage, [data-pixel-world]")
      )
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
  window.journeyHoldGlow = () => {
    holdGlow = true;
  };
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
        if (
          Number(overlay?.style.getPropertyValue("--pj-glow-scale")) >= 0.13
        ) {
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
    const src =
      image instanceof HTMLImageElement ? image.src : darkSources.get(image);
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

export async function checkPixelJourney(
  page,
  routes,
  visit,
  width,
  artifactDir
) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(watchGameResources);
  await visit(page, routes.home + "?pixel-journey-review");
  const surface = page.locator(canvas);
  await surface.waitFor();
  const crop = await surface.evaluate(el => {
    const area = el.parentElement.getBoundingClientRect();
    const image = el.getBoundingClientRect();
    const { scale, skyRows, height } = window.journeyGame.inspect().view;
    const worldTop = image.top + skyRows * scale;
    return {
      height: area.height,
      scale,
      logicalHeight: height,
      top: Math.max(0, (area.top - worldTop) / scale),
      bottom: Math.max(0, (worldTop + 160 * scale - area.bottom) / scale),
      cover: image.top <= area.top && image.bottom >= area.bottom,
    };
  });
  assert(crop.cover, "The canvas covers the full stage without empty bands");
  assert.equal(crop.scale, width >= 1200 ? 3 : 2);
  assert.equal(crop.top, 0);
  assert.equal(crop.bottom, 0);
  assert(crop.logicalHeight > 160);
  const backing = await surface.evaluate(el => {
    const ctx = el.getContext("2d");
    return {
      height: el.height,
      scale: ctx.getTransform().a,
      smoothing: ctx.imageSmoothingEnabled,
    };
  });
  assert.deepEqual(backing, {
    height: crop.logicalHeight * 2,
    scale: 2,
    smoothing: false,
  });
  await page.waitForFunction(() =>
    window
      .journeyDraws()
      .some(
        ({ src, sourceWidth, drawWidth }) =>
          src.endsWith("/characters/yarrow/sheet.png") &&
          sourceWidth === 64 &&
          drawWidth === 32
      )
  );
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
        finished: entry.responseEnd,
      }));
    const { loaded, total, result } =
      document.querySelector("[data-train-entry]").dataset;
    return {
      firstPaint,
      ready,
      assets,
      loaded,
      total,
      result,
      cls: window.journeyCLS,
    };
  });
  assert.ok(initial.assets.every(({ path }) => !path.includes("heroine-")));
  assert(initial.ready >= initial.firstPaint, "The train entry painted first");
  assert.equal(initial.result, "complete");
  assert.equal(initial.loaded, initial.total);
  assert.equal(initial.cls, 0);
  const startup = initial.assets.filter(
    asset => asset.finished <= initial.ready
  );
  assert(startup.length >= 4);
  for (const city of ["tokyo-east", "tokyo-yokohama", "kyoto", "osaka"])
    assert(
      startup.some(({ path }) => path.includes("/segments/" + city + "/"))
    );
  assert(initial.assets.every(({ path }) => !path.endsWith(".json")));
  for (const name of [
    "gear/umbrella.png",
    "npcs/akiba-maid/sheet.png",
    "npcs/salaryman/sheet.png",
  ])
    assert(
      startup.some(({ path }) => path.endsWith(name)),
      name + " was not loaded before arrival"
    );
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
      ...el.getContext("2d").getImageData(0, 2, 1, 1).data,
    ]);
  const light = await sample();
  await page.locator("[data-theme-toggle]").filter({ visible: true }).click();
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

  const upgrades = await checkJourneyUpgrades(
    page,
    surface,
    width,
    artifactDir
  );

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
  // Navigate during the active flight so the existing swap cleanup is exercised.
  await page.evaluate(path => {
    const link = document.createElement("a");
    link.href = path;
    document.body.append(link);
    link.click();
    link.remove();
  }, routes.memory);
  await page.waitForURL(/\/posts\/claude-code-memory\/$/);
  assert.equal(await page.locator(".pj-secret-overlay").count(), 0);
  await surface.waitFor({ state: "detached" });
  assert.equal(await page.evaluate(() => window.pixelSpaMarker), navigationKey);
  const afterSwap = await snapshot();
  assert.equal(afterSwap.raf, 0);
  assert.equal(afterSwap.listeners, 0);
  assert.equal(afterSwap.intersection, 0);
  assert.equal(afterSwap.resize, 0);
  return {
    ...initial,
    crop,
    startup,
    active,
    afterSwap,
    light,
    dark,
    upgrades,
  };
}

async function captureSheets(directory) {
  const base = "public/pixel-journey/assets";
  const manifest = JSON.parse(
    await readFile("src/lib/pixel-journey/manifest.json", "utf8")
  );
  const entries = Object.values(manifest.npcs);
  const matte = "#e0e5e4";
  const crop = (file, box, scale = 6) =>
    sharp(join(base, file))
      .extract(box)
      .resize(box.width * scale, box.height * scale, { kernel: "nearest" })
      .flatten({ background: matte })
      .png()
      .toBuffer();
  const { frameWidth, frameHeight, animations } = manifest.characters.yarrow;
  const { frameSize, sprite } = manifest.umbrella;
  const crouch = animations.crouch;
  const poseWidth = frameWidth * crouch.frames;
  const pose = await crop("characters/yarrow/sheet.png", {
    left: 0,
    top: frameHeight * crouch.row,
    width: poseWidth,
    height: frameHeight,
  });
  const umbrella = await crop(
    "gear/" + sprite,
    { left: 0, top: 0, width: frameSize * 2, height: frameSize },
    12
  );
  await sharp({
    create: {
      width: poseWidth * 6 + frameSize * 24 + 32,
      height: frameHeight * 6 + 32,
      channels: 3,
      background: matte,
    },
  })
    .composite([
      { input: pose, left: 12, top: 16 },
      { input: umbrella, left: poseWidth * 6 + 20, top: 16 },
    ])
    .png()
    .toFile(join(directory, "yarrow-crouch-umbrella-6x.png"));
  const tiles = [];
  const strideX =
    Math.max(...entries.map(({ frameWidth, frames }) => frameWidth * frames)) *
      6 +
    20;
  const strideY =
    Math.max(...entries.map(({ frameHeight }) => frameHeight)) * 6 + 34;
  for (const [index, config] of entries.entries()) {
    const left = 12 + (index % 2) * strideX;
    const top = 12 + Math.floor(index / 2) * strideY;
    const file = "npcs/" + config.id + "/" + config.sprite;
    tiles.push({
      input: await crop(file, {
        left: 0,
        top: 0,
        width: config.frameWidth * config.frames,
        height: config.frameHeight,
      }),
      left,
      top: top + 22,
    });
    const label = await sharp({
      text: {
        text: `<span foreground="#263749">${config.label}  ${config.id}</span>`,
        font: "sans 12",
        rgba: true,
      },
    })
      .png()
      .toBuffer();
    tiles.push({ input: label, left, top });
  }
  await sharp({
    create: {
      width: strideX * 2 + 4,
      height: strideY * Math.ceil(entries.length / 2) + 14,
      channels: 3,
      background: matte,
    },
  })
    .composite(tiles)
    .png()
    .toFile(join(directory, "four-cities-npcs-6x.png"));
}

async function captureTowers(page, width, go, screenshot) {
  const disk = "public/pixel-journey/assets/segments";
  const manifest = JSON.parse(
    await readFile("src/lib/pixel-journey/manifest.json", "utf8")
  );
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
      .extract({ left: x, top: y, width: 1, height: 1 })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    assert.equal(data[3], 255, name + " tip exists in the atlas");
    const original = "#" + data.subarray(0, 3).toString("hex").toUpperCase();
    const colorName = Object.keys(manifest.world.palette).find(
      key => manifest.world.palette[key] === original
    );
    const mapped =
      theme === "dark"
        ? (manifest.world.themes.dark.remap[colorName] ?? original)
        : original;
    const expected = [...Buffer.from(mapped.slice(1), "hex")];
    await go(id, local);
    await page.evaluate(theme => {
      if (document.documentElement.dataset.theme !== theme)
        document.dispatchEvent(new CustomEvent("yarrow:toggle-theme"));
    }, theme);
    await page.waitForFunction(
      ({ x, y, local, theme, expected }) => {
        const game = window.journeyGame.inspect();
        if (game.theme !== theme) return false;
        const canvas = document.querySelector(".pj-stage canvas");
        const stage = canvas.parentElement.getBoundingClientRect();
        const box = canvas.getBoundingClientRect();
        const { scale: zoom, skyRows } = game.view;
        const dx = game.travelX - local + x - Math.round(game.offsets.mid);
        const screenX = box.left + dx * zoom;
        const screenY = box.top + (y + skyRows) * zoom;
        if (
          screenX < stage.left ||
          screenX + zoom > stage.right ||
          screenY < stage.top ||
          screenY + zoom > stage.bottom
        )
          return false;
        for (const hud of document.querySelectorAll(
          ".px-location, .px-utility, .px-cabinet"
        )) {
          const rect = hud.getBoundingClientRect();
          if (
            screenX < rect.right &&
            screenX + zoom > rect.left &&
            screenY < rect.bottom &&
            screenY + zoom > rect.top
          )
            return false;
        }
        const pixel = canvas
          .getContext("2d")
          .getImageData(dx * 2, (y + skyRows) * 2, 1, 1).data;
        return expected.every((channel, i) => pixel[i] === channel);
      },
      { x, y, local, theme, expected },
      { timeout: 5000 }
    );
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
  const go = (id, x) =>
    page.evaluate(({ id, x }) => window.journeyGame.jumpTo(id, x), { id, x });
  const setWeather = mode =>
    page.evaluate(mode => window.journeyGame.setWeather(mode), mode);
  const screenshot = name =>
    directory &&
    page.screenshot({ path: join(directory, name + "-" + width + ".png") });
  const touch = width < 640;
  if (directory && !touch) await captureSheets(directory);
  await wait(() => !!window.journeyGame);

  await go("tokyo-east", 360);

  // The body starts at the top of the page. A key can activate play, and a
  // wheel or outside click gives the same keys back to the document.
  await page.evaluate(() => scrollTo(0, 0));
  await surface.click();
  await page.keyboard.down("ArrowDown");
  await wait(() => window.journeyGame.inspect().crouched);
  const crouched = await inspect();
  await page.keyboard.down("ArrowRight");
  assert.equal(await page.evaluate(() => scrollY), 0);
  await wait(
    x =>
      window.journeyGame.inspect().crouched &&
      window.journeyGame.inspect().x === x,
    crouched.x
  );
  await setWeather("rain");
  await wait(() => window.journeyGame.inspect().umbrella?.pose === "crouch");
  const crouchedUmbrella = (await inspect()).umbrella;
  await page.keyboard.up("ArrowRight");
  await page.keyboard.up("ArrowDown");
  await wait(() => window.journeyGame.inspect().umbrella?.pose === "idle");
  assert.ok(crouchedUmbrella.y > (await inspect()).umbrella.y);
  await wait(() =>
    window
      .journeyDraws()
      .some(
        ({ src, sx, sourceWidth, drawWidth }) =>
          src.endsWith("/gear/umbrella.png") &&
          sx === 0 &&
          sourceWidth === 24 &&
          drawWidth === 24
      )
  );
  await screenshot("rain-umbrella");
  await setWeather("snow");
  await wait(
    () =>
      window.journeyGame.inspect().umbrella?.weather === "snow" &&
      window
        .journeyDraws()
        .some(
          ({ src, sx, sourceWidth, drawWidth }) =>
            src.endsWith("/gear/umbrella.png") &&
            sx === 24 &&
            sourceWidth === 24 &&
            drawWidth === 24
        )
  );
  await setWeather("clear");
  await wait(() => !window.journeyGame.inspect().umbrella);
  await wait(() =>
    window.journeyGame
      .inspect()
      .npcs.some(npc => npc.id === "salaryman" && npc.y === 137)
  );
  await screenshot(touch ? "mobile-dpad" : "tokyo-npcs");

  await page.locator(touch ? ".px-pocket-brand" : ".px-location").click();
  assert.equal((await inspect()).focused, false);
  await surface.click();
  await page.mouse.wheel(0, 280);
  await wait(() => scrollY === 0 && !window.journeyGame.inspect().focused);
  await wait(() => window.journeyGame.inspect().visible);
  await surface.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Escape");
  assert.equal((await inspect()).focused, false);

  if (touch) {
    assert.deepEqual(
      await surface.evaluate(el => [
        el.parentElement.scrollTop,
        el.closest(".pixel-hero-stage").scrollTop,
      ]),
      [0, 0],
      "Canvas focus keeps both clipping containers at their original offsets"
    );
    const buttons = await page
      .locator(".px-pocket-controls button")
      .evaluateAll(elements =>
        elements.map(button => {
          const box = button.getBoundingClientRect();
          const stage = document
            .querySelector(".pj-stage")
            .getBoundingClientRect();
          return {
            direction: button.dataset.action,
            dpad: !!button.closest(".px-dpad"),
            w: box.width,
            h: box.height,
            x: box.left,
            y: box.top,
            belowStage: box.top >= stage.bottom,
          };
        })
      );
    assert.equal(buttons.length, 6);
    assert(
      buttons.every(
        ({ w, h, dpad, belowStage }) =>
          belowStage && w >= (dpad ? 44 : 48) && h >= (dpad ? 44 : 48)
      )
    );
    const byDirection = Object.fromEntries(
      buttons
        .filter(({ dpad }) => dpad)
        .map(button => [button.direction, button])
    );
    assert(
      byDirection.left.x < byDirection.down.x &&
        byDirection.down.x < byDirection.right.x
    );
    assert(
      byDirection.up.y < byDirection.left.y &&
        byDirection.left.y < byDirection.down.y
    );
    assert.equal(byDirection.up.x, byDirection.down.x);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      390
    );
  }

  const cities = [
    ["tokyo-east", 648, ["akiba-maid"]],
    ["tokyo-yokohama", 239, ["harbor-visitor"]],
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
    await wait(
      ({ ids, theme }) => {
        const state = window.journeyGame.inspect();
        const draws = window.journeyDraws();
        const hero = draws.findIndex(({ src }) =>
          src.endsWith("/characters/yarrow/sheet.png")
        );
        return ids.every(
          id =>
            state.npcs.some(
              npc =>
                npc.id === id &&
                (npc.y === state.groundY - 3 ||
                  (id.startsWith("kimono-") && npc.y === state.groundY - 6)) &&
                npc.lantern === (theme === "dark")
            ) &&
            draws
              .slice(0, hero)
              .some(
                ({ src, sourceWidth, drawWidth }) =>
                  src.endsWith("/npcs/" + id + "/sheet.png") &&
                  sourceWidth === 64 &&
                  drawWidth === 32
              )
        );
      },
      { ids, theme }
    );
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
    await page.waitForFunction(
      () => window.journeyGame.inspect().npcs.some(({ flash }) => flash),
      null,
      { timeout: 2500 }
    );
    await page.keyboard.up("ArrowRight");
    await page.keyboard.up("w");
    await wait(() =>
      window.journeyGame.inspect().npcs.every(({ flash }) => !flash)
    );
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
  assert.ok(
    secondApex.y < firstApex - 12 && secondApex.y >= secondApex.frameHeight
  );
  await page.keyboard.up("w");
  await page.keyboard.press("Space");
  assert.ok((await inspect()).vy >= 0, "a third jump fired");
  await wait(
    () =>
      window.journeyGame.inspect().grounded &&
      !window.journeyGame.inspect().airJumpUsed
  );

  await setWeather("rain");
  await wait(() => window.journeyGame.inspect().umbrella?.weather === "rain");
  await surface.focus();
  await page.keyboard.down("Space");
  await wait(() => window.journeyGame.inspect().umbrella?.pose === "jump");
  await page.keyboard.up("Space");
  await wait(
    () =>
      window.journeyGame.inspect().grounded &&
      window.journeyGame.inspect().particles === 3
  );

  if (!touch) {
    await surface.click();
    await wait(
      () =>
        window.journeyGame.inspect().focused &&
        !window.journeyGame.inspect().auto
    );
    await wait(
      () =>
        !window.journeyGame.inspect().focused &&
        window.journeyGame.inspect().auto
    );
  }

  const arrows = [
    "ArrowUp",
    "ArrowUp",
    "ArrowDown",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "ArrowLeft",
    "ArrowRight",
  ];
  const controllerButtons = [
    "up",
    "up",
    "down",
    "down",
    "left",
    "right",
    "left",
    "right",
  ];
  const cdp = touch ? await page.context().newCDPSession(page) : undefined;
  if (cdp)
    await cdp.send("Emulation.setTouchEmulationEnabled", {
      enabled: true,
      maxTouchPoints: 1,
    });
  async function enterSecret() {
    await go("tokyo-east");
    if (!cdp) {
      await surface.focus();
      for (const key of arrows) await page.keyboard.press(key);
      return;
    }
    for (const direction of controllerButtons) {
      const box = await page
        .locator('.px-dpad [data-action="' + direction + '"]')
        .boundingBox();
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }],
      });
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    }
  }

  const capture =
    directory && (cdp || (await page.context().newCDPSession(page)));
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
    return {
      full:
        bounds.width === innerWidth &&
        bounds.height === innerHeight &&
        bounds.left === 0 &&
        bounds.top === 0,
      depth: css.zIndex,
      pointer: css.pointerEvents,
      reduced: el.hasAttribute("data-reduced"),
    };
  });
  assert.deepEqual(glow, {
    full: true,
    depth: "9999",
    pointer: "none",
    reduced: false,
  });
  const flight = await inspect();
  assert.ok(!flight.umbrella && flight.y < flight.groundY - 30);
  if (capture) {
    await wait(() => window.journeyGlowHeld());
    const { data } = await capture
      .send("Page.captureScreenshot", { format: "png" })
      .finally(() => page.evaluate(() => window.journeyReleaseGlow()));
    const image = Buffer.from(data, "base64");
    assert.ok(
      (await sharp(image).stats()).entropy > 1,
      "flight evidence missed the scene"
    );
    await writeFile(join(directory, "secret-flight-" + width + ".png"), image);
  }
  await wait(() => window.journeyNavigation.length === 1);
  const navigation = await page.evaluate(() => window.journeyNavigation[0]);
  assert.equal(navigation.url, "https://nohentai.com");
  const duration = navigation.time - triggered;
  assert.ok(duration >= 2000 && duration < 2850, "flight duration " + duration);
  await page.evaluate(() =>
    window.dispatchEvent(
      new PageTransitionEvent("pageshow", { persisted: true })
    )
  );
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
    const reducedDuration = await page.evaluate(
      start => window.journeyNavigation[1].time - start,
      reducedStart
    );
    assert.ok(
      reducedDuration >= 480 && reducedDuration < 1000,
      "reduced flight duration " + reducedDuration
    );
    await page.evaluate(() =>
      window.dispatchEvent(
        new PageTransitionEvent("pageshow", { persisted: true })
      )
    );
  }

  // Exercise the cache lifecycle separately from the direct reset above.
  await enterSecret();
  await overlay.waitFor();
  const unloaded = await page.evaluate(() => {
    window.dispatchEvent(
      new PageTransitionEvent("pagehide", { persisted: true })
    );
    return window.journeyResources();
  });
  assert.deepEqual(
    [unloaded.raf, unloaded.listeners, unloaded.intersection, unloaded.resize],
    [0, 0, 0, 0]
  );
  assert.equal(await overlay.count(), 0);
  await page.evaluate(() =>
    window.dispatchEvent(
      new PageTransitionEvent("pageshow", { persisted: true })
    )
  );
  await wait(
    () =>
      !window.journeyGame.inspect().destroyed &&
      !!document.querySelector(".pj-stage")
  );
  assert.ok((await inspect()).grounded);
  await enterSecret();
  await overlay.waitFor();
  return {
    firstApex,
    secondApex: secondApex.y,
    observed,
    towers,
    glow,
    navigation,
    unloaded,
  };
}

export async function checkDeferredAnalytics(page, routes, visit) {
  await page.addInitScript(() => {
    document.addEventListener("astro:page-load", () => {
      window.analyticsPageLoad = location.pathname + location.search;
    });
  });
  const waitForPageLoad = () =>
    page.waitForFunction(
      () => window.analyticsPageLoad === location.pathname + location.search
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
    const open = id =>
      page
        .locator(`[data-world-open="${id}"]`)
        .filter({ visible: true })
        .click();
    await open("world-profile");
    await page.locator("#busuanzi-stats").waitFor();
    assert.deepEqual(requests, { ga4: 1, counts: 1 });
    await page.keyboard.press("Escape");
    await open("world-bag");
    const row = page.locator("#world-bag [data-bag-row]").first();
    await row.waitFor();
    await row.click();
    const read = page.locator("#world-bag .px-bag-read");
    if (await read.isVisible()) await read.click();
    await page.waitForURL(/\/posts\/.+/);
    await page.locator("#article").waitFor();
    await waitForPageLoad();
    await page.keyboard.press("Shift");
    await page.locator("#busuanzi-stats").waitFor();
    assert.deepEqual(requests, { ga4: 1, counts: 2 });
    await visit(page, routes.memory);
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
      "Quiet initial reader page"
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

export async function checkWorldHud(
  page,
  routes,
  visit,
  width,
  height,
  capture
) {
  const mobile = width < 768;
  const key = "yarrow:pixel-rpg-v3";
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(watchGameResources);
  await page.addInitScript(() => {
    window.worldTones = 0;
    window.worldJumpTone = false;
    const ramp = AudioParam.prototype.exponentialRampToValueAtTime;
    AudioParam.prototype.exponentialRampToValueAtTime = function (...args) {
      if (args[0] === 660) window.worldJumpTone = true;
      return ramp.apply(this, args);
    };
    const oscillator = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      window.worldTones++;
      return oscillator.call(this);
    };
  });
  const inspect = () => page.evaluate(() => window.journeyGame.inspect());
  const open = id =>
    page.locator(`[data-world-open="${id}"]`).filter({ visible: true });
  const world = routes.home + "?pixel-journey-review";
  await visit(page, world);
  await page.locator(canvas).waitFor();
  await page.waitForFunction(() => !!window.journeyGame);
  await page.evaluate(() => document.fonts.ready);
  const geometry = await page.evaluate(() => {
    const { skyRows, scale } = window.journeyGame.inspect().view;
    const main = document
      .querySelector("[data-pixel-world]")
      .getBoundingClientRect();
    const stage = document
      .querySelector("#pixel-journey-root")
      .getBoundingClientRect();
    const image = document
      .querySelector(".pj-stage canvas")
      .getBoundingClientRect();
    const dock = document.querySelector(".px-cabinet").getBoundingClientRect();
    const topTools = document
      .querySelector(".px-location")
      .getBoundingClientRect();
    return {
      width: main.width,
      height: main.height,
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
      stageTop: stage.top,
      stageBottom: stage.bottom,
      dockTop: dock.top,
      toolsBottom: topTools.bottom,
      scale,
      worldTop: image.top + skyRows * scale,
      worldBottom: image.top + (160 + skyRows) * scale,
      feet: image.top + (140 + skyRows) * scale,
      cls: window.journeyCLS,
    };
  });
  assert.deepEqual(
    [
      geometry.width,
      geometry.height,
      geometry.scrollWidth,
      geometry.scrollHeight,
    ],
    [width, height, width, height]
  );
  assert.equal(geometry.cls, 0);
  assert.equal(geometry.scale, mobile ? 2 : 3);
  assert(
    geometry.worldTop >= geometry.stageTop &&
      geometry.worldBottom <= geometry.stageBottom
  );
  if (mobile) assert(geometry.dockTop >= geometry.stageBottom);
  else
    assert(
      geometry.feet < geometry.dockTop &&
        geometry.worldTop + 9 * geometry.scale > geometry.toolsBottom
    );
  assert.equal(
    await page.evaluate(() => window.worldTones),
    0,
    "Sound starts muted"
  );
  if (mobile) {
    const crouch = page.locator('[data-world-ability][data-action="down"]');
    const jump = page.locator('[data-world-ability][data-action="up"]');
    for (const [button, label] of [
      [jump, "跳跃"],
      [crouch, "下蹲"],
    ]) {
      assert.equal(await button.getAttribute("aria-label"), label);
      assert.equal((await button.textContent()).trim(), "");
      assert.equal(
        (await button.locator('svg[aria-hidden="true"] path').count()) > 0,
        true
      );
    }
    const box = await crouch.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    try {
      await page.waitForFunction(() => window.journeyGame.inspect().crouched);
      assert.equal(await page.evaluate(() => scrollY), 0);
    } finally {
      await page.mouse.up();
    }
    await page.waitForFunction(() => !window.journeyGame.inspect().crouched);
    await jump.click();
    await page.waitForFunction(() => !window.journeyGame.inspect().grounded);
    await jump.click();
    await page.waitForFunction(() => window.journeyGame.inspect().airJumpUsed);
    await page.waitForFunction(() => window.journeyGame.inspect().grounded);
    assert.equal(await page.evaluate(() => window.worldTones), 0);
    // Use the canonical Tokyo framing for the viewport evidence again.
    await page.evaluate(() => window.journeyGame.jumpTo("tokyo-east"));
  }

  for (const theme of ["light", "dark"]) {
    if (theme === "dark")
      await page
        .locator("[data-theme-toggle]")
        .filter({ visible: true })
        .click();
    await page.locator(`.pj-stage[data-theme="${theme}"]`).waitFor();
    if (mobile) {
      const toggle = page.locator(".px-pocket-theme");
      const { width, height } = await toggle.boundingBox();
      assert.deepEqual([width, height], [44, 44]);
      const icon = toggle.locator(".px-icon").filter({ visible: true });
      assert.equal(await icon.count(), 1);
      const asset = theme === "light" ? "moon" : "sun";
      assert(
        (
          await icon.evaluate(el => getComputedStyle(el).backgroundImage)
        ).includes(`/pixel-journey/ui/${asset}.png`)
      );
    }
    await page.waitForFunction(() =>
      window
        .journeyDraws()
        .some(({ src }) => src.includes("/segments/tokyo-east/mid.png"))
    );
    const sky = await page.evaluate(() => {
      const { skyRows } = window.journeyGame.inspect().view;
      const canvas = document.querySelector(".pj-stage canvas");
      const ctx = canvas.getContext("2d");
      const base = y => {
        const colors = new Map();
        for (const rgb of ctx
          .getImageData(0, y * 2, canvas.width, 1)
          .data.reduce((rows, _, i, bytes) => {
            if (i % 8 === 0) rows.push([...bytes.slice(i, i + 3)].join(","));
            return rows;
          }, []))
          colors.set(rgb, (colors.get(rgb) ?? 0) + 1);
        return [...colors]
          .sort((a, b) => b[1] - a[1])[0][0]
          .split(",")
          .map(Number);
      };
      return [base(skyRows - 1), base(skyRows), base(skyRows + 1)];
    });
    assert.deepEqual(
      sky[0],
      sky[1],
      "Extended and original sky meet on the same RGB row"
    );
    assert(sky[1].every((channel, i) => Math.abs(channel - sky[2][i]) <= 2));
    await capture?.(
      `world-${width}x${height}-${theme === "dark" ? "night" : "day"}.png`
    );
  }

  const map = page.locator("#world-map");
  const mapButton = open("world-map");
  await mapButton.click();
  assert(await map.evaluate(el => el.matches(":modal")));
  await page.waitForFunction(() => window.journeyGame.inspect().paused);
  const x = (await inspect()).x;
  await page.keyboard.press("ArrowRight");
  assert.equal((await inspect()).x, x);
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    assert(
      await map.evaluate(
        el =>
          el.contains(document.activeElement) ||
          document.activeElement === document.body
      )
    );
  }
  if (width !== 1288) await capture?.(`world-map-${width}.png`);
  await page.keyboard.press("Escape");
  await map.waitFor({ state: "hidden" });
  await page.waitForFunction(() => !window.journeyGame.inspect().paused);
  assert(await mapButton.evaluate(el => el === document.activeElement));

  // The existing command panel owns the keyboard even when launched over the map.
  await mapButton.click();
  await page.keyboard.press("Control+k");
  await page.locator("#command-query").waitFor();
  assert(!(await map.isVisible()));
  assert.equal((await inspect()).paused, true);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !window.journeyGame.inspect().paused);

  if (width === 1288) return geometry;
  const music = page.locator("[data-music-toggle]").filter({ visible: true });
  const audio = page.getByRole("switch", { name: "互动音效" });
  await music.click();
  await page.waitForFunction(
    () => document.querySelector("[data-music-effects]").checked
  );
  assert(await audio.isChecked());
  await page.keyboard.press("Escape");
  await mapButton.click();
  await page.locator('#world-map [data-world-weather="rain"]').click();
  assert.equal((await inspect()).weather.target, "rain");
  for (const city of ["tokyo-yokohama", "osaka", "tokyo-east", "kyoto"]) {
    await page.locator(`[data-world-teleport="${city}"]`).click();
    await page.waitForFunction(
      id => window.journeyGame.inspect().zone?.id === id,
      city
    );
    await map.waitFor({ state: "hidden" });
    if (city !== "kyoto") await mapButton.click();
  }
  await page.waitForFunction(
    () => window.journeyGame.inspect().umbrella?.weather === "rain"
  );
  await page.locator(canvas).focus();
  await page.keyboard.press("Space");
  await page.waitForFunction(() => window.worldJumpTone, null, {
    timeout: 4000,
  });
  await page.waitForFunction(() => window.journeyGame.inspect().grounded);

  // Trigger the existing drop and reach its actual world coordinate.
  await page.waitForFunction(
    () => window.journeyGame.inspect().drops !== undefined
  );
  assert(await page.evaluate(() => window.journeyGame.dropOnce()));
  const before = await inspect();
  const drop = before.drops.active[0];
  const direction = drop.x > before.travelX ? "ArrowRight" : "ArrowLeft";
  await page.keyboard.down(direction);
  try {
    await page.waitForFunction(
      () => window.journeyGame.inspect().drops.collected === 1
    );
  } finally {
    await page.keyboard.up(direction);
  }
  const book = page.locator("#world-book");
  await open("world-book").click();
  assert(await book.evaluate(el => el.matches(":modal")));
  assert.equal(await book.locator('[data-collected="true"]').count(), 1);
  assert.equal(await book.locator('[data-collected="false"]').count(), 15);
  assert.equal(await book.locator("[data-world-count]").textContent(), "1/16");
  await capture?.(`world-book-${width}.png`);
  await page.keyboard.press("Escape");
  await open("world-profile").click();
  const profile = page.locator('[data-travel-panel="profile"]');
  await profile.waitFor();
  assert.equal(
    await profile
      .locator('[data-collected="true"]')
      .getAttribute("data-world-item"),
    drop.id
  );
  assert.equal(
    await profile.locator("[data-world-count]").textContent(),
    "1/16"
  );
  await page.keyboard.press("Escape");
  const audioResources = await page.evaluate(
    () =>
      performance
        .getEntriesByType("resource")
        .filter(({ name }) => /\.(mp3|wav|ogg|m4a|aac)(\?|$)/i.test(name))
        .length
  );
  assert.equal(audioResources, 0);
  const toneCount = await page.evaluate(() => window.worldTones);
  const saved = await page.evaluate(
    key => JSON.parse(localStorage.getItem(key)),
    key
  );
  assert.deepEqual(saved, { zone: "kyoto", collected: [drop.id] });
  assert.equal(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("yarrow:pixel-music")).effects
    ),
    true
  );
  await visit(page, world);
  await page.locator(canvas).waitFor();
  await page.waitForFunction(
    () => window.journeyGame.inspect().zone?.id === "kyoto"
  );
  await open("world-book").click();
  assert.equal(
    await book
      .locator('[data-collected="true"]')
      .getAttribute("data-world-item"),
    drop.id
  );
  await page.keyboard.press("Escape");
  await music.click();
  assert(await audio.isChecked());
  await page.keyboard.press("Escape");
  for (const [id, link] of [
    ["bag", "[data-bag-query]"],
    ["gallery", "[data-gallery-album]"],
    ["profile", "[data-profile-figure]"],
  ]) {
    await open("world-" + id).click();
    const shell = page.locator("#world-" + (mobile ? "bag" : id));
    assert(await shell.evaluate(el => el.matches(":modal")));
    await shell.locator(link).first().waitFor();
    await page.keyboard.press("Escape");
    await shell.waitFor({ state: "hidden" });
  }
  assert.equal(await page.evaluate(() => window.journeyCLS), 0);
  return { ...geometry, saved, toneCount };
}

export async function checkNativeGameCache(page, routes, visit) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(watchGameResources);
  await page.addInitScript(() => {
    window.nativeWorldCache = { restored: false };
    window.addEventListener("pageshow", event => {
      window.nativeWorldCache.restored = event.persisted;
    });
  });

  await visit(page, routes.home + "?pixel-journey-review");
  const surface = page.locator(canvas);
  await surface.waitFor();
  await page.evaluate(() => {
    // Register after the world's own pagehide cleanup.
    window.addEventListener(
      "pagehide",
      event => {
        window.nativeWorldCache.left = event.persisted;
        window.nativeWorldCache.cleanup = window.journeyResources();
      },
      { once: true }
    );
  });
  await surface.focus();
  for (const key of [
    "ArrowUp",
    "ArrowUp",
    "ArrowDown",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "ArrowLeft",
    "ArrowRight",
  ])
    await page.keyboard.press(key);
  await page.locator(".pj-secret-overlay").waitFor();

  await visit(page, routes.memory);
  await page.goBack({ waitUntil: "commit" });
  await page.waitForFunction(() => window.nativeWorldCache?.restored === true);
  await surface.waitFor();
  await page.waitForFunction(() => window.journeyResources().raf === 1);
  const restored = await page.evaluate(() => {
    const { cleanup, left, restored } = window.nativeWorldCache;
    const current = window.journeyResources();
    const { grounded, flight, destroyed } = window.journeyGame.inspect();
    return {
      cleanup,
      left,
      restored,
      current,
      grounded,
      flight: Boolean(flight),
      destroyed,
    };
  });
  assert(
    restored.left &&
      restored.restored &&
      restored.grounded &&
      !restored.flight &&
      !restored.destroyed
  );
  assert.deepEqual(
    [
      restored.cleanup.raf,
      restored.cleanup.listeners,
      restored.cleanup.resize,
      restored.cleanup.intersection,
    ],
    [0, 0, 0, 0]
  );
  assert.equal(restored.current.raf, 1);
  assert.equal(restored.current.resize, 1);
  assert.equal(restored.current.intersection, 1);
  assert.equal(await page.locator(".pj-secret-overlay").count(), 0);
  return restored;
}
