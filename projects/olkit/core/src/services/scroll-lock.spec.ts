import { TestBed } from '@angular/core/testing';
import { OlFocusTrapService } from './focus-trap.service';

/**
 * Khoá cuộn trang nền khi overlay mở (BUG-027).
 *
 * `aria-modal="true"` là lời hứa với trợ năng rằng phần còn lại của trang không
 * tương tác được. Đo `/modal` trước khi sửa: overlay mở mà `body.overflow` vẫn
 * `visible`, lăn chuột làm nền trôi **1317 → 1717** trong khi overlay đứng yên.
 *
 * Thư viện trước đó KHÔNG có cơ chế khoá cuộn ở bất kỳ đâu — grep toàn
 * `modal`/`drawer`/`shared` ra 0 kết quả.
 *
 * Sửa ở `FocusTrapService` vì cả ba `ol-modal`, `ol-drawer`, `ol-command` đều
 * đã gọi nó — một chỗ vá cả ba, và overlay mới sau này tự có.
 *
 * ## 🚨 BẪY ĐO — đừng dùng `window.scrollBy` để nghiệm thu
 *
 * `window.scrollBy` **bỏ qua** `overflow: hidden`: đã thử trực tiếp, đặt
 * `overflow: hidden` rồi gọi `scrollBy(0, 300)` thì `scrollY` vẫn nhảy
 * 1867 → 2167. Cuộn theo CHƯƠNG TRÌNH không đi qua thanh cuộn.
 *
 * Tài liệu BUG-027 dùng đúng phép đo này nên kết luận "nền vẫn cuộn" sẽ còn
 * đúng ngay cả sau khi sửa xong — dễ tưởng chưa sửa được.
 *
 * Tiêu chí ĐÚNG là cuộn của NGƯỜI DÙNG:
 *
 *   `getComputedStyle(el).overflowY !== 'hidden' && el.scrollHeight > el.clientHeight`
 *
 * cộng với bề rộng thanh cuộn (`innerWidth - clientWidth`) về 0. Đo `/modal`
 * bằng tiêu chí đó: trước khi mở cuộn được + thanh cuộn 15px → khi mở
 * `overflow: hidden` + thanh cuộn 0 → sau khi đóng trả lại đúng trạng thái cũ.
 */
describe('OlFocusTrapService — khoá cuộn nền', () => {
  let s: OlFocusTrapService;
  let el: HTMLElement;

  /**
   * Khoá áp lên PHẦN TỬ CUỘN THẬT (`document.scrollingElement`), không mặc
   * định `body`. Đo `/modal`: `scrollingElement` là `<html>` với
   * `scrollTop 1817` còn `body.scrollTop` = 0 — khoá `body` thì nền vẫn cuộn.
   */
  const scrollingEl = () => (document.scrollingElement as HTMLElement | null) ?? document.body;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [OlFocusTrapService] });
    s = TestBed.inject(OlFocusTrapService);
    el = document.createElement('div');
    el.innerHTML = '<button>x</button>';
    document.body.appendChild(el);
    // dọn trạng thái body giữa các test
    scrollingEl().style.overflow = '';
    scrollingEl().style.paddingRight = '';
  });

  afterEach(() => {
    el.remove();
    scrollingEl().style.overflow = '';
    scrollingEl().style.paddingRight = '';
  });

  it('trap khoá cuộn, release nhả lại', () => {
    expect(scrollingEl().style.overflow).toBe('');

    s.trap(el, false);
    expect(scrollingEl().style.overflow).toBe('hidden');

    s.release();
    expect(scrollingEl().style.overflow).toBe('');
  });

  /**
   * Ca chính — lý do dùng BỘ ĐẾM chứ không cờ bật/tắt: mở modal rồi mở
   * `ol-command` từ trong nó, đóng cái sau KHÔNG được nhả khoá khi cái trước
   * còn mở. Cờ boolean sẽ nhả sớm và nền cuộn lại giữa lúc modal vẫn hiện.
   */
  it('hai overlay lồng nhau: release cái trong KHÔNG nhả khoá', () => {
    s.trap(el, false);
    s.trap(el, false); // overlay thứ hai
    expect(scrollingEl().style.overflow).toBe('hidden');

    s.release(); // đóng cái trong
    expect(scrollingEl().style.overflow).toBe('hidden');

    s.release(); // đóng cái ngoài
    expect(scrollingEl().style.overflow).toBe('');
  });

  it('ba overlay lồng nhau vẫn đúng', () => {
    s.trap(el, false);
    s.trap(el, false);
    s.trap(el, false);
    s.release();
    s.release();
    expect(scrollingEl().style.overflow).toBe('hidden');
    s.release();
    expect(scrollingEl().style.overflow).toBe('');
  });

  /**
   * Cả ba component gọi `release()` kể cả khi CHƯA trap — nhánh `else` của
   * effect và `onDestroy`. `unlockScroll()` phải đặt TRƯỚC `if (!trapElement)
   * return`, nếu không bộ đếm không giảm và khoá không bao giờ nhả.
   */
  it('release khi chưa trap: không ném, không làm đếm âm', () => {
    expect(() => s.release()).not.toThrow();
    expect(scrollingEl().style.overflow).toBe('');

    // sau lời gọi thừa, trap vẫn phải khoá được
    s.trap(el, false);
    expect(scrollingEl().style.overflow).toBe('hidden');
    s.release();
    expect(scrollingEl().style.overflow).toBe('');
  });

  it('release gọi thừa nhiều lần vẫn khoá lại được', () => {
    s.release();
    s.release();
    s.release();

    s.trap(el, false);
    expect(scrollingEl().style.overflow).toBe('hidden');
    s.release();
    expect(scrollingEl().style.overflow).toBe('');
  });

  /**
   * Trả lại ĐÚNG giá trị cũ, không xoá trắng: nơi gọi có thể đã tự đặt
   * `overflow` cho mục đích khác.
   */
  it('trả lại giá trị overflow có từ trước', () => {
    scrollingEl().style.overflow = 'scroll';

    s.trap(el, false);
    expect(scrollingEl().style.overflow).toBe('hidden');

    s.release();
    expect(scrollingEl().style.overflow).toBe('scroll');
  });

  it('trả lại paddingRight có từ trước', () => {
    scrollingEl().style.paddingRight = '8px';

    s.trap(el, false);
    s.release();
    expect(scrollingEl().style.paddingRight).toBe('8px');
  });

  /**
   * Phần TRAP TIÊU ĐIỂM không kiểm được ở đây: `updateFocusableElements` lọc
   * `offsetParent !== null`, mà jsdom luôn trả `null` cho mọi phần tử nên danh
   * sách focus rỗng và `document.activeElement` đứng ở `body`.
   *
   * Đã đo trên Chrome thay cho unit test — tài liệu BUG-027 ghi rõ ba hành vi
   * này "đang đúng, đừng làm hỏng khi sửa":
   *
   *   Escape đóng modal · tiêu điểm trả về nút mở · tiêu điểm vào trong modal
   *
   * Sau khi thêm khoá cuộn, đo lại cả ba vẫn đúng.
   */
  it('isTrapped trả false cho phần tử ngoài trap', () => {
    const outsideBtn = document.createElement('button');
    document.body.appendChild(outsideBtn);
    s.trap(el, false);
    expect(s.isTrapped(outsideBtn)).toBe(false);
    expect(s.isTrapped(el.querySelector('button')!)).toBe(true);
    s.release();
    outsideBtn.remove();
  });
});
