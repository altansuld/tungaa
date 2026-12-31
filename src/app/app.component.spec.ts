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

  it('lets the visitor open three presents, then hides the rest', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create('/');
    const page = harness.routeNativeElement!;
    const gifts = page.querySelectorAll('.gift');
    const dialog = page.querySelector('dialog')!;
    const hint = page.querySelector('.hint')!;
    const click = (index: number) => {
      gifts[index].dispatchEvent(new MouseEvent('click', { bubbles: true }));
      harness.detectChanges();
    };
    const closeCard = async () => {
      const closed = new Promise(resolve => dialog.addEventListener('close', resolve, { once: true }));
      dialog.querySelector<HTMLButtonElement>('.actions button')!.click();
      await closed;
      harness.detectChanges();
    };
    const gone = () => page.querySelectorAll('.gift.gone').length;
    expect(gifts.length).toBe(GIFTS.length);
    expect(hint.textContent).toContain('0/3');

    for (const index of [2, 0]) {
      click(index);
      expect(dialog.open).toBeTrue();
      expect(dialog.textContent).toContain(GIFTS[index].message);
      await closeCard();
      expect(gone()).toBe(0);
    }

    // Reading an open present again does not use up a pick.
    click(2);
    await closeCard();
    expect(hint.textContent).toContain('2/3');

    click(5);
    expect(gone()).toBe(0);
    await closeCard();
    expect(hint.textContent).toContain('3/3');
    expect(gone()).toBe(GIFTS.length - 3);
    expect(page.querySelectorAll('.gift.open').length).toBe(3);

    click(1);
    expect(dialog.open).toBeFalse();
    click(5);
    expect(dialog.textContent).toContain(GIFTS[5].message);
  });
});
