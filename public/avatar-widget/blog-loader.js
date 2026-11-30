// Load the character once, and preserve it across Astro page transitions.
const mount = document.getElementById('blog-avatar');
if (mount && !mount.dataset.loading) {
  mount.dataset.loading = 'true';
  const key = 'blog-avatar-collapsed';
  const remember = visible => {
    mount.dataset.visibility = visible ? 'open' : 'closed';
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
  launcher.className = 'companion-launcher';
  launcher.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15V9a6 6 0 0 1 12 0v6m-9-5h.2m5.6 0h.2m-4.5 3c1 1 2 1 3 0M12 18l-5-2v5l5-2 5 2v-5l-5 2Z"/></svg>';
  let starting = false;
  let avatar;
  const start = async () => {
    if (starting || avatar) return;
    starting = true;
    launcher.disabled = true;
    launcher.setAttribute('aria-label', '看板娘加载中');
    mount.dataset.state = 'loading';
    try {
      const { init } = await import('./widget.js?v=20261101-greetings');
      avatar = await init({ position: 'bottom-right', onVisibilityChange: remember });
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
  function toggleCompanion() {
    if (!avatar) {
      void start();
      return;
    }
    const control = mount.dataset.visibility === 'closed' ? '.reopen' : '[data-close]';
    avatar.element.shadowRoot?.querySelector(control)?.click();
  }
  // The mount persists across Astro navigations, so this bridge is bound once.
  document.addEventListener('yarrow:toggle-companion', toggleCompanion);
  document.addEventListener('click', event => {
    if (event.target.closest?.('[data-companion-toggle]')) toggleCompanion();
  });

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
