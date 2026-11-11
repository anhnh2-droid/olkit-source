import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { assessmentStudents } from '../../../../../core/data/assessments-data';
import { AssessmentStore } from '../../../../../core/services/assessment.store';
import { NotifyService } from '../../../../../core/services/notify.service';
import { StudentResults } from './student-results';

function render() {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: NotifyService, useValue: { info: vi.fn() } }],
  });
  const task = TestBed.inject(AssessmentStore).find('cp-1')!.task;
  const fixture = TestBed.createComponent(StudentResults);
  fixture.componentRef.setInput('students', assessmentStudents(task));
  fixture.detectChanges();
  return { fixture, cmp: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
}

describe('StudentResults', () => {
  it('10 dòng một trang, chân bảng ghi khoảng đang xem', () => {
    const { el } = render();
    expect(el.querySelectorAll('tbody tr')).toHaveLength(10);
    expect(el.textContent).toContain('Hiển thị 1–10 trên 32 học sinh');
  });

  it('lọc "Chưa làm": mọi dòng hiện "—" ở cột điểm, không có "Xem bài"', () => {
    const { fixture, cmp, el } = render();
    cmp.filter.set('not-submitted');
    fixture.detectChanges();
    expect(el.textContent).not.toContain('Xem bài');
    expect(cmp.filtered().every((s) => !s.submitted)).toBe(true);
  });

  it('tìm không ra → "Không có học sinh khớp"', () => {
    const { fixture, cmp, el } = render();
    cmp.query.set('zzz');
    fixture.detectChanges();
    expect(el.textContent).toContain('Không có học sinh khớp');
  });

  it('điểm dùng dấu phẩy thập phân, chưa nộp → "—"', () => {
    const { cmp } = render();
    expect(cmp.score(5.5)).toBe('5,5');
    expect(cmp.score(null)).toBe('—');
  });
});
