import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Tests } from './tests';

/** Dữ liệu đồng bộ từ `TestSessionStore` + `tests.json` — vẽ một lần là đủ. */
describe('Tests', { timeout: 20_000 }, () => {
  let fixture: ComponentFixture<Tests>;
  let el: HTMLElement;
  let router: Router;

  const settle = () => fixture.detectChanges();

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [Tests],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(Tests);
    el = fixture.nativeElement;
  });

  it('đối chứng dương: 20 thẻ đề môn đầu tiên và dòng "1–20 trong 412"', () => {
    settle();
    expect(el.querySelectorAll('app-test-card')).toHaveLength(20);
    expect(el.textContent).toContain('1–20 trong 412');
    expect(el.textContent).toContain('Đề thi sát cấu trúc');
  });

  it('lưới 2 cột cả màn bé: base grid-cols-2, 3 cột từ 700px bề ngang khối', () => {
    settle();
    const classes = fixture.componentInstance.gridClasses();
    expect(classes).toContain('grid-cols-2');
    expect(classes).not.toContain('grid-cols-1');
    expect(classes).not.toContain('@[440px]:grid-cols-2');
    expect(classes).toContain('@[700px]:grid-cols-3');
    // Chế độ lưới mặc định: lưới hiện (không ẩn từ 640px như chế độ bảng).
    expect(classes).not.toContain('@[640px]:hidden');
  });

  it('cột môn trái hiện từ 768px bề ngang khối (màn 1280 chắc chắn hiện)', () => {
    settle();
    const row = el.querySelector('app-subject-list')!.parentElement!;
    expect(row.classList.contains('@[768px]:flex-row')).toBe(true);
    expect(row.classList.contains('@[900px]:flex-row')).toBe(false);
    const lists = [...el.querySelectorAll('app-subject-list')];
    const list = lists.find((n) => n.classList.contains('w-60'))!;
    const select = lists.find((n) => !n.classList.contains('w-60'))!;
    expect(list.classList.contains('@[768px]:block')).toBe(true);
    expect(list.classList.contains('@[900px]:block')).toBe(false);
    expect(select.classList.contains('@[768px]:hidden')).toBe(true);
    expect(select.classList.contains('@[900px]:hidden')).toBe(false);
  });

  it('cuộn xuống: cột môn, ô chọn môn và thanh lọc đều dính phía trên', () => {
    settle();
    const lists = [...el.querySelectorAll('app-subject-list')];
    const list = lists.find((n) => n.classList.contains('w-60'))!;
    expect(list.classList.contains('sticky')).toBe(true);
    const select = lists.find((n) => !n.classList.contains('w-60'))!;
    expect(select.classList.contains('sticky')).toBe(true);
    const filters = el.querySelector('app-test-filters')!;
    expect(filters.classList.contains('sticky')).toBe(true);
    // Vùng dính phải có nền đặc, không thì thẻ đề cuộn qua sẽ lộ phía sau.
    expect(filters.classList.contains('bg-neutral-secondary')).toBe(true);
    // Desktop (xl): thanh lọc dính từ mép trên (top-0) với pt-4, nên nội
    // dung vẫn bắt đầu ở 16px ngang hàng sidebar nhưng nền đặc phủ kín
    // khoảng 0–16px — thẻ đề không còn chui qua phía trên thanh lọc.
    expect(filters.classList.contains('xl:top-0')).toBe(true);
    expect(filters.classList.contains('xl:pt-4')).toBe(true);
    // Ô chọn môn (màn vừa) cũng phủ kín mép trên, không để hở 0–16px.
    expect(select.classList.contains('md:top-0')).toBe(true);
    expect(select.classList.contains('md:pt-4')).toBe(true);
    // Sidebar (desktop) dính đối xứng với thanh lọc: top-0 + pt-4, nên lúc
    // chưa cuộn thẻ môn bắt đầu ở đỉnh hàng + 16px, ngang ô search (cũng
    // +16px do xl:pt-4) — không còn lệch 17px như bản sidebar top-4 cũ.
    expect(list.classList.contains('top-0')).toBe(true);
    expect(list.classList.contains('pt-4')).toBe(true);
  });

  it('thẻ "Đề đang làm" hiện 13/24 câu', () => {
    settle();
    expect(el.querySelector('app-resume-test-card')?.textContent).toContain('13/24 câu');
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
