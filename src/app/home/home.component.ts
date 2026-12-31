import { Component, ElementRef, computed, signal, viewChild } from '@angular/core';
import { GIFTS, PICKS } from './gifts';
import { JusticeSceneComponent } from './justice-scene.component';
import { MusicComponent } from './music.component';
import { SkyComponent } from './sky.component';

@Component({
  selector: 'app-home',
  imports: [JusticeSceneComponent, MusicComponent, SkyComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  protected readonly celebrating = signal(false);

  private readonly card = viewChild.required<ElementRef<HTMLDialogElement>>('card');

  protected readonly opened = signal<ReadonlySet<number>>(new Set());
  protected readonly current = signal<(typeof GIFTS)[number] | undefined>(undefined);
  protected readonly cardOpen = signal(false);
  protected readonly picks = PICKS;
  /** True once the last card is closed, so the visitor sees the other presents leave. */
  protected readonly pickingOver = computed(() => this.opened().size >= PICKS && !this.cardOpen());

  protected open(index: number) {
    if (this.opened().size >= PICKS && !this.opened().has(index)) return;
    this.opened.update(opened => new Set(opened).add(index));
    this.current.set(GIFTS[index]);
    this.cardOpen.set(true);
    const card = this.card().nativeElement;
    if (!card.open) card.showModal();
  }

  protected closeOnBackdrop(event: Event) {
    if (event.target === this.card().nativeElement) this.card().nativeElement.close();
  }
}
