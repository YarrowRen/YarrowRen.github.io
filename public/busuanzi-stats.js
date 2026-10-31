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
  if (!wrapper) return;
  wrapper.style.display = 'none';
  let script, timeout, callbackName, finished = false;
  function finish(data) {
    if (finished) return;
    finished = true;
    clearTimeout(delay);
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
  // Start after the first rendering opportunity, without waiting for window.load.
  const delay = setTimeout(() => {
    callbackName = `YarrowBusuanzi_${Date.now()}_${++sequence}`;
    window[callbackName] = finish;
    script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer-when-downgrade';
    script.src = `https://busuanzi.ibruce.info/busuanzi?jsonpCallback=${callbackName}`;
    script.onerror = () => finish();
    timeout = setTimeout(() => finish(), 4000);
    document.head.append(script);
  }, 1800);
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
