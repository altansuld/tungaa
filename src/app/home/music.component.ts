import { Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject, signal } from '@angular/core';
import { LOOP_BEATS, NOTES, SECONDS_PER_BEAT, createRoom, strike } from './auld-lang-syne';

const LOOKAHEAD = 1;
const FADE = 0.25;

/** Background music, on by default, with a sound on/off button. */
@Component({
  selector: 'app-music',
  template: `
    <button type="button" (click)="toggle()" [attr.aria-label]="playing() ? 'Хөгжим унтраах' : 'Хөгжим асаах'"
      [title]="playing() ? 'Хөгжим унтраах' : 'Хөгжим асаах'">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor" />
        @if (playing()) {
          <path d="M16.5 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13" />
        } @else {
          <path d="M16.5 9.5l5 5M21.5 9.5l-5 5" />
        }
      </svg>
    </button>
  `,
  styles: `
    :host { position: absolute; z-index: 5; top: 10px; right: 16px; }
    button {
      display: grid; place-items: center;
      width: 44px; height: 44px; padding: 0;
      border: 0; border-radius: 50%;
      background: #fff4e6; color: #6d1021;
      cursor: pointer;
    }
    button:hover { background: #ffd98a; }
    button:focus-visible { outline: 3px solid #ffd98a; outline-offset: 3px; }
    svg { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
  `,
})
export class MusicComponent {
  /** Sound is really coming out, not just requested. */
  protected readonly playing = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private ctx?: AudioContext;
  private master?: GainNode;
  private room?: GainNode;
  private timer?: ReturnType<typeof setInterval>;
  private pauseTimer?: ReturnType<typeof setTimeout>;
  private wanted = false;
  private next = 0;
  private loopStart = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.play();

      // Browsers may hold sound back until the visitor first interacts with the page.
      const gestures = ['pointerdown', 'pointerup', 'keydown'] as const;
      const stopWaiting = () => gestures.forEach(g => document.removeEventListener(g, onGesture, true));
      const onGesture = (event: Event) => {
        if (this.playing() || !this.wanted) stopWaiting();
        // The button does its own starting.
        else if (!this.host.nativeElement.contains(event.target as Node)) this.resume();
      };
      const onVisibility = () => {
        if (document.hidden) this.ctx?.suspend().catch(() => {});
        else if (this.wanted) this.resume();
      };
      gestures.forEach(g => document.addEventListener(g, onGesture, true));
      document.addEventListener('visibilitychange', onVisibility);
      destroyRef.onDestroy(() => {
        stopWaiting();
        document.removeEventListener('visibilitychange', onVisibility);
        clearInterval(this.timer);
        clearTimeout(this.pauseTimer);
        this.ctx?.close();
        this.ctx = undefined;
      });
    });
  }

  protected toggle() {
    if (this.playing()) this.pause();
    else this.play();
  }

  private play() {
    this.wanted = true;
    clearTimeout(this.pauseTimer);
    clearInterval(this.timer);
    if (!this.ctx) {
      const ctx = (this.ctx = new AudioContext());
      this.master = ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(ctx.destination);
      this.room = createRoom(ctx, this.master);
      this.loopStart = ctx.currentTime + 0.15;
      ctx.onstatechange = () => this.zone.run(() => this.updatePlaying());
    }
    this.resume();
    this.master!.gain.setTargetAtTime(1, this.ctx.currentTime, FADE / 3);
    this.updatePlaying();
    this.zone.runOutsideAngular(() => {
      this.schedule();
      this.timer = setInterval(() => this.schedule(), 250);
    });
  }

  private updatePlaying() {
    this.playing.set(this.wanted && this.ctx?.state === 'running');
  }

  private resume() {
    // Rejects if the page goes away while sound is still starting; nothing is left to play then.
    this.ctx?.resume().catch(() => {});
  }

  /** Fades out, then freezes the clock so the tune resumes where it stopped. */
  private pause() {
    this.wanted = false;
    clearInterval(this.timer);
    this.master!.gain.setTargetAtTime(0, this.ctx!.currentTime, FADE / 3);
    this.pauseTimer = setTimeout(() => this.ctx?.suspend().catch(() => {}), FADE * 1000);
    this.updatePlaying();
  }

  private schedule() {
    const ctx = this.ctx!;
    for (;;) {
      const note = NOTES[this.next];
      const time = this.loopStart + note.at * SECONDS_PER_BEAT;
      if (time > ctx.currentTime + LOOKAHEAD) return;
      strike(ctx, this.room!, note, Math.max(time, ctx.currentTime));
      if (++this.next === NOTES.length) {
        this.next = 0;
        this.loopStart += LOOP_BEATS * SECONDS_PER_BEAT;
      }
    }
  }
}
