import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OlOverlayContainer } from './overlay-container.service';

/**
 * `closeAbove()` — đóng mọi lớp mở SAU một lớp cho trước, từ trên xuống.
 *
 * ## Lỗi đã xảy ra
 *
 * `ol-date-range-picker` đặt trong `ol-dropdown`, lịch đang mở. Tab qua ô
 * cuối của dropdown thì dropdown gọi thẳng `hide()` — không qua ngăn xếp — nên
 * dropdown đóng mà panel lịch (đã treo ra `.ol-overlay-container`) ở lại và
 * nhảy lên góc trên-trái. Escape và click-ngoài không bị, vì ngăn xếp luôn
 * bóc lớp trên cùng trước.
 *
 * ## Vì sao lớp giả gọi hàm gỡ của chính nó
 *
 * Component thật gọi hàm gỡ trong `close()`, và hàm gỡ `splice` vào mảng
 * `openLayers` NGAY GIỮA lúc `closeAbove()` đang duyệt. Lớp giả không tự gỡ
 * thì không kiểm được phần dễ sai nhất: duyệt trên bản sao và kiểm lại "còn
 * mở không" trước mỗi lần đóng.
 */
describe('OlOverlayContainer — closeAbove()', () => {
  let service: OlOverlayContainer;
  /** Mọi hàm gỡ đã cấp — gỡ hết sau mỗi ca để không rò trình nghe sang ca sau. */
  let handles: (() => void)[];

  const pressEscape = () =>
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

  /**
   * Một lớp giống component thật: `close()` ghi tên vào `log` rồi gọi hàm gỡ
   * của chính nó. Trả về hàm gỡ GỐC — thứ component giữ trong
   * `releaseEscape` và đưa cho `closeAbove()`.
   */
  const openLayer = (name: string, log: string[]): (() => void) => {
    let release: (() => void) | null = null;
    release = service.register(
      () => {
        log.push(name);
        release?.();
        release = null;
      },
      () => false,
    );
    handles.push(release);
    return release;
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OlOverlayContainer);
    handles = [];
  });

  afterEach(() => {
    handles.forEach((release) => release());
    vi.restoreAllMocks();
  });

  it('ba lớp A < B < C: closeAbove(A) đóng C rồi B, A ở nguyên', () => {
    const log: string[] = [];
    const releaseA = openLayer('A', log);
    openLayer('B', log);
    openLayer('C', log);

    service.closeAbove(releaseA);

    // Thứ tự là phần quan trọng: lớp con phải đóng trước lớp cha, đúng như
    // Escape bóc từng lớp.
    expect(log).toEqual(['C', 'B']);

    // A còn mở: Escape tới lượt A.
    pressEscape();
    expect(log).toEqual(['C', 'B', 'A']);
  });

  it('closeAbove trên lớp trên cùng: không đóng gì', () => {
    const log: string[] = [];
    openLayer('A', log);
    const releaseB = openLayer('B', log);

    service.closeAbove(releaseB);

    expect(log).toEqual([]);
  });

  it('closeAbove ở lớp giữa không đụng tới lớp bên dưới', () => {
    const log: string[] = [];
    openLayer('A', log);
    const releaseB = openLayer('B', log);
    openLayer('C', log);

    service.closeAbove(releaseB);
    expect(log).toEqual(['C']);

    pressEscape();
    pressEscape();
    expect(log).toEqual(['C', 'B', 'A']);
  });

  /**
   * Component gọi `closeAbove(this.releaseEscape)` vô điều kiện trong
   * `hide()` — kể cả khi chưa từng mở (`null`) hay đã đóng rồi.
   */
  it('hàm lạ, null, undefined, handle đã gỡ: không làm gì, không ném lỗi', () => {
    const log: string[] = [];
    const releaseA = openLayer('A', log);
    openLayer('B', log);

    const stale = service.register(() => log.push('stale'));
    stale();

    expect(() => service.closeAbove(() => {})).not.toThrow();
    expect(() => service.closeAbove(null)).not.toThrow();
    expect(() => service.closeAbove(undefined)).not.toThrow();
    expect(() => service.closeAbove(stale)).not.toThrow();
    expect(log).toEqual([]);

    // A bị gỡ khi B còn mở (modal đóng bằng nút trong khi datepicker còn mở):
    // handle của A giờ đã cũ, không được đóng B.
    releaseA();
    expect(() => service.closeAbove(releaseA)).not.toThrow();
    expect(log).toEqual([]);
  });

  it('sau closeAbove ngăn xếp vẫn nhất quán: Escape đóng A, gỡ A thì gỡ luôn trình nghe', () => {
    const removeSpy = vi.spyOn(document, 'removeEventListener');
    const log: string[] = [];
    const releaseA = openLayer('A', log);
    openLayer('B', log);
    openLayer('C', log);

    service.closeAbove(releaseA);
    // Còn A nên trình nghe chưa được gỡ.
    expect(removeSpy).not.toHaveBeenCalledWith('keydown', expect.any(Function), true);

    // Escape vẫn tới tay ngăn xếp và đóng đúng A (A tự gỡ trong close()).
    pressEscape();
    expect(log).toEqual(['C', 'B', 'A']);

    // Lớp cuối đã gỡ: cả hai trình nghe đều được gỡ khỏi document.
    expect(removeSpy).toHaveBeenCalledWith('keydown', expect.any(Function), true);
    expect(removeSpy).toHaveBeenCalledWith('click', expect.any(Function), true);

    // Và Escape không còn gọi gì nữa.
    pressEscape();
    expect(log).toEqual(['C', 'B', 'A']);
  });

  /**
   * Lớp có `close()` không tự gỡ là lỗi của component ấy, nhưng không được
   * làm `closeAbove()` quay vòng hay gọi nó nhiều lần trong một lượt.
   */
  it('lớp có close() không tự gỡ: vẫn được gọi đúng một lần, không lặp', () => {
    const log: string[] = [];
    const releaseA = openLayer('A', log);
    let stubbornCalls = 0;
    const stubborn = service.register(() => {
      stubbornCalls += 1;
    });
    handles.push(stubborn);
    openLayer('C', log);

    service.closeAbove(releaseA);

    expect(stubbornCalls).toBe(1);
    expect(log).toEqual(['C']);
  });

  it('gọi closeAbove(A) hai lần: mỗi lớp trên chỉ đóng một lần', () => {
    const log: string[] = [];
    const releaseA = openLayer('A', log);
    openLayer('B', log);
    openLayer('C', log);

    service.closeAbove(releaseA);
    service.closeAbove(releaseA);

    expect(log).toEqual(['C', 'B']);
  });

  /**
   * Đóng lớp trên kéo theo đóng một lớp khác cũng ở trên A (ví dụ panel cha
   * tự đóng panel con của nó). Lớp đã đóng như vậy không được gọi lần nữa.
   */
  it('lớp đã bị đóng kéo theo trong lượt thì không bị gọi lại', () => {
    const log: string[] = [];
    const releaseA = openLayer('A', log);
    let releaseB: (() => void) | null = null;
    let releaseC: (() => void) | null = null;
    releaseB = service.register(() => {
      log.push('B');
      releaseB?.();
      releaseB = null;
    });
    handles.push(releaseB);
    releaseC = service.register(() => {
      // C đóng thì kéo theo B — B phải bị bỏ qua sau đó.
      log.push('C');
      releaseC?.();
      releaseC = null;
      releaseB?.();
      releaseB = null;
    });
    handles.push(releaseC);

    service.closeAbove(releaseA);

    expect(log).toEqual(['C']);
  });
});
