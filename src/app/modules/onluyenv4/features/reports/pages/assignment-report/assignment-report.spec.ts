import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { describe, expect, it } from 'vitest';
import { AssignmentReport } from './assignment-report';

async function open(url: string) {
  TestBed.configureTestingModule({
    providers: [provideRouter([{ path: 'reports/assignments', component: AssignmentReport }])],
  });
  const harness = await RouterTestingHarness.create();
  const page = await harness.navigateByUrl(url, AssignmentReport);
  harness.detectChanges();
  return { harness, page, el: harness.routeNativeElement as HTMLElement };
}

describe('AssignmentReport', () => {
  it('mặc định: môn đầu, lớp đầu, tab Tất cả; KPI khớp tổng các dòng', async () => {
    const { page } = await open('/reports/assignments');
    expect(page.subjectId()).toBe('math');
    expect(page.classId()).toBe('10A1');
    expect(page.tab()).toBe('all');
    const rows = page.rows();
    const k = page.kpis();
    expect(k.assignmentCount).toBe(rows.length);
    expect(k.assignedTurns).toBe(rows.reduce((s, r) => s + r.assigned, 0));
    expect(k.submittedTurns).toBe(rows.reduce((s, r) => s + r.submitted, 0));
  }, 20_000);

  it('đọc bộ lọc từ URL; lớp không dạy môn đó thì về lớp đầu của môn', async () => {
    const { page } = await open('/reports/assignments?subject=physics&class=10A2&tab=grading');
    expect(page.subjectId()).toBe('physics');
    expect(page.classId()).toBe('10A1'); // 10A2 không học Vật lí với GV này
    expect(page.visibleRows().every((r) => r.pendingGrade > 0)).toBe(true);
  }, 20_000);

  it('khoảng ngày sai định dạng thì dùng khoảng mặc định', async () => {
    const { page } = await open('/reports/assignments?from=abc&to=2026-11-01');
    expect(page.range().from).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(page.range().from <= page.range().to).toBe(true);
  }, 20_000);

  it('đổi môn: bỏ ?class cũ để không kẹt ở lớp không dạy môn mới', async () => {
    const { page, harness } = await open('/reports/assignments?subject=math&class=10A2');
    page.selectSubject('physics');
    await harness.fixture.whenStable();
    const url = TestBed.inject(Router).url;
    expect(url).toContain('subject=physics');
    expect(url).not.toContain('class=');
  }, 20_000);

  it('ô Thời gian ghi rõ lọc theo hạn nộp cho trình đọc màn hình', async () => {
    const { el } = await open('/reports/assignments');
    expect(el.textContent).not.toContain('Dữ liệu minh hoạ'); // người dùng bỏ dòng ghi chú 2026-11-11
    expect(el.querySelector('[aria-label^="Khoảng thời gian theo hạn nộp"]')).not.toBeNull();
  }, 20_000);

  it('vòng Tỉ lệ nộp bài: số % chạy từ 0 tới đúng tỉ lệ KPI', async () => {
    const { page, harness } = await open('/reports/assignments');
    const target = page.kpis().submitRatePct ?? 0;
    expect(target).toBeGreaterThan(0);
    for (let i = 0; i < 40 && page.ringPct() !== target; i++) {
      await new Promise((r) => setTimeout(r, 50));
      harness.detectChanges();
    }
    expect(page.ringPct()).toBe(target);
    expect(page.ringText()).toBe(`${target}%`);
  }, 20_000);
});
