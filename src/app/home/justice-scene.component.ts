import { Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject, input, output, signal, viewChild } from '@angular/core';
import { GIFTS } from './gifts';
import { Body, PIVOT, ScaleSimulation } from './scale-simulation';

const STEP = 1 / 120;
const degrees = (radians: number) => (radians * 180) / Math.PI;

@Component({
  selector: 'app-justice-scene',
  templateUrl: './justice-scene.component.svg',
  styleUrl: './justice-scene.component.scss',
})
export class JusticeSceneComponent {
  /** Emits once 2026 has hit the ground. */
  readonly settled = output<void>();

  /** Indexes of the presents that are already open. */
  readonly opened = input<ReadonlySet<number>>(new Set());
  /** Hides every present that was not opened. */
  readonly pickingOver = input(false);
  readonly giftOpened = output<number>();

  protected readonly gifts = GIFTS;
  /** Star positions around a present, as fractions of its width and height. */
  protected readonly sparkles = [
    { x: -0.06, y: 1.2, size: 1.1 },
    { x: 0.22, y: 1.62, size: 0.8 },
    { x: 0.84, y: 1.5, size: 1.25 },
    { x: 1.06, y: 0.8, size: 0.85 },
    { x: 0.2, y: 0.55, size: 0.9 },
    { x: 0.8, y: 0.25, size: 0.7 },
  ];
  protected readonly landed = signal(false);
  protected readonly depth = [5, 4, 3, 2, 1];
  protected readonly columns = [130, 210, 290, 370, 430, 510, 590, 670];
  protected readonly treeLights = [
    [-18, -205], [20, -188], [-34, -138], [6, -142], [40, -118], [-58, -62], [-16, -76], [28, -58], [64, -48],
  ];
  protected readonly puffs = [-95, -65, -38, -8, 24, 56, 90];

  private readonly beam = viewChild.required<ElementRef<SVGGElement>>('beam');
  private readonly leftPan = viewChild.required<ElementRef<SVGGElement>>('leftPan');
  private readonly rightPan = viewChild.required<ElementRef<SVGGElement>>('rightPan');
  private readonly oldYear = viewChild.required<ElementRef<SVGGElement>>('oldYear');
  private readonly newYear = viewChild.required<ElementRef<SVGGElement>>('newYear');
  private readonly zone = inject(NgZone);
  private frame = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.play();
      destroyRef.onDestroy(() => cancelAnimationFrame(this.frame));
    });
  }

  private play() {
    const sim = new ScaleSimulation();

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sim.finish();
      this.draw(sim);
      this.finish();
      return;
    }

    this.draw(sim);
    this.zone.runOutsideAngular(() => {
      let last = performance.now();
      let owed = 0;
      const tick = (now: number) => {
        owed += Math.min(Math.max(now - last, 0) / 1000, 0.05);
        last = now;
        for (; owed >= STEP; owed -= STEP) sim.step(STEP);
        this.draw(sim);
        if (sim.landed && !this.landed()) this.zone.run(() => this.finish());
        this.frame = requestAnimationFrame(tick);
      };
      this.frame = requestAnimationFrame(tick);
    });
  }

  private finish() {
    this.landed.set(true);
    this.settled.emit();
  }

  private draw(sim: ScaleSimulation) {
    const set = (el: ElementRef<SVGGElement>, x: number, y: number, rotation: number) =>
      el.nativeElement.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${degrees(rotation).toFixed(2)})`);
    const setBody = (el: ElementRef<SVGGElement>, b: Body) => set(el, b.x, b.y, b.rotation);
    const left = sim.hook('left');
    const right = sim.hook('right');

    set(this.beam(), PIVOT.x, PIVOT.y, sim.angle);
    set(this.leftPan(), left.x, left.y, sim.leftSwing);
    set(this.rightPan(), right.x, right.y, sim.rightSwing);
    setBody(this.oldYear(), sim.oldYear);
    setBody(this.newYear(), sim.newYear);
  }
}
