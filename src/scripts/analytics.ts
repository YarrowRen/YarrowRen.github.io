const analytics = new AbortController();
const { signal } = analytics;
let timeout = 0;
let idle = 0;

function startAnalytics() {
  analytics.abort();
  clearTimeout(timeout);
  if (idle) window.cancelIdleCallback(idle);
  if (document.getElementById("yarrow-ga4")) return;

  const script = document.createElement("script");
  script.id = "yarrow-ga4";
  script.async = true;
  script.fetchPriority = "low";
  script.src = "https://www.googletagmanager.com/gtag/js?id=G-YZZS8PX2DQ";
  document.head.append(script);
}

function scheduleAnalytics() {
  timeout = window.setTimeout(() => {
    if (typeof window.requestIdleCallback === "function")
      idle = window.requestIdleCallback(startAnalytics, { timeout: 1000 });
    else startAnalytics();
  }, 3500);
}

for (const event of ["pointerdown", "keydown", "scroll"]) {
  window.addEventListener(event, startAnalytics, {
    capture: true,
    passive: true,
    signal,
  });
}
if (document.readyState === "complete") scheduleAnalytics();
else window.addEventListener("load", scheduleAnalytics, { once: true, signal });
