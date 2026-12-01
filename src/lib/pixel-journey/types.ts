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
  | "land";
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
  footOffsetY: number;
  animations: Record<Exclude<Animation, "run" | "land">, Clip> &
    Partial<Record<"run" | "land", Clip>>;
}
export interface Character {
  art: HTMLImageElement;
  config: CharacterConfig;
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
  col: number;
  row?: number;
}
export interface ItemManifest {
  sprite: string;
  frameWidth: number;
  frameHeight: number;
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

export interface PixelJourneyOptions {
  assetsBaseUrl: string;
  theme: Theme;
  weather?: WeatherMode;
  characterId?: string;
  reducedMotion?: boolean;
  keyboardOnTop?: boolean;
  signal?: AbortSignal;
  preload?: "all";
  onZoneChange?: (zone: Zone) => void;
  onLandmark?: (zone: Zone) => void;
  onCollect?: (item: CollectedItem) => void;
}

export interface JourneyBundle {
  world: WorldManifest;
  segments: Record<string, SegmentConfig>;
  connectors: Record<string, SegmentConfig>;
  characters: Record<string, CharacterConfig>;
  items: ItemManifest;
}
