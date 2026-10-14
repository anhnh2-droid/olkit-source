import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { NotifyService } from '../../../../core/services/notify.service';
import { Assessments } from './assessments';

function render() {
  const info = vi.fn();
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: NotifyService, useValue: { info } }],
  });
  const fixture = TestBed.createComponent(Assessments);
  fixture.detectChanges();
  return { fixture, info, page: fixture.componentInstance };
}

const columnNames = (el: HTMLElement) =>
  [...el.querySelectorAll('app-class-column section')].map((s) => s.getAttribute('aria-label'));

describe('Assessments', () => {
  it('mở màn: 4 cột lớp đầu và nút "Còn 5 lớp"', () => {
    const { fixture } = render();
    const el: HTMLElement = fixture.nativeElement;
    expect(columnNames(el)).toEqual([
      'Lớp 12-T · Tiếng Trung',
      'Lớp 12-T · Ngữ văn',
      'Lớp 5-A · Toán',
      'Lớp 12-T · Toán',
    ]);
    expect(el.textContent).toContain('Còn 5 lớp');
  });

  it('"Còn N lớp" mở thêm 4 cột; hết lớp thì nút biến mất', () => {
    const { fixture, page } = render();
    page.showMore();
    fixture.detectChanges();
    expect(page.columns().length).toBe(8);
    expect(fixture.nativeElement.textContent).toContain('Còn 1 lớp');
    page.showMore();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toMatch(/Còn \d+ lớp/);
  });

  it('đổi bộ lọc thì về lại 4 cột đầu', () => {
    const { page } = render();
    page.showMore();
    page.grade.set(12);
    expect(page.shown()).toBe(4);
    expect(page.filtered().every((c) => c.grade === 12)).toBe(true);
  });

  it('tìm không ra bài nào: hiện trạng thái rỗng thay cho bảng', () => {
    const { fixture, page } = render();
    page.query.set('không có bài này');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('app-class-column')).toBeNull();
    expect(el.querySelector('app-page-state')).not.toBeNull();
  });

  it('kiểu xem danh sách chưa có: báo đang xây dựng, giữ kanban', () => {
    const { page, info } = render();
    page.setView('list');
    expect(page.view()).toBe('kanban');
    expect(info).toHaveBeenCalledOnce();
  });
});
