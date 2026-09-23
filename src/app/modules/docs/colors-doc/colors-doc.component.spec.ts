import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ColorsDocComponent } from './colors-doc.component';

/**
 * Spec cho trang bảng màu.
 *
 * Khoá một điều: màu chữ đè lên ô màu được TÍNH theo độ sáng thật của ô, chứ
 * không gõ tay và không lấy từ token.
 *
 * Bản cũ có cờ `isDarkText` gõ tay cho 95 bậc. Đo trên cổng 4201 ngày
 * 2026-09-23: 18 cờ sai, và ở chế độ tối 241/420 chuỗi chữ dưới chuẩn AA vì
 * `text-heading`/`text-body` lật theo chế độ trong khi ô màu thì không.
 */
describe('ColorsDocComponent — màu chữ theo độ sáng ô', () => {
  let fixture: ComponentFixture<ColorsDocComponent>;
  let cmp: ColorsDocComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ColorsDocComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    fixture = TestBed.createComponent(ColorsDocComponent);
    cmp = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * `isLightSwatch` đọc biến CSS thật qua `getComputedStyle`. Trong môi trường
   * test các biến `--color-*` chưa chắc được nạp, nên khai thẳng lên
   * `documentElement` rồi xoá đi sau mỗi ca.
   */
  let probeSeq = 0;
  const withVar = (value: string, fn: (name: string) => void) => {
    // Tên DUY NHẤT mỗi lần gọi: `isLightSwatch` nhớ kết quả theo tên biến, nên
    // dùng lại một tên thì ca sau đọc ra kết quả của ca trước. Đã mắc.
    const name = `--test-swatch-${++probeSeq}`;
    document.documentElement.style.setProperty(name, value);
    try {
      fn(name);
    } finally {
      document.documentElement.style.removeProperty(name);
    }
  };

  it('ô SÁNG thì báo cần chữ đen', () => {
    withVar('#ffffff', (n) => {
      expect(cmp.isLightSwatch(n)).toBe(true);
    });
  });

  it('ô TỐI thì báo cần chữ trắng', () => {
    withVar('#1a1a1a', (n) => {
      expect(cmp.isLightSwatch(n)).toBe(false);
    });
  });

  /**
   * Đây là ca mà cờ tay sai nhiều nhất: màu bão hoà rực trông "đậm" nhưng độ
   * sáng thật cao. Cam `#ff8a4c` và vàng `#ffa000` từng bị gán chữ trắng.
   */
  it('màu bão hoà rực vẫn được tính là ô SÁNG (cờ tay từng sai đúng chỗ này)', () => {
    for (const hex of ['#ff8a4c', '#ffa000', '#00bc7d', '#5ea500']) {
      withVar(hex, (n) => {
        expect(cmp.isLightSwatch(n)).toBe(true);
      });
    }
  });

  /** Ngưỡng L = 0,2 đo được, không chọn bừa — xem chú thích trong component. */
  it('ngưỡng cắt nằm giữa hai khoảng đo được, không chồng lấn', () => {
    // #6d7fb3 có L = 0,2168 -> sáng;  #6c63f0 có L = 0,184 -> tối
    withVar('#6d7fb3', (n) => {
      expect(cmp.isLightSwatch(n)).toBe(true);
    });
    withVar('#6c63f0', (n) => {
      expect(cmp.isLightSwatch(n)).toBe(false);
    });
  });

  it('kết quả được nhớ lại — mỗi ô gọi ba lần cho ba dòng chữ', () => {
    let probeName = '';
    withVar('#ffffff', (n) => {
      probeName = n;
      expect(cmp.isLightSwatch(n)).toBe(true);
    });
    // Biến đã bị xoá; nếu không có cache thì đọc ra rỗng và kết quả sẽ đổi.
    expect(cmp.isLightSwatch(probeName)).toBe(true);
  });

  /**
   * Trong jsdom `getContext('2d')` trả `null`, nên mọi ca ở trên thực chất
   * chạy qua ĐƯỜNG LÙI đọc hex — và đó là chủ ý: đường lùi phải cho cùng kết
   * quả với canvas, nếu không thì trang hỏng lặng lẽ ở máy nào canvas không
   * dùng được.
   *
   * Bản đầu của hàm trả cứng `1` khi không có canvas, tức CẢ TRANG dùng chữ
   * đen mà không ai biết. Spec này khoá đúng chỗ đó.
   */
  it('màu không đọc nổi thì coi là ô TỐI, không im lặng nhận bừa', () => {
    withVar('không-phải-màu', (n) => {
      expect(cmp.isLightSwatch(n)).toBe(false);
    });
  });

  it('đường lùi đọc được hex 3 ký tự', () => {
    withVar('#fff', (n) => {
      expect(cmp.isLightSwatch(n)).toBe(true);
    });
    withVar('#000', (n) => {
      expect(cmp.isLightSwatch(n)).toBe(false);
    });
  });

  /**
   * Chống hồi quy thẳng vào lỗi cũ: template KHÔNG được dùng token màu chữ
   * cho ô màu, vì token lật theo chế độ tối còn ô màu thì không.
   */
  it('template không dùng token lật theo chế độ cho chữ trong ô', () => {
    const swatch = (fixture.nativeElement as HTMLElement).querySelector(
      '[style*="background-color"]',
    ) as HTMLElement;
    expect(swatch).toBeTruthy();
    const spans = [...swatch.querySelectorAll('span')];
    expect(spans.length).toBeGreaterThan(0);
    for (const sp of spans) {
      expect(sp.classList.contains('text-heading')).toBe(false);
      expect(sp.classList.contains('text-body')).toBe(false);
      expect(sp.classList.contains('text-white')).toBe(false);
    }
    // Màu chữ đặt ở ô cha, dạng hex cố định.
    expect(swatch.style.color).toMatch(/rgb\(26, 26, 26\)|rgb\(255, 255, 255\)/);
  });
});
