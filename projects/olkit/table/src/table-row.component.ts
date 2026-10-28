import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Một hàng dữ liệu trong `ol-table`, mang được 5 trạng thái của Figma
 * `ol-table-row` (trục `Trạng thái`, đọc 2026-09-16):
 *
 *   Mặc định  nền `bg-neutral-primary`          · viền dưới `border-default-subtle`
 *   Sọc       nền `bg-neutral-secondary-medium` (#f9fafb)
 *   Di chuột  nền `bg-neutral-tertiary`         (#f3f4f6)
 *   Đã chọn   nền `bg-brand-softer`             (#f5f8ff)
 *   Vô hiệu   nền như Mặc định, opacity 0,55
 *
 * `ol-table` vẫn là VỎ BỌC — người dùng tự viết `<thead>`/`<tbody>`/`<td>`.
 * Component này chỉ thay chỗ của `<tr>`, không phải data-grid.
 *
 * HAI BẪY KỸ THUẬT đã đo trên trình duyệt thật (2026-09-16):
 *
 * 1. **Parser HTML đá thẻ lạ ra khỏi bảng.** Chỉ `<tr>` được nằm trong
 *    `<tbody>`; gán chuỗi qua `innerHTML` thì `<ol-table-row>` bị "foster
 *    parenting" đẩy ra ngoài bảng và hàng biến mất. Angular KHÔNG dính — nó
 *    dựng DOM bằng `createElement`/`appendChild`, không qua parser, đo lại
 *    `parentElement` vẫn là `tbody`. Nhưng ai copy mã mẫu vào một file `.html`
 *    TĨNH sẽ thấy hàng mất, nên docs phải ghi rõ.
 *
 * 2. **Thẻ tuỳ biến mặc định `display: inline` làm ô co sập.** Đo bảng 300px,
 *    3 ô: mặc định ra 12·11·13px cao 20; `table-row` ra 99·95·105px cao 25.
 *    `contents` cũng cho ô đúng nhưng host cao 0 — không có hộp để tô nền, mà
 *    4/5 trạng thái đều cần tô nền lên chính hàng. Vì vậy host BẮT BUỘC
 *    `display: table-row`. Ràng buộc này vô hình: build xanh, chỉ đo DOM mới
 *    thấy — đã khoá bằng spec.
 */
@Component({
  selector: 'ol-table-row',
  standalone: true,
  template: '<ng-content />',
  host: {
    // Xem bẫy (2) ở chú thích trên — bỏ class này là ô co sập, build vẫn xanh.
    class: 'table-row border-b border-default-subtle transition-colors',
    '[class]': 'rowClasses()',
    '[attr.aria-selected]': 'selected() ? true : null',
    '[attr.aria-disabled]': 'disabled() ? true : null',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlTableRow {
  /** Hàng đang được chọn — Figma `Trạng thái=Đã chọn`. */
  readonly selected = input<boolean>(false);
  /** Hàng bị vô hiệu — Figma `Trạng thái=Vô hiệu`, opacity 0,55. */
  readonly disabled = input<boolean>(false);
  /** Hàng nằm ở vị trí sọc — Figma `Trạng thái=Sọc`. */
  readonly striped = input<boolean>(false);
  /** Bật nền khi rê chuột — Figma `Trạng thái=Di chuột`. */
  readonly hoverable = input<boolean>(true);

  protected readonly rowClasses = computed(() => {
    const cls = ['table-row', 'border-b', 'border-default-subtle', 'transition-colors'];

    // Thứ tự quan trọng: Đã chọn thắng Sọc, Vô hiệu thắng cả hai về tương tác.
    if (this.selected()) cls.push('bg-brand-softer');
    else if (this.striped()) cls.push('bg-neutral-secondary-medium');
    // `bg-white-surface` ánh xạ `--bg-white`, khai `var(--color-white)` ở CẢ HAI
    // chế độ — trắng cứng theo thiết kế. Hàng giữ nguyên trắng khi bật chế độ
    // tối trong khi chữ đã sáng lên: đo /table ra tương phản 2,6 (ngưỡng 4,5).
    // `bg-neutral-primary` ánh xạ `--bg-primary` nên đổi sang gray-950; đây
    // cũng là nền 143 chỗ khác trong thư viện đang dùng.
    else cls.push('bg-neutral-primary');

    if (this.disabled()) {
      // Figma ghi 0,55 nhưng thang Tailwind chỉ có 50 và 60; `opacity-50` là
      // giá trị 18 component khác trong lib đang dùng cho trạng thái vô hiệu.
      cls.push('opacity-50', 'cursor-not-allowed', 'pointer-events-none');
    } else if (this.hoverable() && !this.selected()) {
      cls.push('hover:bg-neutral-tertiary');
    }

    return cls.join(' ');
  });
}
