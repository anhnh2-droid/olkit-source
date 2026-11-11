import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import type { AssessmentTask } from '../../../../../shared/models/assessment.types';
import { AssignmentCard } from './assignment-card';

const NOW = new Date(2026, 9, 14, 9, 0);
const HOUR = 3_600_000;

function render(extra: Partial<AssessmentTask> = {}) {
  const task: AssessmentTask = {
    id: 't1',
    title: 'Tạo từ ngân hàng câu hỏi',
    source: 'pdf',
    sourceLabel: 'PDF 2025',
    assignedAt: new Date(2026, 8, 16, 16, 55),
    dueAt: new Date(NOW.getTime() + 5 * HOUR),
    submitted: 1,
    total: 5,
    graded: null,
    durationMinutes: null,
    questionCount: 20,
    retake: false,
    bilingual: false,
    audience: 'all',
    showResult: 'after-submit',
    ...extra,
  };
  const fixture = TestBed.createComponent(AssignmentCard);
  fixture.componentRef.setInput('task', task);
  fixture.componentRef.setInput('now', NOW);
  fixture.detectChanges();
  return fixture;
}

/** Chữ của thẻ, bỏ mọi khoảng trắng — các span cạnh nhau cách bằng `gap`, không bằng dấu cách. */
const flat = (el: HTMLElement) => (el.textContent ?? '').replace(/\s+/g, '');

const labels = (el: HTMLElement) =>
  [...el.querySelectorAll('button')].map(
    (b) => b.getAttribute('aria-label') ?? b.textContent?.trim(),
  );

describe('AssignmentCard', () => {
  it('hiện tên bài, nguồn, ngày giao định dạng dd/mm/yyyy, hh:mm và tiến độ nộp', () => {
    const el: HTMLElement = render().nativeElement;
    expect(el.textContent).toContain('Tạo từ ngân hàng câu hỏi');
    expect(el.textContent).toContain('PDF 2025');
    expect(el.textContent).toContain('Giao 16/09/2026, 16:55');
    expect(flat(el)).toContain('Đãnộp:1/5');
  });

  it('bài chấm tự động: không có dòng "Đã chấm" và không có nút chấm', () => {
    const el: HTMLElement = render().nativeElement;
    expect(el.textContent).not.toContain('Đã chấm');
    expect(labels(el)).toEqual(['Gia hạn', 'Chia sẻ qua Zalo', 'Báo cáo']);
  });

  it('bài chấm tay chưa chấm hết: "Đã chấm" đỏ và có nút chấm', () => {
    const el: HTMLElement = render({ graded: 1 }).nativeElement;
    expect(flat(el)).toContain('Đãchấm:1/5');
    expect(el.querySelector('.text-fg-danger')?.textContent).toBe('1/5');
    expect(labels(el)).toContain('Chấm bài');
  });

  it('hạn đã qua: chữ hạn xám; còn hạn: chữ đậm', () => {
    const late: HTMLElement = render({ dueAt: new Date(NOW.getTime() - HOUR) }).nativeElement;
    const open: HTMLElement = render().nativeElement;
    const dueOf = (el: HTMLElement) =>
      [...el.querySelectorAll('p')].find((p) => p.textContent?.startsWith('Hạn'))!;
    expect(dueOf(late).className).toContain('text-body-subtle');
    expect(dueOf(open).className).toContain('text-heading');
  });

  it('bấm nút phát đúng thao tác', () => {
    const fixture = render({ graded: 0 });
    const emitted: string[] = [];
    fixture.componentInstance.action.subscribe((a) => emitted.push(a));
    for (const b of fixture.nativeElement.querySelectorAll('button')) b.click();
    expect(emitted).toEqual(['reschedule', 'share-zalo', 'grade', 'report']);
  });
});
