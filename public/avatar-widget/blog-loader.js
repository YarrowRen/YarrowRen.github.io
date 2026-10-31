// The persistent mount keeps one model alive across Astro page transitions.
const mount = document.getElementById('blog-avatar');
if (mount && !mount.dataset.loading) {
  mount.dataset.loading = 'true';
  const start = async () => {
    try {
      const { init } = await import('./widget.js');
      const avatar = await init({ position: 'bottom-right' });
      // Resolve again if a page transition happened while the model loaded.
      const currentMount = document.getElementById('blog-avatar');
      if (currentMount) currentMount.append(avatar.element);
      else avatar.destroy();
    } catch (error) {
      delete mount.dataset.loading;
      console.warn('看板娘暂时无法加载', error);
    }
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 1800 });
  else window.setTimeout(start, 500);
}
