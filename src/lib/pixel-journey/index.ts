import "./pixel-journey.css";
import { JourneyAccents } from "./accents";
import { loadArrivalFont, trackArrival, untilArrivalDeadline } from "./arrival";
import { CharacterRegistry } from "./assets";
import bundled from "./manifest.json";
import { WorldDirector } from "./director";
import { LivingArt } from "./living-art";
import type { SkyId } from "./sky-events";
import { CollectibleDropsPlugin } from "./drops";
import { JourneyInput } from "./input";
import { Player } from "./player";
import { landmarkSign, PluginBus, type PixelJourneyPlugin } from "./plugins";
import { Scene } from "./scene";
import { SecretFlight } from "./secret";
import { StreetLife } from "./street-life";
import type {
  Character,
  JourneyBundle,
  PixelJourneyOptions,
  Theme,
  WeatherMode,
  Zone,
} from "./types";
import { WeatherSystem } from "./weather";
import { WorldAssembler } from "./world";

export type { PixelJourneyOptions, Theme, WeatherMode, Zone } from "./types";
export type { PixelJourneyPlugin, PluginContext } from "./plugins";
export type PixelJourneyController = Awaited<
  ReturnType<typeof mountPixelJourney>
>;

const drawIntervalMs = 1000 / 30;

export async function mountPixelJourney(
  container: HTMLElement,
  options: PixelJourneyOptions
) {
  const abort = new AbortController();
  const { signal } = abort;
  options.signal?.throwIfAborted();
  options.signal?.addEventListener("abort", () => abort.abort(), {
    once: true,
    signal,
  });
  const base = new URL(
    options.assetsBaseUrl.replace(/\/*$/, "/"),
    document.baseURI
  );
  const bundle = bundled as unknown as JourneyBundle;
  const world = WorldAssembler.create(base, bundle);
  const { manifest } = world;
  const registry = new CharacterRegistry(base, bundle.characters, signal);
  const companionConfig = manifest.character.companion;
  const street = new StreetLife(world, base, bundle.npcs, signal);
  async function loadPiece(
    piece: (typeof world.pieces)[number],
    theme?: Theme
  ) {
    await Promise.all([
      world.loadArt(piece, signal, theme),
      street.load(piece),
    ]);
  }
  const first =
    world.segments.find(({ config }) => config.id === options.initialZone) ??
    world.segments[0];
  const mobile = options.panorama && matchMedia("(max-width: 767px)").matches;
  const mobileLandmarks: Record<string, number> = {
    "tokyo-east": 485,
    "tokyo-yokohama": 78,
    kyoto: 130,
    osaka: 343,
  };
  const landmarkOffset = (id: string) => mobile ? mobileLandmarks[id] : undefined;
  const characterId = options.characterId ?? manifest.character.defaultId;
  const art = options.panorama ? new LivingArt(base, manifest, signal, reportError) : undefined;
  let companion: Character | undefined;
  const collectibles = manifest.features.collectibleDrops
    ? new CollectibleDropsPlugin(bundle.items, manifest.drops, base, manifest.palette, signal)
    : undefined;
  collectibles?.restore(options.collectedIds ?? []);

  let initial: Character;
  let accents = new JourneyAccents(undefined, bundle.umbrella, manifest);
  let arrival: ReturnType<typeof trackArrival> | undefined;
  let partialArrival = false;
  try {
    if (options.preload === "arrival") {
      const layers = world.arrivalLayers(first);
      const npcs = Object.keys(bundle.npcs);
      const progress = trackArrival({
        scenery: layers.length,
        travelers: 2 + npcs.length * (art ? 2 : 1) + (companionConfig ? 1 : 0),
        encounters: (art ? LivingArt.sceneryCount : 0) + (collectibles?.manifest.items.length ?? 0),
        arrival: 2,
      }, signal, options.onProgress);
      arrival = progress;
      const protagonist = progress.track("travelers", registry.load(characterId));
      const scenes = layers.map(({ piece, layer }) =>
        progress.track("scenery", world.loadLayer(piece, layer, signal))
      );
      const umbrella = progress.track("travelers", JourneyAccents.load(base, bundle.umbrella, manifest, signal))
        .then(loaded => accents.useUmbrella(loaded));
      const otherTraveler = companionConfig && progress.track("travelers", registry.load(companionConfig.id))
        .then(loaded => { companion = loaded; });
      const ready = Promise.allSettled([
        protagonist, ...scenes, umbrella, otherTraveler,
        ...npcs.map(id => progress.track("travelers", street.preloadNpc(id))),
        ...(art ? npcs.map(id => progress.track("travelers", art.preloadPortrait(id))) : []),
        art?.preloadAll(job => progress.track("encounters", job)),
        collectibles?.preloadAll(job => progress.track("encounters", job)),
        progress.track("arrival", loadArrivalFont()),
      ]).then(progress.assetsReady);
      partialArrival = !(await untilArrivalDeadline(
        ready, options.preloadDeadline ?? performance.now() + 8000, signal
      ));
      initial = await protagonist;
    } else {
      [initial, accents] = await Promise.all([
        registry.load(characterId),
        JourneyAccents.load(base, bundle.umbrella, manifest, signal),
        loadPiece(first, options.preload === "all" ? undefined : options.theme),
      ]);
      if (options.preload === "all") {
        await Promise.all(world.pieces.filter(piece => piece !== first).map(piece => loadPiece(piece)));
        if (companionConfig) companion = await registry.load(companionConfig.id);
      }
    }
    signal.throwIfAborted();
  } catch (error) {
    abort.abort();
    throw error;
  }
  const root = document.createElement("section");
  root.className = "pj-stage";
  root.dataset.theme = options.theme;
  if (options.panorama) root.dataset.panorama = "";
  root.setAttribute("aria-label", "像素旅途试玩");
  const cityTag = options.panorama ? "span" : "a";
  root.innerHTML = `
    <canvas tabindex="0" aria-label="像素旅途。左右键移动，下键蹲下，空格跳跃。">左右键移动，下键蹲下，空格跳跃。</canvas>
    <div class="pj-hud"><${cityTag} class="pj-city"></${cityTag}><span class="pj-hint">← → 移动 · ↓ 下蹲 · 空格 跳跃</span></div>
    <div class="pj-touch" role="group" aria-label="游戏方向键">
      <button type="button" data-action="up" aria-label="跳跃">↑</button>
      <button type="button" data-action="left" aria-label="向左移动">←</button>
      <button type="button" data-action="right" aria-label="向右移动">→</button>
      <button type="button" data-action="down" aria-label="下蹲">↓</button>
    </div>`;
  const canvas = root.querySelector("canvas")!;
  const city = root.querySelector<HTMLElement>(".pj-city")!;
  const scene = new Scene(canvas, world, options.panorama);
  const player = new Player(
    world,
    first.start + (landmarkOffset(first.config.id) ?? first.config.reviewX ?? first.config.width * 0.5)
  );
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const events = new PluginBus();
  const disposers = new Set<() => void>();
  const weather = new WeatherSystem(manifest);
  let companionX = player.travelX - (companionConfig?.gap ?? 0);
  let character = initial;
  let theme = options.theme;
  let currentZone: Zone | undefined;
  let currentWeather: string | undefined;
  let hudOpacity = 1;
  let characterVersion = 0;
  let visible = true;
  let paused = false;
  let destroyed = false;
  let started = false;
  let frame = 0;
  let preloadTimer = 0;
  let preloadIdle = 0;
  let previous: number | undefined;
  let lastDraw = -Infinity;
  let incomingView: Promise<void> | undefined;
  let painted = false;
  const reduced = () => options.reducedMotion ?? media.matches;
  weather.setMode(options.weather ?? "auto", reduced());
  const director = art ? new WorldDirector(
    world, player, street, weather, art, root, signal,
    sound => options.onSound?.(sound),
    () => !!collectibles && collectibles.snapshot().collected === collectibles.manifest.items.length,
    () => { redraw(); schedule(); }
  ) : undefined;
  if (director && collectibles) collectibles.avoid = x => director.avoids(x, 36);
  const flight = new SecretFlight(root, manifest.secretUrl, manifest.palette);
  const input = new JourneyInput(root, canvas, signal, {
    controls: options.controls,
    keyboardOnTop: options.keyboardOnTop ?? false,
    idleDelay: manifest.physics.autoStrollDelay,
    visible: () => visible && !paused && !container.closest("[inert]"),
    locked: () => flight.active,
    onActivate: () => player.takeControl(),
    onDirection(direction) {
      if (!flight.input(direction)) return;
      input.clear();
      accents.clear();
      director?.interrupt();
      flight.start(player, reduced());
      redraw();
      schedule();
    },
    onRelease: () => flight.clearKeys(),
    canTap: () => director?.canTap() ?? false,
    onTap: () => director?.activate(),
  });

  function resetFlight() {
    if (!flight.active) return;
    flight.reset(player);
    input.release();
    previous = undefined;
    lastDraw = -Infinity;
    redraw();
    schedule();
  }

  function reportError(error: unknown) {
    root.dataset.pixelError =
      error instanceof Error ? error.message : String(error);
  }

  function state() {
    const { width, anchor } = scene.view(player, reduced());
    return {
      travelX: player.travelX,
      x: player.x,
      y: player.y,
      facing: player.facing,
      grounded: player.grounded,
      frameWidth: character.config.frameWidth / (character.config.pixelDensity ?? 1),
      frameHeight: character.config.frameHeight / (character.config.pixelDensity ?? 1),
      groundY: manifest.groundY,
      viewWidth: width,
      anchor,
      reduced: reduced(),
    };
  }

  function use(plugin: PixelJourneyPlugin) {
    if (destroyed) throw new Error("像素旅途已销毁");
    const cleanup = plugin.setup({
      assetsBase: base,
      root,
      events,
      state,
      floorAt: x => world.floorAt(x),
    });
    const unsubscribe = () => {
      if (disposers.delete(unsubscribe)) cleanup?.();
    };
    disposers.add(unsubscribe);
    return unsubscribe;
  }

  function redraw() {
    if (!started || destroyed) return;
    const still = reduced();
    const blend = world.zoneAt(player.travelX);
    const { id, label, galleryHref } = blend.active.config;
    if (currentZone?.id !== id) {
      currentZone = { id, label, galleryHref };
      city.textContent = label;
      events.emit("zoneChange", currentZone);
      options.onZoneChange?.(currentZone);
      if (destroyed) return;
    }
    const { target } = weather.snapshot();
    if (target !== currentWeather) {
      currentWeather = target;
      options.onWeatherChange?.(target);
    }
    const opacity = still ? 1 : 0.45 + 0.55 * Math.abs(2 * blend.progress - 1);
    if (opacity !== hudOpacity) {
      hudOpacity = opacity;
      city.style.opacity = String(opacity);
    }
    const view = scene.view(player, still);
    if (painted && incomingView && !partialArrival) {
      director?.prompt(view, true);
      return;
    }
    scene.worldLayers(player, weather, blend, theme, still,
      director?.sky.active ? () => director.sky.draw(view, theme) : undefined);
    director?.drawProps(view, theme);
    street.draw(view, theme, player);
    if (companion && companionConfig) {
      scene.drawCharacter(
        companion,
        player,
        still,
        companionX - view.cameraX,
        world.floorAt(companionX),
        true
      );
    }
    accents.draw(view);
    accents.drawUmbrella(
      view,
      player,
      character,
      theme,
      flight.active ? undefined : weather.precipitation()
    );
    flight.paint(view, player);
    scene.drawCharacter(character, player, still);
    events.emit("draw", view);
    director?.drawBus(view, theme);
    weather.foreground(view, theme);
    director?.prompt(view, flight.active || paused);
    painted = true;
  }

  function prioritizeView() {
    if (!options.panorama) return;
    const missing = scene.visiblePieces(player).filter(piece => !world.readyFor(piece, theme));
    if (!missing.length) {
      incomingView = undefined;
      return;
    }
    const pending = Promise.all(missing.map(piece => loadPiece(piece, theme)))
      .then(() => {})
      .catch(error => { if (!signal.aborted) reportError(error); })
      .finally(() => {
        if (incomingView !== pending) return;
        incomingView = undefined;
        redraw();
      });
    incomingView = pending;
  }

  function resize() {
    if (destroyed) return;
    if (scene.resize(root.clientWidth, root.clientHeight)) {
      painted = false;
      prioritizeView();
      redraw();
    }
  }

  function loadInBackground() {
    const center = world.pieces.indexOf(first);
    const view = scene.view(player, reduced());
    const nearby = world.pieces.filter(piece => piece !== first &&
      [-world.width, 0, world.width].some(shift =>
        piece.end + shift > view.cameraX && piece.start + shift < view.cameraX + view.width));
    const ordered = Array.from({ length: world.pieces.length - 1 }, (_, step) =>
      world.pieces[(center + step + 1) % world.pieces.length]);
    const pieces = [...new Set([...nearby, ...ordered])];
    const queue = pieces.flatMap(piece => [
      () => world.loadArt(piece, signal),
      () => street.load(piece),
    ]);
    queue.push(
      () => world.loadArt(first, signal, theme),
      async () => { if (companionConfig) companion = await registry.load(companionConfig.id); }
    );
    function next() {
      if (signal.aborted || !queue.length) return;
      const run = () => {
        preloadIdle = 0;
        void queue.shift()!().then(() => {
          if (!signal.aborted && (reduced() || paused)) redraw();
        }).catch(error => {
          if (!signal.aborted) reportError(error);
        }).finally(() => {
          if (!signal.aborted) preloadTimer = window.setTimeout(next, 100);
        });
      };
      if (typeof window.requestIdleCallback === "function")
        preloadIdle = window.requestIdleCallback(run, { timeout: 900 });
      else preloadTimer = window.setTimeout(run, 0);
    }
    preloadTimer = window.setTimeout(next, nearby.length ? 260 : 1400);
  }

  function schedule() {
    if (
      !destroyed &&
      ((visible && !paused) || flight.active) &&
      !document.hidden
    ) {
      if (!frame) frame = requestAnimationFrame(tick);
      return;
    }
    cancelAnimationFrame(frame);
    frame = 0;
    previous = undefined;
    lastDraw = -Infinity;
    input.clear();
  }

  function drawFrame(now: number) {
    if (now - lastDraw < drawIntervalMs - 1) return;
    lastDraw = now;
    redraw();
  }

  function tick(now: number) {
    frame = 0;
    const dt =
      previous === undefined
        ? 0
        : Math.min((now - previous) / 1000, manifest.physics.maxDelta);
    previous = now;
    if (flight.active) {
      flight.advance(player, now, () =>
        scene.screenPosition(player, character)
      );
      drawFrame(now);
      schedule();
      return;
    }
    const oldX = player.travelX;
    const grounded = player.grounded;
    const still = reduced();
    player.step(dt, input.consume(dt), still, scene.jumpClearance(character), director?.multiplier);
    director?.step(dt, scene.view(player, still), theme);
    street.step(dt, still);
    accents.step(dt, still);
    if (!still && player.airJumpThisStep) accents.jumpRing(player);
    if (companionConfig) {
      const target = player.travelX - player.facing * companionConfig.gap;
      companionX +=
        (target - companionX) * Math.min(1, dt * companionConfig.easing);
    }
    weather.step(dt, still);
    const snapshot = state();
    if (player.travelX !== oldX) events.emit("playerMove", snapshot);
    if (player.jumpedThisStep) events.emit("playerJump", { ...snapshot, airJump: player.airJumpThisStep });
    if (!grounded && player.grounded) {
      const wet = weather.precipitation();
      if (!still && wet) accents.shed(player, character, wet);
      events.emit("playerLand", snapshot);
    }
    events.emit("tick", { dt, player: snapshot });
    drawFrame(now);
    schedule();
  }

  const resizeObserver = new ResizeObserver(resize);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    flight.reset(player);
    director?.interrupt();
    input.release();
    schedule();
    clearTimeout(preloadTimer);
    if (preloadIdle) window.cancelIdleCallback(preloadIdle);
    abort.abort();
    resizeObserver.disconnect();
    intersection.disconnect();
    try {
      for (const dispose of [...disposers].reverse()) {
        try {
          dispose();
        } catch (error) {
          reportError(error);
        }
      }
    } finally {
      events.clear();
      root.remove();
    }
  }

  try {
    if (manifest.features.landmarkSign && city instanceof HTMLAnchorElement)
      use(landmarkSign(city, options.onLandmark));
    if (collectibles) use(collectibles);
    if (options.onCollect) events.on("collect", options.onCollect);
    const listenerOptions = { signal };
    signal.addEventListener("abort", destroy, { once: true });
    document.addEventListener("visibilitychange", schedule, listenerOptions);
    window.addEventListener("pageshow", resetFlight, listenerOptions);
    media.addEventListener("change", redraw, listenerOptions);
    container.append(root);
    started = true;
    resize();
    if (arrival && painted) arrival.painted();
    resizeObserver.observe(root);
    intersection.observe(root);
    schedule();
    if (!options.preload) loadInBackground();
  } catch (error) {
    destroy();
    throw error;
  }

  function jumpTo(id: string, offset?: number) {
    if (destroyed) return;
    const piece = world.segments.find(({ config }) => config.id === id);
    if (!piece) throw new Error("未知城市 " + id);
    const position =
      piece.start +
      (offset ?? landmarkOffset(id) ?? piece.config.reviewX ?? piece.config.width * 0.5);
    if (!Number.isFinite(position)) throw new Error("无效的路线坐标");
    flight.reset(player);
    director?.interrupt();
    accents.clear();
    input.clear();
    player.teleport(position);
    companionX = position - (companionConfig?.gap ?? 0);
    events.emit("teleport", state());
    prioritizeView();
    redraw();
    return Promise.all([incomingView, loadPiece(piece, theme)]).then(redraw).catch(error => {
      if (!signal.aborted) reportError(error);
    });
  }

  return {
    use,
    jumpTo,
    destroy,
    dropOnce() {
      const dropped = collectibles?.dropOnce() ?? false;
      redraw();
      return dropped;
    },
    setTheme(next: Theme) {
      if (destroyed || next === theme) return;
      theme = next;
      root.dataset.theme = theme;
      redraw();
      if (theme === "dark") {
        void Promise.all(scene.visiblePieces(player).map(piece => world.loadArt(piece, signal, theme)))
          .then(redraw)
          .catch(error => { if (!signal.aborted) reportError(error); });
      }
    },
    setWeather(mode: WeatherMode) {
      if (destroyed) return;
      weather.setMode(mode, reduced());
      redraw();
    },
    async setCharacter(id: string) {
      if (destroyed) return;
      const version = ++characterVersion;
      const replacement = await registry.load(id);
      if (destroyed || version !== characterVersion) return;
      character = replacement;
      redraw();
    },
    pause() {
      if (destroyed) return;
      paused = true;
      input.release();
      schedule();
    },
    resume() {
      if (destroyed) return;
      paused = false;
      schedule();
    },
    characterPreview: () => character,
    itemIcon: (id: string) => collectibles?.itemIcon(id),
    inspect() {
      return {
        ...state(),
        width: world.width,
        vx: player.vx,
        vy: player.vy,
        auto: player.auto,
        focused: input.active,
        crouched: player.crouched,
        airJumpUsed: player.airJumpUsed,
        particles: accents.count,
        umbrella: accents.umbrella,
        npcs: street.visible,
        flight: flight.active,
        dust: player.dust.length,
        characterId: character.config.id,
        cameraX: scene.view(player, reduced()).cameraX,
        view: scene.geometry(),
        offsets: scene.offsets(player),
        zone: currentZone,
        theme,
        weather: weather.snapshot(),
        drops: collectibles?.snapshot(),
        living: director?.inspect(),
        raf: frame !== 0,
        visible,
        paused,
        destroyed,
      };
    },
    reviewSky(id: SkyId) {
      if (new URLSearchParams(location.search).has("pixel-journey-review"))
        director?.sky.launch(id, scene.view(player, reduced()).width);
    },
    catalog: {
      zones: world.segments.map(({ config: { id, label, galleryHref } }) => ({
        id,
        label,
        galleryHref,
      })),
      pieces: world.pieces.map(
        ({ config, connector, start, end, sources }) => ({
          config,
          connector,
          start,
          end,
          layers: sources,
        })
      ),
      weather: Object.entries(manifest.weather.profiles).map(
        ([id, { label }]) => ({ id, label })
      ),
      yarrow: {
        src: initial.art.src,
        width: initial.art.naturalWidth,
        height: initial.art.naturalHeight,
      },
      items: collectibles
        ? collectibles.manifest.items.map(item => ({
            ...item,
            src: collectibles.iconUrl(item).href,
          }))
        : undefined,
    },
  };
}
