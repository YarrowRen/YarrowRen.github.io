import { clamp } from "./assets";
import type { Sound } from "./audio";
import { Conversations } from "./dialogue";
import { LivingArt } from "./living-art";
import data from "./living-data.json";
import { LivingUI, type ActionTarget } from "./living-ui";
import { drawFortune } from "./omikuji";
import type { Player } from "./player";
import {
  busWidth,
  drawBus,
  drawProp,
  propIds,
  signedGap,
  type CityId,
  type Livery,
  type PropId,
  type StreetProp,
} from "./props";
import type { View } from "./scene";
import { SkyEvents } from "./sky-events";
import type { StreetLife } from "./street-life";
import type { Theme } from "./types";
import type { WeatherSystem } from "./weather";
import type { WorldAssembler } from "./world";

type Slot = Pick<StreetProp, "city" | "localX" | "x">;
type Target = ActionTarget & ({ prop: StreetProp } | { npc: string });
const minimumGap = 260;

export class WorldDirector {
  readonly sky: SkyEvents;
  private readonly art: LivingArt;
  private readonly ui: LivingUI;
  private readonly vocabulary = new Conversations();
  private readonly slots: Slot[];
  private readonly props: StreetProp[];
  private target?: Target;
  private shown?: StreetProp;
  private elapsed = 0;
  private boostUntil = 0;
  private dismissBusNotice?: () => void;
  private fortuneAt?: number;
  private bus?: {
    x: number;
    from: number;
    direction: number;
    livery: Livery;
    at: number;
  };
  private drink?: {
    x: number;
    side: number;
    at: number;
    label: string;
    color: string;
  };
  private lastRotation = 0;
  private theme: Theme = "light";
  private reduced = false;

  constructor(
    private world: WorldAssembler,
    private player: Player,
    private street: StreetLife,
    private weather: WeatherSystem,
    base: URL,
    root: HTMLElement,
    signal: AbortSignal,
    report: (error: unknown) => void,
    private sound: (sound: Sound) => void,
    private complete: () => boolean,
    private wake: () => void,
    private random = Math.random
  ) {
    this.art = new LivingArt(base, world.manifest, signal, report);
    this.sky = new SkyEvents(this.art, random);
    this.ui = new LivingUI(
      root,
      signal,
      () => this.activate(),
      () => {
        this.street.hold();
        this.wake();
      }
    );
    this.slots = world.segments.flatMap(({ config, start }) => {
      const city = config.id as CityId;
      return ((data.slots[city] ?? []) as { x: number; obstruction?: string }[])
        .filter(slot => !slot.obstruction)
        .map(({ x }) => ({ city, localX: x, x: start + x }));
    });
    this.props = this.layout();
    window.addEventListener(
      "keydown",
      event => {
        if (
          event.defaultPrevented ||
          event.repeat ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          !["KeyE", "Enter"].includes(event.code) ||
          !this.target ||
          (event.target instanceof HTMLElement &&
            (event.target.isContentEditable ||
              event.target.closest(
                "input, textarea, select, button, a[href], summary, dialog"
              )))
        )
          return;
        if (this.activate()) event.preventDefault();
      },
      { signal }
    );
  }

  private gap(x: number, center: number) {
    return signedGap(x, center, this.world.width);
  }

  private weight(city: CityId, id: PropId) {
    const weights = city === "kyoto" ? data.weights.kyoto : data.weights.urban;
    return weights[propIds.indexOf(id)];
  }

  private choose<T>(options: { value: T; weight: number }[]): T {
    let roll =
      this.random() * options.reduce((sum, option) => sum + option.weight, 0);
    return (
      options.find(option => (roll -= option.weight) < 0) ?? options.at(-1)!
    ).value;
  }

  private assignKinds(slots: Slot[]) {
    const assignments: { value: PropId[]; weight: number }[] = [];
    const visit = (kinds: PropId[], weight: number) => {
      const index = kinds.length;
      if (index === slots.length) {
        if (new Set(kinds).size === propIds.length)
          assignments.push({ value: kinds, weight });
        return;
      }
      const { city } = slots[index];
      for (const id of propIds) {
        if (
          id === kinds.at(-1) ||
          (index === slots.length - 1 && id === kinds[0]) ||
          kinds.some((other, i) => id === other && slots[i].city === city)
        )
          continue;
        visit([...kinds, id], weight * this.weight(city, id));
      }
    };
    visit([], 1);
    return this.choose(assignments);
  }

