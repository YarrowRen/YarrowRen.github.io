import { prepareTravelPanels } from "./pixel-travel-panels";
import { mountPixelScrollbar } from "./pixel-scrollbar";
import {
  readWorldRequest,
  worldOpenEvent,
  type WorldRequest,
} from "@/utils/world-links";
import type {
  PixelJourneyController,
  WeatherMode,
  Zone,
} from "@/lib/pixel-journey";

const preferenceKey = "yarrow:pixel-rpg-v3";

interface Preferences {
  zone?: string;
  collected: string[];
  sound: boolean;
}

function readPreferences(): Preferences {
  try {
    const value = JSON.parse(localStorage.getItem(preferenceKey) ?? "{}");
    return {
      zone: typeof value.zone === "string" ? value.zone : undefined,
      collected: Array.isArray(value.collected)
        ? value.collected.filter((id: unknown) => typeof id === "string")
        : [],
      sound: value.sound === true,
    };
  } catch {
    return { collected: [], sound: false };
  }
}

const tones = {
  click: [496],
  open: [392, 523],
  close: [523, 392],
  jump: [349, 554],
  airJump: [523, 784],
  pickup: [523, 659, 880],
};

class WorldAudio {
  private context?: AudioContext;
  constructor(public enabled: boolean) {}

  unlock() {
    if (!this.enabled || !window.AudioContext) return;
    try {
      this.context ??= new AudioContext();
      if (this.context.state === "suspended")
        void this.context.resume().catch(() => {});
    } catch {
      // Audio may be unavailable due to browser policy or device settings.
    }
  }

  play(name: keyof typeof tones) {
    const ctx = this.context;
    if (!this.enabled || !ctx || ctx.state !== "running") return;
    const volume = name === "pickup" ? 0.037 : 0.022;
    tones[name].forEach((hz, index) => {
      const start = ctx.currentTime + index * 0.054;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = name === "click" ? "square" : "triangle";
      oscillator.frequency.value = hz;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.077);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.08);
    });
  }

  destroy() {
    if (this.context && this.context.state !== "closed")
      void this.context.close().catch(() => {});
  }
}

