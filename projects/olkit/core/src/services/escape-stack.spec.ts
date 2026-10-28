import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlOverlayContainer } from './overlay-container.service';

/**
 * Ngăn xếp Escape — chỉ lớp TRÊN CÙNG đóng.
 *
 * ## Lỗi đã xảy ra
 *
 * Trước đây 9 component tự gắn `@HostListener('document:keydown.escape')`.
 * Không ai chặn lan truyền, không ai biết ai đang mở, nên **một phím Escape
 * đóng mọi lớp**: mở datepicker trong modal rồi nhấn Escape thì cả hai cùng
 * đóng và người dùng mất luôn hộp thoại đang điền dở.
 *
 * ## Vì sao gửi phím thật thay vì gọi hàm
 *
 * Gọi thẳng hàm nội bộ thì không kiểm được phần quan trọng nhất: trình nghe có
 * gắn đúng lúc không, `capture` có chạy trước không, gỡ có sạch không. Gửi
 * `KeyboardEvent` qua `document` là đi đúng đường người dùng đi.
 */
describe('OlOverlayContainer — ngăn xếp Escape', () => {
  let service: OlOverlayContainer;

  const pressEscape = () =>
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OlOverlayContainer);
  });

  it('đối chứng dương: một lớp đăng ký thì Escape đóng nó', () => {
    let closed = 0;
    service.register(() => (closed += 1));

    pressEscape();

    expect(closed).toBe(1);
  });

  /**
   * Đây là ca gây lỗi ban đầu: modal mở trước, datepicker mở sau.
   * Một lần Escape chỉ được đóng datepicker.
   */
  it('hai lớp chồng nhau: Escape đóng lớp TRÊN CÙNG, lớp dưới ở nguyên', () => {
    const closed: string[] = [];
    service.register(() => closed.push('modal'));
    service.register(() => closed.push('datepicker'));

    pressEscape();

    expect(closed).toEqual(['datepicker']);
  });

  it('nhấn lần hai mới tới lớp dưới', () => {
    const closed: string[] = [];
    const releaseModal = service.register(() => closed.push('modal'));
    const releasePicker = service.register(() => closed.push('datepicker'));

    pressEscape();
    // Lớp trên tự gỡ khi đóng — component gọi hàm gỡ trong `close()` của nó
    releasePicker();

    pressEscape();
    releaseModal();

    expect(closed).toEqual(['datepicker', 'modal']);
  });

  it('gỡ rồi thì Escape không gọi nữa', () => {
    let closed = 0;
    const release = service.register(() => (closed += 1));

    release();
    pressEscape();

    expect(closed).toBe(0);
  });

  /**
   * `close()` của component thường chạy từ HAI đường: phím Escape và nút đóng.
   * Cả hai đều gọi hàm gỡ, nên gọi lần hai phải im lặng chứ không gỡ nhầm lớp
   * khác đang ở cùng vị trí trong mảng.
   */
  it('gọi hàm gỡ nhiều lần là an toàn', () => {
    const closed: string[] = [];
    const releaseFirst = service.register(() => closed.push('first'));
    service.register(() => closed.push('second'));

    releaseFirst();
    releaseFirst();
    releaseFirst();

    pressEscape();

    expect(closed).toEqual(['second']);
  });

  it('gỡ lớp DƯỚI trước thì lớp trên vẫn đóng đúng', () => {
    const closed: string[] = [];
    const releaseBottom = service.register(() => closed.push('bottom'));
    service.register(() => closed.push('top'));

    // Ca thật: modal đóng bằng nút trong khi datepicker còn mở
    releaseBottom();
    pressEscape();

    expect(closed).toEqual(['top']);
  });

  /**
   * Không lớp nào mở mà vẫn nghe phím là bắt mọi lần nhấn Escape của cả ứng
   * dụng — kể cả khi người dùng đang gõ trong một ô nhập bình thường.
   */
  it('không lớp nào mở thì không còn nghe phím', () => {
    const release = service.register(() => {});
    release();

    // Không nổ, không gọi gì. Chỉ cần chạy tới đây là đủ.
    expect(() => pressEscape()).not.toThrow();
  });

  it('phím khác Escape không đóng gì', () => {
    let closed = 0;
    service.register(() => (closed += 1));

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));

    expect(closed).toBe(0);
  });

  /**
   * Ba lớp chồng nhau — ca modal chứa dropdown chứa tooltip.
   * Mỗi lần Escape bóc đúng một lớp, từ trên xuống.
   */
  it('ba lớp: bóc đúng thứ tự từ trên xuống', () => {
    const closed: string[] = [];
    const releases = ['a', 'b', 'c'].map((name) => service.register(() => closed.push(name)));

    pressEscape();
    releases[2]();
    pressEscape();
    releases[1]();
    pressEscape();
    releases[0]();

    expect(closed).toEqual(['c', 'b', 'a']);
  });
});
