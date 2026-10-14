import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { NotifyService } from '../../../../core/services/notify.service';
import { Assessments } from './assessments';

function render() {
  const info = vi.fn();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: NotifyService, useValue: { info, success: vi.fn() } },
    ],
  });
  const fixture = TestBed.createComponent(Assessments);
  fixture.detectChanges();
  return {
    fixture,
    info,
    page: fixture.componentInstance,
    el: fixture.nativeElement as HTMLElement,
  };
}

const columnNames = (el: HTMLElement) =>
  [...el.querySelectorAll('app-class-column section')].map((s) => s.getAttribute('aria-label'));

describe('Assessments', () => {
  it('kanban dựng sẵn MỌI lớp trên dải cuộn; "Còn 5 lớp" = lớp ngoài khung nhìn (4 cột mặc định)', () => {
    const { el } = render();
    expect(columnNames(el)).toHaveLength(9);
    expect(columnNames(el)[0]).toBe('Lớp 12-T · Tiếng Trung');
    expect(el.textContent).toContain('Còn 5 lớp');
  });

  it('lọc khối 12 → chỉ còn lớp khối 12', () => {
    const { page, fixture, el } = render();
    page.grade.set(12);
    fixture.detectChanges();
    expect(columnNames(el).every((n) => n!.startsWith('Lớp 12-'))).toBe(true);
  });

  it('tìm không ra bài nào: hiện trạng thái rỗng thay cho bảng', () => {
    const { fixture, page, el } = render();
    page.query.set('không có bài này');
    fixture.detectChanges();
    expect(el.querySelector('app-class-column')).toBeNull();
    expect(el.querySelector('app-page-state')).not.toBeNull();
  });

  it('nút đổi kiểu xem → dạng bảng, bấm lại → kanban', () => {
    const { fixture, page, el } = render();
    page.setView('list');
    fixture.detectChanges();
    expect(el.querySelector('app-assessment-table')).not.toBeNull();
    expect(el.querySelector('app-class-column')).toBeNull();
    page.setView('kanban');
    fixture.detectChanges();
    expect(el.querySelector('app-class-column')).not.toBeNull();
  });

  it('Gia hạn mở popup Gia hạn, Zalo mở popup Giao bài thành công cho đúng bài', () => {
    const { page } = render();
    const klass = page.filtered()[0];
    const task = klass.tasks[0];
    page.onColumnAction(klass, { task, action: 'reschedule' });
    expect(page.extendOpen()).toBe(true);
    expect(page.target()?.task.id).toBe(task.id);
    page.onColumnAction(klass, { task, action: 'share-zalo' });
    expect(page.shareOpen()).toBe(true);
  });

  it('Báo cáo / Chấm bài điều hướng tới màn Quản lý bài của bài đó', () => {
    const { page } = render();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const klass = page.filtered()[0];
    page.onTableAction({ klass, task: klass.tasks[0], action: 'report' });
    page.onColumnAction(klass, { task: klass.tasks[0], action: 'grade' });
    expect(navigate).toHaveBeenCalledTimes(2);
    expect(navigate).toHaveBeenCalledWith(['/onluyenv4/assessments', klass.tasks[0].id]);
  });
});
