import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { TestSessionStore } from '../../../../core/services/test-session.store';
import { TestResultOverview } from './test-result-overview';

const TEST_ID = 'TOANTHPT-1';
const ONE_SECTION_TEST_ID = 'TOANTHPT-2';

describe('TestResultOverview', () => {
  let fixture: ComponentFixture<TestResultOverview>;
  let cmp: TestResultOverview;
  let router: Router;
  let el: HTMLElement;

  function setup(submitted = false, testId = TEST_ID): void {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [TestResultOverview],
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
    // Nộp TRƯỚC khi tạo component: màn tổng quan đọc snapshot trong constructor.
    // Nộp ngay sau khi bắt đầu nên thời gian làm bài = 0 phút.
    if (submitted) {
      const store = TestBed.inject(TestSessionStore);
      store.start(testId);
      store.answer(`${testId}~0`, '3'); // Q0 đúng
      store.answer(`${testId}~1`, '0'); // Q1 sai
      store.toggleFlag(`${testId}~2`); // Q2 đã lưu lúc làm bài
      store.submit(testId);
    }
    fixture = TestBed.createComponent(TestResultOverview);
    cmp = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
  }

  afterEach(() => fixture?.destroy());

  /** `motivation` là computed protected — đọc qua cast để kiểm luật Q17 mà không render lại. */
  const motivation = () =>
    (cmp as unknown as { motivation: () => string }).motivation();

  it('đề 2 phần: đủ 4 chip + bảng theo phần, số liệu tính từ data thật', () => {
    setup(true);
    expect(el.textContent).toContain('Hoàn thành bài kiểm tra');
    expect(el.textContent).toContain('Đề kiểm tra cuối học kì 1');
    expect(el.textContent).toContain('/ 10');
    expect(el.textContent).toContain('0.4');
    // Câu động viên theo điểm (Q17): 0.4 < 5 → "Cố gắng thêm ở lần sau nhé!".
    expect(el.textContent).toContain('Cố gắng thêm ở lần sau nhé!');
    // Nhãn "Chưa làm" (Q12), không còn "Bỏ qua".
    expect(el.textContent).toContain('Chưa làm');
    expect(el.textContent).not.toContain('Bỏ qua');
    const values = [...el.querySelectorAll('.grid .text-2xl.font-bold')].map((n) =>
      n.textContent?.trim(),
    );
    expect(values).toEqual(['1', '1', '22', '0 phút']);
    // Bảng là <table> thường (Stitch SC05), không còn ol-table.
    const rows = [...el.querySelectorAll('tbody tr')];
    expect(rows).toHaveLength(2);
    const cells = (r: Element): string[] =>
      [...r.querySelectorAll('td')].map((c) => c.textContent?.trim() ?? '');
    // Cột Điểm "đạt/tổng" (Q13): Phần 1 = 2/44, Phần 2 = 0/4.
    expect(cells(rows[0])).toEqual(['Phần 1', '2/44', '1', '1', '20']);
    expect(cells(rows[1])).toEqual(['Phần 2', '0/4', '0', '0', '2']);
    // Thẻ Điểm tổng viền vàng #ffc800 (Stitch SC05).
    const scoreCard = el.querySelector('[aria-label="Điểm tổng"]') as HTMLElement;
    expect(scoreCard.className).toContain('border-[#ffc800]');
    // Nút 3D: viền dưới dày + translate khi bấm (Q18).
    const detail = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Xem chi tiết'),
    ) as HTMLElement;
    expect(detail.className).toContain('border-b-4');
    expect(detail.className).toContain('border-brand-900');
    // Pháo hoa 4 góc hiện (Q2) — starburst 160px ở góc trái trên.
    expect(el.querySelector('svg[width="160"]')).not.toBeNull();
  });

  it('đề 1 phần: không có bảng kết quả theo phần, vẫn có pháo hoa + căn giữa', () => {
    setup(true, ONE_SECTION_TEST_ID);
    expect(el.textContent).toContain('Hoàn thành bài kiểm tra');
    expect(el.textContent).toContain('1.0');
    expect(el.querySelector('table')).toBeNull();
    expect(el.textContent).not.toContain('Kết quả theo từng phần');
    expect(el.querySelector('svg[width="160"]')).not.toBeNull();
    expect(el.textContent).toContain('Cố gắng thêm ở lần sau nhé!');
  });

  it('mascot + pháo hoa chuyển động vui vẻ; KHÔNG còn vòng tròn trắng sau mascot (2026-11-23)', () => {
    setup(true);
    // Mascot: đúng file happy.svg/Frame_2610008 (đã dùng), class animation
    // nhún nhảy áp trên chính <img>.
    const mascot = el.querySelector('img[src*="result-mascot.svg"]') as HTMLElement;
    expect(mascot).not.toBeNull();
    expect(mascot.className).toContain('result-mascot');
    // Vòng tròn trắng (đĩa bg-white/80 + viền #FDE68A) đã bỏ hẳn.
    expect(el.querySelector('.bg-white\\/80')).toBeNull();
    expect(el.querySelector('.border-\\[\\#FDE68A\\]')).toBeNull();
    // Pháo hoa 4 góc + 2 dải confetti có class animation (keyframes trong
    // test-result-overview.css; computed style kiểm ở browser thật).
    expect(el.querySelectorAll('.firework')).toHaveLength(4);
    expect(el.querySelectorAll('.confetti')).toHaveLength(2);
  });

  it('câu động viên đổi theo điểm: <5 cố gắng, 5–<8 tốt lắm, ≥8 xuất sắc (Q17)', () => {
    setup(true);
    expect(motivation()).toBe('Cố gắng thêm ở lần sau nhé!');
    cmp.result.set({ earnedPoints: 30, totalPoints: 48 } as never);
    expect(motivation()).toBe('Tốt lắm! Cố thêm một chút nữa nhé!');
    cmp.result.set({ earnedPoints: 40, totalPoints: 48 } as never);
    expect(motivation()).toBe('Xuất sắc! Bạn làm rất tốt!');
  });

  it('chưa nộp trong phiên: báo rõ "Chưa có kết quả"', () => {
    setup(false);
    expect(el.textContent).toContain('Chưa có kết quả');
  });

  it('bấm "Xem chi tiết" sang màn chi tiết', () => {
    setup(true);
    const btn = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Xem chi tiết'),
    ) as HTMLButtonElement;
    btn.click();
    expect(router.navigate).toHaveBeenCalledWith([
      '/onluyenv4/self-study/tests',
      TEST_ID,
      'result',
      'detail',
    ]);
  });

  it('bấm "Làm lại" mở pop-up xác nhận, bấm "Làm lại" trong pop-up thì mở modal hướng dẫn, bấm "Bắt đầu" vào lại màn làm bài', () => {
    setup(true);
    const redo = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Làm lại'),
    ) as HTMLButtonElement;
    redo.click();
    fixture.detectChanges();
    expect(cmp.redoOpen()).toBe(true);
    expect(cmp.guideOpen()).toBe(false);
    expect(el.textContent).toContain('Làm lại bài kiểm tra?');
    expect(el.textContent).toContain('Kết quả hiện tại (0.4 / 10) sẽ bị xóa');
    const confirm = [...el.querySelectorAll('[role="dialog"] button')].find((b) =>
      b.textContent?.includes('Làm lại'),
    ) as HTMLButtonElement;
    confirm.click();
    fixture.detectChanges();
    expect(cmp.redoOpen()).toBe(false);
    expect(cmp.guideOpen()).toBe(true);
    expect(el.textContent).toContain('Bắt đầu');
    const start = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.trim() === 'Bắt đầu',
    ) as HTMLButtonElement;
    start.click();
    expect(router.navigate).toHaveBeenCalledWith([
      '/onluyenv4/self-study/tests',
      TEST_ID,
      'attempt',
    ]);
  });

  it('bấm "Hủy" trong pop-up làm lại thì đóng, không mở modal hướng dẫn', () => {
    setup(true);
    const redo = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Làm lại'),
    ) as HTMLButtonElement;
    redo.click();
    fixture.detectChanges();
    expect(cmp.redoOpen()).toBe(true);
    const cancel = [...el.querySelectorAll('[role="dialog"] button')].find((b) =>
      b.textContent?.includes('Hủy'),
    ) as HTMLButtonElement;
    cancel.click();
    expect(cmp.redoOpen()).toBe(false);
    expect(cmp.guideOpen()).toBe(false);
  });

  it('bấm "Thoát" về danh sách đề', () => {
    setup(true);
    const exit = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Thoát'),
    ) as HTMLButtonElement;
    exit.click();
    expect(router.navigate).toHaveBeenCalledWith(['/onluyenv4/self-study/tests']);
  });
});
