import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlPagination } from './pagination.component';

/**
 * Bốn lỗi của `ol-pagination` đo ngày 2026-09-17, đều BUILD XANH và không có
 * cảnh báo nào — chỉ lộ khi đọc `select.value` thật trong DOM.
 *
 * 1. `[value]` trên `<select>` KHÔNG phải binding hai chiều. Angular đặt thuộc
 *    tính DOM ngay lập tức, lúc các `<option>` do `@for` sinh chưa tồn tại, nên
 *    trình duyệt hoàn nguyên về option đầu. Đo được: `pageSize=50` mà ô chọn
 *    hiện `10`; trang hiện tại 3 mà ô chọn hiện `01`.
 *    Đã chứng minh CƠ CHẾ bằng ba ô chọn cạnh nhau cùng dữ liệu:
 *      `[value]` -> "10"   ·   `[ngModel]` -> "50"   ·   `[selected]` -> "50"
 *
 * 2. Ô chọn trang dựng MỘT `<option>` cho mỗi trang. `calculatedTotalPages`
 *    chặn trần 5000 (đủ để không treo trang) nhưng 5000 option trong một
 *    `<select>` thì không ai chọn nổi. Đo với `total=100000`: đúng 5000 thẻ.
 *
 * 3. Nút SỐ trang không có tên khả truy cập — nội dung chỉ là chữ số trần.
 *    Đo `text-buttons`: 8 nút, 0 nút có `aria-label`.
 *
 * 4. `...` được trình đọc màn hình đọc thành "dot dot dot".
 */
