import { readImage, recolor } from "./assets";
import type { Theme, WorldManifest } from "./types";

export class LivingArt {
  private images = new Map<
    string,
    { light: HTMLImageElement; dark?: HTMLCanvasElement }
  >();
  private pending = new Set<string>();

  constructor(
    private root: URL,
    private manifest: WorldManifest,
    private signal: AbortSignal,
    private onError: (error: unknown) => void
  ) {}

  url(path: string) {
    return new URL("../" + path, this.root).href;
  }

  get(path: string, theme: Theme) {
    const art = this.images.get(path);
    if (!art) {
      if (!this.pending.has(path) && !this.signal.aborted) {
        this.pending.add(path);
        void readImage(this.url(path + ".png"), this.signal)
          .then(light => {
            this.images.set(path, { light });
          })
          .catch(error => {
            if (!this.signal.aborted) this.onError(error);
          });
      }
      return;
    }
    if (theme === "dark") {
      const remap = this.manifest.themes.dark.remap;
      if (remap) art.dark ??= recolor(art.light, this.manifest.palette, remap);
      return art.dark ?? art.light;
    }
    return art.light;
  }
}
