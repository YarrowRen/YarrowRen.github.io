import type { Sound } from "./audio";

export type Theme = "light" | "dark";
export type WeatherMode =
  | "auto"
  | "clear"
  | "sakura"
  | "rain"
  | "snow"
  | "breeze"
  | (string & {});
export type Animation =
  | "idle"
  | "walk"
  | "run"
  | "jump_up"
  | "jump_fall"
  | "land"
  | "crouch";
export type LayerId = "far" | "far-lights" | "mid" | "lights" | "ground";

export interface Zone {
  id: string;
  label: string;
  galleryHref?: string;
}

export interface SegmentConfig extends Zone {
  width: number;
  groundY: number;
  layers: Record<LayerId, string>;
  edgeLeft?: string;
  edgeRight?: string;
  reviewX?: number;
  atmosphere?: Record<Theme, string> & { strength: number };
  npcSpawns?: NpcSpawn[];
  raisedPaving?: { startX: number; endX: number; rise: number }[];
}

export interface Clip {
  row: number;
  frames: number;
  fps: number;
  runFps?: number;
}

export interface CharacterConfig {
  id: string;
  label: string;
  sprite: string;
  frameWidth: number;
  frameHeight: number;
  pixelDensity?: 1 | 2;
  footOffsetY: number;
  animations: Record<"idle" | "walk" | "jump_up" | "jump_fall", Clip> &
    Partial<Record<"run" | "land" | "crouch", Clip>>;
  umbrellaAnchor?: Record<UmbrellaPose, [number, number]>;
}
export interface Character {
  art: HTMLImageElement;
  config: CharacterConfig;
}

export type UmbrellaPose = "idle" | "walk" | "crouch" | "jump";
export type Precipitation = "rain" | "snow";
export interface UmbrellaConfig extends Record<Precipitation, number> {
  sprite: string;
  frameSize: number;
}

export interface NpcConfig {
  id: string;
  label: string;
  sprite: string;
  frameWidth: number;
  frameHeight: number;
  pixelDensity?: 1 | 2;
  frames: number;
  fps: number;
  motion?: "wave";
  lanternAnchor?: [number, number];
  crossingFlash?: [number, number];
}
export interface NpcSpawn {
  id: string;
  x: number;
  range: number;
  speed: number;
  pause?: number;
}

export interface WeatherProfile {
  label: string;
  weight: number;
  kind: "clear" | "petal" | "rain" | "snow" | "breeze" | "stamp";
  count?: number;
  speed?: number;
  drift?: number;
  sway?: number;
  opacity?: number;
  colors?: string[];
  nightColors?: string[];
  stamps?: string[][];
}

export interface DropsConfig {
  interval: [number, number];
  maxActive: number;
  lifetime: number;
  fade: number;
  feedback: number;
  front: [number, number];
}
export interface Item {
  id: string;
  label: string;
  clue: string;
  icon: string;
}
export interface ItemManifest {
  renderSize: number;
  items: Item[];
}
export interface CollectedItem {
  id: string;
  label: string;
  collectedCount: number;
  totalCount: number;
}

interface ThemeArt {
  sky: [number, string][];
  stars?: {
    count: number;
    seed: number;
    maxY: number;
    crossEvery: number;
    colors: string[];
  };
  remap?: Record<string, string>;
}

export interface WorldManifest {
  version: number;
  virtualHeight: number;
  groundY: number;
  seam: {
    horizonY: number;
    terrainClearance: number;
    buildingClearance: number;
    blendDistance: number;
    connectorWidth: number;
  };
  camera: { anchor: number; minimumScale: number; verticalCropBias: number };
  route: string[];
  secretUrl?: string;
  layers: Record<
    LayerId,
    { file: string; parallax: number; nightOnly?: boolean }
  >;
  palette: Record<string, string>;
  themes: Record<Theme, ThemeArt>;
  physics: {
    walkSpeed: number;
    runSpeed: number;
    acceleration: number;
    friction: number;
    gravity: number;
    jumpVelocity: number;
    airJumpRatio: number;
    maxJumpRise: number;
    coyoteTime: number;
    jumpBuffer: number;
    jumpCutSpeed: number;
    autoStrollDelay: number;
    maxDelta: number;
  };
  dust: {
    count: number;
    lifetime: number;
    spread: number;
    speedX: number;
    speedY: number;
    drift: number;
    liftVariation: number;
    gravity: number;
    color: string;
  };
  character: {
    defaultId: string;
    ids?: string[];
    companion?: { id: string; gap: number; easing: number };
  };
  features: { collectibleDrops?: boolean; landmarkSign?: boolean };
  connectors: {
    rules: { id: string; from?: string; to?: string; closing?: boolean }[];
    fallback: string;
  };
  weather: {
    transition: number;
    interval: [number, number];
    initial: string;
    profiles: Record<string, WeatherProfile>;
  };
  drops: DropsConfig;
}

export interface JourneyProgress {
  loaded: number;
  total: number;
  stage: "scenery" | "travelers" | "encounters" | "arrival";
}

export interface PixelJourneyOptions {
  assetsBaseUrl: string;
  theme: Theme;
  weather?: WeatherMode;
  characterId?: string;
  reducedMotion?: boolean;
  keyboardOnTop?: boolean;
  signal?: AbortSignal;
  preload?: "all" | "arrival";
  preloadDeadline?: number;
  onProgress?: (progress: JourneyProgress) => void;
  panorama?: boolean;
  controls?: HTMLElement;
  initialZone?: string;
  collectedIds?: string[];
  onZoneChange?: (zone: Zone) => void;
  onLandmark?: (zone: Zone) => void;
  onWeatherChange?: (weather: string) => void;
  onCollect?: (item: CollectedItem) => void;
  onSound?: (sound: Sound) => void;
}

export interface JourneyBundle {
  world: WorldManifest;
  segments: Record<string, SegmentConfig>;
  connectors: Record<string, SegmentConfig>;
  characters: Record<string, CharacterConfig>;
  items: ItemManifest;
  umbrella: UmbrellaConfig;
  npcs: Record<string, NpcConfig>;
}
