import type { JourneyProgress } from "@/lib/pixel-journey/types";

const stops: Record<string, [string, string]> = {
  "tokyo-east": ["东京浅草", "浅草站"],
  "tokyo-yokohama": ["东京湾与横滨", "横滨港站"],
  kyoto: ["京都鸭川", "鸭川站"],
  osaka: ["大阪新世界", "新世界站"],
};
const labels: Record<JourneyProgress["stage"], string> = {
  scenery: "正在绘制旅途画卷",
  travelers: "正在唤醒街景旅人",
  encounters: "正在布置街景奇遇",
  arrival: "列车即将抵达",
};

export function beginTrainEntry(
  world: HTMLElement,
  zone: string | undefined,
  signal: AbortSignal
) {
  const loader = document.querySelector<HTMLElement>("[data-train-entry]");
  if (!loader) return;
  const entry = loader;
  const progress = entry.querySelector<HTMLProgressElement>(
    "[data-train-progress]"
  )!;
  const message = entry.querySelector<HTMLElement>("[data-train-message]")!;
  const announcement = entry.querySelector<HTMLElement>(
    "[data-train-announcement]"
  )!;
  const station = entry.querySelector<HTMLElement>("[data-train-station]")!;
  const [city, stop] =
    zone && Object.hasOwn(stops, zone) ? stops[zone] : stops["tokyo-east"];
  const html = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const hold = new URLSearchParams(location.search).get("loading") === "hold";
  let shown = !entry.hidden && html.dataset.trainEntryState === "cold";
  const started =
    (!entry.hidden && Number(entry.dataset.started)) || performance.now();
  const deadline = started + 8000;
  entry.hidden = false;
  station.textContent = stop;
  world.inert = true;
  world.setAttribute("aria-busy", "true");
  clearTimeout(Number(entry.dataset.watchdog));

  let complete = false;
  let timer = 0;
  let exit = 0;
  let done = false;
  let leaving = false;
  let release!: () => void;
  const released = new Promise<void>(resolve => {
    release = resolve;
  });
  const warmTimer = shown
    ? 0
    : window.setTimeout(
        () => {
          shown = true;
          html.dataset.trainEntryState = "visible";
        },
        Math.max(0, started + 220 - performance.now())
      );
  const watchdog = window.setTimeout(
    () => leave("timeout"),
    Math.max(0, deadline - performance.now())
  );

  function finish(result: "complete" | "timeout" | "aborted") {
    if (done) return;
    done = true;
    for (const active of [warmTimer, watchdog, timer, exit])
      clearTimeout(active);
    entry.hidden = true;
    entry.dataset.result = result;
    world.inert = false;
    world.removeAttribute("aria-busy");
    delete html.dataset.trainEntryState;
    if (result === "complete") {
      try {
        sessionStorage.setItem("yarrow:world-loaded", "1");
      } catch {}
    }
    release();
  }

  function leave(result: "complete" | "timeout") {
    if (leaving || done) return;
    leaving = true;
    clearTimeout(warmTimer);
    clearTimeout(watchdog);
    if (!shown || reduced.matches) {
      finish(result);
      return;
    }
    html.dataset.trainEntryState = "leaving";
    exit = window.setTimeout(() => finish(result), 360);
  }

  function update({ loaded, total, stage }: JourneyProgress) {
    if (done || leaving) return;
    complete = loaded === total;
    const percent = Math.floor((100 * loaded) / total);
    entry.dataset.loaded = String(loaded);
    entry.dataset.total = String(total);
    if (entry.dataset.stage !== stage || complete)
      announcement.textContent = complete
        ? `已抵达 · ${city}`
        : `${labels[stage]} · ${city}`;
    entry.dataset.stage = stage;
    progress.value = percent;
    message.textContent = `${labels[stage]} · ${city} (${percent}%)`;
    entry.style.setProperty("--train-fraction", String(loaded / total));
    entry.style.setProperty("--train-distance", percent + "%");
  }
  update({ loaded: 0, total: 1, stage: "scenery" });
  signal.addEventListener("abort", () => finish("aborted"), { once: true });

  return {
    deadline,
    update,
    async ready() {
      if (complete && !done && !leaving) {
        clearTimeout(warmTimer);
        clearTimeout(watchdog);
        if (!hold) {
          const remaining = shown ? started + 650 - performance.now() : 0;
          if (remaining > 0)
            timer = window.setTimeout(() => leave("complete"), remaining);
          else leave("complete");
        }
      }
      await released;
    },
  };
}
