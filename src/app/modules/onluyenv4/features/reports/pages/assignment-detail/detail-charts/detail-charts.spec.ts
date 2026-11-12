import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import type {
  AssignmentDetailRow,
  QuestionStat,
} from '../../../../../shared/models/assignment-report.types';
import { DetailCharts } from './detail-charts';

function row(i: number, correctPct: number | null): AssignmentDetailRow {
  return {
    student: { id: `s${i}`, name: `HS ${i}`, account: `hs${i}`, classId: '10A1' },
    status: correctPct === null ? 'not-submitted' : 'done',
    retakes: null,
    score: null,
    answered: null,
    correctPct,
  } as AssignmentDetailRow;
}

const Q: QuestionStat[] = [
  { index: 1, correct: 3, wrong: 1, partial: 0, skipped: 0, total: 4 },
  { index: 2, correct: 0, wrong: 2, partial: 1, skipped: 1, total: 4 },
];

function mount(opts: {
  rows: AssignmentDetailRow[];
  questions?: QuestionStat[];
  hasData?: boolean;
}) {
  const fixture = TestBed.createComponent(DetailCharts);
  const r = fixture.componentRef;
  r.setInput('rows', opts.rows);
  r.setInput('questions', opts.questions ?? Q);
  r.setInput('submitted', opts.rows.filter((x) => x.correctPct !== null).length);
  r.setInput('assigned', opts.rows.length);
  r.setInput('submitPct', 50);
  r.setInput('avgCorrect', 60);
  r.setInput('hasQuestionData', opts.hasData ?? true);
  fixture.detectChanges();
  return { cmp: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
}

describe('DetailCharts', () => {
  it('em chưa nộp không vẽ cột 0 %; nhãn "—" và aria ghi rõ chưa có bài', () => {
    const { cmp } = mount({ rows: [row(1, 80), row(2, null)] });
    expect(cmp.studentBars()[1]).toMatchObject({ pct: null, label: '—' });
    expect(cmp.studentBars()[1].aria).toContain('chưa có bài làm');
    expect(cmp.showNames()).toBe(true);
  });

  it('lớp đông (> 12 em) ẩn tên dưới cột', () => {
    const { cmp } = mount({ rows: Array.from({ length: 13 }, (_, i) => row(i, 50)) });
    expect(cmp.showNames()).toBe(false);
  });

  it('cột theo câu bỏ nhóm 0 và cộng đủ 100 %', () => {
    const { cmp, el } = mount({ rows: [row(1, 80)] });
    const [c1, c2] = cmp.questionBars();
    expect(c1.segments.map((s) => s.key)).toEqual(['correct', 'wrong']);
    expect(c2.segments.reduce((s, x) => s + x.pct, 0)).toBe(100);
    expect(el.textContent).toContain('% trên 4 bài làm');
  });

  it('bài nộp tệp: không chú giải, hiện trạng thái trống', () => {
    const { el } = mount({ rows: [row(1, null)], questions: [], hasData: false });
    expect(el.textContent).toContain('không có dữ liệu từng câu');
    expect(el.querySelector('[aria-label="Chú giải"]')).toBeNull();
  });
});
