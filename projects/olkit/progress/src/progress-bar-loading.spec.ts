import { TestBed } from '@angular/core/testing';
import { OlProgressBarService } from './progress-bar.service';
import { OlProgressBarTop } from './progress-bar-top.component';
import { OlLoadingOverlay } from './loading-overlay.component';

/**
 * Spec cho `OlProgressBarService` · `ol-progress-bar-top` ·
 * `ol-loading-overlay` (BUG-019 mục 4).
 *
 * Dự án chạy zoneless nên `fakeAsync`/`tick` của Angular không dùng được —
 * theo nếp `tooltip.directive.spec.ts`: fake timers của Vitest.
 *
 * Trọng tâm: service ĐẾM VIỆC chứ không đặt cờ bật/tắt. Hai lời gọi HTTP song
 * song thì `done()` của cái xong trước KHÔNG được tắt thanh khi cái kia còn
 * chạy — cờ boolean sẽ tắt sớm và thanh nhấp nháy.
 */
describe('OlProgressBarService', () => {
  let s: OlProgressBarService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [OlProgressBarService] });
    s = TestBed.inject(OlProgressBarService);
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it('chưa gọi gì thì ẩn', () => {
    expect(s.visible()).toBe(false);
    expect(s.percent()).toBe(0);
  });

  it('start hiện thanh, done ẩn lại', () => {
    s.start();
    expect(s.visible()).toBe(true);

    s.done();
    expect(s.visible()).toBe(false);
  });

  /**
   * Ca chính: hai việc song song. Đây là lý do dùng BỘ ĐẾM chứ không phải cờ.
   */
  it('hai việc song song: done cái đầu KHÔNG tắt thanh', () => {
    s.start();
    s.start();
    expect(s.visible()).toBe(true);

    s.done(); // việc 1 xong, việc 2 còn chạy
    expect(s.visible()).toBe(true);

    s.done(); // việc 2 xong
    expect(s.visible()).toBe(false);
  });

  it('ba việc lồng nhau vẫn đúng', () => {
    s.start();
    s.start();
    s.start();
    s.done();
    s.done();
    expect(s.visible()).toBe(true);
    s.done();
    expect(s.visible()).toBe(false);
  });

  /**
   * ĐỐI CHỨNG: `done()` gọi thừa không được làm bộ đếm âm. Nếu âm thì lần
   * `start()` sau sẽ không hiện thanh (0 + 1 = 1 nhưng -1 + 1 = 0).
   */
  it('done gọi thừa không làm bộ đếm âm', () => {
    s.done();
    s.done();
    expect(s.visible()).toBe(false);

    s.start();
    expect(s.visible()).toBe(true); // vẫn hiện được
  });

  it('phần trăm bò dần nhưng KHÔNG tới 100 khi chưa xong', () => {
    s.start();
    const before = s.percent();

    vi.advanceTimersByTime(1000);
    const after = s.percent();

    expect(after).toBeGreaterThan(before);
    // không biết bao lâu nên không được tới 100 trước khi việc xong
    expect(after).toBeLessThan(100);
  });

  it('bò tới tối đa 90 rồi dừng', () => {
    s.start();
    vi.advanceTimersByTime(30_000); // rất lâu
    expect(s.percent()).toBeLessThanOrEqual(90);
  });

  it('done đẩy tới 100 rồi mới về 0', () => {
    s.start();
    vi.advanceTimersByTime(600);
    s.done();

    // còn trong thời gian chờ: vẫn giữ giá trị đang bò, chưa nhảy tới 100
    expect(s.percent()).toBeLessThan(100);

    vi.advanceTimersByTime(100);
    expect(s.percent()).toBe(100);

    // đủ thời gian cho hiệu ứng chạy hết
    vi.advanceTimersByTime(300);
    expect(s.percent()).toBe(0);
  });

  /**
   * Lỗi gốc: `visible` tắt ngay khi bộ đếm về 0, component ẩn thanh cùng nhịp
   * nên người dùng không bao giờ thấy thanh chạy tới 100. `barVisible` phải
   * giữ thanh suốt bước kết thúc.
   */
  it('việc cuối xong: visible tắt ngay, barVisible giữ tới khi chạy xong 100', () => {
    s.start();
    vi.advanceTimersByTime(600);
    s.done();

    expect(s.visible()).toBe(false); // chặn thao tác / aria-busy hết ngay
    expect(s.barVisible()).toBe(true);

    vi.advanceTimersByTime(99); // vẫn trong thời gian chờ
    expect(s.barVisible()).toBe(true);
    expect(s.percent()).toBeLessThan(100);

    vi.advanceTimersByTime(1); // hết chờ → đẩy tới 100
    expect(s.barVisible()).toBe(true);
    expect(s.percent()).toBe(100);

    vi.advanceTimersByTime(299); // đang chạy hiệu ứng tới 100
    expect(s.barVisible()).toBe(true);
    expect(s.percent()).toBe(100);

    vi.advanceTimersByTime(1); // xong → ẩn và về 0
    expect(s.barVisible()).toBe(false);
    expect(s.percent()).toBe(0);
  });

  /**
   * Việc nối tiếp (A xong → B bắt đầu ngay): bộ đếm đi 1→0→1. Không được
   * về 0 rồi bò lại từ đầu, cũng không được nháy ẩn.
   */
  it('việc nối tiếp trong thời gian chờ: chạy tiếp cùng lượt, không về 0', () => {
    s.start();
    vi.advanceTimersByTime(1000);
    const noted = s.percent();
    expect(noted).toBeGreaterThan(0);

    s.done();
    expect(s.barVisible()).toBe(true);

    vi.advanceTimersByTime(50); // chưa hết thời gian chờ
    expect(s.barVisible()).toBe(true);

    s.start();
    expect(s.visible()).toBe(true);
    expect(s.barVisible()).toBe(true);
    expect(s.percent()).toBeGreaterThanOrEqual(noted);

    // bước kết thúc đã bị huỷ: bò tiếp, không tới 100, không ẩn
    vi.advanceTimersByTime(1000);
    expect(s.barVisible()).toBe(true);
    expect(s.percent()).toBeGreaterThanOrEqual(noted);
    expect(s.percent()).toBeLessThan(100);

    vi.advanceTimersByTime(30_000);
    expect(s.barVisible()).toBe(true);
    expect(s.percent()).toBeLessThanOrEqual(90);
  });

  it('reset trong thời gian chờ: ẩn ngay, không còn timer', () => {
    s.start();
    vi.advanceTimersByTime(600);
    s.done();
    vi.advanceTimersByTime(50);

    s.reset();
    expect(s.barVisible()).toBe(false);
    expect(s.percent()).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('reset khi đang chạy tới 100: ẩn ngay, không còn timer', () => {
    s.start();
    vi.advanceTimersByTime(600);
    s.done();
    vi.advanceTimersByTime(150); // đã qua thời gian chờ, đang ở 100
    expect(s.percent()).toBe(100);

    s.reset();
    expect(s.barVisible()).toBe(false);
    expect(s.percent()).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('hai việc song song: done cái đầu KHÔNG bắt đầu bước kết thúc', () => {
    s.start();
    s.start();
    vi.advanceTimersByTime(600);

    s.done(); // việc 1 xong, việc 2 còn chạy
    vi.advanceTimersByTime(500);
    expect(s.barVisible()).toBe(true);
    expect(s.percent()).toBeLessThan(100);

    s.done(); // việc 2 xong → bước kết thúc bình thường
    expect(s.visible()).toBe(false);
    expect(s.barVisible()).toBe(true);

    vi.advanceTimersByTime(100);
    expect(s.percent()).toBe(100);
    expect(s.barVisible()).toBe(true);

    vi.advanceTimersByTime(300);
    expect(s.barVisible()).toBe(false);
    expect(s.percent()).toBe(0);
  });

  it('reset tắt ngay mọi việc đang chạy', () => {
    s.start();
    s.start();
    s.reset();

    expect(s.visible()).toBe(false);
    expect(s.percent()).toBe(0);
  });
});

describe('ol-progress-bar-top', () => {
  beforeEach(async () => {
    vi.useFakeTimers();
    await TestBed.configureTestingModule({
      imports: [OlProgressBarTop],
      providers: [OlProgressBarService],
    }).compileComponents();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it('không vẽ gì khi chưa có việc nào', () => {
    const f = TestBed.createComponent(OlProgressBarTop);
    f.detectChanges();
    expect((f.nativeElement as HTMLElement).querySelector('div')).toBeNull();
  });

  it('vẽ thanh khi service báo đang chạy', () => {
    const f = TestBed.createComponent(OlProgressBarTop);
    f.componentInstance.service.start();
    f.detectChanges();

    const el = f.nativeElement as HTMLElement;
    const barEl = el.querySelector('div');
    expect(barEl).toBeTruthy();
    expect(barEl!.className).toContain('fixed');
    expect(barEl!.className).toContain('z-toast');
  });

  /**
   * Thanh là chỉ báo TRANG TRÍ: khai `role="progressbar"` với giá trị bò dần
   * giả sẽ bắt trình đọc màn hình đọc một con số vô nghĩa liên tục.
   */
  it('aria-hidden, KHÔNG có role progressbar', () => {
    const f = TestBed.createComponent(OlProgressBarTop);
    f.componentInstance.service.start();
    f.detectChanges();

    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('[aria-hidden="true"]')).toBeTruthy();
    expect(el.querySelector('[role="progressbar"]')).toBeNull();
  });

  /**
   * Lỗi gốc: template dựa vào `visible` nên thanh bị gỡ khỏi DOM cùng nhịp
   * với `done()`, biến mất ở ~30% thay vì chạy tới 100.
   */
  it('done xong thanh vẫn còn trong DOM tới khi chạy hết 100', () => {
    const f = TestBed.createComponent(OlProgressBarTop);
    const service = f.componentInstance.service;
    const el = f.nativeElement as HTMLElement;

    service.start();
    f.detectChanges();
    service.done();
    f.detectChanges();
    expect(el.querySelector('div')).toBeTruthy();

    vi.advanceTimersByTime(100);
    f.detectChanges();
    const fill = el.querySelector('div')?.firstElementChild as HTMLElement | null;
    expect(fill).toBeTruthy();
    expect(fill!.style.width).toBe('100%');

    vi.advanceTimersByTime(300);
    f.detectChanges();
    expect(el.querySelector('div')).toBeNull();
  });

  it('đổi color thì đổi class nền', () => {
    const f = TestBed.createComponent(OlProgressBarTop);
    f.detectChanges();
    expect(f.componentInstance.barClasses()).toBe('bg-brand');

    f.componentRef.setInput('color', 'danger');
    f.detectChanges();
    expect(f.componentInstance.barClasses()).toBe('bg-danger-surface');
  });
});

describe('ol-loading-overlay', () => {
  const build = async (props: Record<string, unknown> = {}) => {
    await TestBed.configureTestingModule({ imports: [OlLoadingOverlay] }).compileComponents();
    const f = TestBed.createComponent(OlLoadingOverlay);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f;
  };

  afterEach(() => TestBed.resetTestingModule());

  it('loading=false thì không vẽ gì', async () => {
    const f = await build({ loading: false });
    expect((f.nativeElement as HTMLElement).querySelector('[role="status"]')).toBeNull();
  });

  it('phủ VÙNG (mặc định): absolute, không fixed', async () => {
    const f = await build({ loading: true });
    const cls = f.componentInstance.wrapperClasses();

    expect(cls).toContain('absolute');
    expect(cls).not.toContain('fixed');
    // z-raised đủ cho phủ vùng; z-modal sẽ đè cả dropdown của component khác
    expect(cls).toContain('z-raised');
  });

  it('phủ TOÀN MÀN: fixed inset-0 z-modal', async () => {
    const f = await build({ loading: true, fullscreen: true });
    const cls = f.componentInstance.wrapperClasses();

    expect(cls).toContain('fixed');
    expect(cls).toContain('inset-0');
    expect(cls).toContain('z-modal');
    expect(cls).not.toContain('absolute');
  });

  it('spinner to hơn ở chế độ toàn màn', async () => {
    const f = await build({ loading: true });
    expect(f.componentInstance.spinnerSize()).toBe('base');

    f.componentRef.setInput('fullscreen', true);
    f.detectChanges();
    expect(f.componentInstance.spinnerSize()).toBe('lg');
  });

  /**
   * Overlay CHẶN thao tác nên người dùng cần biết vì sao không bấm được —
   * khác thanh top bar (trang trí, `aria-hidden`).
   */
  it('có role=status và aria-live để trình đọc màn hình thông báo', async () => {
    const f = await build({ loading: true });
    const el = (f.nativeElement as HTMLElement).querySelector('[role="status"]');

    expect(el).toBeTruthy();
    expect(el!.getAttribute('aria-live')).toBe('polite');
    expect(el!.getAttribute('aria-label')).toBe('Đang tải');
  });

  it('text rỗng thì chỉ hiện spinner', async () => {
    const f = await build({ loading: true });
    const el = f.nativeElement as HTMLElement;

    expect(el.querySelector('ol-spinner')).toBeTruthy();
    expect(el.querySelector('p')).toBeNull();
  });

  it('có text thì hiện cả chữ', async () => {
    const f = await build({ loading: true, text: 'Đang lưu bài làm...' });
    const el = f.nativeElement as HTMLElement;

    expect(el.querySelector('p')?.textContent?.trim()).toBe('Đang lưu bài làm...');
  });
});
