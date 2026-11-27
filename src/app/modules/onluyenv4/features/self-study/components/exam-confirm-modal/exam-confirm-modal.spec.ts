import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { ExamConfirmModal } from './exam-confirm-modal';

/**
 * `isOpen` là `model()` — bọc trong host giữ signal hai chiều, đúng cách
 * `test-player.ts` và `test-result-overview.ts` dùng.
 */
@Component({
  standalone: true,
  imports: [ExamConfirmModal],
  template: `
    <app-exam-confirm-modal
      [(isOpen)]="open"
      title="Rời khỏi bài làm?"
      description="Đồng hồ vẫn tiếp tục chạy khi bạn rời đi. Các đáp án đã chọn đã được lưu."
      confirmText="Rời đi"
      cancelText="Ở lại làm bài"
      (confirm)="confirms = confirms + 1"
    />
  `,
})
class Host {
  readonly open = signal(false);
  confirms = 0;
}

describe('ExamConfirmModal', () => {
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
    expect(el.textContent).not.toContain('Rời khỏi bài làm?');
  });

  it('đối chứng dương: tiêu đề + mô tả + 2 nút, cỡ sm (448px)', () => {
    open();
    expect(el.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe(
      'Rời khỏi bài làm?',
    );
    expect(el.textContent).toContain('Đồng hồ vẫn tiếp tục chạy khi bạn rời đi');
    expect(button('Rời đi')).toBeTruthy();
    expect(button('Ở lại làm bài')).toBeTruthy();
    const dialog = el.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialog.className).toContain('max-w-md');
  });

  it('bấm nút xác nhận phát confirm đúng một lần', () => {
    open();
    button('Rời đi').click();
    expect(host.confirms).toBe(1);
  });

  it('bấm nút hủy thì đóng, không phát confirm', () => {
    open();
    button('Ở lại làm bài').click();
    expect(host.open()).toBe(false);
    expect(host.confirms).toBe(0);
  });
});
