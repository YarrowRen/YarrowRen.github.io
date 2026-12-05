import { assetDirectory, readImage, recolor, wrap } from "./assets";
import type { View } from "./scene";
import type { NpcConfig, Theme } from "./types";
import type { Piece, WorldAssembler } from "./world";

interface NpcArt {
  image: HTMLImageElement;
  night?: HTMLCanvasElement;
  config: NpcConfig;
}

export class StreetLife {
  private atlas = new Map<string, NpcArt>();
  private pending = new Map<string, Promise<void>>();
  private elapsed = 0;
  private holding?: { id: string; at: number };
  private constancy = new Map<string, number>();

  hold(id?: string) {
    if (this.holding?.id === id) return;
    if (this.holding) {
      const { id: previous, at } = this.holding;
      this.constancy.set(previous, (this.constancy.get(previous) ?? 0) + this.elapsed - at);
    }
    this.holding = id ? { id, at: this.elapsed } : undefined;
  }
  private previousPlayerX?: number;
  visible: { id: string; lantern: boolean; y: number; x: number; flash: boolean }[] = [];

  constructor(
    private world: WorldAssembler,
    private base: URL,
    private configs: Record<string, NpcConfig>,
    private signal: AbortSignal
  ) {}

  async load({ config }: Piece) {
    await Promise.all(
      (config.npcSpawns ?? []).map(({ id }) => this.preloadNpc(id))
    );
  }

  preloadNpc(id: string) {
    const existing = this.pending.get(id);
    if (existing) return existing;
    const load = this.loadNpc(id).catch(error => {
      this.pending.delete(id);
      throw error;
    });
    this.pending.set(id, load);
    return load;
  }

  private async loadNpc(id: string) {
    const config = this.configs[id];
    if (!config) throw new Error("未知街景人物 " + id);
    const source = new URL(
      config.sprite,
      assetDirectory(this.base, "npcs", id)
    );
    const image = await readImage(source, this.signal);
    if (
      image.naturalWidth !== config.frameWidth * config.frames ||
      image.naturalHeight !== config.frameHeight
    )
      throw new Error("街景图集尺寸不符 " + id);
    this.atlas.set(id, { image, config });
  }

  step(dt: number, reduced: boolean) {
    if (!reduced) this.elapsed += dt;
  }

  draw(view: View, theme: Theme, player: { travelX: number; y: number; grounded: boolean }) {
    this.visible = [];
    const previousX = this.previousPlayerX ?? player.travelX;
    this.previousPlayerX = player.travelX;
    const delta = player.travelX - previousX;
    const { ctx, cameraX, width, reduced } = view;
    const { palette, themes } = this.world.manifest;
    for (const { config, start } of this.world.segments) {
      for (const spawn of config.npcSpawns ?? []) {
        const npc = this.atlas.get(spawn.id);
        if (!npc) continue;
        const held = this.holding?.id === spawn.id;
        const time = reduced ? 0 : (held ? this.holding!.at : this.elapsed) - (this.constancy.get(spawn.id) ?? 0);
        const moving = !reduced && spawn.speed > 0 && spawn.range > 0;
        const legTime = moving ? (2 * spawn.range) / spawn.speed : 0;
        const halfCycle = legTime + (spawn.pause ?? 0);
        const phase = moving ? (time + legTime / 2) % (2 * halfCycle) : 0;
        const facing = phase < halfCycle || !moving ? 1 : -1;
        const progress = moving
          ? Math.min(1, (phase % halfCycle) / legTime)
          : 0.5;
        const local = spawn.x + facing * (progress * 2 - 1) * spawn.range;
        const worldX = start + local;
        let screen = wrap(worldX - cameraX + 24, this.world.width) - 24;
        while (screen < width + 24) {
          const y = this.world.floorAt(worldX) - 3;
          const {
            frameWidth,
            frameHeight,
            pixelDensity = 1,
            fps,
            frames,
            lanternAnchor,
            crossingFlash,
            motion,
          } = npc.config;
          const period = this.world.width;
          const gap = wrap(worldX - player.travelX + period / 2, period) - period / 2;
          const previousGap = gap + delta;
          const flash = !!crossingFlash && !reduced && !player.grounded &&
            player.y <= y - 28 && Math.abs(delta) < 12 &&
            ((previousGap >= 0 && gap < 0) || (previousGap <= 0 && gap > 0));
          const spriteWidth = frameWidth / pixelDensity;
          const spriteHeight = frameHeight / pixelDensity;
          const animate =
            !reduced && !held && (motion === "wave" || (moving && progress < 1));
          const frame = animate ? Math.floor(time * fps) % frames : 0;
          if (theme === "dark" && !npc.night && themes.dark.remap)
            npc.night = recolor(npc.image, palette, themes.dark.remap);
          ctx.save();
          ctx.translate(Math.round(screen), y);
          ctx.scale(held ? (gap > 0 ? -1 : 1) : facing, 1);
          ctx.drawImage(
            theme === "dark" ? (npc.night ?? npc.image) : npc.image,
            frame * frameWidth,
            0,
            frameWidth,
            frameHeight,
            -Math.floor(spriteWidth / 2),
            -spriteHeight,
            spriteWidth,
            spriteHeight
          );
          if (flash && crossingFlash) {
            const [x, top] = crossingFlash;
            ctx.fillStyle = palette.white;
            ctx.fillRect(x, top, 1, 1);
            ctx.fillRect(x + 1, top - 1, 1, 1);
          }
          if (theme === "dark" && lanternAnchor) {
            const [x, top] = lanternAnchor;
            ctx.fillStyle = palette.ochre;
            ctx.fillRect(x + 1, top - 2, 1, 2);
            ctx.fillStyle = palette.amber;
            ctx.fillRect(x, top + 1, 4, 3);
            ctx.fillStyle = palette.gold;
            ctx.fillRect(x + 1, top, 2, 5);
            ctx.fillStyle = palette.cream;
            ctx.fillRect(x + 1, top + 1, 2, 2);
          }
          ctx.restore();
          this.visible.push({
            id: spawn.id,
            lantern: theme === "dark" && !!lanternAnchor,
            y,
            x: worldX,
            flash,
          });
          screen += this.world.width;
        }
      }
    }
  }
}
