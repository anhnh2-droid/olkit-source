import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ReportDraft, ReportQuestionModalComponent } from './report-question-modal.component';

/**
 * `isOpen` là `model()` — bọc trong host giữ signal hai chiều, đúng cách
 * `test-player` dùng (`[(isOpen)]="reportOpen"`).
 */
@Component({
  standalone: true,
  imports: [ReportQuestionModalComponent],
  template: `<app-report-question-modal [(isOpen)]="open" (send)="sent.push($event)" />`,
})
class Host {
  readonly open = signal(true);
  readonly sent: ReportDraft[] = [];
}

describe('ReportQuestionModalComponent', () => {
  let fixture: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideZonelessChangeDetection()],
    });
    fixture = TestBed.createComponent(Host);
    el = fixture.nativeElement;
    fixture.detectChanges();
    // `ngModel` của ô mô tả ghi giá trị đầu bằng microtask — chờ xong rồi mới gõ.
    await fixture.whenStable();
  });

  afterEach(() => {
    // Panel của `ol-select` treo ở container trên `<body>`, ngoài fixture.
    document.querySelector('.ol-overlay-container')?.remove();
  });

  const button = (label: string) =>
    [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes(label),
    ) as HTMLButtonElement;

  function type(text: string) {
    const area = el.querySelector('textarea') as HTMLTextAreaElement;
    area.value = text;
    area.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  it('đối chứng dương: mở ra có tiêu đề, loại lỗi mặc định "Nội dung câu hỏi", nút Gửi khoá', () => {
    expect(el.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe('Báo lỗi câu hỏi');
    expect(el.querySelector('[role="combobox"]')?.textContent).toContain('Nội dung câu hỏi');
    expect(button('Gửi báo lỗi').disabled).toBe(true);
  });

  it('mô tả chỉ có khoảng trắng thì vẫn khoá; có chữ thì mở', () => {
    type('    ');
    expect(button('Gửi báo lỗi').disabled).toBe(true);
    type('Đáp án B và C giống nhau');
    expect(button('Gửi báo lỗi').disabled).toBe(false);
  });

  it('gửi phát loại lỗi mặc định 0 và mô tả đã cắt khoảng trắng hai đầu', () => {
    type('  Đáp án B và C giống nhau  ');
    button('Gửi báo lỗi').click();
    expect(fixture.componentInstance.sent).toEqual([
      { error: 0, contentReport: 'Đáp án B và C giống nhau' },
    ]);
  });

  it('chọn "Hình ảnh" trong ô Loại lỗi thì gửi error = 2', () => {
    (el.querySelector('[role="combobox"]') as HTMLElement).click();
    fixture.detectChanges();
    const option = [...document.querySelectorAll('[role="option"]')].find((o) =>
      o.textContent?.includes('Hình ảnh'),
    ) as HTMLElement;
    option.click();
    fixture.detectChanges();

    type('Hình minh hoạ bị vỡ');
    button('Gửi báo lỗi').click();
    expect(fixture.componentInstance.sent).toEqual([
      { error: 2, contentReport: 'Hình minh hoạ bị vỡ' },
    ]);
  });

  it('bấm Huỷ đóng hộp thoại qua hai chiều, không gửi gì', () => {
    type('Câu hỏi thiếu dữ kiện');
    button('Huỷ').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.open()).toBe(false);
    expect(el.querySelector('[role="dialog"]')).toBeNull();
    expect(fixture.componentInstance.sent).toEqual([]);
  });

  it('đóng bằng nút X thì xoá nháp — mở lại nút Gửi khoá như mới', async () => {
    type('Câu hỏi thiếu dữ kiện');
    expect(button('Gửi báo lỗi').disabled).toBe(false);

    (el.querySelector('[aria-label="Đóng hộp thoại"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.open()).toBe(false);

    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(button('Gửi báo lỗi').disabled).toBe(true);
    expect((el.querySelector('textarea') as HTMLTextAreaElement).value).toBe('');
  });
});
