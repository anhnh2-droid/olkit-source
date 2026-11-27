import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import type { TestSummary } from '../../../../shared/models/test.types';
import { SubmitConfirmModal } from './submit-confirm-modal';

/**
 * `isOpen` là `model()` — bọc trong host giữ signal hai chiều, đúng cách
 * `test-player.ts` dùng (`[(isOpen)]="submitOpen"`).
 */
@Component({
  standalone: true,
  imports: [SubmitConfirmModal],
  template: `
    <app-submit-confirm-modal
      [(isOpen)]="open"
      [summary]="summary"
      (confirm)="confirms = confirms + 1"
    />
  `,
})
class Host {
  readonly open = signal(false);
  readonly summary: TestSummary = { attempted: 3, unAttempted: 21, totalQuestion: 24 };
  confirms = 0;
}

describe('SubmitConfirmModal', () => {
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
    expect(el.textContent).not.toContain('Bạn muốn nộp bài ngay?');
  });

  it('đối chứng dương: mascot + câu hỏi + câu phụ + đủ 3 hàng số liệu', () => {
    open();
    expect(el.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe(
      'Bạn muốn nộp bài ngay?',
    );
    const img = el.querySelector('img');
    expect(img?.getAttribute('src')).toContain('submit-mascot.svg');
    expect(el.textContent).toContain('Bạn vẫn còn thời gian làm bài');
    expect(el.textContent).toContain('Số câu đã làm');
    expect(el.textContent).toContain('Số câu chưa làm');
    expect(el.textContent).toContain('Tổng số câu');
    const dds = [...el.querySelectorAll('dd')].map((d) => d.textContent?.trim());
    expect(dds).toEqual(['3', '21', '24']);
    expect(button('Tiếp tục làm bài')).toBeTruthy();
    expect(button('Nộp bài')).toBeTruthy();
  });

  it('cỡ base: hộp thoại rộng tối đa 672px (max-w-2xl)', () => {
    open();
    const dialog = el.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialog.className).toContain('max-w-2xl');
  });

  it('lề 20px chuẩn card — ghi đè p-3 của ol-modal, chỉ riêng modal này (exam-check 2026-11-25)', () => {
    open();
    const modal = el.querySelector('ol-modal') as HTMLElement;
    expect(modal.className).toContain('submit-modal-roomy');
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

  it('bấm "Nộp bài" phát confirm đúng một lần', () => {
    open();
    button('Nộp bài').click();
    expect(host.confirms).toBe(1);
  });

  it('bấm "Tiếp tục làm bài" thì đóng, không phát confirm', () => {
    open();
    button('Tiếp tục làm bài').click();
    expect(host.open()).toBe(false);
    expect(host.confirms).toBe(0);
  });

  it('số "chưa làm" màu đỏ (text-fg-danger), 2 số còn lại giữ nguyên (user 2026-11-23 16:43)', () => {
    open();
    const dds = [...el.querySelectorAll('dd')];
    expect(dds.map((d) => d.textContent?.trim())).toEqual(['3', '21', '24']);
    expect(dds[1].className).toContain('text-fg-danger');
    expect(dds[1].className).not.toContain('text-heading');
    expect(dds[0].className).toContain('text-heading');
    expect(dds[2].className).toContain('text-heading');
  });
});
