// Load the character once, and preserve it across Astro page transitions.
const mount = document.getElementById('blog-avatar');
if (mount && !mount.dataset.loading) {
  mount.dataset.loading = 'true';
  const key = 'blog-avatar-collapsed';
  const remember = visible => {
    try { sessionStorage.setItem(key, visible ? '0' : '1'); } catch {}
  };
  let collapsed = false;
  try { collapsed = sessionStorage.getItem(key) === '1'; } catch {}
  const compact = matchMedia('(max-width: 600px)').matches;
  const saveData = navigator.connection?.saveData;
  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.setAttribute('aria-label', '展开看板娘');
  launcher.title = '展开看板娘';
  launcher.style.cssText = 'position:fixed;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:9999;width:44px;height:44px;border:1px solid #bfd1c5;border-radius:14px;background:#fffefa;color:#364b43;display:grid;place-items:center;cursor:pointer;box-shadow:0 3px 12px #26382c15';
  launcher.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M8 9h.01M16 9h.01" stroke-linecap="round"/></svg>';
  let starting = false;
  const start = async () => {
    if (starting) return;
    starting = true;
    launcher.disabled = true;
    launcher.setAttribute('aria-label', '看板娘加载中');
    mount.dataset.state = 'loading';
    try {
      const { init } = await import('./widget.js?v=20261101-greetings');
      const avatar = await init({ position: 'bottom-right', onVisibilityChange: remember });
      const currentMount = document.getElementById('blog-avatar');
      if (currentMount) {
        currentMount.append(avatar.element);
        currentMount.dataset.state = 'ready';
        remember(true);
      } else avatar.destroy();
      launcher.remove();
    } catch (error) {
      starting = false;
      launcher.disabled = false;
      launcher.setAttribute('aria-label', '加载失败，点击重试');
      mount.append(launcher);
      mount.dataset.state = 'error';
      // eslint-disable-next-line no-console -- Report the reason for the available retry.
      console.warn('看板娘暂时无法加载', error);
    }
  };
  launcher.addEventListener('click', start);
  if (compact || collapsed || saveData) {
    mount.dataset.state = 'deferred';
    mount.append(launcher);
  } else {
    const schedule = () => {
      if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 2500 });
      else setTimeout(start, 1000);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule, { once: true });
    else schedule();
  }
}
