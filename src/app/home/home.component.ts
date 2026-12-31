import { Component, ElementRef, computed, signal, viewChild } from '@angular/core';
import { GIFTS } from './gifts';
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
  protected readonly nextGift = computed(() => [...GIFTS.keys()].find(i => !this.opened().has(i)));

  protected open(index: number) {
    this.opened.update(opened => new Set(opened).add(index));
    this.current.set(GIFTS[index]);
    const card = this.card().nativeElement;
    if (!card.open) card.showModal();
  }

  protected closeOnBackdrop(event: Event) {
    if (event.target === this.card().nativeElement) this.card().nativeElement.close();
  }
}
