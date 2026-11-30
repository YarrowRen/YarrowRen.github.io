import assert from "node:assert/strict";

const rail = ".reading-rail";
const section = ".reading-section";
const pill = ".reading-pill";
const sheet = ".reading-sheet";
const summary = `${section} summary`;
const imageDialog = ".reading-image-dialog";

async function checkCompanionClearance(page) {
  // The precompiled widget creates a host before transferring it into #blog-avatar.
  await page.waitForFunction(() =>
    [...document.querySelectorAll("body > div, #blog-avatar > div")].some(
      host => host.shadowRoot?.querySelector(".panel .desk")
    )
  );
  const clearance = await page.evaluate(() => {
    const host = [
      ...document.querySelectorAll("body > div, #blog-avatar > div"),
    ].find(element => element.shadowRoot?.querySelector(".panel .desk"));
    const companion = host.shadowRoot
      .querySelector(".panel")
      .getBoundingClientRect();
    const footer = document
      .querySelector(".reading-rail .reading-rail-links")
      .getBoundingClientRect();
    const link = document.querySelector(".reading-rail a[href='#comments']");
    const bounds = link.getBoundingClientRect();
    const hit = document.elementFromPoint(
      bounds.x + bounds.width / 2,
      bounds.y + bounds.height / 2
    );
    return { gap: companion.top - footer.bottom, hitLink: link.contains(hit) };
  });
  assert(
    clearance.gap >= 0,
    `Reading rail overlaps the companion by ${-clearance.gap}px`
  );
  assert(clearance.hitLink, "Companion intercepted the Comments link");
  return clearance;
}

async function goToSection(page, index) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const slug = await page
    .locator(`${rail} [data-toc-target]`)
    .nth(index)
    .getAttribute("data-toc-target");
  await page.evaluate(id => {
    const target = document.getElementById(id);
    const padding = parseFloat(
      getComputedStyle(document.documentElement).scrollPaddingBlockStart
    );
    window.scrollTo({
      top: target.getBoundingClientRect().top + scrollY - padding,
      behavior: "instant",
    });
  }, slug);
  await page.waitForFunction(
    id =>
      document.querySelector(".reading-rail [aria-current=location]")?.dataset
        .tocTarget === id,
    slug
  );
  return slug;
}

async function openSectionBar(page) {
  const box = await page.locator(summary).boundingBox();
  // A locator click first scrolls the sticky summary into the padded viewport.
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.locator(`${section}[open]`).waitFor();
}

export async function captureReader(page, theme, width, capture) {
  const type = { 390: "pill", 1024: "section-bar", 1440: "rail" }[width];
  if (!type) return;
  await goToSection(page, 3);
  await capture(page, `reader-${type}-${theme}-${width}.png`);
  if (width === 390) {
    await page.locator(pill).click();
    await capture(page, `reader-sheet-open-${theme}-${width}.png`);
    await page.keyboard.press("Escape");
  }
  if (width === 1024) {
    await openSectionBar(page);
    await capture(page, `reader-section-open-${theme}-${width}.png`);
    await page.keyboard.press("Escape");
  }
}

async function chooseHeading(page, link) {
  const slug = await link.getAttribute("data-toc-target");
  await link.click();
  await page.waitForFunction(
    id =>
      decodeURIComponent(location.hash.slice(1)) === id &&
      document.activeElement === document.getElementById(id) &&
      Math.abs(
        document.getElementById(id).getBoundingClientRect().top -
          parseFloat(
            getComputedStyle(document.documentElement).scrollPaddingBlockStart
          )
      ) < 4,
    slug
  );
}

