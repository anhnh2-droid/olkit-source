import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resetTestSessions } from '../../../../data/tu-hoc/test-session.data';
import { resetTestStatuses } from '../../../../data/tu-hoc/tests.data';
import { TestListComponent } from './test-list.component';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Mock trễ 600ms/lượt; môn học về rồi danh sách mới gọi → chờ ~1,4 giây. */
describe('TestListComponent', { timeout: 20_000 }, () => {
  let fixture: ComponentFixture<TestListComponent>;
  let el: HTMLElement;
  let router: Router;

  const settle = async (ms = 1400) => {
    fixture.detectChanges();
    await wait(ms);
    fixture.detectChanges();
  };

  beforeEach(() => {
    resetTestStatuses();
    resetTestSessions();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [TestListComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(TestListComponent);
    el = fixture.nativeElement;
  });

  it('trước khi dữ liệu về thì hiện khung xương, chưa có thẻ đề', () => {
    fixture.detectChanges();
    expect(el.querySelectorAll('app-test-card')).toHaveLength(0);
    expect(el.querySelectorAll('ol-skeleton').length).toBeGreaterThan(0);
  });

  it('đối chứng dương: 20 thẻ đề môn đầu tiên và dòng "1–20 trong 412"', async () => {
    await settle();
    expect(el.querySelectorAll('app-test-card')).toHaveLength(20);
    expect(el.textContent).toContain('1–20 trong 412');
    expect(el.textContent).toContain('Đề thi sát cấu trúc');
  });

  it('thẻ "Đề đang làm" hiện 13/22 câu', async () => {
    await settle();
    expect(el.querySelector('app-resume-test-card')?.textContent).toContain('13/22 câu');
  });

  it('bấm "Làm ngay" mở modal hướng dẫn, chưa rời trang', async () => {
    await settle();
    const nav = vi.spyOn(router, 'navigate');
    const todo = [...el.querySelectorAll('app-test-card button')].find((b) =>
      b.textContent?.includes('Làm ngay'),
    ) as HTMLButtonElement;
    todo.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.guideOpen()).toBe(true);
    expect(nav).not.toHaveBeenCalled();
  });

  it('bấm "Bắt đầu" trong modal thì vào màn làm bài của đúng đề', async () => {
    await settle();
    const nav = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const cmp = fixture.componentInstance;
    const test = cmp.page().items.find((t) => t.status === 0)!;
    cmp.openTest(test);
    cmp.startPending();
    expect(nav).toHaveBeenCalledWith(['/onluyenv4/self-study/tests', test.testId, 'attempt']);
  });

  it('đổi bộ lọc thì ghi lên đường dẫn và về trang 1', async () => {
    await settle();
    const nav = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.componentInstance.updateFilters({ province: '1' });
    const params = nav.mock.calls[0][1]!.queryParams!;
    expect(params['province']).toBe('1');
    expect(params['page']).toBeNull();
  });

  it('chuyển trang thì giữ số trang mới', async () => {
    await settle();
    const nav = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.componentInstance.updateFilters({ page: 3 });
    expect(nav.mock.calls[0][1]!.queryParams!['page']).toBe('3');
  });
});
