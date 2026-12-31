import { Component, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';

/** From 0 to 1. */
const VOLUME = 0.6;

/** Background music, on by default, with a sound on/off button. */
@Component({
  selector: 'app-music',
  template: `
    <audio #audio src="youreenough.mp3" loop preload="auto" (playing)="playing.set(true)" (pause)="playing.set(false)"></audio>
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
  private readonly audio = viewChild.required<ElementRef<HTMLAudioElement>>('audio');
  private wanted = true;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const audio = this.audio().nativeElement;
      audio.volume = VOLUME;
      this.play();

      // Browsers may hold sound back until the visitor first interacts with the page.
      const gestures = ['pointerdown', 'pointerup', 'keydown'] as const;
      const stopWaiting = () => gestures.forEach(g => document.removeEventListener(g, onGesture, true));
      const onGesture = (event: Event) => {
        if (this.playing() || !this.wanted) stopWaiting();
        // The button does its own starting.
        else if (!this.host.nativeElement.contains(event.target as Node)) this.play();
      };
      const onVisibility = () => {
        if (document.hidden) audio.pause();
        else if (this.wanted) this.play();
      };
      gestures.forEach(g => document.addEventListener(g, onGesture, true));
      document.addEventListener('visibilitychange', onVisibility);
      destroyRef.onDestroy(() => {
        stopWaiting();
        document.removeEventListener('visibilitychange', onVisibility);
        audio.pause();
      });
    });
  }

  protected toggle() {
    this.wanted = !this.playing();
    if (this.wanted) this.play();
    else this.audio().nativeElement.pause();
  }

  private play() {
    // Rejects when the browser does not allow sound yet; the next interaction tries again.
    this.audio().nativeElement.play().catch(() => {});
  }
}