async function checkToc(page, width) {
  const desktop = width >= 1280;
  const mobile = width < 768;
  const visible = desktop ? rail : mobile ? pill : section;
  for (const surface of [rail, section, pill]) {
    if (surface !== visible || mobile)
      assert.equal(await page.locator(surface).isVisible(), false);
  }
  await goToSection(page, 3);
  await page.locator(visible).waitFor();
  const trigger = page.locator(mobile ? pill : summary);
  const list = page.locator(desktop ? rail : mobile ? sheet : section);
  const progress = page.locator(
    `${desktop ? rail : mobile ? sheet : section} [data-reading-progress]`
  );
  if (mobile) {
    const launcher = page.locator(
      '#blog-avatar button[aria-label="展开看板娘"]'
    );
    const [pillBox, avatarBox] = await Promise.all([
      trigger.boundingBox(),
      launcher.boundingBox(),
    ]);
    assert.equal(pillBox.height, 44);
    assert(pillBox.x + pillBox.width < avatarBox.x);
    assert.match(
      await trigger.evaluate(element =>
        element.style.getPropertyValue("--reading-progress")
      ),
      /^0\.\d+$/
    );
    await trigger.click();
    assert.equal(await trigger.getAttribute("aria-expanded"), "true");
    assert(await list.evaluate(element => element.matches(":modal")));
    assert(
      (await list.boundingBox()).height <= 0.68 * page.viewportSize().height + 1
    );
    assert.equal(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).overflowY
      ),
      "hidden"
    );
    const close = list.getByRole("button", { name: "Close contents" });
    assert(await close.evaluate(button => button === document.activeElement));
    await page.keyboard.press("Tab");
    assert(
      await list.evaluate(element => element.contains(document.activeElement))
    );
    await page.keyboard.press("Escape");
    await list.waitFor({ state: "hidden" });
    assert(await trigger.evaluate(button => button === document.activeElement));

    await trigger.click();
    await page.mouse.click(6, 100);
    await list.waitFor({ state: "hidden" });

    await trigger.click();
    const handle = await list.locator(".reading-sheet-handle").boundingBox();
    const x = Math.round(handle.x + handle.width / 2);
    const y = Math.round(handle.y + handle.height / 2);
    const session = await page.context().newCDPSession(page);
    try {
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x, y }],
      });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x, y: y + 80 }],
      });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    } finally {
      await session.detach();
    }
    await list.waitFor({ state: "hidden" });
    await trigger.click();
  } else if (!desktop) {
    assert.equal(
      await list.evaluate(el => Math.round(el.getBoundingClientRect().top)),
      64
    );
    assert.equal(
      await list.evaluate(el => Math.round(el.getBoundingClientRect().height)),
      44
    );
    await trigger.focus();
    await page.keyboard.press("Enter");
    await list.locator(".reading-section-list").waitFor();
    await page.keyboard.press("Escape");
    assert.equal(await list.getAttribute("open"), null);
    assert(await trigger.evaluate(el => el === document.activeElement));
    const offset = await page.evaluate(() => scrollY);
    await openSectionBar(page);
    assert.equal(await page.evaluate(() => scrollY), offset);
  } else {
    const railBox = await list.boundingBox();
    const articleBox = await page.locator(".reading-body").boundingBox();
    assert.equal(Math.round(railBox.y), 96);
    assert.equal(railBox.width, 240);
    const railFooter = await list.locator(".reading-rail-links").boundingBox();
    assert(
      railFooter.y + railFooter.height <= page.viewportSize().height - 104
    );
    assert.equal(articleBox.width, 720);
    assert.equal(railBox.x - articleBox.x - articleBox.width, 64);
    assert.equal(
      await list
        .locator(".reading-rail-indicator")
        .evaluate(el => el.getBoundingClientRect().width),
      1.5
    );
  }

  assert.match(await progress.textContent(), /^[1-9]\d?%$/);
  const link = list.locator("[data-toc-target]").nth(5);
  await chooseHeading(page, link);
  if (!desktop) assert.equal(await list.getAttribute("open"), null);

  if (desktop) {
    const slug = await goToSection(page, -5);
    assert(
      await page.locator(".reading-rail-scroll").evaluate((nav, id) => {
        const item = [...nav.querySelectorAll("[data-toc-target]")].find(
          link => link.dataset.tocTarget === id
        );
        return (
          nav.scrollTop > 0 &&
          item.getBoundingClientRect().bottom <=
            nav.getBoundingClientRect().bottom + 1
        );
      }, slug)
    );
  }
  await page.evaluate(() =>
    scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "instant",
    })
  );
  await page.waitForFunction(() => {
    const links = document.querySelectorAll(".reading-rail [data-toc-target]");
    return (
      links[links.length - 1]?.getAttribute("aria-current") === "location" &&
      document.querySelector(".reading-rail [data-reading-progress]")
        ?.textContent === "100%"
    );
  });
}

