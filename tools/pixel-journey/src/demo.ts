import './demo.css';
import { mountPixelJourney, type PixelJourneyController, type Theme } from '../../../src/lib/pixel-journey';

const host = document.querySelector<HTMLElement>('#journey')!;
const loading = document.querySelector<HTMLOutputElement>('#loading')!;
const page = document.documentElement;
const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-theme-choice]')];
const cities = document.querySelector<HTMLElement>('.destinations')!;
const select = document.querySelector<HTMLSelectElement>('#weather')!;
const drop = document.querySelector<HTMLButtonElement>('#drop')!;
const pause = document.querySelector<HTMLButtonElement>('#pause')!;

function exhibit(root: HTMLElement, label: string, src: string, width: number, height: number, zoom = 1) {
  const figure = document.createElement('figure');
  figure.className = 'asset';
  const caption = document.createElement('figcaption');
  const text = document.createElement('span');
  text.id = 'asset-' + exhibitCount++;
  text.textContent = label;
  const metadata = document.createElement('small');
  metadata.textContent = new URL(src).pathname.split('/').at(-1) + '  /  ' + width + '×' + height + (zoom > 1 ? '  /  ' + zoom + '×' : '');
  caption.append(text, metadata);
  const view = document.createElement('div');
  view.className = 'asset-view';
  view.tabIndex = 0;
  view.setAttribute('role', 'region');
  view.setAttribute('aria-labelledby', text.id);
  const img = new Image(width * zoom, height * zoom);
  img.alt = label;
  img.src = src;
  if (zoom > 1) img.dataset.align = 'start';
  view.append(img);
  figure.append(caption, view);
  root.append(figure);
  return { figure, img };
}
let exhibitCount = 0;

function showAssets(catalog: PixelJourneyController['catalog']) {
  const root = document.querySelector<HTMLElement>('.assets')!;
  const { src, width, height } = catalog.yarrow;
  exhibit(root, '主角精灵图集', src, width, height, 6);
  if (catalog.items) {
    const { src, width, height, config } = catalog.items;
    const { figure, img } = exhibit(root, '日式彩蛋图集', src, width, height, 6);
    img.id = 'drops-sheet';
    const names = document.createElement('p');
    names.className = 'collection-names';
    names.textContent = config.items.map(({ label }) => label).join(' · ');
    figure.append(names);
  }
  const names: Record<string, string> = { far: '远景', 'far-lights': '远景夜灯', mid: '中景', lights: '星夜灯光', ground: '前景' };
  const used = new Set<string>();
  for (const { config, layers, connector } of catalog.pieces) {
    if (used.has(config.id)) continue;
    used.add(config.id);
    const details = document.createElement('details');
    const title = document.createElement('summary');
    title.textContent = config.label + (connector ? '连接片' : '') + ' · ' + config.width + 'px';
    const list = document.createElement('div');
    list.className = 'layer-list';
    for (const [id, path] of Object.entries(layers)) {
      exhibit(list, names[id], path, config.width, 160);
    }
    details.append(title, list);
    root.append(details);
  }
}

async function run() {
  const assetsBaseUrl = new URL(import.meta.env.BASE_URL + 'assets/', document.baseURI).href;
  const controller = await mountPixelJourney(host, {
    assetsBaseUrl, theme: 'light', weather: 'auto', keyboardOnTop: true, preload: 'all',
    onZoneChange(zone) {
      for (const button of cities.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button.dataset.city === zone.id));
    },
    onLandmark(zone) { host.dispatchEvent(new CustomEvent('landmark', { detail: zone, bubbles: true })); },
  });
  loading.remove();

  for (const { id, label } of controller.catalog.zones) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.city = id;
    button.textContent = label.replace('日本 · ', '');
    button.setAttribute('aria-pressed', String(id === controller.inspect().zone?.id));
    button.addEventListener('click', () => {
      controller.jumpTo(id);
      host.querySelector('canvas')!.focus({ preventScroll: true });
    });
    cities.append(button);
  }
  for (const { id, label } of controller.catalog.weather) select.add(new Option(label, id));
  select.disabled = false;
  select.addEventListener('change', () => controller.setWeather(select.value));
  drop.disabled = !controller.catalog.items;
  drop.addEventListener('click', () => {
    controller.dropOnce();
    host.querySelector('canvas')!.focus({ preventScroll: true });
  });
  pause.disabled = false;
  pause.addEventListener('click', () => {
    if (controller.inspect().paused) controller.resume();
    else controller.pause();
    pause.textContent = controller.inspect().paused ? '继续' : '暂停';
  });
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const theme = button.dataset.themeChoice as Theme;
      controller.setTheme(theme);
      page.dataset.theme = theme;
      document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content =
        getComputedStyle(page).getPropertyValue('--paper').trim();
      for (const sibling of buttons) sibling.setAttribute('aria-pressed', String(sibling === button));
    });
  }
  showAssets(controller.catalog);

  if (new URLSearchParams(location.search).has('review')) {
    Object.defineProperty(window, '__journey', { value: controller });
  }
}

void run().catch(() => {
  loading.textContent = '像素资产加载失败，请刷新重试。';
});
