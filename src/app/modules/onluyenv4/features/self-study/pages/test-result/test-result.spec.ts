import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NotifyService } from '../../../../core/services/notify.service';
import { TestSessionStore } from '../../../../core/services/test-session.store';
import { TestResult } from './test-result';

const TEST_ID = 'TOANTHPT-1';
const ONE_SECTION_TEST_ID = 'TOANTHPT-2';

describe('TestResult', () => {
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

  const chip = (label: string) =>
    [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes(label),
    ) as HTMLButtonElement;

  /** Ô danh sách câu hỏi trong footer (role listitem, theo thứ tự câu). */
  const cells = () =>
    [...el.querySelectorAll('footer [role="listitem"]')] as HTMLButtonElement[];

  const footer = () => el.querySelector('footer') as HTMLElement;

  it('chưa nộp trong phiên thì báo rõ, không vẽ số liệu rỗng', () => {
    setup(false);
    expect(el.textContent).toContain('Chưa có kết quả');
    expect(el.querySelectorAll('app-question-view')).toHaveLength(0);
    expect(el.querySelectorAll('app-result-sidebar')).toHaveLength(0);
    expect(el.querySelector('footer')).toBeNull();
  });

  it('layout SC06 (chỉ danh sách câu + footer chip lọc/danh sách câu, user chốt 2026-12-04): top bar sáng + 24 câu, KHÔNG sidebar/thẻ tóm tắt/điểm tổng, KHÔNG footer navigator/header navy/watermark v1', () => {
    setup(true);
    expect(el.textContent).toContain('Quay lại');
    expect(el.textContent).toContain('Đề kiểm tra cuối học kì 1 - THPT Nguyễn Khuyến');
    // Không còn sidebar, không còn thẻ tóm tắt mobile, không còn điểm tổng.
    expect(el.querySelectorAll('app-result-sidebar')).toHaveLength(0);
    expect(el.textContent).not.toContain('Điểm tổng');
    expect(el.textContent).not.toContain('Xem thống kê');
    expect(el.textContent).not.toContain('Ẩn thống kê');
    expect(el.textContent).not.toContain('Số câu đúng');
    expect(el.textContent).not.toContain('Số câu sai');
    expect(el.textContent).not.toContain('Số câu bỏ qua');
    expect(el.textContent).not.toContain('Độ chính xác');
    expect(el.textContent).not.toContain('Tốc độ');
    expect(el.textContent).not.toContain('Danh sách câu hỏi');
    expect(el.querySelectorAll('app-question-view')).toHaveLength(24);
    expect(el.querySelectorAll('app-player-header')).toHaveLength(0);
    expect(el.querySelectorAll('app-question-navigator')).toHaveLength(0);
    expect(el.querySelectorAll('app-exam-watermark')).toHaveLength(0);
    // Cột danh sách chiếm toàn bộ container, tối đa 1440px (không còn grid 12 cột chia 3/9).
    const main = el.querySelector('main') as HTMLElement;
    expect(main.className).toContain('max-w-[1440px]');
    expect(el.querySelector('.lg\\:grid-cols-12')).toBeNull();
    // Tiêu đề phần trước câu đầu mỗi phần (Stitch SC06).
    expect(el.textContent).toContain('Phần 1: Câu hỏi Trắc nghiệm');
    expect(el.textContent).toContain('Phần 2: Câu hỏi Đúng / Sai');
  });

  it('footer dính đáy (2026-12-04): chip lọc + danh sách câu hỏi đều ở footer, đầu nội dung còn 0 chip', () => {
    setup(true);
    const f = footer();
    expect(f).not.toBeNull();
    expect(f.className).toContain('sticky');
    expect(f.className).toContain('bottom-0');
    // Chip lọc đã chuyển xuống footer, đầu nội dung không còn chip nào.
    expect(f.querySelector('[aria-label="Lọc câu hỏi"]')).not.toBeNull();
    expect(el.querySelector('main [aria-label="Lọc câu hỏi"]')).toBeNull();
    // Hàng 2: danh sách câu hỏi đủ 24 ô, mỗi ô 32×32.
    expect(f.querySelector('[aria-label="Danh sách câu hỏi"]')).not.toBeNull();
    expect(cells()).toHaveLength(24);
    for (const c of cells()) {
      expect(c.className).toContain('h-8');
      expect(c.className).toContain('w-8');
    }
    // Đáy trang chừa chỗ cho footer để thẻ câu cuối cuộn lên xem được trọn vẹn.
    const main = el.querySelector('main') as HTMLElement;
    expect(main.className).toContain('pb-32');
  });

  it('footer danh sách câu: trạng thái ô đúng/sai/bỏ qua + chấm vàng câu đã đánh dấu (2026-12-04)', () => {
    setup(true);
    // Mock: Q0 đúng + đánh dấu, Q1 sai, Q2 chưa làm + đánh dấu, còn lại chưa làm.
    const cs = cells();
    expect(cs).toHaveLength(24);
    expect(cs[0].getAttribute('aria-label')).toBe('Câu 1, đúng, đã đánh dấu');
    expect(cs[0].className).toContain('bg-success');
    expect(cs[0].querySelector('.bg-warning')).not.toBeNull();
    expect(cs[1].getAttribute('aria-label')).toBe('Câu 2, sai');
    expect(cs[1].className).toContain('bg-danger');
    expect(cs[1].querySelector('.bg-warning')).toBeNull();
    expect(cs[2].getAttribute('aria-label')).toBe('Câu 3, chưa làm, đã đánh dấu');
    expect(cs[2].className).toContain('bg-neutral-200');
    expect(cs[2].querySelector('.bg-warning')).not.toBeNull();
    expect(cs[3].getAttribute('aria-label')).toBe('Câu 4, chưa làm');
    // Chưa bấm ô nào: chưa có ô hiện tại.
    expect(cmp.currentStepId()).toBe('');
    expect(cs.some((c) => c.className.includes('ring-2'))).toBe(false);
  });

  it('bấm ô ở footer: đặt ô hiện tại (ring) + cuộn tới thẻ câu đó; lọc không đổi trạng thái ô', () => {
    setup(true);
    const target = el.querySelector(
      '[data-step-id="TOANTHPT-1~2"]',
    ) as HTMLElement;
    expect(target).not.toBeNull();
    // QE44 F1: jumpTo cuộn thẻ bên trong (ol-card có scroll-mt-36), không cuộn host.
    const card = target.querySelector('[id^="question-"]') as HTMLElement;
    expect(card).not.toBeNull();
    const scrollSpy = vi.fn();
    Object.defineProperty(card, 'scrollIntoView', {
      value: scrollSpy,
      configurable: true,
    });
    cells()[2].click();
    fixture.detectChanges();
    expect(cmp.currentStepId()).toBe('TOANTHPT-1~2');
    expect(scrollSpy).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
    const cs = cells();
    expect(cs[2].className).toContain('ring-2');
    expect(cs[2].getAttribute('aria-current')).toBe('true');
    expect(cs[2].getAttribute('aria-label')).toBe('Câu 3, chưa làm, đang chọn, đã đánh dấu');
    expect(cs[0].className).not.toContain('ring-2');
    // Lọc "Câu đúng": chỉ 1 thẻ câu hiện, nhưng ô footer vẫn đủ 24 và trạng thái không đổi.
    chip('Câu đúng').click();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-question-view')).toHaveLength(1);
    expect(cells()).toHaveLength(24);
    expect(cells()[0].className).toContain('bg-success');
    expect(cells()[2].className).toContain('ring-2');
  });

  it('QE44 F1: host thẻ câu mang scroll-mt-36 để bấm ô footer không bị header dính che @390', () => {
    setup(true);
    const hosts = [...el.querySelectorAll('app-question-view[data-step-id]')] as HTMLElement[];
    expect(hosts).toHaveLength(24);
    for (const h of hosts) {
      expect(h.className).toContain('scroll-mt-36');
    }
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

  it('hàng lọc (khôi phục 2026-11-26, nay ở footer): chip kèm số lượng, bấm chip lọc câu (Stitch SC06, Q14)', () => {
    setup(true);
    // Mock: 24 câu — đúng 1, sai 1, chưa làm 22, đánh dấu 2.
    expect(el.textContent).toContain('Tất cả (24)');
    expect(el.textContent).toContain('Câu đúng (1)');
    expect(el.textContent).toContain('Câu sai (1)');
    expect(el.textContent).toContain('Bỏ qua (22)');
    expect(el.textContent).toContain('Đã đánh dấu (2)');
    expect(el.querySelector('[aria-label="Lọc câu hỏi"]')).not.toBeNull();
    // Chip lọc nằm trong footer, không còn ở đầu nội dung.
    expect(chip('Câu đúng').closest('footer')).not.toBeNull();
    // Mặc định "Tất cả": đủ 24 câu.
    expect(el.querySelectorAll('app-question-view')).toHaveLength(24);
    // Bấm "Câu đúng": chỉ 1 câu hiện.
    chip('Câu đúng').click();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-question-view')).toHaveLength(1);
    // Bấm "Bỏ qua": 22 câu hiện.
    chip('Bỏ qua').click();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-question-view')).toHaveLength(22);
    // Bấm "Đã đánh dấu": 2 câu hiện (câu 1 và câu 3).
    chip('Đã đánh dấu').click();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-question-view')).toHaveLength(2);
    // Bấm "Câu sai": 1 câu hiện.
    chip('Câu sai').click();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-question-view')).toHaveLength(1);
    // Về "Tất cả": đủ 24 câu.
    chip('Tất cả').click();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-question-view')).toHaveLength(24);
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

  it('đề 1 phần (TOANTHPT-2): màn chi tiết ẨN tên phần — không pill nhãn phần, chỉ giữ caption hướng dẫn (2026-11-26, user chốt)', () => {
    setup(true, ONE_SECTION_TEST_ID);
    expect(el.querySelectorAll('app-question-view')).toHaveLength(10);
    expect(el.querySelectorAll('app-result-sidebar')).toHaveLength(0);
    expect(el.textContent).not.toContain('Điểm tổng');
    // Cột nội dung: không pill "Phần 1: Câu hỏi Trắc nghiệm", chỉ caption hướng dẫn.
    expect(el.textContent).not.toContain('Phần 1: Câu hỏi Trắc nghiệm');
    expect(el.textContent).toContain('Hãy chọn một đáp án đúng nhất cho mỗi câu hỏi.');
    // Chip lọc vẫn đủ với số lượng của đề 1 phần.
    expect(el.textContent).toContain('Tất cả (10)');
    // Footer danh sách câu: 10 ô, không nhãn phần.
    expect(cells()).toHaveLength(10);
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
