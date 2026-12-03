import type { JourneyAudio, PlayMode, Sound } from "@/lib/pixel-journey/audio";
import type { TrackId } from "@/lib/pixel-journey/music-score";

let engine: JourneyAudio | undefined;
let audioContext: AudioContext | undefined;
let loading: Promise<JourneyAudio | undefined> | undefined;
let reflect: (() => void) | undefined;
let title: (() => string) | undefined;
let rain = false;
const key = "yarrow:pixel-music";

function setContext() {
  if (!engine) return;
  engine.nightMode = document.documentElement.dataset.theme === "dark";
  engine.modalMuffle = !!document.querySelector(
    "dialog[open], main[data-reading]"
  );
  engine.setRain(rain && !!document.querySelector("[data-pixel-world]"));
  engine.updateFilter();
  reflect?.();
}

function prefs() {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}");
  } catch {
    return {};
  }
}

function save() {
  if (!engine) return;
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        mode: engine.playMode,
        track: engine.trackId,
        volume: engine.volume,
      })
    );
  } catch {
    // Music settings remain available for the current session.
  }
}

function unlock() {
  if (!window.AudioContext) return;
  try {
    audioContext ??= new AudioContext();
    const context = audioContext;
    const resumed =
      context.state === "running" ? Promise.resolve() : context.resume();
    const ready = (loading ??= Promise.all([
      import("@/lib/pixel-journey/audio"),
      import("@/lib/pixel-journey/music-score"),
    ])
      .then(([{ JourneyAudio }, { SONGS, TRACK_IDS }]) => {
        const audio = new JourneyAudio(context, () => {
          save();
          reflect?.();
        });
        const { volume, mode, track } = prefs();
        if (Number.isFinite(volume))
          audio.volume = Math.max(0, Math.min(1, volume));
        if (["shuffle", "sequence", "single"].includes(mode))
          audio.playMode = mode as PlayMode;
        if (TRACK_IDS.includes(track)) audio.trackId = track as TrackId;
        title = () => SONGS[audio.trackId].title;
        engine = audio;
        setContext();
        reflect?.();
        return audio;
      })
      .catch(() => {
        loading = undefined;
        return undefined;
      }));
    return Promise.all([resumed, ready])
      .then(([, audio]) => audio)
      .catch(() => undefined);
  } catch {
    return;
  }
}

document.addEventListener("astro:page-load", setContext);
document.addEventListener("yarrow:theme-change", setContext);
document.addEventListener(
  "toggle",
  event => {
    if (event.target instanceof HTMLDialogElement) setContext();
  },
  true
);
window.addEventListener("pageshow", setContext);
window.addEventListener("pagehide", event => {
  if (event.persisted) return;
  if (engine) engine.destroy();
  else if (audioContext && audioContext.state !== "closed")
    void audioContext.close().catch(() => {});
  engine = audioContext = loading = title = undefined;
});

export function bindWorldAudio(
  root: HTMLElement,
  signal: AbortSignal,
  enabled: boolean
) {
  const panel = root.querySelector<HTMLElement>("[data-music-panel]")!;
  const buttons = [
    ...root.querySelectorAll<HTMLButtonElement>("[data-music-toggle]"),
  ];
  const readout = root.querySelectorAll<HTMLElement>("[data-music-title]");
  const play = panel.querySelector<HTMLButtonElement>("[data-music-play]")!;
  const next = panel.querySelector<HTMLButtonElement>("[data-music-next]")!;
  const mode = panel.querySelector<HTMLSelectElement>("[data-music-mode]")!;
  const volume = panel.querySelector<HTMLInputElement>("[data-music-volume]")!;
  const state = panel.querySelector<HTMLElement>("[data-music-state]")!;
  let trigger: HTMLButtonElement | undefined;
  let started = false;
  let action = 0;
  const opts = { signal };

  const draw = () => {
    const active = engine?.active ?? false;
    const name = title?.() ?? "8-bit 音乐盒";
    readout.forEach(label => {
      label.textContent = name;
    });
    root.dataset.musicPlaying = String(active);
    play.textContent = active ? "暂停" : "播放";
    play.setAttribute("aria-pressed", String(active));
    mode.value = engine?.playMode ?? "shuffle";
    volume.value = String(Math.round((engine?.volume ?? 0.65) * 100));
    buttons.forEach(button =>
      button.setAttribute("aria-expanded", String(!panel.hidden))
    );
    state.textContent = active ? "播放中" : "已暂停";
    if (engine) {
      panel.dataset.track = engine.trackId;
      panel.dataset.muffled = String(engine.modalMuffle);
    }
  };
  reflect = draw;

  function collapse(restore = false) {
    if (panel.hidden) return;
    panel.hidden = true;
    draw();
    if (restore) trigger?.focus({ preventScroll: true });
  }
  for (const button of buttons)
    button.addEventListener(
      "click",
      async event => {
        if (!panel.hidden) {
          collapse();
          return;
        }
        trigger = button;
        panel.hidden = false;
        draw();
        if (!event.isTrusted || started || engine?.active) return;
        const index = ++action;
        const audio = await unlock();
        if (signal.aborted || !audio || index !== action) return;
        started = true;
        audio.start();
      },
      opts
    );

  play.addEventListener(
    "click",
    async event => {
      if (!event.isTrusted) return;
      const index = ++action;
      const audio = await unlock();
      if (signal.aborted || !audio || index !== action) return;
      started = true;
      if (audio.active) audio.stop();
      else audio.start();
    },
    opts
  );
  next.addEventListener(
    "click",
    async event => {
      if (!event.isTrusted) return;
      const index = ++action;
      const audio = await unlock();
      if (signal.aborted || !audio || index !== action) return;
      started = true;
      audio.transitionTo(audio.next());
    },
    opts
  );
  mode.addEventListener(
    "change",
    () => {
      if (!engine) return;
      engine.playMode = mode.value as PlayMode;
      save();
      draw();
    },
    opts
  );
  volume.addEventListener(
    "input",
    () => {
      if (!engine) return;
      engine.volume = Number(volume.value) / 100;
      engine.updateFilter();
      save();
    },
    opts
  );
  document.addEventListener(
    "keydown",
    event => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]"))
        collapse(true);
    },
    opts
  );
  document.addEventListener(
    "pointerdown",
    event => {
      if (!(event.target instanceof Node)) return;
      const target = event.target;
      if (
        !panel.contains(target) &&
        !buttons.some(button => button.contains(target))
      )
        collapse();
    },
    opts
  );
  signal.addEventListener(
    "abort",
    () => {
      if (reflect === draw) reflect = undefined;
      rain = false;
      engine?.setRain(false);
    },
    { once: true }
  );
  draw();

  return {
    enabled,
    unlock() {
      if (this.enabled) void unlock();
    },
    play(sound: Sound) {
      if (!this.enabled) return;
      if (engine) engine.playSfx(sound);
      else
        void loading?.then(audio => {
          if (!signal.aborted && this.enabled) audio?.playSfx(sound);
        });
    },
    weather(mode: string) {
      rain = mode === "rain";
      engine?.setRain(rain);
    },
  };
}