  private layout() {
    const layouts: { slots: Slot[]; closest: number }[] = [];
    const walk = (subset: Slot[], start: number) => {
      if (subset.length === 5) {
        if (new Set(subset.map(slot => slot.city)).size !== 4) return;
        const closest = Math.min(
          ...subset.flatMap((slot, i) =>
            subset
              .slice(i + 1)
              .map(other => Math.abs(this.gap(slot.x, other.x)))
          )
        );
        layouts.push({ slots: subset, closest });
        return;
      }
      for (let i = start; i < this.slots.length; i++) {
        const slot = this.slots[i];
        if (
          subset.some(
            other => Math.abs(this.gap(slot.x, other.x)) < minimumGap
          ) ||
          subset.filter(other => other.city === slot.city).length >= 2
        )
          continue;
        walk([...subset, slot], i + 1);
      }
    };
    walk([], 0);
    const best = Math.max(...layouts.map(layout => layout.closest));
    const wide = layouts.filter(layout => layout.closest >= best - 40);
    const slots = wide[Math.floor(this.random() * wide.length)].slots.sort(
      (a, b) => a.x - b.x
    );
    const kinds = this.assignKinds(slots);
    return slots.map((slot, i) => ({ ...slot, id: kinds[i], added: 0 }));
  }

  private replacement(prop: StreetProp, slot: Slot) {
    const ordered = this.props
      .filter(other => other !== prop)
      .sort((a, b) => a.x - b.x);
    const next = ordered.findIndex(other => other.x > slot.x);
    const index = next < 0 ? 0 : next;
    const right = ordered[index];
    const left = ordered[(index + ordered.length - 1) % ordered.length];
    const neighbors = propIds.filter(id => id !== left.id && id !== right.id);
    const strict = neighbors.filter(
      id =>
        id !== prop.id &&
        !ordered.some(other => other.city === slot.city && other.id === id)
    );
    // A city's slots are contiguous on the ring, so the fallback still excludes its neighbor.
    const candidates = (strict.length ? strict : neighbors).map(id => ({
      value: id,
      count: ordered.filter(other => other.id === id).length,
      weight: this.weight(slot.city, id),
    }));
    const fewest = Math.min(...candidates.map(candidate => candidate.count));
    return this.choose(
      candidates.filter(candidate => candidate.count === fewest)
    );
  }

  avoids(x: number, radius: number) {
    return this.props.some(prop => Math.abs(this.gap(prop.x, x)) <= radius);
  }

  private recycle(view: View) {
    if (this.elapsed - this.lastRotation < 2) return;
    this.lastRotation = this.elapsed;
    const distant = (x: number) =>
      Math.abs(this.gap(x, this.player.travelX)) > view.width * 1.5;
    for (const prop of this.props) {
      if (
        !(prop.fired !== undefined || this.elapsed - prop.added > 90) ||
        !distant(prop.x) ||
        prop === this.shown ||
        (prop.fired !== undefined &&
          this.elapsed - prop.fired < data.props[prop.id].cooldown)
      )
        continue;
      const options = this.slots.filter(
        slot =>
          slot.city === prop.city &&
          distant(slot.x) &&
          this.props.every(
            other =>
              other === prop ||
              Math.abs(this.gap(slot.x, other.x)) >= minimumGap
          )
      );
      const slot = options[Math.floor(this.random() * options.length)];
      if (slot)
        Object.assign(prop, {
          ...slot,
          id: this.replacement(prop, slot),
          added: this.elapsed,
          fired: undefined,
        });
    }
  }

