import type { JourneyProgress } from "./types";

const stages = ["scenery", "travelers", "encounters", "arrival"] as const;
type Stage = JourneyProgress["stage"];

export function trackArrival(
  counts: Record<Stage, number>,
  signal: AbortSignal,
  notify?: (progress: JourneyProgress) => void
) {
  const total = stages.reduce((sum, stage) => sum + counts[stage], 0);
  let loaded = 0;
  let finished = false;
  const emit = () => {
    if (finished || signal.aborted) return;
    notify?.({
      loaded,
      total,
      stage: stages.find(stage => counts[stage] > 0) ?? "arrival",
    });
  };
  emit();
  function settle(stage: Stage, success: boolean) {
    counts[stage]--;
    if (success) loaded++;
    emit();
  }
  return {
    track<T>(stage: Stage, job: Promise<T>) {
      return job.then(
        value => {
          settle(stage, true);
          return value;
        },
        error => {
          settle(stage, false);
          throw error;
        }
      );
    },
    assetsReady: () => loaded === total - 1,
    painted() {
      settle("arrival", true);
      finished = true;
    },
  };
}

export async function untilArrivalDeadline(
  ready: Promise<boolean>,
  deadline: number,
  signal: AbortSignal
) {
  let stop!: () => void;
  const timeout = new Promise<boolean>(resolve => {
    stop = () => resolve(false);
  });
  const timer = window.setTimeout(
    stop,
    Math.max(0, deadline - performance.now())
  );
  signal.addEventListener("abort", stop, { once: true });
  try {
    return await Promise.race([ready, timeout]);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", stop);
  }
}

export async function loadArrivalFont() {
  const face = '12px "Fusion Pixel UI"';
  const fonts = await document.fonts.load(face, "YARROW.REN");
  await document.fonts.ready;
  if (!fonts.length || !fonts.every(font => font.status === "loaded"))
    throw new Error("旅途像素字体未就绪");
}
