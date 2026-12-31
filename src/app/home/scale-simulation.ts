/** Physics for the balance. Units are SVG user units and seconds; y points down. */

export const PIVOT = { x: 400, y: 150 };
export const ARM = 230;
export const CHAIN = 200;
export const GROUND = 816;

/** Distance from a number's base to its centre. */
const HALF_HEIGHT = 36;
const GRAVITY = 1500;
const DROP_AT = 2.2;
/** High enough to be off screen on tall phones, where the scene sits low on the page. */
const DROP_FROM = -1300;
/** Pause between 2027 landing and 2026 being thrown clear. */
const THROW_DELAY = 0.12;
const OLD_YEAR_DOWN = -0.2;
const NEW_YEAR_DOWN = 0.22;
const REST_TILT = -0.24;

export interface Body {
  x: number;
  y: number;
  /** Radians. */
  rotation: number;
}

export class ScaleSimulation {
  /** Beam tilt in radians; positive means the 2027 side is down. */
  angle = OLD_YEAR_DOWN;
  leftSwing = 0;
  rightSwing = 0;
  oldYear: Body = { x: 0, y: 0, rotation: 0 };
  newYear: Body = { x: 0, y: DROP_FROM, rotation: 0 };
  /** 2027 has touched its pan. */
  weighed = false;
  /** 2026 has hit the ground. */
  landed = false;

  private time = 0;
  private target = OLD_YEAR_DOWN;
  private spin = 0;
  private leftSpin = 0.12;
  private rightSpin = -0.16;
  private dropSpeed = 0;
  private weighedAt = Infinity;
  private flight?: { vx: number; vy: number; spin: number };

  constructor() {
    this.placeOnPan(this.oldYear, 'left');
    this.newYear.x = this.hook('right').x;
  }

  hook(side: 'left' | 'right') {
    const s = side === 'left' ? -1 : 1;
    return {
      x: PIVOT.x + s * ARM * Math.cos(this.angle),
      y: PIVOT.y + s * ARM * Math.sin(this.angle),
    };
  }

  step(dt: number) {
    this.time += dt;

    this.spin += (-32 * (this.angle - this.target) - 5 * this.spin) * dt;
    this.angle += this.spin * dt;
    this.leftSpin += (-22 * this.leftSwing - 1.1 * this.leftSpin) * dt;
    this.leftSwing += this.leftSpin * dt;
    this.rightSpin += (-22 * this.rightSwing - 1.1 * this.rightSpin) * dt;
    this.rightSwing += this.rightSpin * dt;

    this.stepNewYear(dt);
    this.stepOldYear(dt);
  }

  /** Jump straight to the final picture, for people who prefer no motion. */
  finish() {
    for (let i = 0; i < 120 * 14; i++) this.step(1 / 120);
  }

  private stepNewYear(dt: number) {
    if (this.weighed) {
      this.placeOnPan(this.newYear, 'right');
      return;
    }
    if (this.time < DROP_AT) return;

    this.dropSpeed += GRAVITY * dt;
    this.newYear.y += this.dropSpeed * dt;
    this.newYear.x = this.hook('right').x;
    if (this.newYear.y >= this.hook('right').y + CHAIN - HALF_HEIGHT) {
      this.weighed = true;
      this.weighedAt = this.time;
      this.target = NEW_YEAR_DOWN;
      this.spin += 1.4;
      this.leftSpin += 0.55;
      this.rightSpin += 0.35;
      this.placeOnPan(this.newYear, 'right');
    }
  }

  private stepOldYear(dt: number) {
    if (this.landed) return;
    const old = this.oldYear;

    if (!this.flight) {
      this.placeOnPan(old, 'left');
      if (this.time < this.weighedAt + THROW_DELAY) return;
      const vy = -620;
      const fall = GROUND - HALF_HEIGHT - old.y;
      const airtime = (-vy + Math.sqrt(vy * vy + 2 * GRAVITY * fall)) / GRAVITY;
      const turn = REST_TILT - 2 * Math.PI - old.rotation;
      this.flight = { vx: -14 / airtime, vy, spin: turn / airtime };
    }

    this.flight.vy += GRAVITY * dt;
    old.x += this.flight.vx * dt;
    old.y += this.flight.vy * dt;
    old.rotation += this.flight.spin * dt;
    if (old.y >= GROUND - HALF_HEIGHT) {
      old.y = GROUND - HALF_HEIGHT;
      old.rotation = REST_TILT;
      this.landed = true;
    }
  }

  private placeOnPan(body: Body, side: 'left' | 'right') {
    const hook = this.hook(side);
    const swing = side === 'left' ? this.leftSwing : this.rightSwing;
    const reach = CHAIN - HALF_HEIGHT;
    body.x = hook.x - Math.sin(swing) * reach;
    body.y = hook.y + Math.cos(swing) * reach;
    body.rotation = swing;
  }
}
