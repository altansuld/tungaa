import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { GIFTS } from './home/gifts';
import { routes } from './app.routes';

describe('Home page', () => {
  it('shows the greeting and both years', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create('/');
    const page = harness.routeNativeElement!;
    expect(page.querySelector('h1')?.textContent).toContain('Шинэ Оны Мэнд, Тунгаа');
    expect(page.querySelector('.old')?.textContent).toContain('2026');
    expect(page.querySelector('.new')?.textContent).toContain('2027');
  });

  it('opens each present once and shows its message', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create('/');
    const page = harness.routeNativeElement!;
    const gifts = page.querySelectorAll('.gift');
    const dialog = page.querySelector('dialog')!;
    expect(gifts.length).toBe(GIFTS.length);

    gifts[2].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    harness.detectChanges();
    expect(dialog.open).toBeTrue();
    expect(dialog.textContent).toContain(GIFTS[2].message);

    const seen = new Set([dialog.querySelector('h2')!.textContent]);
    for (let i = 1; i < GIFTS.length; i++) {
      dialog.querySelector<HTMLButtonElement>('.actions button:not(.plain)')!.click();
      harness.detectChanges();
      seen.add(dialog.querySelector('h2')!.textContent);
    }
    expect(seen.size).toBe(GIFTS.length);
    expect(page.querySelectorAll('.gift.open').length).toBe(GIFTS.length);
    expect(dialog.querySelector('.actions button:not(.plain)')).toBeNull();

    dialog.querySelector<HTMLButtonElement>('.plain')!.click();
    expect(dialog.open).toBeFalse();
  });
});