export function prepareWorldControls(root: HTMLElement, signal: AbortSignal) {
  const prefs = readPreferences();
  const audio = new WorldAudio(prefs.sound);
  const controls = root.querySelector<HTMLElement>("[data-world-controls]")!;
  const place = root.querySelector<HTMLElement>("[data-world-city]")!;
  const mobilePlace = root.querySelector<HTMLElement>(
    "[data-world-pocket-city]"
  )!;
  const weather = root.querySelector<HTMLElement>(
    "[data-world-weather-label]"
  )!;
  const buttons = [
    ...root.querySelectorAll<HTMLButtonElement>("[data-world-sound]"),
  ];
  const cards = [
    ...root.querySelectorAll<HTMLButtonElement>("[data-world-teleport]"),
  ];
  const items = [...root.querySelectorAll<HTMLElement>("[data-world-item]")];
  const counts = root.querySelectorAll<HTMLElement>("[data-world-count]");
  const dialogs = [
    ...root.querySelectorAll<HTMLDialogElement>("[data-pixel-window]"),
  ];
  const weatherButtons = [
    ...root.querySelectorAll<HTMLButtonElement>("[data-world-weather]"),
  ];
  const itemIds = new Set(items.map(item => item.dataset.worldItem));
  const collected = new Set(prefs.collected.filter(id => itemIds.has(id)));
  let game: PixelJourneyController | undefined;
  let modalPaused = false;
  const travel = prepareTravelPanels(root, signal, () =>
    game?.characterPreview()
  );

  function save() {
    try {
      localStorage.setItem(
        preferenceKey,
        JSON.stringify({
          zone: prefs.zone,
          collected: [...collected],
          sound: audio.enabled,
        })
      );
    } catch {
      // The current session still works when browser storage is unavailable.
    }
  }

  function drawBook() {
    for (const count of counts)
      count.textContent = collected.size + "/" + itemIds.size;
    for (const item of items) {
      const found = collected.has(item.dataset.worldItem!);
      item.dataset.collected = String(found);
      item.querySelector("small")!.textContent = found ? "已收集" : "未发现";
    }
  }

  function setZone(zone: Zone) {
    place.textContent = zone.label;
    mobilePlace.textContent =
      cards.find(card => card.dataset.worldTeleport === zone.id)?.dataset
        .pocketLabel ?? zone.label;
    prefs.zone = zone.id;
    travel.setZone(zone);
    save();
  }

  function setWeatherLabel(mode: string) {
    root.dataset.weather = mode;
    if (mode === "clear" && document.documentElement.dataset.theme === "dark") {
      weather.textContent = "星夜";
      return;
    }
    const choice = weatherButtons.find(
      button => button.dataset.worldWeather === mode
    );
    weather.textContent = choice?.textContent?.trim() ?? "";
  }

  function reflectSound() {
    for (const button of buttons)
      button.setAttribute("aria-pressed", String(audio.enabled));
  }

  function syncModal() {
    const blocked = !!document.querySelector("dialog[open]");
    if (!game || modalPaused === blocked) return;
    modalPaused = blocked;
    if (blocked) game.pause();
    else game.resume();
  }

  function present(id: string, invoker?: HTMLElement) {
    const modal = travel.open(id) ?? dialogs.find(dialog => dialog.id === id);
    if (!modal || modal.open) return;
    for (const other of dialogs) if (other.open) other.close();
    if (id === "world-map" || id === "world-book") {
      const scrollArea = modal.querySelector<HTMLElement>(".px-window-body");
      if (scrollArea) mountPixelScrollbar(scrollArea, signal);
    }
    invoker?.focus({ preventScroll: true });
    modal.showModal();
    travel.reflect();
    audio.play("open");
    syncModal();
  }

  function presentRequest(request: WorldRequest) {
    const id = "world-" + request.panel;
    const invoker = [
      ...root.querySelectorAll<HTMLElement>(`[data-world-open="${id}"]`),
    ].find(button => button.getClientRects().length > 0);
    present(id, invoker);
    travel.configure(request);
  }

  drawBook();
  reflectSound();
  for (const button of [...cards, ...weatherButtons]) button.disabled = true;
  const opts = { signal };
  window.addEventListener(
    "storage",
    event => {
      if (event.key !== preferenceKey && event.key !== null) return;
      collected.clear();
      for (const id of readPreferences().collected)
        if (itemIds.has(id)) collected.add(id);
      drawBook();
    },
    opts
  );
  function unlock(event: Event) {
    if (event.isTrusted) audio.unlock();
  }

  root.addEventListener("pointerdown", unlock, opts);
  window.addEventListener("keydown", unlock, opts);
  document.addEventListener(
    "toggle",
    event => {
      if (event.target instanceof HTMLDialogElement) syncModal();
    },
    { signal, capture: true }
  );
  document.addEventListener(
    "yarrow:theme-change",
    () => setWeatherLabel(root.dataset.weather ?? "clear"),
    opts
  );
  root.addEventListener(
    "click",
    event => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLElement>(".px-button");
      if (!button || button.hasAttribute("data-action")) return;
      if (button.hasAttribute("data-world-sound")) {
        audio.enabled = !audio.enabled;
        if (event.isTrusted) audio.unlock();
        reflectSound();
        save();
      }
      const { worldOpen, worldTeleport, worldWeather } = button.dataset;
      if (worldOpen) {
        present(worldOpen, button);
        return;
      }
      if (worldWeather && game) {
        game.setWeather(worldWeather as WeatherMode);
        for (const choice of weatherButtons)
          choice.setAttribute("aria-pressed", String(choice === button));
      }
      if (worldTeleport && game) {
        game.jumpTo(worldTeleport);
        button.closest("dialog")?.close();
        return;
      }
      if (!button.closest('form[method="dialog"]')) audio.play("click");
    },
    opts
  );

  for (const dialog of dialogs) {
    dialog.addEventListener(
      "close",
      () => {
        travel.reflect();
        audio.play("close");
        syncModal();
      },
      opts
    );
    let onBackdrop = false;
    dialog.addEventListener(
      "pointerdown",
      event => {
        onBackdrop = event.target === dialog;
      },
      opts
    );
    dialog.addEventListener(
      "click",
      event => {
        if (onBackdrop && event.target === dialog) dialog.close();
        onBackdrop = false;
      },
      opts
    );
  }
  signal.addEventListener(
    "abort",
    () => {
      for (const dialog of dialogs) if (dialog.open) dialog.close();
      audio.destroy();
    },
    { once: true }
  );

  document.addEventListener(
    worldOpenEvent,
    event => {
      event.preventDefault();
      presentRequest((event as CustomEvent<WorldRequest>).detail);
    },
    opts
  );
  const request = readWorldRequest(new URLSearchParams(location.search));
  if (request) presentRequest(request);

  return {
    options: {
      controls,
      panorama: true,
      initialZone: prefs.zone,
      collectedIds: [...collected],
      onZoneChange: setZone,
      onWeatherChange: setWeatherLabel,
    },
    connect(controller: PixelJourneyController) {
      game = controller;
      travel.reflect();
      for (const button of [...cards, ...weatherButtons])
        button.disabled = false;
      game.use({
        setup({ events }) {
          const jump = events.on("playerJump", ({ airJump }) =>
            audio.play(airJump ? "airJump" : "jump")
          );
          const collect = events.on("collect", ({ id }) => {
            if (!collected.has(id)) {
              collected.add(id);
              drawBook();
              save();
            }
            audio.play("pickup");
          });
          return () => {
            jump();
            collect();
          };
        },
      });
      syncModal();
    },
  };
}