  step(dt: number, view: View, theme: Theme) {
    this.elapsed += dt;
    this.theme = theme;
    this.reduced = view.reduced;
    this.recycle(view);
    this.sky.step(dt, view, theme);
    if (this.fortuneAt !== undefined && this.elapsed >= this.fortuneAt) {
      this.fortuneAt = undefined;
      this.ui.fortune(drawFortune(this.random));
    }
    if (this.bus && this.elapsed >= this.bus.at) {
      this.dismissBusNotice?.();
      this.dismissBusNotice = undefined;
      const age = this.elapsed - this.bus.at;
      this.bus.x = this.bus.from + this.bus.direction * age * 104;
      if (this.bus.x < -busWidth - 2 || this.bus.x > view.width + busWidth + 2)
        this.bus = undefined;
    }
    const drink = this.drink;
    if (
      drink &&
      (this.elapsed - drink.at > 1.8 ||
        (this.elapsed - drink.at > 0.64 &&
          Math.abs(this.gap(drink.x, this.player.travelX)) < 13))
    ) {
      this.drink = undefined;
      this.boostUntil = this.elapsed + 10;
      this.ui.announce(drink.label + "入袋 · 轻快散步");
    }
  }

  get multiplier() {
    return this.elapsed < this.boostUntil ? 1.16 : 1;
  }

  drawProps(view: View, theme: Theme) {
    const center = view.cameraX + view.width / 2;
    const nearest = this.props.reduce<StreetProp | undefined>(
      (first, slot) =>
        !first ||
        Math.abs(this.gap(slot.x, center)) < Math.abs(this.gap(first.x, center))
          ? slot
          : first,
      undefined
    );
    this.shown = undefined;
    if (nearest) {
      const screen = this.gap(nearest.x, center) + view.width / 2;
      const {
        size: [width],
      } = data.props[nearest.id];
      if (screen + width / 2 > 0 && screen - width / 2 < view.width) {
        const nextGap = Math.min(
          ...this.props
            .filter(other => other !== nearest)
            .map(other => Math.abs(this.gap(nearest.x, other.x)))
        );
        const limit = nextGap / 2;
        const opacity =
          view.width / 2 + 24 < limit
            ? 1
            : clamp((limit - Math.abs(this.gap(nearest.x, center))) / 14, 0, 1);
        if (opacity > 0) {
          this.shown = nearest;
          drawProp(
            view,
            this.art,
            nearest,
            screen,
            Math.round(this.world.floorAt(nearest.x) - 4),
            this.elapsed,
            theme,
            opacity
          );
        }
      }
    }
    if (this.drink) {
      const { x, at, color, side } = this.drink;
      const age = this.elapsed - at;
      const y = Math.round(
        this.world.floorAt(x) -
          1 -
          Math.abs(Math.sin(age * 10)) * Math.max(0, 13 - age * 13)
      );
      const screen = Math.round(
        this.gap(x, center) +
          view.width / 2 -
          side * Math.max(0, (0.5 - age) * 18)
      );
      view.ctx.fillStyle = this.world.manifest.palette.ink;
      view.ctx.fillRect(screen - 2, y - 6, 5, 6);
      view.ctx.fillStyle = this.world.manifest.palette[color];
      view.ctx.fillRect(screen - 1, y - 5, 3, 4);
      view.ctx.fillStyle = this.world.manifest.palette.white;
      view.ctx.fillRect(screen - 1, y - 3, 2, 1);
    }
  }

  drawBus(view: View, theme: Theme) {
    if (this.multiplier > 1 && !view.reduced) {
      const p = this.world.manifest.palette;
      for (let i = 0; i < 5; i++) {
        const t = (this.elapsed * 13 + i * 3) % 15;
        view.ctx.fillStyle = i % 2 ? p.ice : p.white;
        view.ctx.fillRect(
          Math.round(view.anchor - this.player.facing * (4 + t)),
          Math.round(this.player.y - t * 0.42),
          i % 3 ? 1 : 2,
          1
        );
      }
    }
    if (this.bus && this.elapsed >= this.bus.at)
      drawBus(
        view,
        this.art,
        this.bus.livery,
        this.bus.x,
        this.world.manifest.groundY + 6,
        this.bus.direction,
        this.elapsed,
        theme
      );
  }

