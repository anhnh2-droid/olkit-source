import { TestBed } from '@angular/core/testing';
import { OlPagination } from './pagination.component';

/**
 * Gộp hai cặp bí danh của `ol-pagination` (BUG-019 mục 6).
 *
 * `variant` ≡ `type` và `currentPage` ≡ `pageIndex` — hai input cho cùng một
 * trục là nguồn lỗi im lặng: người dùng truyền cả hai rồi không biết cái nào
 * thắng.
 *
 * KHÔNG xoá bí danh, chỉ `@deprecated`: `@edmicro/olkit` đã publish công khai
 * (1.1.1) nên bỏ input là breaking change cho consumer mà repo không đo được.
 * Theo nếp `@deprecated` sẵn có ở `onPageSizeChangeEvent`.
 *
 * Việc chuyển sang `type` chỉ khả thi khi `type` nhận được MỌI giá trị mà
 * `variant` nhận — `grouped`/`separated` trước chỉ có ở `variant`. Spec này
 * khoá đúng chỗ đó: thiếu nó thì bỏ `variant` ở bản major sau sẽ âm thầm mất
 * hai bố cục.
 */
describe('ol-pagination — gộp bí danh', () => {
  const build = () => {
    const f = TestBed.createComponent(OlPagination);
    f.detectChanges();
    return f;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlPagination] }).compileComponents();
  });

  describe('type nhận được mọi giá trị của variant', () => {
    it('type="grouped" quy đổi thành default', () => {
      const f = build();
      f.componentRef.setInput('type', 'grouped');
      f.detectChanges();
      expect(f.componentInstance.effectiveType()).toBe('default');
    });

    it('type="separated" quy đổi thành text-buttons', () => {
      const f = build();
      f.componentRef.setInput('type', 'separated');
      f.detectChanges();
      expect(f.componentInstance.effectiveType()).toBe('text-buttons');
    });

    /**
     * ĐỐI CHỨNG: không được trả về chính chuỗi bí danh. Nếu `effectiveType`
     * quên quy đổi, nó lọt xuống nhánh `t !== 'default'` và trả `'grouped'` —
     * một giá trị mà template không có nhánh nào xử lý, nên khung phân trang
     * biến mất mà build vẫn xanh.
     */
    it('KHÔNG trả về chuỗi bí danh thô', () => {
      for (const alias of ['grouped', 'separated'] as const) {
        const f = build();
        f.componentRef.setInput('type', alias);
        f.detectChanges();
        expect(f.componentInstance.effectiveType()).not.toBe(alias);
      }
    });
  });

  describe('bí danh cũ vẫn chạy — không phá mã consumer', () => {
    it('variant="grouped" vẫn ra default', () => {
      const f = build();
      f.componentRef.setInput('variant', 'grouped');
      f.detectChanges();
      expect(f.componentInstance.effectiveType()).toBe('default');
    });

    it('variant="separated" vẫn ra text-buttons', () => {
      const f = build();
      f.componentRef.setInput('variant', 'separated');
      f.detectChanges();
      expect(f.componentInstance.effectiveType()).toBe('text-buttons');
    });

    it('currentPage vẫn đổi được trang', () => {
      const f = build();
      f.componentRef.setInput('currentPage', 5);
      f.detectChanges();
      expect(f.componentInstance.effectivePageIndex()).toBe(5);
    });

    it('pageIndex vẫn đổi được trang', () => {
      const f = build();
      f.componentRef.setInput('pageIndex', 7);
      f.detectChanges();
      expect(f.componentInstance.effectivePageIndex()).toBe(7);
    });
  });

  /**
   * Thứ tự ưu tiên ĐÃ đúng từ trước — khoá lại để bản gộp sau không phá.
   * Đoạn người dùng nêu trong BUG-019 truyền cả `type="default"` lẫn
   * `variant="grouped"`; kết quả phải là `default`, đúng ý cả hai.
   */
  describe('truyền cả hai — type tường minh thắng', () => {
    it('type="arrows" + variant="separated" -> arrows', () => {
      const f = build();
      f.componentRef.setInput('type', 'arrows');
      f.componentRef.setInput('variant', 'separated');
      f.detectChanges();
      expect(f.componentInstance.effectiveType()).toBe('arrows');
    });

    it('type="default" + variant="grouped" -> default (ca trong tài liệu)', () => {
      const f = build();
      f.componentRef.setInput('type', 'default');
      f.componentRef.setInput('variant', 'grouped');
      f.detectChanges();
      expect(f.componentInstance.effectiveType()).toBe('default');
    });

    /** Cờ `show*` chỉ điền chỗ trống, không đè lựa chọn tường minh. */
    it('type tường minh thắng cả cờ show*', () => {
      const f = build();
      f.componentRef.setInput('type', 'arrows');
      f.componentRef.setInput('showQuickJumper', true);
      f.detectChanges();
      expect(f.componentInstance.effectiveType()).toBe('arrows');
    });

    it('không có type thì cờ show* mới có tác dụng', () => {
      const f = build();
      f.componentRef.setInput('showQuickJumper', true);
      f.detectChanges();
      expect(f.componentInstance.effectiveType()).toBe('with-input');
    });
  });
});
