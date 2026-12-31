import { Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject, input, viewChild } from '@angular/core';

interface Flake { x: number; y: number; r: number; speed: number; phase: number; }
interface Spark { x: number; y: number; vx: number; vy: number; age: number; life: number; color: string; }

const COLORS = ['#ffd98a', '#fff4e6', '#ff9d8a', '#f7b7c5'];

/** Fireworks behind the scene (once `celebrate` is on) and snow in front of it. */
@Component({
  selector: 'app-sky',
  template: `<canvas #back class="back"></canvas><canvas #front class="front"></canvas>`,
  styles: `
    :host { display: contents; }
    canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
    .front { z-index: 3; }
  `,
  host: { 'aria-hidden': 'true' },
})
export class SkyComponent {
  readonly celebrate = input(false);

  private readonly back = viewChild.required<ElementRef<HTMLCanvasElement>>('back');
  private readonly front = viewChild.required<ElementRef<HTMLCanvasElement>>('front');

  constructor() {
    const zone = inject(NgZone);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => zone.runOutsideAngular(() => destroyRef.onDestroy(this.start())));
  }

  private start(): () => void {
    const canvases = [this.back().nativeElement, this.front().nativeElement];
    const [back, front] = canvases.map(c => c.getContext('2d')!);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0, height = 0, frame = 0, last = 0, nextBurst = 0;
    let flakes: Flake[] = [];
    let sparks: Spark[] = [];

    const burst = () => {
      // Keep clear of the greeting: right of it on wide screens, below it on tall ones.
      const wide = width >= 900 && width / height >= 1.25;
      const x = width * (wide ? 0.45 + Math.random() * 0.5 : 0.08 + Math.random() * 0.84);
      const y = height * (wide ? 0.12 + Math.random() * 0.35 : 0.42 + Math.random() * 0.2);
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const speed = 110 + Math.random() * 110;
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const v = speed * (i % 2 ? 1 : 0.6) * (0.92 + Math.random() * 0.16);
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 1.3 + Math.random() * 0.7, color });
      }
    };

    const drawSnow = () => {
      front.clearRect(0, 0, width, height);
      front.fillStyle = '#fff8f0';
      for (const f of flakes) {
        front.globalAlpha = 0.35 + f.r * 0.14;
        front.beginPath();
        front.arc(f.x + Math.sin(f.phase) * 14, f.y, f.r, 0, Math.PI * 2);
        front.fill();
      }
    };

    const resize = () => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      width = canvases[0].clientWidth;
      height = canvases[0].clientHeight;
      for (const [c, ctx] of [[canvases[0], back], [canvases[1], front]] as const) {
        c.width = width * ratio;
        c.height = height * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      const count = Math.round(Math.min(140, (width * height) / 9000));
      flakes = Array.from({ length: count }, () => {
        const r = 0.8 + Math.random() * 2.4;
        return { x: Math.random() * width, y: Math.random() * height, r, speed: 16 + r * 16, phase: Math.random() * 6 };
      });
      drawSnow();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      for (const f of flakes) {
        f.y += f.speed * dt;
        f.phase += dt;
        if (f.y > height + 5) { f.y = -5; f.x = Math.random() * width; }
      }
      drawSnow();

      if (!this.celebrate()) nextBurst = 0;
      else if (now > nextBurst) {
        if (nextBurst === 0) { burst(); burst(); }
        burst();
        nextBurst = now + 900 + Math.random() * 1300;
      }

      back.clearRect(0, 0, width, height);
      back.lineWidth = 2;
      back.lineCap = 'round';
      sparks = sparks.filter(s => (s.age += dt) < s.life);
      for (const s of sparks) {
        const drag = Math.exp(-1.5 * dt);
        s.vx *= drag;
        s.vy = s.vy * drag + 45 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        back.globalAlpha = (1 - s.age / s.life) * 0.9;
        back.strokeStyle = s.color;
        back.beginPath();
        back.moveTo(s.x, s.y);
        back.lineTo(s.x - s.vx * 0.09, s.y - s.vy * 0.09);
        back.stroke();
      }
      frame = requestAnimationFrame(tick);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvases[0]);
    resize();
    if (!still) frame = requestAnimationFrame(now => { last = now; tick(now); });

    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }
}