describe('OlPagination — ô chọn và khả truy cập', () => {
  let f: ComponentFixture<OlPagination>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlPagination] }).compileComponents();
    f = TestBed.createComponent(OlPagination);
    el = f.nativeElement as HTMLElement;
  });

  const on = async () => {
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
  };
  const select = () => el.querySelector('select') as HTMLSelectElement;

  describe('ô chọn phản chiếu đúng trạng thái', () => {
    it('`with-dropdown`: ô chọn cỡ trang hiện ĐÚNG pageSize, không phải mục đầu', async () => {
      f.componentRef.setInput('type', 'with-dropdown');
      f.componentRef.setInput('pageSize', 50);
      await on();
      // `[value]` cho "10" — mục đầu của [10, 20, 50, 100]
      expect(select().value).toBe('50');
    });

    it('`dropdown-buttons`: ô chọn trang hiện ĐÚNG trang hiện tại', async () => {
      f.componentRef.setInput('type', 'dropdown-buttons');
      f.componentRef.setInput('total', 50);
      f.componentRef.setInput('pageIndex', 3);
      await on();
      expect(select().value).toBe('3');
    });

    it('đổi cỡ trang thì quay về trang 1 VÀ phát pageChange', async () => {
      f.componentRef.setInput('type', 'with-dropdown');
      f.componentRef.setInput('total', 500);
      f.componentRef.setInput('pageIndex', 7);
      await on();

      const emitted: number[] = [];
      f.componentInstance.pageChange.subscribe((p) => emitted.push(p));
      f.componentInstance.onPageSizeChange(100);
      await on();

      expect(f.componentInstance.pageSize()).toBe(100);
      expect(f.componentInstance.effectivePageIndex()).toBe(1);
      // BẪY: `goToPage(1)` bỏ qua khi đang ở trang 1, nên nếu đổi cỡ trang lúc
      // đang ở trang đầu thì người dùng không nhận được sự kiện nào.
      expect(emitted).toEqual([1]);
    });

    it('đổi cỡ trang khi ĐANG ở trang 1 vẫn phát pageChange', async () => {
      f.componentRef.setInput('type', 'with-dropdown');
      await on();
      const emitted: number[] = [];
      f.componentInstance.pageChange.subscribe((p) => emitted.push(p));
      f.componentInstance.onPageSizeChange(20);
      expect(emitted).toEqual([1]);
    });

    it('bỏ qua cỡ trang vô nghĩa (0, âm, NaN)', () => {
      const previous = f.componentInstance.pageSize();
      for (const v of [0, -5, Number.NaN]) f.componentInstance.onPageSizeChange(v);
      expect(f.componentInstance.pageSize()).toBe(previous);
    });
  });

  describe('ô chọn trang không được dài vô hạn', () => {
    it('total lớn: chặn ở 200 mục thay vì 5000', async () => {
      f.componentRef.setInput('type', 'dropdown-buttons');
      f.componentRef.setInput('total', 100000);
      await on();
      expect(el.querySelectorAll('option').length).toBe(200);
    });

    it('cửa sổ LUÔN chứa trang hiện tại — thiếu thì ô chọn hiện rỗng', async () => {
      f.componentRef.setInput('type', 'dropdown-buttons');
      f.componentRef.setInput('total', 100000);
      f.componentRef.setInput('pageIndex', 4000);
      await on();
      expect(f.componentInstance.pageList()).toContain(4000);
      expect(select().value).toBe('4000');
    });

    it('trang cuối vẫn chọn được (cửa sổ không trượt quá tổng)', async () => {
      f.componentRef.setInput('type', 'dropdown-buttons');
      f.componentRef.setInput('total', 5000);
      f.componentRef.setInput('pageSize', 10);
      const lastPage = f.componentInstance.calculatedTotalPages();
      f.componentRef.setInput('pageIndex', lastPage);
      await on();
      const pages = f.componentInstance.pageList();
      expect(pages).toContain(lastPage);
      expect(Math.max(...pages)).toBeLessThanOrEqual(lastPage);
    });

    it('total nhỏ thì liệt kê đủ, không cắt', async () => {
      f.componentRef.setInput('type', 'dropdown-buttons');
      f.componentRef.setInput('total', 50); // 5 trang
      await on();
      expect(el.querySelectorAll('option').length).toBe(5);
    });
  });

  describe('khả truy cập', () => {
    it('mọi nút SỐ trang đều có aria-label', async () => {
      for (const t of ['default', 'text-buttons', 'with-dropdown', 'with-input']) {
        const g = TestBed.createComponent(OlPagination);
        g.componentRef.setInput('type', t);
        g.componentRef.setInput('total', 200);
        g.detectChanges();
        const numberButtons = [
          ...(g.nativeElement as HTMLElement).querySelectorAll('button'),
        ].filter((b) => /^\d+$/.test((b.textContent || '').trim()));
        expect(numberButtons.length).toBeGreaterThan(0); // đối chứng dương
        for (const b of numberButtons) {
          expect(b.getAttribute('aria-label')).toBe('Trang ' + (b.textContent || '').trim());
        }
      }
    });

    it('cả hai ô chọn đều có aria-label', async () => {
      for (const t of ['dropdown-buttons', 'with-dropdown']) {
        const g = TestBed.createComponent(OlPagination);
        g.componentRef.setInput('type', t);
        g.detectChanges();
        const s = (g.nativeElement as HTMLElement).querySelector('select')!;
        expect(s.getAttribute('aria-label')).toBeTruthy();
      }
    });

    /**
     * `track $index` khiến Angular tái dùng CÙNG phần tử DOM cho ý nghĩa khác.
     * Nội dung vẫn vẽ đúng nên nhìn không ra — chỉ FOCUS mới lộ.
     *
     * Đo 2026-09-17 trước khi sửa: người dùng tab tới nút "4", đổi sang trang
     * 10, `document.activeElement` VẪN là đúng phần tử ấy nhưng nó giờ mang số
     * **"10"**. Bấm Enter là nhảy tới trang khác hẳn trang đang nhìn.
     */
    it('đổi trang KHÔNG để focus mắc trên nút đã đổi số', async () => {
      const g = TestBed.createComponent(OlPagination);
      document.body.appendChild(g.nativeElement);
      g.componentRef.setInput('total', 200);
      g.componentRef.setInput('pageIndex', 1);
      g.detectChanges();

      const button4 = [...(g.nativeElement as HTMLElement).querySelectorAll('button')].find(
        (b) => (b.textContent || '').trim() === '4',
      )!;
      expect(button4).toBeTruthy(); // đối chứng dương
      button4.focus();
      expect((document.activeElement as HTMLElement).textContent?.trim()).toBe('4');

      g.componentRef.setInput('pageIndex', 10);
      g.detectChanges();

      // Nút "4" không còn trong danh sách của trang 10, nên nó phải bị GỠ —
      // không được ở lại và đổi nhãn thành "10".
      expect((g.nativeElement as HTMLElement).contains(button4)).toBe(false);
      g.nativeElement.remove();
    });

    it('`...` bị ẩn khỏi trình đọc màn hình', async () => {
      f.componentRef.setInput('total', 2000); // đủ nhiều để có ellipsis
      await on();
      const els = [...el.querySelectorAll('span')].filter(
        (s) => (s.textContent || '').trim() === '...',
      );
      expect(els.length).toBeGreaterThan(0); // đối chứng dương
      for (const e of els) expect(e.getAttribute('aria-hidden')).toBe('true');
    });
  });
});
