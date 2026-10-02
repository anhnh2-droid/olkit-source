import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { TEACHER_REPORT_CONTEXT, buildClassTasks } from '../../../common/models/report-builder';
import type { ClassTaskReport } from '../../../common/models/report.types';
import { TaskDetailTableComponent } from './task-detail-table.component';

/** Lớp 10A1, Học kỳ I — 22 học sinh. */
const REPORT = buildClassTasks('cls_10a1', 'sem_1');

describe('TaskDetailTableComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TaskDetailTableComponent],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(tasks: ClassTaskReport[] = REPORT.tasks, decimalSeparator?: string) {
    const fixture = TestBed.createComponent(TaskDetailTableComponent);
    fixture.componentRef.setInput('tasks', tasks);
    fixture.componentRef.setInput('studentCount', REPORT.meta.studentCount);
    fixture.componentRef.setInput('thresholds', TEACHER_REPORT_CONTEXT.thresholds);
    if (decimalSeparator !== undefined) {
      fixture.componentRef.setInput('decimalSeparator', decimalSeparator);
    }
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  const rowsOf = (el: HTMLElement) => [...el.querySelectorAll<HTMLTableRowElement>('tbody tr')];
  const tds = (row: HTMLTableRowElement) => [...row.querySelectorAll('td')];

  it('đối chứng dương: mỗi nhiệm vụ một dòng, nhãn "mã · tên"', () => {
    const rows = rowsOf(render());
    expect(rows.length).toBeGreaterThan(0);
    expect(rows).toHaveLength(REPORT.tasks.length);
    const t = REPORT.tasks[0];
    expect(tds(rows[0])[0].textContent?.trim()).toBe(`${t.code} · ${t.title}`);
  });

  it('điểm TB dấu phẩy, số nộp bài là "nộp/sĩ số lớp"', () => {
    const t = REPORT.tasks[0];
    const [, avg, doers] = tds(rowsOf(render())[0]).map((td) => td.textContent?.trim());
    expect(avg).toBe(t.avgScore!.toFixed(1).replace('.', ','));
    expect(doers).toBe(`${t.submissionCount}/22`);
  });

  it('mỗi dòng có phổ điểm riêng, tóm tắt đúng tổng bài nộp', () => {
    const rows = rowsOf(render());
    rows.forEach((row, i) => {
      const hist = row.querySelector('app-score-histogram [role="img"]');
      expect(hist?.querySelectorAll(':scope > span')).toHaveLength(20);
      const n = REPORT.tasks[i].submissionCount;
      expect(hist?.getAttribute('aria-label')).toContain(
        n ? `Phổ điểm ${n} học sinh` : 'chưa có bài nộp',
      );
    });
  });

  /** Ngưỡng của context: điểm ≥ 8 tốt, < 6,5 kém; hoàn thành ≥ 80 tốt, < 40 kém. */
  it('tô màu theo ngưỡng backend: điểm và số nộp bài', () => {
    const base = REPORT.tasks[0];
    const good = { ...base, taskId: 'good', avgScore: 8.5, completionPct: 90 };
    const bad = { ...base, taskId: 'bad', avgScore: 4.2, completionPct: 30 };
    const [g, b] = rowsOf(render([good, bad])).map(tds);
    expect(g[1].classList).toContain('text-fg-success');
    expect(g[2].classList).toContain('text-fg-success');
    expect(b[1].classList).toContain('text-fg-danger');
    expect(b[2].classList).toContain('text-fg-danger');
  });

  it('nhiệm vụ chưa ai nộp: điểm "—" màu nhạt, không phải 0', () => {
    const empty: ClassTaskReport = {
      ...REPORT.tasks[0],
      submissionCount: 0,
      completionPct: 0,
      avgScore: null,
      scoreBins: REPORT.tasks[0].scoreBins.map((b) => ({ ...b, studentCount: 0 })),
    };
    const [, avg, doers] = tds(rowsOf(render([empty]))[0]);
    expect(avg.textContent?.trim()).toBe('—');
    expect(avg.classList).toContain('text-body-subtle');
    expect(doers.textContent?.trim()).toBe('0/22');
  });

  it('dấu thập phân "." áp cho cả cột điểm lẫn phổ điểm', () => {
    const t = REPORT.tasks[0];
    const row = rowsOf(render([t], '.'))[0];
    expect(tds(row)[1].textContent?.trim()).toBe(t.avgScore!.toFixed(1));
    expect(row.querySelector('app-score-histogram span[title]')?.getAttribute('title')).toBe(
      '0.0 – 0.5 điểm: 0 HS',
    );
  });
});
