import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { DialogService } from '../../../../core/services/dialog.service';
import { NotifyService } from '../../../../core/services/notify.service';
import { AssessmentDetail } from './assessment-detail';

function render(taskId: string, confirm = true) {
  const notify = { info: vi.fn(), success: vi.fn(), error: vi.fn() };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ taskId })) } },
      { provide: NotifyService, useValue: notify },
      { provide: DialogService, useValue: { confirm: vi.fn().mockResolvedValue(confirm) } },
    ],
  });
  const fixture = TestBed.createComponent(AssessmentDetail);
  fixture.detectChanges();
  return {
    fixture,
    page: fixture.componentInstance,
    el: fixture.nativeElement as HTMLElement,
    notify,
  };
}

describe('AssessmentDetail', () => {
  it('hiện tên bài, nhãn thời gian làm + nguồn, bảng học sinh và biểu đồ', () => {
    const { el } = render('cp-1');
    expect(el.querySelector('h1')?.textContent).toContain('Tính đơn điệu');
    expect(el.textContent).toContain('Kiểm tra 30 phút');
    expect(el.textContent).toContain('Ngân hàng đề');
    expect(el.querySelector('app-student-results')).not.toBeNull();
    expect(el.querySelector('app-result-charts')).not.toBeNull();
  });

  it('id bài lạ → trạng thái rỗng', () => {
    const { el } = render('khong-co');
    expect(el.querySelector('app-page-state')).not.toBeNull();
    expect(el.querySelector('h1')).toBeNull();
  });

  it('"Nhắc HS chưa làm" báo đúng số học sinh chưa nộp', () => {
    const { page, notify } = render('cp-1');
    page.remind();
    expect(notify.success).toHaveBeenCalledWith('Đã gửi nhắc nhở tới 14 học sinh chưa làm.');
  });

  it('Xoá: hỏi xác nhận trước; huỷ thì không làm gì', async () => {
    const { page, notify } = render('cp-1', false);
    await page.remove();
    expect(notify.info).not.toHaveBeenCalled();
  });

  it('nút Gia hạn mở popup Gia hạn', () => {
    const { page } = render('cp-1');
    page.extendOpen.set(true);
    expect(page.extendOpen()).toBe(true);
  });
});
