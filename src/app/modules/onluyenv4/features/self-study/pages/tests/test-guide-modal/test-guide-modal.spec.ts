import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { TestGuideModal } from './test-guide-modal';

/**
 * `isOpen` là `model()` — bọc trong host giữ signal hai chiều, đúng cách
 * `tests.ts` dùng (`[(isOpen)]="guideOpen"`).
 */
@Component({
  standalone: true,
  imports: [TestGuideModal],
  template: `
    <app-test-guide-modal [(isOpen)]="open" (start)="starts = starts + 1" />
  `,
})
class Host {
  readonly open = signal(false);
  starts = 0;
}

describe('TestGuideModal', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideZonelessChangeDetection()],
    });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  function open() {
    host.open.set(true);
    fixture.detectChanges();
  }

  const button = (label: string) =>
    [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes(label),
    ) as HTMLButtonElement;

  it('mặc định đóng: không dựng hộp thoại nào', () => {
    expect(el.querySelector('[role="dialog"]')).toBeNull();
    expect(el.textContent).not.toContain('Hướng dẫn làm bài kiểm tra');
  });

  it('đối chứng dương: mở ra đủ 5 luật đánh số 1–5 bằng badge tròn 24px, luật cuối là mốc 2/3 thời gian', () => {
    open();
    const items = [...el.querySelectorAll('ol > li')].map((li) => li.textContent!.trim());
    expect(items).toHaveLength(5);
    expect(items.map((t) => t.slice(0, 1))).toEqual(['1', '2', '3', '4', '5']);
    expect(items[4]).toContain('2/3 thời gian');
    expect(el.textContent).not.toContain('#1:');
    const badges = [...el.querySelectorAll('ol > li > span:first-child')].map(
      (s) => (s as HTMLElement).className,
    );
    expect(badges).toHaveLength(5);
    for (const c of badges) {
      expect(c).toContain('h-6');
      expect(c).toContain('w-6');
      expect(c).toContain('rounded-full');
      expect(c).toContain('bg-brand-soft');
    }
    expect(el.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe(
      'Hướng dẫn làm bài kiểm tra',
    );
  });

  it('hiện mascot cú (file user gửi 2026-11-04), không còn icon huy chương cũ', () => {
    open();
    const img = el.querySelector('img');
    expect(img?.getAttribute('src')).toContain('guide-mascot.svg');
    expect(img?.getAttribute('aria-hidden')).toBe('true');
    expect(el.textContent).not.toContain('Đề:');
    // Mascot hiện cả trên mobile (order-first), không còn hidden @[480px]:block.
    const wrap = img?.parentElement as HTMLElement;
    expect(wrap.className).toContain('order-first');
    expect(wrap.className).not.toContain('hidden');
  });

  it('desktop: mascot sang bên phải — quy tắc trái, mascot phải (user chốt 2026-11-23)', () => {
    open();
    const img = el.querySelector('img');
    const wrap = img?.parentElement as HTMLElement;
    expect(wrap.className).toContain('md:order-2');
    // Mobile vẫn mascot lên trước quy tắc (order-first).
    expect(wrap.className).toContain('order-first');
  });

  it('cỡ lớn: hộp thoại rộng tối đa 896px (size lg, user chốt 2026-11-16)', () => {
    open();
    const dialog = el.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialog.className).toContain('max-w-4xl');
  });

  it('bấm "Bắt đầu" phát start đúng một lần, việc đóng để trang lo', () => {
    open();
    button('Bắt đầu').click();
    fixture.detectChanges();
    expect(host.starts).toBe(1);
    expect(host.open()).toBe(true);
  });

  it('bấm "Thoát" đóng hộp thoại qua hai chiều, không phát start', () => {
    open();
    button('Thoát').click();
    fixture.detectChanges();
    expect(host.open()).toBe(false);
    expect(el.querySelector('[role="dialog"]')).toBeNull();
    expect(host.starts).toBe(0);
  });
});
