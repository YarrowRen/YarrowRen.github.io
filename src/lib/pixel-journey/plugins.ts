import type { View } from "./scene";
import type { CollectedItem, Zone } from "./types";

export interface PluginState {
  travelX: number;
  x: number;
  y: number;
  facing: number;
  grounded: boolean;
  frameWidth: number;
  frameHeight: number;
  groundY: number;
  viewWidth: number;
  anchor: number;
  reduced: boolean;
}
type PluginEvents = {
  tick: { dt: number; player: PluginState };
  draw: View;
  playerMove: PluginState;
  playerJump: PluginState & { airJump: boolean };
  playerLand: PluginState;
  zoneChange: Zone;
  collect: CollectedItem;
  teleport: PluginState;
};

export class PluginBus {
  private callbacks = new Map<
    keyof PluginEvents,
    Set<(event: unknown) => void>
  >();

  on<K extends keyof PluginEvents>(
    type: K,
    callback: (event: PluginEvents[K]) => void
  ) {
    const set = this.callbacks.get(type) ?? new Set();
    const listener = (event: unknown) => callback(event as PluginEvents[K]);
    set.add(listener);
    this.callbacks.set(type, set);
    return () => {
      set.delete(listener);
    };
  }

  emit<K extends keyof PluginEvents>(type: K, event: PluginEvents[K]) {
    this.callbacks.get(type)?.forEach(callback => callback(event));
  }

  clear() {
    for (const set of this.callbacks.values()) set.clear();
    this.callbacks.clear();
  }
}

export interface PluginContext {
  events: PluginBus;
  root: HTMLElement;
  assetsBase: URL;
  state(): PluginState;
  floorAt(x: number): number;
}
export interface PixelJourneyPlugin {
  setup(context: PluginContext): void | (() => void);
}

export function landmarkSign(
  element: HTMLAnchorElement,
  onLandmark?: (zone: Zone) => void
): PixelJourneyPlugin {
  return {
    setup({ events }) {
      let current: Zone | undefined;
      const unsubscribe = events.on("zoneChange", zone => {
        current = zone;
        if (zone.galleryHref) element.href = zone.galleryHref;
        else element.removeAttribute("href");
      });
      function activate(event: MouseEvent) {
        if (!current?.galleryHref || !onLandmark) return;
        event.preventDefault();
        onLandmark(current);
      }
      element.addEventListener("click", activate);
      return () => {
        unsubscribe();
        element.removeEventListener("click", activate);
        element.removeAttribute("href");
      };
    },
  };
}
