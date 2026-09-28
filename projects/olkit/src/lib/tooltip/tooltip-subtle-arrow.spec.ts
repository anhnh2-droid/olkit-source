import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlTooltip, OlTooltipTheme } from './tooltip.component';
import { OlTooltipDirective } from './tooltip.directive';
import { OlPositioningService } from '../shared/services/positioning.service';

@Component({
  standalone: true,
  imports: [OlTooltip],
  template: `<ol-tooltip-internal content="Nộp bài trước 23:59" [theme]="theme()" />`,
})
class ThemeHost {
  theme = signal<OlTooltipTheme>('subtle');
}

@Component({
  standalone: true,
  imports: [OlTooltip],
  template: `<ol-tooltip-internal content="Mặc định" />`,
})
class DefaultHost {}

@Component({
  standalone: true,
  imports: [OlTooltipDirective],
  template: `<button olTooltip="Gợi ý">Nút</button>`,
})
class DirectiveHost {}

describe('OlTooltip — theme subtle (Primary 50) và mũi tên', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  const box = (el: HTMLElement) => el.querySelector<HTMLElement>('[role=tooltip]')!;
  const arrow = (el: HTMLElement) => el.querySelector<HTMLElement>('[class*="rotate-45"]')!;

  it('đối chứng: theme dark vẫn nền tối, mũi tên không viền', async () => {
    const f = TestBed.createComponent(ThemeHost);
    f.componentInstance.theme.set('dark');
    await f.whenStable();
    expect(box(f.nativeElement).classList).toContain('bg-dark');
    expect(arrow(f.nativeElement).classList).not.toContain('border');
  });

  it('subtle: nền Primary 50, chữ brand-strong, viền brand-subtle — toàn token ngữ nghĩa, không ghim dark:', async () => {
    const f = TestBed.createComponent(ThemeHost);
    await f.whenStable();
    const cls = [...box(f.nativeElement).classList];
    expect(cls).toEqual(
      expect.arrayContaining(['bg-brand-softer', 'text-fg-brand-strong', 'border-brand-subtle']),
    );
    expect(cls.filter((c) => c.startsWith('dark:'))).toEqual([]);
    // Mũi tên cùng nền + viền với hộp.
    expect([...arrow(f.nativeElement).classList]).toEqual(
      expect.arrayContaining(['bg-brand-softer', 'border-brand-subtle']),
    );
  });

  it('mặc định (không truyền theme) là subtle — cả component lẫn directive', async () => {
    const f = TestBed.createComponent(DefaultHost);
    await f.whenStable();
    expect(box(f.nativeElement).classList).toContain('bg-brand-softer');

    const d = TestBed.createComponent(DirectiveHost);
    await d.whenStable();
    const dir = d.debugElement.children[0].injector.get(OlTooltipDirective);
    expect(dir.tooltipTheme()).toBe('subtle');
  });

  /** Viền cả 4 cạnh làm nửa trong của mũi tên hiện thành hình thoi lấn vào hộp. */
  for (const theme of ['subtle', 'light'] as OlTooltipTheme[]) {
    it(`${theme}: mũi tên bỏ viền hai cạnh phía TRONG theo từng hướng`, async () => {
      const f = TestBed.createComponent(ThemeHost);
      f.componentInstance.theme.set(theme);
      await f.whenStable();
      const cls = [...arrow(f.nativeElement).classList];
      expect(cls).toEqual(
        expect.arrayContaining([
          'data-[side=top]:border-t-0',
          'data-[side=top]:border-l-0',
          'data-[side=bottom]:border-b-0',
          'data-[side=bottom]:border-r-0',
          'data-[side=left]:border-b-0',
          'data-[side=left]:border-l-0',
          'data-[side=right]:border-t-0',
          'data-[side=right]:border-r-0',
        ]),
      );
    });
  }

  it('applyArrowPosition ghi hướng THẬT (sau flip) vào data-side', () => {
    const service = TestBed.inject(OlPositioningService);
    const el = document.createElement('div');
    service.applyArrowPosition(el, { arrow: { x: 10 } }, 'bottom-start');
    expect(el.dataset['side']).toBe('bottom');
    expect(el.style.top).toBe('-4px');
    service.applyArrowPosition(el, { arrow: { y: 6 } }, 'left');
    expect(el.dataset['side']).toBe('left');
  });
});
