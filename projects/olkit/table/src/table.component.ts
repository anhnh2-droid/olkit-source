import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'ol-table',
  standalone: true,
  templateUrl: './table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlTable {
  /** Tô nền xen kẽ các HÀNG chẵn (Figma `Type=Striped rows`). */
  readonly striped = input<boolean>(false);
  /** Tô nền xen kẽ các CỘT chẵn (Figma `Type=Striped columns`). */
  readonly stripedColumns = input<boolean>(false);
  /** Sáng nền hàng đang rê chuột. */
  readonly hoverable = input<boolean>(false);
  /** Tiêu đề bảng (Figma `Type=With table caption`). Rỗng thì không sinh thẻ. */
  readonly caption = input<string>('');

  /**
   * Hàng và ô do nơi gọi truyền vào qua `ng-content` nên không phải con của
   * component — không đặt class thẳng lên `<tr>`/`<td>` được. Dùng biến thể
   * con của Tailwind v4 trên chính thẻ `<table>`.
   *
   * Token theo Figma `ol-table-row` #5223:30499 (trục `Trạng thái`):
   * Sọc `#f9fafb` = `bg-neutral-secondary-medium`, Di chuột `#f3f4f6` =
   * `bg-neutral-tertiary`. Hai màu KHÁC nhau, không dùng chung một token.
   *
   * Viết nguyên văn trong mảng, không ghép chuỗi lúc chạy: Tailwind quét mã
   * dạng chữ, class ghép động có trong DOM mà không có CSS.
   */
  readonly tableClasses = computed(() => {
    const cls = ['w-full', 'text-sm', 'text-left', 'rtl:text-right', 'text-body-subtle'];
    if (this.striped()) {
      cls.push('[&_tbody_tr:nth-child(even)]:bg-neutral-secondary-medium');
    }
    if (this.stripedColumns()) {
      cls.push('[&_tbody_td:nth-child(even)]:bg-neutral-secondary-medium');
    }
    if (this.hoverable()) {
      cls.push('[&_tbody_tr]:hover:bg-neutral-tertiary', '[&_tbody_tr]:transition-colors');
    }
    return cls.join(' ');
  });
}
