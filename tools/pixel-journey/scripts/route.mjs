import { readFileSync } from 'node:fs';

const base = JSON.parse(readFileSync(new URL('./reference/manifest.json', import.meta.url), 'utf8'));
const { virtualHeight, groundY, palette, themes, physics, dust, character } = base;

const layers = {
  far: { file: 'far.png', parallax: 0.2 },
  'far-lights': { file: 'far-lights.png', parallax: 0.2, nightOnly: true },
  mid: { file: 'mid.png', parallax: 0.5 },
  lights: { file: 'lights.png', parallax: 0.5, nightOnly: true },
  ground: { file: 'ground.png', parallax: 1 },
};

const layerFiles = Object.fromEntries(Object.entries(layers).map(([id, layer]) => [id, layer.file]));
const unlitLayers = (width) => ({ ...layerFiles, 'far-lights': '../../shared/far-lights-' + width + '.png' });
export const world = {
  version: 2, virtualHeight, groundY,
  seam: { horizonY: 114, terrainClearance: 24, buildingClearance: 32, blendDistance: 64, connectorWidth: 96 },
  camera: { anchor: base.cameraAnchor, minimumScale: base.minimumPixelScale, verticalCropBias: base.verticalCropBias },
  route: ['tokyo-east', 'tokyo-yokohama', 'kyoto', 'osaka'],
  layers, palette, themes, physics: { ...physics, airJumpRatio: 0.8, maxJumpRise: 55 }, dust,
  secretUrl: 'https://nohentai.com',
  character: { defaultId: 'yarrow', ids: ['yarrow'] },
  features: { collectibleDrops: true, landmarkSign: true },
  connectors: {
    rules: [
      { closing: true, from: 'waterfront', id: 'connector-bridge' },
      { closing: true, to: 'waterfront', id: 'connector-bridge' },
      { from: 'historic', id: 'connector-alley' },
      { to: 'historic', id: 'connector-alley' },
      { from: 'nature', id: 'connector-alley' },
      { to: 'nature', id: 'connector-alley' },
    ],
    fallback: 'connector-rail',
  },
  weather: {
    transition: 3, interval: [28, 48], initial: 'clear',
    profiles: {
      clear: { label: '晴朗', weight: 45, kind: 'clear' },
      sakura: { label: '樱吹雪', weight: 20, kind: 'petal', count: 55, speed: 18, drift: 23, sway: 8, colors: ['petal', 'blush', 'rose', 'white'] },
      rain: { label: '细雨', weight: 15, kind: 'rain', count: 86, speed: 151, drift: 151, sway: 0, opacity: 0.65, colors: ['ice', 'azure', 'paper'] },
      snow: { label: '轻雪', weight: 12, kind: 'snow', count: 83, speed: 15, drift: 6, sway: 9, colors: ['ice', 'paper', 'white'] },
      breeze: { label: '微风 / 萤火', weight: 8, kind: 'breeze', count: 36, speed: 8, drift: 14, sway: 6, colors: ['pale', 'mint', 'linen'], nightColors: ['gold', 'cream', 'amber'] },
    },
  },
  drops: { interval: [12, 20], maxActive: 2, lifetime: 35, fade: 2, feedback: 1.4, front: [38, 104] },
};

function segment(id, label, width, edgeLeft, edgeRight, reviewX, galleryHref, atmosphere) {
  return { id, label, width, groundY, edgeLeft, edgeRight, layers: layerFiles, reviewX, galleryHref, atmosphere };
}

export const segments = [
  { ...segment('tokyo-east', '日本 · 东京', 768, 'waterfront', 'urban', 315, '/gallery/Japan%20-%20Asakusa/'),
    layers: unlitLayers(768), npcSpawns: [
      { id: 'salaryman', x: 365, range: 28, speed: 11 },
      { id: 'akiba-maid', x: 684, range: 0, speed: 0 },
    ] },
  { ...segment('tokyo-yokohama', '日本 · 东京湾与横滨', 640, 'urban', 'waterfront', 219, undefined, { light: '#BBD9E3', dark: '#2F3F5D', strength: 0.20 }),
    npcSpawns: [{ id: 'harbor-visitor', x: 272, range: 28, speed: 10 }] },
  { ...segment('kyoto', '日本 · 京都', 896, 'historic', 'historic', 329, '/gallery/Japan%20-%20Kyoto/', { light: '#E3DBCC', dark: '#48445E', strength: 0.21 }),
    raisedPaving: [{ startX: 390, endX: 419, rise: 3 }],
    npcSpawns: [
      { id: 'kimono-woman', x: 361, range: 24, speed: 7 },
      { id: 'kimono-man', x: 410, range: 24, speed: 8 },
    ] },
  { ...segment('osaka', '日本 · 大阪', 768, 'urban', 'waterfront', 315, '/gallery/Japan%20-%20Osaka/', { light: '#DFD8DF', dark: '#443D61', strength: 0.17 }),
    npcSpawns: [{ id: 'osaka-local', x: 540, range: 19, speed: 10, pause: 1.4 }] },
];
export const connectors = [
  { id: 'connector-rail', label: '铁道踏切', width: 96, groundY, layers: unlitLayers(96) },
  { id: 'connector-alley', label: '石阶町屋', width: 96, groundY, layers: unlitLayers(96) },
  { id: 'connector-bridge', label: '海湾长桥', width: 96, groundY, layers: unlitLayers(96) },
];
export const yarrow = {
  id: 'yarrow', label: 'Yarrow', ...character, sprite: 'sheet.png',
  frameWidth: 64, frameHeight: 64, pixelDensity: 2,
  animations: { ...character.animations, crouch: { row: 4, frames: 2, fps: 3 } },
  umbrellaAnchor: { idle: [0, -35], walk: [1, -35], crouch: [2, -30], jump: [1, -36] },
};
export const umbrella = { sprite: 'umbrella.png', frameSize: 24, rain: 0, snow: 1 };

const npc = (id, label, extras = {}) => ({
  id, label, sprite: 'sheet.png', frameWidth: 64, frameHeight: 64, pixelDensity: 2, frames: 4, fps: 6, ...extras,
});
export const npcs = [
  npc('akiba-maid', '秋叶原女仆', { fps: 3, motion: 'wave' }),
  npc('salaryman', '提公文包的上班族'),
  npc('harbor-visitor', '港口水手服少女'),
  npc('kimono-woman', '和服女子', { lanternAnchor: [9, -9] }),
  npc('kimono-man', '和服男子', { lanternAnchor: [8, -9] }),
  npc('osaka-local', '大阪大哥', { crossingFlash: [2, -18] }),
];

export const candidates = [
  ['heroine-sailor', 'A 校园水手服'], ['heroine-traveler', 'B 贝雷帽摄影'],
  ['heroine-hoodie', 'C 元气机能风'], ['heroine-taisho', 'D 大正浪漫'],
].map(([id, label]) => ({ ...yarrow, id, label }));

export const items = {
  sprite: 'drops.png', frameWidth: 16, frameHeight: 16,
  items: [
    { id: 'omamori', label: '御守', col: 0 },
    { id: 'takeuma', label: '竹马', col: 1 },
    { id: 'takoyaki', label: '章鱼烧', col: 2 },
    { id: 'ochoko', label: '清酒杯', col: 3 },
    { id: 'goshuincho', label: '御朱印帐', col: 4 },
  ],
};