async function checkZen(page, routes, visit, width) {
  const html = page.locator("html");
  const dialog = page.locator("#command-palette");
  const exit = page.locator(".reading-zen-exit");
  await visit(page, routes.home);
  const trigger = page.locator("[data-command-trigger]");
  await page.waitForFunction(
    () =>
      document
        .querySelector("[data-command-trigger]")
        ?.getAttribute("aria-haspopup") === "dialog"
  );
  await page.keyboard.press("Control+k");
  await dialog.waitFor();
  assert.equal(
    await dialog.getByText("Zen focus mode", { exact: true }).count(),
    0
  );
  await page.keyboard.press("Escape");

  await visit(page, routes.memory);
  await goToSection(page, 3);
  if (width >= 1280) {
    await page.locator(`${rail} [data-reading-zen-toggle]`).click();
    await exit.waitFor();
    assert.equal(await html.getAttribute("data-reading-zen"), "");
    assert.equal(await page.locator(rail).isVisible(), false);
    const box = await page.locator(".reading-body").boundingBox();
    assert(Math.abs(box.x + box.width / 2 - width / 2) < 1);
    await page.keyboard.press("Escape");
    assert(
      await page
        .locator(`${rail} [data-reading-zen-toggle]`)
        .evaluate(el => el === document.activeElement)
    );
  }
  await trigger.waitFor();
  await page.waitForFunction(
    () =>
      document
        .querySelector("[data-command-trigger]")
        ?.getAttribute("aria-haspopup") === "dialog"
  );
  await page.keyboard.press("Control+k");
  await page.locator("#command-query").fill("Zen focus");
  await dialog.getByText("Zen focus mode", { exact: true }).waitFor();
  await page.keyboard.press("Enter");
  await exit.waitFor();
  assert.equal(await page.locator(".site-header").isVisible(), false);
  assert(await exit.evaluate(el => el === document.activeElement));
  await exit.click();
  await page.locator(".site-header").waitFor();
  assert.equal(await html.getAttribute("data-reading-zen"), null);
}

async function checkSpecialArticles(page, routes, visit, width) {
  await visit(page, routes.memory);
  const copy = page
    .getByRole("button", { name: "Copy code", exact: true })
    .first();
  const code = await page
    .locator(".reading-code-frame pre > code")
    .first()
    .textContent();
  await copy.click();
  await copy.getByText("Copied", { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), code);
  await page.evaluate(() => {
    navigator.clipboard.writeText = () =>
      Promise.reject(new DOMException("Fixture", "NotAllowedError"));
  });
  await copy.click();
  await copy.getByText("Selected", { exact: true }).waitFor();
  assert(
    await page.evaluate(() =>
      getSelection().containsNode(
        document.querySelector(".reading-code-frame pre > code"),
        true
      )
    )
  );

  const mermaid = page
    .locator(".reading-image-trigger:has(picture source[id^=mermaid-dark-])")
    .first();
  const source = await mermaid.locator("img").evaluate(img => img.currentSrc);
  await mermaid.click();
  const preview = page.locator(imageDialog);
  await preview.waitFor();
  assert.equal(await preview.locator("img").getAttribute("src"), source);
  await preview.getByRole("button", { name: "Actual size" }).click();
  assert.equal(
    await preview
      .getByRole("button", { name: "Fit image" })
      .getAttribute("aria-pressed"),
    "true"
  );
  await page.keyboard.press("Escape");
  assert(await mermaid.evaluate(el => el === document.activeElement));

  await visit(page, routes.jlpt);
  assert.equal(await page.locator(".reading-toc").count(), 0);
  assert(await page.locator("#toc-manual").isVisible());
  const article = await page.locator("#article").boundingBox();
  assert(Math.abs(article.x + article.width / 2 - width / 2) < 1);
  await page.locator("#toc-manual a[href^='#']").first().click();
  assert(new URL(page.url()).hash);

  await visit(page, routes.slides);
  assert.equal(await page.locator("main").getAttribute("data-reading"), "wide");
  assert.equal(await page.locator(".reading-toc").count(), 0);
  if (width >= 1280)
    assert(
      (await page.locator("iframe[title*='Memory']").boundingBox()).width > 720
    );

  await visit(page, routes["wide-math-table"]);
  assert((await page.locator(".reading-table-scroll").count()) > 0);
  assert((await page.locator(".katex-display").count()) > 0);
  const reader = width < 768 ? sheet : rail;
  if (width < 768) {
    await goToSection(page, 3);
    await page.locator(pill).click();
  }
  const suffix = "特点-1";
  const cjk = page.locator(`${reader} [data-toc-target="${suffix}"]`);
  await chooseHeading(page, cjk);
  assert.equal(await page.locator('[id="特点"]').count(), 1);
  assert.equal(await page.locator(`[id="${suffix}"]`).count(), 1);
}

