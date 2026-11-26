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
    // Tên đề đã chuyển lên header (2026-11-25) — h1 chứa tên đề.
    expect(el.querySelector('header h1')?.textContent).toContain('Đề kiểm tra cuối học kì 1');
    expect(el.textContent).toContain('Đề kiểm tra cuối học kì 1');
    expect(el.textContent).toContain('/ 10');
    // Điểm hiển thị dấu phẩy, 2 thập phân (user 2026-11-26):
    // setup trả lời đúng 1/24 câu = 2/48 điểm → 0,4166… → "0,42".
    expect(el.textContent).toContain('0,42');
    expect(el.textContent).not.toContain('0.4');
    // Câu động viên theo điểm (Q17): 0.4 < 5 → "Cố gắng thêm ở lần sau nhé!".
    expect(el.textContent).toContain('Cố gắng thêm ở lần sau nhé!');
    // Nhãn box thống kê "Bỏ qua" (user 2026-11-26, đảo Q12 — CHỈ 4 box);
    // bảng theo phần vẫn giữ cột "Chưa làm".
    const stats0 = el.querySelector('[aria-label="Thống kê bài làm"]');
    expect(stats0?.textContent).toContain('Bỏ qua');
    expect(stats0?.textContent).not.toContain('Chưa làm');
    expect(el.querySelector('thead')?.textContent).toContain('Chưa làm');
    const values = [...el.querySelectorAll('.grid .text-2xl.font-bold')].map((n) =>
      n.textContent?.trim(),
    );
    expect(values).toEqual(['1', '1', '22', '0 phút']);
    // Bảng là <table> thường (Stitch SC05), không còn ol-table.
    const rows = [...el.querySelectorAll('tbody tr')];
    expect(rows).toHaveLength(2);
    // Tiêu đề cột mới (exam-check 2026-11-25): bỏ cột Điểm, thêm Tổng số câu.
    const headers = [...el.querySelectorAll('thead th')].map((h) => h.textContent?.trim());
    expect(headers).toEqual(['Phần thi', 'Tổng số câu', 'Đúng', 'Sai', 'Chưa làm']);
    // Angular lược whitespace giữa các element nên textContent của ô Phần thi
    // nối liền "Phần 1" + "2/44" — nối text từng node con bằng khoảng trắng.
    const cells = (r: Element): string[] =>
      [...r.querySelectorAll('td')].map((c) =>
        [...c.childNodes].map((n) => n.textContent?.trim() ?? '').filter(Boolean).join(' '),
      );
    // Chỉ số điểm "đạt/tổng" gắn cuối thanh trong ô Phần thi (Q13):
    // Phần 1 = 2/44, 22 câu; Phần 2 = 0/4, 2 câu.
    expect(cells(rows[0])).toEqual(['Phần 1 2/44', '22', '1', '1', '20']);
    expect(cells(rows[1])).toEqual(['Phần 2 0/4', '2', '0', '0', '2']);
    // Hàng điểm theo ảnh user gửi (2026-11-26): không còn card viền vàng/
    // nền trắng — cúp + "Điểm của bạn", điểm lớn, kẻ mỏng dưới hàng.
    const scoreRow = el.querySelector('[aria-label="Điểm của bạn"]') as HTMLElement;
    expect(scoreRow).not.toBeNull();
    expect(scoreRow.className).not.toContain('border-[#ffc800]');
    expect(scoreRow.className).not.toContain('bg-white');
    expect(scoreRow.className).toContain('border-b');
    // Header trong suốt, không sticky — không còn dải trắng.
    const header = el.querySelector('header') as HTMLElement;
    expect(header.className).not.toContain('bg-neutral-primary');
    expect(header.className).not.toContain('border-b');
    expect(header.className).not.toContain('sticky');
    // Nút 3D: viền dưới dày + translate khi bấm (Q18).
    const detail = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Xem chi tiết'),
    ) as HTMLElement;
    expect(detail.className).toContain('border-b-4');
    expect(detail.className).toContain('border-brand-900');
    // Pháo hoa 4 góc hiện (Q2) — starburst 160px ở góc trái trên.
    expect(el.querySelector('svg[width="160"]')).not.toBeNull();
  });

  it('4 box thống kê pastel theo ảnh user gửi (2026-11-26): nhãn + màu + 2×2 ở mobile', () => {
    setup(true);
    const stats = el.querySelector('[aria-label="Thống kê bài làm"]') as HTMLElement;
    expect(stats).not.toBeNull();
    // Nhãn 4 box: Câu đúng / Câu sai / Bỏ qua / Thời gian.
    for (const label of ['Câu đúng', 'Câu sai', 'Bỏ qua', 'Thời gian']) {
      expect(stats.textContent).toContain(label);
    }
    // Màu nền pastel lấy mẫu từ ảnh + không còn card trắng/dải đầu màu.
    const boxes = [...stats.children] as HTMLElement[];
    expect(boxes).toHaveLength(4);
    expect(boxes[0].className).toContain('bg-[#e8f8ee]');
    expect(boxes[1].className).toContain('bg-[#fde9ec]');
    expect(boxes[2].className).toContain('bg-[#fff5df]');
    expect(boxes[3].className).toContain('bg-[#e8eeff]');
    expect(stats.querySelector('.bg-white')).toBeNull();
    // Lưới 2 cột ở mobile, 4 cột từ lg (2×2 ở 390/768).
    expect(stats.className).toContain('grid-cols-2');
    expect(stats.className).toContain('lg:grid-cols-4');
    expect(stats.className).not.toContain('md:grid-cols-4');
  });

  it('đề 1 phần: không có bảng kết quả theo phần, vẫn có pháo hoa + căn giữa', () => {
    setup(true, ONE_SECTION_TEST_ID);
    // Tên đề đã chuyển lên header (2026-11-25) — h1 chứa tên đề thật.
    const h1 = el.querySelector('header h1');
    expect(h1?.textContent?.trim().length).toBeGreaterThan(0);
    expect(h1?.textContent).not.toContain('Hoàn thành bài kiểm tra');
    expect(el.textContent).toContain('1,00');
    expect(el.querySelector('table')).toBeNull();
    expect(el.textContent).not.toContain('Kết quả theo từng phần');
    expect(el.querySelector('svg[width="160"]')).not.toBeNull();
    expect(el.textContent).toContain('Cố gắng thêm ở lần sau nhé!');
  });

  it('mascot + pháo hoa chuyển động vui vẻ; KHÔNG còn vòng tròn trắng sau mascot (2026-11-23)', () => {
    setup(true);
    // Mascot đổi theo điểm (5 mức, user duyệt 2026-11-25): setup nộp được
    // 0.4/10 → mức [0,5) = cú buồn; class animation nhún nhảy áp trên <img>.
    const mascot = el.querySelector('img.result-mascot') as HTMLImageElement;
    expect(mascot).not.toBeNull();
    expect(mascot.getAttribute('src')).toContain('result-mascot-sad.webp');
    expect(mascot.className).toContain('result-mascot');
    // Vòng tròn trắng (đĩa bg-white/80 + viền #FDE68A) đã bỏ hẳn.
    expect(el.querySelector('.bg-white\\/80')).toBeNull();
    expect(el.querySelector('.border-\\[\\#FDE68A\\]')).toBeNull();
    // Pháo hoa 4 góc + 2 dải confetti có class animation (keyframes trong
    // test-result-overview.css; computed style kiểm ở browser thật).
    expect(el.querySelectorAll('.firework')).toHaveLength(4);
    expect(el.querySelectorAll('.confetti')).toHaveLength(2);
  });

  it('câu động viên + mascot đổi theo 5 mức điểm (Q17 — user duyệt 2026-11-25)', () => {
    setup(true);
    const mascot = () => (cmp as unknown as { mascotSrc: () => string }).mascotSrc();
    // 0.4/10 → [0,5) cú buồn.
    expect(motivation()).toBe('Cố gắng thêm ở lần sau nhé!');
    expect(mascot()).toContain('result-mascot-sad.webp');
    // Ngưỡng: đúng 5 → [5,7), đúng 7 → [7,8), đúng 8 → [8,9), đúng 9 → [9,10].
    cmp.result.set({ earnedPoints: 5, totalPoints: 10 } as never);
    expect(motivation()).toBe('Tốt lắm! Cố thêm một chút nữa nhé!');
    expect(mascot()).toContain('result-mascot-smile.webp');
    cmp.result.set({ earnedPoints: 7, totalPoints: 10 } as never);
    expect(motivation()).toBe('Giỏi lắm! Bạn đang tiến bộ rất nhanh!');
    expect(mascot()).toContain('result-mascot-happy.webp');
    cmp.result.set({ earnedPoints: 8, totalPoints: 10 } as never);
    expect(motivation()).toBe('Xuất sắc! Bạn làm rất tốt!');
    expect(mascot()).toContain('result-mascot-excited.webp');
    cmp.result.set({ earnedPoints: 9, totalPoints: 10 } as never);
    expect(motivation()).toBe('Hoàn hảo! Không gì có thể ngăn bạn!');
    expect(mascot()).toContain('result-mascot-celebrate.webp');
    cmp.result.set({ earnedPoints: 10, totalPoints: 10 } as never);
    expect(motivation()).toBe('Hoàn hảo! Không gì có thể ngăn bạn!');
    expect(mascot()).toContain('result-mascot-celebrate.webp');
  });

  it('chưa nộp trong phiên: báo rõ "Chưa có kết quả"', () => {
    setup(false);
    expect(el.textContent).toContain('Chưa có kết quả');
    // Chưa có kết quả thì header giữ tiêu đề mặc định.
    expect(el.querySelector('header h1')?.textContent).toContain('Hoàn thành bài kiểm tra');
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
    expect(el.textContent).toContain('Kết quả hiện tại (0,42 / 10) sẽ bị xóa');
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

  it('nền trời theo file nen.html (2026-11-25): gradient + quầng/mây/chấm/sao/sóng; tên đề trong header', () => {
    setup(true);
    // Lớp nền gradient trên root + lớp trời đủ thành phần.
    expect(el.querySelector('.result-bg')).not.toBeNull();
    const sky = el.querySelector('.result-sky');
    expect(sky).not.toBeNull();
    expect(el.querySelectorAll('.result-sky .orb')).toHaveLength(2);
    expect(el.querySelectorAll('.result-sky .cloud')).toHaveLength(2);
    expect(el.querySelectorAll('.result-sky .dot')).toHaveLength(4);
    expect(el.querySelectorAll('.result-sky .spark')).toHaveLength(3);
    // Lớp trang trí không chặn tương tác.
    expect(sky?.getAttribute('aria-hidden')).toBe('true');
    // Sóng nước đáy trang: SVG 1440×240, 2 lớp path.
    const wave = el.querySelector('svg.result-wave');
    expect(wave).not.toBeNull();
    expect(wave?.getAttribute('viewBox')).toBe('0 0 1440 240');
    expect(wave?.querySelectorAll('path')).toHaveLength(2);
    // Tên đề trong header h1, không còn dòng tên đề dưới mascot.
    const h1 = el.querySelector('header h1');
    expect(h1?.textContent).toContain('Đề kiểm tra cuối học kì 1');
    expect(
      [...el.querySelectorAll('main p')].some((p) =>
        p.textContent?.includes('Đề kiểm tra cuối học kì 1'),
      ),
    ).toBe(false);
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
