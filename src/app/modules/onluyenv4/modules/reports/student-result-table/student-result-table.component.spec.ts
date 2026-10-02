import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { TEACHER_REPORT_CONTEXT, buildClassStudents } from '../../../common/models/report-builder';
import type { StudentReportRow, StudentSort } from '../../../common/models/report.types';
import { StudentResultTableComponent } from './student-result-table.component';

/** Lớp 10A1, Học kỳ I — 22 học sinh, yếu lên đầu. */
const REPORT = buildClassStudents('cls_10a1', 'sem_1', {
  sort: 'completion_asc',
  weakOnly: false,
});

describe('StudentResultTableComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StudentResultTableComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([{ path: '**', children: [] }])],
    });
  });

  function render(students: StudentReportRow[] = REPORT.students, weakOnly = false) {
    const fixture = TestBed.createComponent(StudentResultTableComponent);
    fixture.componentRef.setInput('className', REPORT.meta.className);
    fixture.componentRef.setInput('students', students);
    fixture.componentRef.setInput('ratingLabels', REPORT.ratingLabels);
    fixture.componentRef.setInput('thresholds', TEACHER_REPORT_CONTEXT.thresholds);
    fixture.componentRef.setInput('weakOnly', weakOnly);
    fixture.detectChanges();
    return fixture;
  }

  const rowsOf = (el: HTMLElement) => [...el.querySelectorAll<HTMLTableRowElement>('tbody tr')];
  const cells = (row: HTMLTableRowElement) =>
    [...row.querySelectorAll('td')].map((td) => td.textContent?.trim() ?? '');
  const headerButtons = (el: HTMLElement) => [
    ...el.querySelectorAll<HTMLButtonElement>('header button'),
  ];

  it('đối chứng dương: tiêu đề có tên lớp, đủ 22 dòng học sinh', () => {
    const el = render().nativeElement as HTMLElement;
    expect(el.querySelector('h2')?.textContent).toContain('Kết quả học tập học sinh · lớp 10A1');
    expect(REPORT.students).toHaveLength(22);
    expect(rowsOf(el)).toHaveLength(22);
  });

  it('một dòng hiện đủ tên, nhiệm vụ, %, điểm, tự học, xếp loại và liên kết', () => {
    const s = REPORT.students[0];
    const row = rowsOf(render().nativeElement)[0];
    const [name, done, pct, score, , , rating] = cells(row);
    expect(name).toContain(s.name);
    expect(done).toBe(`${s.completedTaskCount}/${s.taskCount}`);
    expect(pct).toBe(`${s.completionPct}%`);
    expect(score).toBe(s.avgScore == null ? '—' : s.avgScore.toFixed(1).replace('.', ','));
    expect(rating).toBe(REPORT.ratingLabels[s.rating]);
    expect(row.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe(
      String(s.completionPct),
    );
    const links = [...row.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual([
      `/onluyenv4/reports/students/${s.studentId}`,
      `/onluyenv4/reports/students/${s.studentId}`,
    ]);
  });

  it('chưa tự học thì hai cột tự học hiện "—", không phải 0 hay "0h00"', () => {
    const idle = { ...REPORT.students[0], selfStudyTaskCount: 0, selfStudyMinutes: 0 };
    const busy = { ...REPORT.students[1], selfStudyTaskCount: 3, selfStudyMinutes: 125 };
    const [r0, r1] = rowsOf(render([idle, busy]).nativeElement).map(cells);
    expect([r0[4], r0[5]]).toEqual(['—', '—']);
    expect([r1[4], r1[5]]).toEqual(['3', '2h05']);
  });

  /** Lọc là việc của backend — bảng chỉ đổi `weakOnly`, không tự cắt danh sách. */
  it('bấm lọc: phát weakOnly=true, đổi nhãn, KHÔNG tự lọc dòng', () => {
    const fixture = render();
    const emitted: boolean[] = [];
    fixture.componentInstance.weakOnly.subscribe((v) => emitted.push(v));
    const filter = headerButtons(fixture.nativeElement)[0];
    expect(filter.textContent).toContain('Tất cả học sinh');
    expect(filter.getAttribute('aria-pressed')).toBe('false');

    filter.click();
    fixture.detectChanges();
    expect(emitted).toEqual([true]);
    expect(filter.textContent).toContain('Chỉ HS cần chú ý');
    expect(filter.getAttribute('aria-pressed')).toBe('true');
    expect(rowsOf(fixture.nativeElement)).toHaveLength(22);
  });

  it('bấm sắp xếp: đảo giữa "Yếu lên đầu" và "Theo tên"', () => {
    const fixture = render();
    const emitted: StudentSort[] = [];
    fixture.componentInstance.sort.subscribe((v) => emitted.push(v));
    const sort = headerButtons(fixture.nativeElement)[1];
    expect(sort.textContent).toContain('Yếu lên đầu');

    sort.click();
    fixture.detectChanges();
    expect(sort.textContent).toContain('Theo tên');
    sort.click();
    fixture.detectChanges();
    expect(sort.textContent).toContain('Yếu lên đầu');
    expect(emitted).toEqual(['name_asc', 'completion_asc']);
  });

  it('danh sách rỗng: lời nhắn khác nhau tuỳ đang lọc hay không', () => {
    const all = render([], false).nativeElement as HTMLElement;
    expect(rowsOf(all)).toHaveLength(0);
    expect(all.textContent).toContain('Lớp chưa có học sinh.');

    const weak = render([], true).nativeElement as HTMLElement;
    expect(weak.textContent).toContain('Không có học sinh nào ở mức cần chú ý trong lớp này.');
    expect(weak.textContent).not.toContain('Lớp chưa có học sinh.');
  });
});
