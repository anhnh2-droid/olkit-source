import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TestListComponent } from './test-list.component';

/** Dữ liệu đồng bộ từ `TestSessionStore` + `tests.json` — vẽ một lần là đủ. */
describe('TestListComponent', { timeout: 20_000 }, () => {
  let fixture: ComponentFixture<TestListComponent>;
  let el: HTMLElement;
  let router: Router;

  const settle = () => fixture.detectChanges();

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [TestListComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(TestListComponent);
    el = fixture.nativeElement;
  });

  it('đối chứng dương: 20 thẻ đề môn đầu tiên và dòng "1–20 trong 412"', () => {
    settle();
    expect(el.querySelectorAll('app-test-card')).toHaveLength(20);
    expect(el.textContent).toContain('1–20 trong 412');
    expect(el.textContent).toContain('Đề thi sát cấu trúc');
  });

  it('thẻ "Đề đang làm" hiện 13/22 câu', () => {
    settle();
    expect(el.querySelector('app-resume-test-card')?.textContent).toContain('13/22 câu');
  });

  it('bấm "Làm ngay" mở modal hướng dẫn, chưa rời trang', () => {
    settle();
    const nav = vi.spyOn(router, 'navigate');
    const todo = [...el.querySelectorAll('app-test-card button')].find((b) =>
      b.textContent?.includes('Làm ngay'),
    ) as HTMLButtonElement;
    todo.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.guideOpen()).toBe(true);
    expect(nav).not.toHaveBeenCalled();
  });

  it('bấm "Bắt đầu" trong modal thì vào màn làm bài của đúng đề', () => {
    settle();
    const nav = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const cmp = fixture.componentInstance;
    const test = cmp.page().items.find((t) => t.status === 0)!;
    cmp.openTest(test);
    cmp.startPending();
    expect(nav).toHaveBeenCalledWith(['/onluyenv4/self-study/tests', test.testId, 'attempt']);
  });

  it('đổi bộ lọc thì ghi lên đường dẫn và về trang 1', () => {
    settle();
    const nav = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.componentInstance.updateFilters({ province: '1' });
    const params = nav.mock.calls[0][1]!.queryParams!;
    expect(params['province']).toBe('1');
    expect(params['page']).toBeNull();
  });

  it('chuyển trang thì giữ số trang mới', () => {
    settle();
    const nav = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.componentInstance.updateFilters({ page: 3 });
    expect(nav.mock.calls[0][1]!.queryParams!['page']).toBe('3');
  });
});
