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

  /** Nộp chỉ 1 câu Đúng/Sai đúng một phần: câu 23 (Phần 2) đúng 2/4 ý
    (đáp án đúng a=T b=F c=T d=T), còn lại bỏ qua — để kiểm bar theo % điểm. */
  function setupTfPartial(): void {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [TestResultOverview],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ testId: TEST_ID }) } },
        },
      ],
    });
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const store = TestBed.inject(TestSessionStore);
    store.start(TEST_ID);
    store.answerTrueFalse(`${TEST_ID}~22`, 'a', true); // đúng
    store.answerTrueFalse(`${TEST_ID}~22`, 'b', false); // đúng (b đúng là Sai)
    store.answerTrueFalse(`${TEST_ID}~22`, 'c', false); // sai (c đúng là Đúng)
    store.answerTrueFalse(`${TEST_ID}~22`, 'd', false); // sai (d đúng là Đúng)
    store.submit(TEST_ID);
    fixture = TestBed.createComponent(TestResultOverview);
    cmp = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
  }

  /** `cheer`/`scoreColor`/`stars` là computed protected — đọc qua cast. */
  const cheer = () => (cmp as unknown as { cheer: () => string }).cheer();
  const scoreColor = () =>
    (cmp as unknown as { scoreColor: () => string }).scoreColor();
  const stars = () => (cmp as unknown as { stars: () => number }).stars();
  const fmtNum = (v: number) =>
    (cmp as unknown as { fmtNum: (v: number) => string }).fmtNum(v);

  /**
   * Result giả đủ điểm để test band/mascot: 1 phần trọng số 10, 1 câu 10 điểm
   * đạt `score10` — điểm tính qua trọng số như data thật (xem section-score),
   * không gán thẳng earnedPoints/totalPoints nữa.
   */
  const mockResult = (score10: number) =>
    ({
      earnedPoints: score10,
      totalPoints: 10,
      sections: [{ id: 's1', name: 'Phần 1', weight: 10 }],
      questions: [{ sectionId: 's1', points: 10, earnedPoints: score10 }],
      correct: 0,
      total: 0,
      title: 'Đề kiểm tra',
      startedAt: 0,
      submittedAt: 0,
    }) as never;

  it('đề 2 phần: hàng điểm + 4 box + bảng 3 cột, số liệu tính từ data thật', async () => {
    setup(true);
    // Tên đề đã chuyển lên header (2026-11-25) — h1 chứa tên đề.
    expect(el.querySelector('header h1')?.textContent).toContain('Đề kiểm tra cuối học kì 1');
    expect(el.textContent).toContain('Đề kiểm tra cuối học kì 1');
    expect(el.textContent).toContain('/ 10');
    // Điểm hiển thị vi-VN, tối đa 2 thập phân (file index.html 2026-11-26):
    // setup trả lời đúng 1 câu Phần 1 = 2/44 điểm thô × trọng số 6 → 0,2727… → "0,27".
    // Điểm đếm tăng 1000ms nên chờ animation xong.
    await vi.waitFor(
      () => {
        expect(el.querySelector('.score b')?.textContent?.trim()).toBe('0,27');
      },
      { timeout: 5000, interval: 50 },
    );
    expect(el.textContent).not.toContain('0.4');
    // Câu động viên theo điểm (user 2026-11-27): 0.27 < 5 → band thấp.
    expect(el.textContent).toContain('Hãy ôn tập thêm và thử lại bạn nhé!');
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
    // Tiêu đề cột (user 2026-12-04): tách cột "Điểm" riêng cho thanh tiến
    // độ + chỉ số "x/y"; cột "Phần thi" chỉ còn tên phần. Thứ tự:
    // Phần thi | Điểm | Đúng | Sai | Bỏ qua.
    const headers = [...el.querySelectorAll('thead th')].map((h) => h.textContent?.trim());
    expect(headers).toEqual(['Phần thi', 'Điểm', 'Đúng', 'Sai', 'Bỏ qua']);
    // Thanh + chỉ số điểm nằm trong ô cột Điểm, KHÔNG còn trong ô tên phần.
    const cells = (r: Element): string[] =>
      [...r.querySelectorAll('td')].map((c) => (c.textContent ?? '').replace(/\s+/g, ' ').trim());
    expect(rows[0].querySelector('td.name .p-pt')).toBeNull();
    expect(rows[0].querySelector('td.name .p-bar')).toBeNull();
    expect(rows[0].querySelector('td.pts .p-bar')).not.toBeNull();
    expect(rows[0].querySelector('td.pts')?.getAttribute('data-l')).toBe('Điểm');
    // Chỉ số điểm "đạt/tổng" trong cột Điểm (Q13) — thang 10 có trọng số
    // (user chốt 2026-12-04): Phần 1 = 0,27/6 (2/44 điểm thô × 6),
    // 22 câu; Phần 2 = 0/4, 2 câu.
    expect(cells(rows[0])).toEqual(['Phần 1', '0,27/6', '1', '1', '20']);
    expect(cells(rows[1])).toEqual(['Phần 2', '0/4', '0', '0', '2']);
    // Hàng điểm theo file index.html: cúp + "Điểm của bạn", điểm lớn,
    // kẻ mỏng dưới hàng; màu điểm theo mốc qua biến --tone (0.27 < 5 → đỏ).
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

  it('lưới 4 box: 2 cột dưới lg (1024px), 4 cột từ lg trở lên (user chốt 2026-12-04, màn chuẩn 1280)', () => {
    setup(true);
    // jsdom không tính layout theo viewport nên đọc thẳng text CSS của component
    // (TestBed chèn style vào <head> — như test getComputedStyle ở trên đã dùng).
    // Chỉ lấy 1 bản style chứa `.stats`: mỗi lần setup() chèn thêm 1 bản giống hệt.
    const styleEl = [...document.querySelectorAll('style')].find((s) =>
      (s.textContent ?? '').includes('.stats'),
    );
    const css = (styleEl?.textContent ?? '').replace(/\s+/g, '');
    // Quy tắc gốc của `.stats` (khối đầu tiên): 2 cột, không phải 4.
    const statsRule = css.match(/\.stats\[[^\]]*\]\{[^}]*\}/)?.[0] ?? '';
    expect(statsRule).toContain('grid-template-columns:repeat(2,1fr)');
    expect(statsRule).not.toContain('repeat(4,1fr)');
    // Chỉ trong @media (min-width: 1024px) `.stats` mới 4 cột.
    expect(css).toMatch(
      /@media\(min-width:1024px\)\{\.stats\[[^\]]*\]\{grid-template-columns:repeat\(4,1fr\);?\}\}/,
    );
  });

  it('thanh tiến độ từng phần chỉ % ĐIỂM đạt được (user 2026-12-04): TF đúng 2/4 ý → bar 25%, không phải 0% số câu đúng', () => {
    setupTfPartial();
    type Stat = {
      earned: number;
      total: number;
      earned10: number;
      weight: number;
      correct: number;
      wrong: number;
      unanswered: number;
      barPercent: number;
    };
    const stats = (
      cmp as unknown as { sectionStats: () => Stat[] }
    ).sectionStats();
    expect(stats).toHaveLength(2);
    // Phần 1: bỏ qua hết → 0/44 điểm thô, bar 0%, điểm thang 10 0/6.
    expect(stats[0]).toMatchObject({
      earned: 0,
      total: 44,
      earned10: 0,
      weight: 6,
      correct: 0,
      wrong: 0,
      unanswered: 22,
      barPercent: 0,
    });
    // Phần 2: câu 23 đúng 2/4 ý = 1/2 câu × 2 điểm = 1 điểm; câu 24 bỏ qua.
    // Số câu đúng = 0 (Đúng/Sai chỉ đúng khi đủ 4 ý) nhưng % điểm = 1/4 = 25%.
    expect(stats[1]).toMatchObject({
      earned: 1,
      total: 4,
      earned10: 1,
      weight: 4,
      correct: 0,
      wrong: 1,
      unanswered: 1,
      barPercent: 25,
    });
    // Chỉ số điểm hiển thị thang 10 có trọng số: Phần 1 "0/6", Phần 2 "1/4".
    const rows = [...el.querySelectorAll('tbody tr')];
    expect(rows).toHaveLength(2);
    expect(rows[0].querySelector('.p-pt')?.textContent?.trim()).toBe('0/6');
    expect(rows[1].querySelector('.p-pt')?.textContent?.trim()).toBe('1/4');
  });

  it('đề 1 phần: không có bảng kết quả theo phần, mascot low (<5)', async () => {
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
    // Mascot là <img> SVG theo điểm (user 2026-11-27): điểm 1 < 5 → low.
    const mascot = el.querySelector('img.mascot-img') as HTMLImageElement;
    expect(mascot).not.toBeNull();
    expect(mascot.getAttribute('src')).toContain('result-mascot-low.svg');
    expect(el.querySelector('canvas.owl-canvas')).toBeNull();
    expect(el.textContent).toContain('Hãy ôn tập thêm và thử lại bạn nhé!');
  });

  it('mascot là <img> SVG theo điểm (user 2026-11-27); KHÔNG còn canvas/pháo hoa trang trí', () => {
    setup(true);
    // Điểm 0.27 < 5 → mascot low (0-5.svg, cú mặt buồn).
    const mascot = el.querySelector('img.mascot-img') as HTMLImageElement;
    expect(mascot).not.toBeNull();
    expect(mascot.getAttribute('src')).toContain('result-mascot-low.svg');
    expect(el.querySelector('canvas.owl-canvas')).toBeNull();
    expect(el.querySelector('svg.mascot')).toBeNull();
    expect(el.querySelectorAll('img')).toHaveLength(1);
    // Pháo hoa SVG 4 góc + 2 dải confetti trang trí đã gỡ (file ẩn bursts).
    expect(el.querySelectorAll('.firework')).toHaveLength(0);
    expect(el.querySelectorAll('.confetti')).toHaveLength(0);
    // Confetti canvas luôn render (chỉ bắn khi ≥8 điểm, kiểm ở browser thật);
    // điểm <5 KHÔNG có confetti (user 2026-11-27).
    expect(el.querySelector('canvas.confetti-canvas')).not.toBeNull();
    // Điểm ≥5 → mascot high (9-10.svg, cú reo hò + confetti).
    cmp.result.set(mockResult(9.5));
    fixture.detectChanges();
    expect(mascot.getAttribute('src')).toContain('result-mascot-high.svg');
  });

  it('câu động viên theo 4 band điểm (user 2026-11-27); màu điểm + sao theo mốc cũ', () => {
    setup(true);
    // 0.27/10 → band 0–<5.
    expect(cheer()).toBe('Hãy ôn tập thêm và thử lại bạn nhé!');
    expect(scoreColor()).toBe('#ec003f');
    expect(stars()).toBe(0);
    // 5 → band 5–<7 (màu/sao giữ mốc cũ: 1 sao, vàng).
    cmp.result.set(mockResult(5));
    expect(cheer()).toBe('Hãy cố gắng thêm chút nhé!');
    expect(scoreColor()).toBe('#b87a00');
    expect(stars()).toBe(1);
    // 6.5 → vẫn band 5–<7.
    cmp.result.set(mockResult(6.5));
    expect(cheer()).toBe('Hãy cố gắng thêm chút nhé!');
    expect(scoreColor()).toBe('#2b4182');
    expect(stars()).toBe(2);
    // 7 → band 7–<9.
    cmp.result.set(mockResult(7));
    expect(cheer()).toBe('Giỏi quá, giữ vững phong độ nhé!');
    expect(scoreColor()).toBe('#2b4182');
    expect(stars()).toBe(2);
    // 8 → vẫn band 7–<9 (màu/sao: 3 sao, xanh lá).
    cmp.result.set(mockResult(8));
    expect(cheer()).toBe('Giỏi quá, giữ vững phong độ nhé!');
    expect(scoreColor()).toBe('#007a55');
    expect(stars()).toBe(3);
    // 9 và 10 → band 9–10: 1 trong 2 câu, ổn định qua re-render.
    const TOP = ['Tuyệt vời, giỏi quá!', 'Xuất sắc, quá giỏi luôn!'];
    cmp.result.set(mockResult(9));
    expect(TOP).toContain(cheer());
    const first = cheer();
    fixture.detectChanges();
    fixture.detectChanges();
    expect(cheer()).toBe(first);
    cmp.result.set(mockResult(10));
    expect(TOP).toContain(cheer());
    expect(scoreColor()).toBe('#007a55');
    expect(stars()).toBe(3);
  });

  it('band 9–10: random chọn 1 trong 2 câu, cả 2 câu đều ra được', () => {
    // topCheer random 1 lần ở khởi tạo → mock Math.random TRƯỚC khi tạo component.
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0);
    setup(true);
    cmp.result.set(mockResult(9.5));
    expect(cheer()).toBe('Tuyệt vời, giỏi quá!');
    randomSpy.mockRestore();
    const randomSpy2 = vi.spyOn(Math, 'random').mockReturnValue(0.999);
    setup(true);
    cmp.result.set(mockResult(9.5));
    expect(cheer()).toBe('Xuất sắc, quá giỏi luôn!');
    randomSpy2.mockRestore();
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
    expect(el.textContent).toContain('Kết quả hiện tại (0,27 / 10) sẽ bị xóa');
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
