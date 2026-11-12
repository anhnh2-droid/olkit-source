import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { describe, expect, it } from 'vitest';
import { HeaderSlotStore } from '../../../../core/services/header-slot.store';
import { AssignmentDetail } from './assignment-detail';

async function open(url: string) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: 'onluyenv4/reports/assignments', children: [] },
        { path: 'onluyenv4/reports/assignments/:assignmentId', component: AssignmentDetail },
      ]),
    ],
  });
  const harness = await RouterTestingHarness.create();
  const page = await harness.navigateByUrl(url, AssignmentDetail);
  harness.detectChanges();
  return { harness, page, el: harness.routeNativeElement as HTMLElement };
}

describe('AssignmentDetail', () => {
  it('bài ngân hàng câu: đủ học sinh của lớp, số đã nộp khớp bảng, có dữ liệu câu', async () => {
    const { page, el } = await open('/onluyenv4/reports/assignments/10A1-math-10');
    const a = page.assignment();
    expect(a?.source).toBe('question-bank');
    expect(page.rows()).toHaveLength(40);
    expect(page.submitted()).toBe(page.rows().filter((r) => r.status !== 'not-submitted').length);
    expect(page.questions()).toHaveLength(a?.questionCount ?? -1);
    expect(el.querySelector('h2')?.textContent).toContain(a?.title);
    expect(el.textContent).not.toContain('Trợ lý AI'); // Phase 1 không có AI
  }, 20_000);

  it('bài nộp tệp: không có dữ liệu câu, biểu đồ hiện trạng thái trống', async () => {
    const { page, el } = await open('/onluyenv4/reports/assignments/10A1-math-1');
    expect(page.assignment()?.questionCount).toBeNull();
    expect(page.questions()).toEqual([]);
    expect(el.textContent).toContain('Bài nộp dạng tệp');
  }, 20_000);

  it('mã bài không tồn tại: trạng thái "Không tìm thấy bài tập"', async () => {
    const { page, el } = await open('/onluyenv4/reports/assignments/khong-co');
    expect(page.assignment()).toBeNull();
    expect(el.textContent).toContain('Không tìm thấy bài tập');
  }, 20_000);

  it('nút quay lại về báo cáo và giữ nguyên bộ lọc trên URL', async () => {
    const { harness } = await open(
      '/onluyenv4/reports/assignments/10A1-math-10?class=10A1&tab=all',
    );
    const back = TestBed.inject(HeaderSlotStore).back();
    expect(back?.label).toBe('Báo cáo bài tập');
    back?.onBack?.();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/onluyenv4/reports/assignments?class=10A1&tab=all');
  }, 20_000);
});