  prompt(view: View, locked: boolean) {
    this.currentWidth = view.width;
    this.target = undefined;
    if (
      locked ||
      !this.player.grounded ||
      this.ui.opened ||
      this.bus ||
      this.fortuneAt !== undefined ||
      document.querySelector("dialog[open]")
    ) {
      this.ui.position(undefined, view);
      return;
    }
    const pos = this.player.travelX;
    let closest = 27;
    const prop = this.shown;
    if (prop) {
      const dx = this.gap(prop.x, pos);
      const {
        label,
        cooldown,
        size: [, height],
      } = data.props[prop.id];
      if (
        Math.abs(dx) <= 26 &&
        this.elapsed - (prop.fired ?? -Infinity) >= cooldown
      ) {
        closest = Math.abs(dx);
        this.target = {
          prop,
          id: prop.id,
          label,
          x: view.anchor + dx,
          top: this.world.floorAt(prop.x) - 4 - height,
        };
      }
    }
    for (const npc of this.street.visible) {
      const dx = this.gap(npc.x, pos);
      if (Math.abs(dx) > 26 || Math.abs(dx) >= closest) continue;
      closest = Math.abs(dx);
      this.target = {
        npc: npc.id,
        id: npc.id,
        label: "对话",
        x: view.anchor + dx,
        top: npc.y - 30,
      };
    }
    this.ui.position(this.target, view);
  }

  canTap() {
    return (
      !!this.target &&
      this.player.grounded &&
      Math.abs(this.player.vx) < 3 &&
      !document.querySelector("dialog[open]")
    );
  }

  activate() {
    const target = this.target;
    if (
      !target ||
      !this.player.grounded ||
      document.querySelector("dialog[open]")
    )
      return false;
    this.target = undefined;
    this.player.takeControl();
    if ("npc" in target) {
      const conversation = this.vocabulary.lines(
        target.npc,
        this.theme === "dark",
        this.weather.snapshot().target,
        this.complete()
      );
      if (!conversation) return false;
      this.street.hold(target.npc);
      this.sound("cat");
      this.ui.conversation(
        this.art.url("portraits/" + target.npc + ".png"),
        conversation,
        this.reduced
      );
    } else {
      const prop = target.prop;
      prop.fired = this.elapsed;
      if (prop.id === "shrine") {
        this.sound("omikuji");
        this.fortuneAt = this.elapsed + (this.reduced ? 0 : 0.58);
      } else if (prop.id === "torii") {
        this.sound("chime");
        this.weather.bloom();
      } else if (prop.id === "vending") {
        this.sound("vending");
        const [label, color] =
          data.drinks[Math.floor(this.random() * data.drinks.length)];
        this.drink = {
          x: prop.x + this.player.facing * 11,
          at: this.elapsed,
          side: this.player.facing,
          label,
          color,
        };
      } else {
        this.sound("bus");
        this.dismissBusNotice = this.ui.announce("下一班车即将进站…", 1100);
        const viewWidth = this.currentWidth;
        const direction = this.random() < 0.5 ? 1 : -1;
        const x = direction > 0 ? -busWidth : viewWidth + busWidth;
        const livery = data.liveries[prop.city];
        this.art.get("props/bus-" + livery, this.theme);
        this.bus = { x, from: x, livery, direction, at: this.elapsed + 0.8 };
      }
    }
    this.wake();
    return true;
  }

  private currentWidth = 0;

  interrupt() {
    this.ui.dismiss();
    this.ui.button.hidden = true;
    this.street.hold();
    this.weather.clearBloom();
    this.fortuneAt = undefined;
    this.dismissBusNotice = undefined;
    this.bus = this.drink = this.target = undefined;
  }

  inspect() {
    return {
      props: this.props.map(prop => ({
        ...prop,
        visible: prop === this.shown,
      })),
      target: this.target?.id,
      dialogue: this.ui.opened,
      drink: this.drink,
      boost: this.multiplier > 1,
      bus: this.bus && {
        ...this.bus,
        wheelBottomY: this.world.manifest.groundY + 6,
        moving: this.elapsed >= this.bus.at,
      },
      sky: this.sky.inspect(),
    };
  }
}
