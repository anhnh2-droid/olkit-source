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

  it('đối chứng dương: mở ra đủ 5 luật đánh số 1–5 bằng badge tròn 24px, luật cuối là nộp được bất cứ lúc nào (quy định mới 2026-11-25, bỏ mốc 2/3)', () => {
    open();
    const items = [...el.querySelectorAll('ol > li')].map((li) => li.textContent!.trim());
    expect(items).toHaveLength(5);
    expect(items.map((t) => t.slice(0, 1))).toEqual(['1', '2', '3', '4', '5']);
    expect(items[0]).toContain('đếm ngược');
    expect(items[0]).not.toContain('đếm lùi');
    expect(items[4]).toContain('nộp bài bất cứ lúc nào');
    expect(items[4]).not.toContain('2/3');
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
    // Modal hẹp 672px: mascot thu còn 160px (md:w-40), không còn 208px.
    expect(wrap.className).toContain('md:w-40');
    expect(wrap.className).not.toContain('md:w-52');
  });

  it('cỡ base: hộp thoại rộng tối đa 672px (size base, user chốt 2026-11-23 — thu hẹp từ lg 896px)', () => {
    open();
    const dialog = el.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialog.className).toContain('max-w-2xl');
    expect(dialog.className).not.toContain('max-w-4xl');
  });

  it('lề 20px chuẩn card — ghi đè p-3 của ol-modal, chỉ riêng modal này (user chốt 2026-11-23)', () => {
    open();
    const modal = el.querySelector('ol-modal') as HTMLElement;
    expect(modal.className).toContain('guide-modal-roomy');
    const headerBox = el.querySelector('ol-modal-header > div') as HTMLElement;
    expect(getComputedStyle(headerBox).paddingLeft).toBe('20px');
    expect(getComputedStyle(headerBox).paddingRight).toBe('20px');
    const bodyDiv = [...el.querySelectorAll('[role="dialog"] div')].find((d) =>
      d.className.includes('space-y-4'),
    ) as HTMLElement;
    expect(getComputedStyle(bodyDiv).paddingLeft).toBe('20px');
    expect(getComputedStyle(bodyDiv).paddingRight).toBe('20px');
    const footerFrame = el.querySelector('[footer-frame]') as HTMLElement;
    expect(getComputedStyle(footerFrame).paddingLeft).toBe('20px');
    expect(getComputedStyle(footerFrame).paddingRight).toBe('20px');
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
