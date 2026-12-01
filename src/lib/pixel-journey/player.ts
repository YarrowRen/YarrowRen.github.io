import type { Animation } from "./types";
import { wrap } from "./assets";
import type { WorldAssembler } from "./world";

interface Dust {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export class Player {
  // The player walks a ring. The camera keeps the unwrapped position so each
  // parallax layer can wrap at its own native period.
  x: number;
  travelX: number;
  y: number;
  vx = 0;
  vy = 0;
  facing = 1;
  grounded = true;
  auto = false;
  animation: Animation = "idle";
  animationTime = 0;
  landTime = Infinity;
  jumpedThisStep = false;
  dust: Dust[] = [];

  private idleTime: number;
  private coyote = 0;
  private buffer = 0;
  private jumped = false;

  constructor(
    private world: WorldAssembler,
    spawn: number
  ) {
    this.x = this.travelX = spawn;
    this.y = world.floorAt(spawn);
    this.idleTime = world.manifest.physics.autoStrollDelay;
  }

  teleport(position: number) {
    this.travelX = position;
    this.x = wrap(position, this.world.width);
    this.y = this.world.floorAt(this.x);
    this.vx = this.vy = 0;
    this.grounded = true;
    this.coyote = this.buffer = 0;
    this.jumped = false;
    this.idleTime = 0;
    this.animation = "idle";
    this.animationTime = 0;
    this.landTime = Infinity;
    this.dust = [];
  }

  step(
    dt: number,
    direction: number,
    jumpPressed: boolean,
    jumpHeld: boolean,
    reducedMotion: boolean
  ) {
    const { physics, dust } = this.world.manifest;
    this.landTime += dt;
    this.jumpedThisStep = false;
    if (direction || jumpPressed || jumpHeld) this.idleTime = 0;
    else this.idleTime += dt;
    this.auto = !reducedMotion && this.idleTime >= physics.autoStrollDelay;
    const target = this.auto ? physics.walkSpeed : direction * physics.runSpeed;
    const rate = target === 0 ? physics.friction : physics.acceleration;
    const delta = target - this.vx;
    this.vx += Math.sign(delta) * Math.min(Math.abs(delta), rate * dt);
    if (direction) this.facing = Math.sign(direction);
    else if (this.auto && this.vx > 0) this.facing = 1;

    if (this.grounded) this.coyote = physics.coyoteTime;
    else this.coyote = Math.max(0, this.coyote - dt);
    this.buffer = jumpPressed
      ? physics.jumpBuffer
      : Math.max(0, this.buffer - dt);
    if (this.buffer > 0 && (this.grounded || this.coyote > 0)) {
      this.vy = physics.jumpVelocity;
      this.grounded = false;
      this.jumped = true;
      this.jumpedThisStep = true;
      this.coyote = this.buffer = 0;
    }
    if (!jumpHeld) this.vy = Math.max(this.vy, physics.jumpCutSpeed);

    this.travelX += this.vx * dt;
    this.x = wrap(this.travelX, this.world.width);
    const surface = this.world.floorAt(this.x);
    if (this.grounded && surface > this.y) this.grounded = false;
    if (this.grounded) {
      this.y = surface;
    } else {
      this.vy += physics.gravity * dt;
      this.y += this.vy * dt;
      if (this.vy >= 0 && this.y >= surface) {
        this.y = surface;
        this.vy = 0;
        this.grounded = true;
        if (this.jumped) this.land();
        this.jumped = false;
      }
    }

    const next = this.grounded
      ? Math.abs(this.vx) > 0
        ? "walk"
        : "idle"
      : this.vy < 0
        ? "jump_up"
        : "jump_fall";
    this.animationTime = next === this.animation ? this.animationTime + dt : 0;
    this.animation = next;

    for (const mote of this.dust) {
      mote.vy += dust.gravity * dt;
      mote.x += mote.vx * dt;
      mote.y += mote.vy * dt;
      mote.life -= dt;
    }
    this.dust = this.dust.filter(({ life }) => life > 0);
  }

  private land() {
    const { count, speedX, speedY, lifetime, spread, drift, liftVariation } =
      this.world.manifest.dust;
    this.landTime = 0;
    this.dust = Array.from({ length: count }, (_, i) => {
      const index = i - (count - 1) / 2;
      return {
        x: this.travelX + index * spread,
        y: this.y - 1,
        vx: speedX * index + this.vx * drift,
        vy: speedY * (1 + (i % 2) * liftVariation),
        life: lifetime,
      };
    });
  }
}
