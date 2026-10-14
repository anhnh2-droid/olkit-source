import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { AssessmentStore } from '../../../../../core/services/assessment.store';
import { AssessmentTable, type TableTaskAction } from './assessment-table';

function render() {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const store = TestBed.inject(AssessmentStore);
  const fixture = TestBed.createComponent(AssessmentTable);
  fixture.componentRef.setInput('classes', store.classes());
  fixture.componentRef.setInput('now', store.now);
  fixture.detectChanges();
  return { fixture, table: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
}

describe('AssessmentTable', () => {
  it('trang 1: 3 lớp đầu, chân bảng đếm đúng bài và lớp', () => {
    const { table, el } = render();
    expect(table.pageClasses().map((c) => c.id)).toEqual(['12t-zh', '12t-lit', '5a-math']);
    expect(el.textContent).toContain('Hiển thị 15 bài tập · 3 lớp');
  });

  it('bấm dòng nhóm lớp → thu gọn các bài của lớp đó', () => {
    const { fixture, table, el } = render();
    const before = el.querySelectorAll('tbody tr').length;
    table.toggle('12t-zh');
    fixture.detectChanges();
    expect(el.querySelectorAll('tbody tr').length).toBe(before - 5);
  });

  it('menu Tác vụ: "Chấm bài" chỉ có ở bài chấm tay', () => {
    const { table } = render();
    const [klass] = table.pageClasses();
    expect(table.menu(klass.tasks[0])).toEqual(['report', 'reschedule', 'grade', 'share-zalo']);
    expect(table.menu(klass.tasks[1])).toEqual(['report', 'reschedule', 'share-zalo']);
  });

  it('"Đã chấm" tính trên số đã nộp; chưa ai nộp → "—"', () => {
    const { table } = render();
    const task = table.pageClasses()[0].tasks[0];
    expect(table.graded(task)).toBe(`${task.graded}/${task.submitted}`);
    expect(table.graded({ ...task, submitted: 0 })).toBe('—');
  });

  it('chọn mục menu phát thao tác kèm lớp và bài', () => {
    const { table } = render();
    const got: TableTaskAction[] = [];
    table.action.subscribe((a) => got.push(a));
    const klass = table.pageClasses()[0];
    table.action.emit({ klass, task: klass.tasks[0], action: 'report' });
    expect(got[0].task.id).toBe(klass.tasks[0].id);
  });
});
