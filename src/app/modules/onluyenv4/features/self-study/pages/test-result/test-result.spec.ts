import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NotifyService } from '../../../../core/services/notify.service';
import { TestSessionStore } from '../../../../core/services/test-session.store';
import { TestResult } from './test-result';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const TEST_ID = 'TOANTHPT-1';
const ONE_SECTION_TEST_ID = 'TOANTHPT-2';

/**
 * Hạn 15 s cho cả file (mặc định 5 s): mỗi ca dựng nguyên màn chi tiết 24 câu
 * (HTML đề + lời giải). Đo 2026-12-08: chạy riêng trên Mac ca chậm nhất 1,37 s
 * (hàng lọc), nhưng trên edmicro2 khi máy đang chạy job khác 3 ca vượt 5 s
 * (job ee46, cf15) dù kết quả đúng — chập chờn theo tải, không phải lỗi.
 */
describe('TestResult', { timeout: 15_000 }, () => {
  let fixture: ComponentFixture<TestResult>;
  let el: HTMLElement;
  let router: Router;
  let cmp: TestResult;

  function setup(submitted: boolean, testId: string = TEST_ID) {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [TestResult],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ testId }) } },
        },
      ],
    });
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    if (submitted) {
      const store = TestBed.inject(TestSessionStore);
      store.start(testId);
      store.answer(`${testId}~0`, '3'); // Q0 đúng (240)
      store.answer(`${testId}~1`, '0'); // Q1 sai (đúng là B)
      // Câu 1 (đúng) và câu 3 (chưa làm) được đánh dấu lúc làm bài.
      store.toggleFlag(`${testId}~0`);
      store.toggleFlag(`${testId}~2`);
      store.submit(testId);
    }
    fixture = TestBed.createComponent(TestResult);
    cmp = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
  }

  afterEach(() => fixture?.destroy());

  const sidebar = () => el.querySelector('app-result-sidebar') as HTMLElement;

  const statValue = (label: string): string | null => {
    const dts = [...sidebar().querySelectorAll('dt')];
    const dt = dts.find((d) => d.textContent?.trim() === label);
    return dt?.nextElementSibling?.textContent?.trim() ?? null;
  };

  const chip = (label: string) =>
    [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes(label),
    ) as HTMLButtonElement;

  it('chưa nộp trong phiên thì báo rõ, không vẽ số liệu rỗng', () => {
    setup(false);
    expect(el.textContent).toContain('Chưa có kết quả');
    expect(el.querySelectorAll('app-question-view')).toHaveLength(0);
    expect(el.querySelectorAll('app-result-sidebar')).toHaveLength(0);
  });

  it('layout SC06: top bar sáng + sidebar trái + cột chi tiết 24 câu, KHÔNG còn footer navigator/header navy/watermark v1', () => {
    setup(true);
    expect(el.textContent).toContain('Quay lại');
    expect(el.textContent).toContain('Đề kiểm tra cuối học kì 1 - THPT Nguyễn Khuyến');
    expect(el.querySelectorAll('app-result-sidebar')).toHaveLength(1);
    expect(el.querySelectorAll('app-question-view')).toHaveLength(24);
    expect(el.querySelectorAll('app-player-header')).toHaveLength(0);
    expect(el.querySelectorAll('app-question-navigator')).toHaveLength(0);
    expect(el.querySelectorAll('app-exam-watermark')).toHaveLength(0);
    // Lưới 12 cột, tối đa 1440px (Stitch SC06).
    const grid = el.querySelector('.lg\\:grid-cols-12') as HTMLElement;
    expect(grid.className).toContain('max-w-[1440px]');
    // Tiêu đề phần trước câu đầu mỗi phần (Stitch SC06).
    expect(el.textContent).toContain('Phần 1: Câu hỏi Trắc nghiệm');
    expect(el.textContent).toContain('Phần 2: Câu hỏi Đúng / Sai');
  });

  it('sidebar: điểm /10, thống kê đúng/sai/bỏ qua, lưới 2 phần theo trạng thái', () => {
    setup(true);
    expect(sidebar().textContent).toContain('0.4');
    expect(sidebar().textContent).toContain('/ 10');
    expect(statValue('Số câu đúng')).toBe('1');
    expect(statValue('Số câu sai')).toBe('1');
    // 2026-11-26: THÊM "Số câu bỏ qua" (24 − 1 đúng − 1 sai), BỎ
    // "Tổng số câu" + "Tổng điểm đạt" khỏi sidebar.
    expect(statValue('Số câu bỏ qua')).toBe('22');
    expect(sidebar().textContent).not.toContain('Tổng số câu');
    expect(sidebar().textContent).not.toContain('Tổng điểm đạt');
    expect(statValue('Thời gian')).toBe('0 phút');
    expect(statValue('Tốc độ')).toBe('—');
    expect(statValue('Độ chính xác')).toBe('4%');
    expect(sidebar().textContent).toContain('Phần 1');
    expect(sidebar().textContent).toContain('Phần 2');
    // 2026-11-26: số cạnh tên phần là số câu đúng/tổng (1/22, 0/2), thay
    // cho điểm đạt/tổng (2/44, 0/4) trước đây.
    expect(sidebar().textContent).toContain('1/22');
    expect(sidebar().textContent).toContain('0/2');
    expect(sidebar().textContent).not.toContain('2/44');
    expect(sidebar().textContent).not.toContain('0/4');
    // Stitch SC06 không có link in (fidelity 2026-11-23).
    expect(sidebar().textContent).not.toContain('In đề');
    const aria = [...sidebar().querySelectorAll('[role="listitem"] button')].map((b) =>
      b.getAttribute('aria-label'),
    );
    expect(aria).toHaveLength(24);
    expect(aria[0]).toBe('Câu 1, đúng');
    expect(aria[1]).toBe('Câu 2, sai');
    expect(aria[2]).toBe('Câu 3, chưa làm');
    expect(aria[22]).toBe('Câu 23, chưa làm');
    expect(aria[23]).toBe('Câu 24, chưa làm');
  });

  it('thẻ câu: điểm x/y từng câu, 23 khối giải đáp (câu 6 không có lời giải), 2 câu Đúng/Sai', () => {
    setup(true);
    expect(el.textContent).toContain('(Điểm số: 2/2)');
    expect(el.textContent).toContain('(Điểm số: 0/2)');
    expect((el.textContent?.match(/Giải đáp/g) ?? []).length).toBe(23);
    expect(
      (el.textContent?.match(/Trong mỗi ý ở câu dưới đây, hãy chọn đúng hoặc sai\./g) ?? []).length,
    ).toBe(2);
  });

  it('câu đã đánh dấu lúc làm bài hiện badge "Đã đánh dấu" ở màn chi tiết', () => {
    setup(true);
    const views = [...el.querySelectorAll('app-question-view')];
    expect(views[0].textContent).toContain('Đã đánh dấu');
    expect(views[1].textContent).not.toContain('Đã đánh dấu');
    expect(views[2].textContent).toContain('Đã đánh dấu');
  });

  it('hàng lọc (khôi phục 2026-11-26): chip kèm số lượng, bấm chip lọc câu + mờ ô ngoài nhóm (Stitch SC06, Q14)', () => {
    setup(true);
    // Mock: 24 câu — đúng 1, sai 1, chưa làm 22, đánh dấu 2.
    expect(el.textContent).toContain('Tất cả (24)');
    expect(el.textContent).toContain('Câu đúng (1)');
    expect(el.textContent).toContain('Câu sai (1)');
    expect(el.textContent).toContain('Bỏ qua (22)');
    expect(el.textContent).toContain('Đã đánh dấu (2)');
    expect(el.querySelector('[aria-label="Lọc câu hỏi"]')).not.toBeNull();
    // Mặc định "Tất cả": đủ 24 câu, không ô mờ.
    expect(el.querySelectorAll('app-question-view')).toHaveLength(24);
    const dimmedCount = () =>
      [...sidebar().querySelectorAll('[role="listitem"]')].filter((h) =>
        (h as HTMLElement).parentElement?.className.includes('opacity-40'),
      ).length;
    expect(dimmedCount()).toBe(0);
    // Bấm "Câu đúng": chỉ 1 câu hiện, 23 ô mờ.
    chip('Câu đúng').click();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-question-view')).toHaveLength(1);
    expect(dimmedCount()).toBe(23);
    // Bấm "Bỏ qua": 22 câu hiện, 2 ô mờ.
    chip('Bỏ qua').click();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-question-view')).toHaveLength(22);
    expect(dimmedCount()).toBe(2);
    // Bấm "Đã đánh dấu": 2 câu hiện (câu 1 và câu 3), 22 ô mờ.
    chip('Đã đánh dấu').click();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-question-view')).toHaveLength(2);
    expect(dimmedCount()).toBe(22);
    // Bấm "Câu sai": 1 câu hiện.
    chip('Câu sai').click();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-question-view')).toHaveLength(1);
    // Về "Tất cả": đủ 24 câu, hết mờ.
    chip('Tất cả').click();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-question-view')).toHaveLength(24);
    expect(dimmedCount()).toBe(0);
  });

  it('thẻ tóm tắt mobile: điểm + đúng/sai/chưa làm; "Xem thống kê" mở/đóng sidebar (Stitch SC06, Q14)', () => {
    setup(true);
    expect(el.textContent).toContain('0.4 / 10');
    expect(el.textContent).toContain('Đúng 1 · Sai 1 · Chưa làm 22');
    const toggle = chip('Xem thống kê');
    expect(sidebar().className).toContain('hidden');
    toggle.click();
    fixture.detectChanges();
    expect(sidebar().className).not.toContain('hidden');
    expect(el.textContent).toContain('Ẩn thống kê');
  });

  it('bấm ô trong lưới sidebar thì cuộn tới câu đó', () => {
    setup(true);
    const scrollIntoView = vi.fn();
    window.HTMLElement.prototype.scrollIntoView = scrollIntoView;
    const buttons = sidebar().querySelectorAll('[role="listitem"] button');
    (buttons[5] as HTMLElement).click();
    expect(scrollIntoView).toHaveBeenCalled();
  });

  it('cuộn trang: listener cuộn cập nhật ô đang xem, tới đáy thì câu cuối — fix ring kẹt ở ô cuối sidebar (v5)', async () => {
    setup(true);
    expect(cmp.currentStepId()).toBe('TOANTHPT-1~0');
    window.dispatchEvent(new Event('scroll'));
    await wait(50);
    // jsdom không có layout (scrollHeight = 0) nên luôn coi như đã tới đáy.
    expect(cmp.currentStepId()).toBe('TOANTHPT-1~23');
  });

  it('bấm "Báo lỗi" ở màn chi tiết thì mở hộp báo lỗi đúng câu', () => {
    setup(true);
    const report = [...el.querySelectorAll('app-question-view button')].find((b) =>
      b.textContent?.includes('Báo lỗi'),
    ) as HTMLButtonElement;
    report.click();
    fixture.detectChanges();
    expect(cmp.reportOpen()).toBe(true);
    expect(cmp.reportTarget()?.stepIndex).toBe(0);
  });

  it('đề 1 phần (TOANTHPT-2): màn chi tiết ẨN tên phần — sidebar không tiêu đề nhóm, cột nội dung không pill nhãn phần, chỉ giữ caption hướng dẫn (2026-11-26, user chốt)', () => {
    setup(true, ONE_SECTION_TEST_ID);
    expect(el.querySelectorAll('app-question-view')).toHaveLength(10);
    // Sidebar: 10 ô, không tiêu đề nhóm "Phần 1" / số "X/Y" của phần.
    const cells = [...sidebar().querySelectorAll('[role="listitem"] button')].map((b) =>
      b.getAttribute('aria-label'),
    );
    expect(cells).toHaveLength(10);
    expect(sidebar().textContent).not.toContain('Phần');
    expect(sidebar().textContent).toContain('Danh sách câu hỏi');
    // Thống kê 7 mục vẫn đủ.
    expect(statValue('Số câu đúng')).not.toBeNull();
    expect(statValue('Số câu bỏ qua')).not.toBeNull();
    // Cột nội dung: không pill "Phần 1: Câu hỏi Trắc nghiệm", chỉ caption hướng dẫn.
    expect(el.textContent).not.toContain('Phần 1: Câu hỏi Trắc nghiệm');
    expect(el.textContent).toContain('Hãy chọn một đáp án đúng nhất cho mỗi câu hỏi.');
    // Chip lọc vẫn đủ với số lượng của đề 1 phần.
    expect(el.textContent).toContain('Tất cả (10)');
  });

  it('nút Quay lại về màn kết quả tổng quan', () => {
    setup(true);
    const btn = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Quay lại'),
    ) as HTMLButtonElement;
    btn.click();
    expect(router.navigate).toHaveBeenCalledWith([
      '/onluyenv4/self-study/tests',
      TEST_ID,
      'result',
    ]);
  });
});
