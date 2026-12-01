// One controller per document, one optional request per Astro page visit.
let pageKey;
let cancel = () => {};
let sequence = 0;
function onPageLoad() {
  const key = location.pathname + location.search;
  if (key === pageKey) return;
  pageKey = key;
  cancel();
  const wrapper = document.getElementById('busuanzi-stats');
  const footer = wrapper?.closest('footer');
  if (!wrapper || !footer) return;
  wrapper.style.display = 'none';
  const activation = new AbortController();
  let script, timeout, callbackName, finished = false;
  function finish(data) {
    if (finished) return;
    finished = true;
    activation.abort();
    observer.disconnect();
    clearTimeout(timeout);
    script?.remove();
    if (callbackName) {
      // A response already in transit may execute after removing its script.
      window[callbackName] = () => {};
      setTimeout(() => delete window[callbackName], 30000);
    }
    if (!wrapper.isConnected || key !== pageKey) return;
    if (!data || !['site_pv', 'site_uv'].every(name =>
      Number.isSafeInteger(data[name]) && data[name] >= 0)) return;
    for (const name of ['site_pv', 'site_uv']) {
      const value = document.getElementById(`busuanzi_value_${name}`);
      if (value) value.textContent = data[name].toLocaleString();
    }
    wrapper.style.display = '';
  }
  function requestStatistics() {
    activation.abort();
    observer.disconnect();
    if (finished || callbackName) return;
    callbackName = `YarrowBusuanzi_${Date.now()}_${++sequence}`;
    window[callbackName] = finish;
    script = document.createElement('script');
    script.async = true;
    script.fetchPriority = 'low';
    script.referrerPolicy = 'no-referrer-when-downgrade';
    script.src = `https://busuanzi.ibruce.info/busuanzi?jsonpCallback=${callbackName}`;
    script.onerror = () => finish();
    timeout = setTimeout(() => finish(), 4000);
    document.head.append(script);
  }
  // Ignore the initial observation. A short page can already be inside the
  // look-ahead margin on first paint, before the reader engages with it.
  let observing = false;
  const observer = new IntersectionObserver(entries => {
    if (observing && entries.some(entry => entry.isIntersecting)) requestStatistics();
    observing = true;
  }, { rootMargin: '200px' });
  observer.observe(footer);
  for (const event of ['pointerdown', 'keydown', 'scroll']) {
    window.addEventListener(event, requestStatistics, {
      capture: true, passive: true, signal: activation.signal,
    });
  }
  cancel = () => finish();
}
document.addEventListener('astro:page-load', onPageLoad);
document.addEventListener('astro:before-swap', () => {
  cancel();
  pageKey = undefined;
});
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', onPageLoad, { once: true });
} else onPageLoad();