async function checkReaderLifecycle(page, routes, visit) {
  await page.addInitScript(() => {
    const audit = {
      listeners: 0,
      scrollListeners: 0,
      observers: 0,
      attached: 0,
      aborted: 0,
    };
    const readingSignals = new WeakSet();
    Object.defineProperty(window, "readerAudit", { value: audit });
    const addListener = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function (
      type,
      listener,
      options
    ) {
      if (type === "yarrow:toggle-zen" && options?.signal) {
        readingSignals.add(options.signal);
        audit.attached++;
        audit.listeners++;
        options.signal.addEventListener(
          "abort",
          () => {
            audit.aborted++;
            audit.listeners--;
          },
          { once: true }
        );
      }
      if (
        type === "scroll" &&
        this === window &&
        readingSignals.has(options?.signal)
      ) {
        audit.scrollListeners++;
        options.signal.addEventListener(
          "abort",
          () => {
            audit.scrollListeners--;
          },
          { once: true }
        );
      }
      return addListener.call(this, type, listener, options);
    };
    const IO = window.IntersectionObserver;
    window.IntersectionObserver = class extends IO {
      tracked = false;
      observe(target) {
        if (target.matches(".reading-heading") && !this.tracked) {
          this.tracked = true;
          audit.observers++;
        }
        return super.observe(target);
      }
      disconnect() {
        if (this.tracked) {
          this.tracked = false;
          audit.observers--;
        }
        return super.disconnect();
      }
    };
  });

  await visit(page, routes.memory);
  const snapshot = () => page.evaluate(() => ({ ...window.readerAudit }));
  await page.waitForFunction(() => window.readerAudit.attached === 1);
  const visits = [];
  const perHop = [];
  for (let i = 1; i <= 10; i++) {
    const next = page.locator("[data-reading-next]");
    const url = new URL(await next.getAttribute("href"), page.url()).href;
    await next.evaluate(link => link.click());
    await page.waitForURL(
      current => current.href.replace(/\/$/, "") === url.replace(/\/$/, "")
    );
    await page.waitForFunction(
      total => window.readerAudit.attached === total,
      i + 1
    );
    const stats = await snapshot();
    const hasToc = await page
      .locator(".reading-page[data-reading-has-toc]")
      .count();
    assert.deepEqual(stats, {
      listeners: 1,
      scrollListeners: hasToc,
      observers: hasToc,
      attached: i + 1,
      aborted: i,
    });
    visits.push(new URL(url).pathname);
    perHop.push({ path: visits.at(-1), ...stats });
  }
  assert.equal(new Set(visits).size, 10);
  await page.evaluate(() =>
    document.dispatchEvent(new Event("yarrow:toggle-zen"))
  );
  await page.locator(".reading-zen-exit").waitFor();
  await page
    .locator(".site-header a[href='/']")
    .first()
    .evaluate(link => link.click());
  await page.waitForURL(url => url.pathname === "/");
  await page.waitForFunction(() => window.readerAudit.aborted === 11);
  assert.deepEqual(await snapshot(), {
    listeners: 0,
    scrollListeners: 0,
    observers: 0,
    attached: 11,
    aborted: 11,
  });
  assert.equal(
    await page.locator("html").getAttribute("data-reading-zen"),
    null
  );
  return { perHop, afterExit: await snapshot() };
}

export async function checkReader({
  routes,
  setupContext,
  visit,
  track,
  check,
}) {
  for (const width of [390, 1024, 1440]) {
    const context = await setupContext("light", width, 900);
    try {
      const page = await context.newPage();
      track(page);
      await check(width, "responsive TOC, anchors and ScrollSpy", async () => {
        await visit(page, routes.memory);
        await checkToc(page, width);
      });
      if (width === 1440) {
        await check(
          width,
          "desktop rail links clear the companion panel",
          async () => {
            await visit(page, routes.memory);
            await goToSection(page, 3);
            return checkCompanionClearance(page);
          }
        );
      }
      if (width !== 1024) {
        await check(width, "article-only Zen control and command action", () =>
          checkZen(page, routes, visit, width)
        );
        await check(
          width,
          "clipboard, Mermaid preview, wide slides and manual JLPT contents",
          () => checkSpecialArticles(page, routes, visit, width)
        );
      }
      if (width === 1440)
        await check(
          width,
          "10 SPA reader navigations release observers and listeners",
          () => checkReaderLifecycle(page, routes, visit)
        );
    } finally {
      await context.close();
    }
  }
}
