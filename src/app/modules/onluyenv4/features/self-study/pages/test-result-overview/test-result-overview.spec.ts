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

  /** `cheer`/`scoreColor`/`stars` là computed protected — đọc qua cast. */
  const cheer = () => (cmp as unknown as { cheer: () => string }).cheer();
  const scoreColor = () =>
    (cmp as unknown as { scoreColor: () => string }).scoreColor();
  const stars = () => (cmp as unknown as { stars: () => number }).stars();
  const fmtNum = (v: number) =>
    (cmp as unknown as { fmtNum: (v: number) => string }).fmtNum(v);

  it('đề 2 phần: hàng điểm + 4 box + bảng 3 cột, số liệu tính từ data thật', async () => {
    setup(true);
    // Tên đề đã chuyển lên header (2026-11-25) — h1 chứa tên đề.
    expect(el.querySelector('header h1')?.textContent).toContain('Đề kiểm tra cuối học kì 1');
    expect(el.textContent).toContain('Đề kiểm tra cuối học kì 1');
    expect(el.textContent).toContain('/ 10');
    // Điểm hiển thị vi-VN, tối đa 2 thập phân (file index.html 2026-11-26):
    // setup trả lời đúng 1/24 câu = 2/48 điểm → 0,4166… → "0,42".
    // Điểm đếm tăng 1000ms nên chờ animation xong.
    await vi.waitFor(
      () => {
        expect(el.querySelector('.score b')?.textContent?.trim()).toBe('0,42');
      },
      { timeout: 5000, interval: 50 },
    );
    expect(el.textContent).not.toContain('0.4');
    // Câu động viên theo sao (file index.html): 0.42 < 5 → 0 sao.
    expect(el.textContent).toContain(
      'Đây chỉ là bài luyện, sai ở đây để vững hơn khi thi thật nhé!',
    );
    // Nhãn "Bỏ qua" ở cả 4 box lẫn cột bảng (file index.html bỏ "Chưa làm"
    // khỏi màn này — đảo Q12 mở rộng).
    const stats0 = el.querySelector('[aria-label="Thống kê bài làm"]');
    expect(stats0?.textContent).toContain('Bỏ qua');
    expect(stats0?.textContent).not.toContain('Chưa làm');
    expect(el.querySelector('thead')?.textContent).toContain('Bỏ qua');
    expect(el.querySelector('thead')?.textContent).not.toContain('Chưa làm');
    // Bảng là <table> thường (Stitch SC05), không còn ol-table.
    const rows = [...el.querySelectorAll('tbody tr')];
    expect(rows).toHaveLength(2);
    // Tiêu đề cột mới (file index.html 2026-11-26): bỏ cột Tổng số câu,
    // cột "Chưa làm" đổi thành "Bỏ qua".
    const headers = [...el.querySelectorAll('thead th')].map((h) => h.textContent?.trim());
    expect(headers).toEqual(['Phần thi', 'Đúng', 'Sai', 'Bỏ qua']);
    // Angular lược whitespace giữa các element trong template nên
    // textContent của ô Phần thi nối liền "Phần 1" + "2/44" — đọc tên phần
    // và chỉ số điểm riêng rồi nối bằng khoảng trắng.
    const cells = (r: Element): string[] =>
      [...r.querySelectorAll('td')].map((c) => {
        const name = c.querySelector('.p-name');
        const pt = c.querySelector('.p-pt');
        if (name && pt) return `${name.textContent?.trim()} ${pt.textContent?.trim()}`;
        return (c.textContent ?? '').replace(/\s+/g, ' ').trim();
      });
    // Chỉ số điểm "đạt/tổng" gắn cuối thanh trong ô Phần thi (Q13):
    // Phần 1 = 2/44, 22 câu; Phần 2 = 0/4, 2 câu.
    expect(cells(rows[0])).toEqual(['Phần 1 2/44', '1', '1', '20']);
    expect(cells(rows[1])).toEqual(['Phần 2 0/4', '0', '0', '2']);
    // Hàng điểm theo file index.html: cúp + "Điểm của bạn", điểm lớn,
    // kẻ mỏng dưới hàng; màu điểm theo mốc qua biến --tone (0.42 < 5 → đỏ).
    const scoreRow = el.querySelector('[aria-label="Điểm của bạn"]') as HTMLElement;
    expect(scoreRow).not.toBeNull();
    expect(scoreRow.className).toContain('score-row');
    expect(scoreRow.style.getPropertyValue('--tone')).toBe('#ec003f');
    // Header trong suốt, không sticky — không còn dải trắng.
    const header = el.querySelector('header') as HTMLElement;
    expect(header.className).toContain('topbar');
    expect(header.className).not.toContain('bg-neutral-primary');
    expect(header.className).not.toContain('border-b');
    expect(header.className).not.toContain('sticky');
    // Tên đề dài cắt 1 dòng + "…" (lệch file có chủ ý — xem CSS .topbar h1).
    const h1Style = getComputedStyle(el.querySelector('header h1') as HTMLElement);
    expect(h1Style.whiteSpace).toBe('nowrap');
    expect(h1Style.textOverflow).toBe('ellipsis');
    // Nút pill 3D (file index.html): brand + secondary, có icon.
    const detail = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Xem chi tiết'),
    ) as HTMLElement;
    expect(detail.className).toContain('btn-brand');
    const redo = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Làm lại'),
    ) as HTMLElement;
    expect(redo.className).toContain('btn-secondary');
    expect(el.querySelector('.actions')).not.toBeNull();
  });

  it('4 box thống kê pastel (file index.html 2026-11-26): nhãn + màu + 2 cột ở mobile', async () => {
    setup(true);
    const stats = el.querySelector('[aria-label="Thống kê bài làm"]') as HTMLElement;
    expect(stats).not.toBeNull();
    // Nhãn 4 box: Câu đúng / Câu sai / Bỏ qua / Thời gian.
    for (const label of ['Câu đúng', 'Câu sai', 'Bỏ qua', 'Thời gian']) {
      expect(stats.textContent).toContain(label);
    }
    // Màu pastel theo class .stat ok/no/skip/time (mã màu trong CSS).
    const boxes = [...stats.children] as HTMLElement[];
    expect(boxes).toHaveLength(4);
    expect(boxes[0].className).toContain('stat ok');
    expect(boxes[1].className).toContain('stat no');
    expect(boxes[2].className).toContain('stat skip');
    expect(boxes[3].className).toContain('stat time');
    // Mỗi box: nhãn .st-h + hàng .st-b (icon tròn + số).
    for (const box of boxes) {
      expect(box.querySelector('.st-h')).not.toBeNull();
      expect(box.querySelector('.st-b')).not.toBeNull();
      expect(box.querySelector('.st-b .ic')).not.toBeNull();
    }
    expect(stats.className).toContain('stats');
    // Số liệu thật (đếm tăng 700ms sau 650ms) — chờ animation xong.
    await vi.waitFor(
      () => {
        const values = [...stats.querySelectorAll('.st-b b')].map((n) =>
          n.textContent?.trim(),
        );
        expect(values).toEqual(['1', '1', '22', '0 phút']);
      },
      { timeout: 5000, interval: 50 },
    );
  });

  it('đề 1 phần: không có bảng kết quả theo phần, vẫn có mascot canvas', async () => {
    setup(true, ONE_SECTION_TEST_ID);
    // Tên đề đã chuyển lên header (2026-11-25) — h1 chứa tên đề thật.
    const h1 = el.querySelector('header h1');
    expect(h1?.textContent?.trim().length).toBeGreaterThan(0);
    expect(h1?.textContent).not.toContain('Hoàn thành bài kiểm tra');
    // Điểm 1.0 → vi-VN "1" (không giữ số 0 cuối, khác "1,00" cũ).
    await vi.waitFor(
      () => {
        expect(el.querySelector('.score b')?.textContent?.trim()).toBe('1');
      },
      { timeout: 5000, interval: 50 },
    );
    expect(el.textContent).not.toContain('1,00');
    expect(el.querySelector('table')).toBeNull();
    expect(el.textContent).not.toContain('Kết quả theo từng phần');
    expect(el.querySelector('canvas.owl-canvas')).not.toBeNull();
    expect(el.textContent).toContain(
      'Đây chỉ là bài luyện, sai ở đây để vững hơn khi thi thật nhé!',
    );
  });

  it('mascot là canvas cú vẫy tay trong suốt; KHÔNG còn SVG/WebP/pháo hoa trang trí', () => {
    setup(true);
    // Mascot canvas port từ file cu-vay-tay user gửi 2026-11-26 (waving-owl.ts)
    // — thay SVG inline cũ (viewBox 0 0 1092 877) và 5 WebP tâm trạng.
    const mascot = el.querySelector('canvas.owl-canvas') as HTMLCanvasElement;
    expect(mascot).not.toBeNull();
    expect(mascot.getAttribute('width')).toBe('210');
    expect(mascot.getAttribute('height')).toBe('200');
    expect(el.querySelector('svg.mascot')).toBeNull();
    expect(el.querySelector('img.result-mascot')).toBeNull();
    expect(el.querySelectorAll('img')).toHaveLength(0);
    // Pháo hoa SVG 4 góc + 2 dải confetti trang trí đã gỡ (file ẩn bursts).
    expect(el.querySelectorAll('.firework')).toHaveLength(0);
    expect(el.querySelectorAll('.confetti')).toHaveLength(0);
    // Confetti canvas luôn render (chỉ bắn khi ≥8 điểm, kiểm ở browser thật).
    expect(el.querySelector('canvas.confetti-canvas')).not.toBeNull();
  });

  it('câu động viên + màu điểm theo 4 mốc sao (file index.html 2026-11-26)', () => {
    setup(true);
    // 0.42/10 → 0 sao.
    expect(cheer()).toBe(
      'Đây chỉ là bài luyện, sai ở đây để vững hơn khi thi thật nhé!',
    );
    expect(scoreColor()).toBe('#ec003f');
    expect(stars()).toBe(0);
    // Ngưỡng: đúng 5 → 1 sao; 6.5 → 2 sao; 8 → 3 sao; 10 → 3 sao.
    cmp.result.set({ earnedPoints: 5, totalPoints: 10 } as never);
    expect(cheer()).toBe('Nền tảng đã có, xem lại câu sai là lần sau lên điểm ngay!');
    expect(scoreColor()).toBe('#b87a00');
    expect(stars()).toBe(1);
    cmp.result.set({ earnedPoints: 6.5, totalPoints: 10 } as never);
    expect(cheer()).toBe('Bạn đang tiến bộ rõ, cố thêm chút nữa là chạm mốc 8 điểm!');
    expect(scoreColor()).toBe('#2b4182');
    expect(stars()).toBe(2);
    cmp.result.set({ earnedPoints: 8, totalPoints: 10 } as never);
    expect(cheer()).toBe('Phong độ tuyệt vời, giữ vững nhịp này nhé!');
    expect(scoreColor()).toBe('#007a55');
    expect(stars()).toBe(3);
    cmp.result.set({ earnedPoints: 10, totalPoints: 10 } as never);
    expect(cheer()).toBe('Phong độ tuyệt vời, giữ vững nhịp này nhé!');
    expect(scoreColor()).toBe('#007a55');
    expect(stars()).toBe(3);
  });

  it('định dạng số vi-VN: dấu phẩy, tối đa 2 thập phân, không giữ số 0 cuối', () => {
    setup(true);
    expect(fmtNum(8)).toBe('8');
    expect(fmtNum(10)).toBe('10');
    expect(fmtNum(6.5)).toBe('6,5');
    expect(fmtNum(2.25)).toBe('2,25');
    expect(fmtNum(0.4166)).toBe('0,42');
    expect(fmtNum(0)).toBe('0');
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

  it('nền trời theo file nen.html (2026-11-25) + sóng 220 theo file index.html (2026-11-26); tên đề trong header', () => {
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
    // Sóng nước đáy trang: SVG 1440×220 (file mới), 2 lớp path.
    const wave = el.querySelector('svg.result-wave');
    expect(wave).not.toBeNull();
    expect(wave?.getAttribute('viewBox')).toBe('0 0 1440 220');
    expect(wave?.getAttribute('class')).toContain('h-[220px]');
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
