import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  output,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

import { OlListGroup } from './list-group.component';

@Component({
  selector: 'ol-list-group-item',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './list-group-item.component.html',
  /**
   * `<li>` nằm TRONG thẻ `<ol-list-group-item>`, nên nó luôn là con duy nhất
   * của cha — `last:border-b-0` đặt trên `<li>` khớp với MỌI mục và xoá sạch
   * đường kẻ. Đo trước khi sửa: cả 5 mục đầu ra `borderBottomWidth: 0px` trong
   * khi cùng cặp class trên một `<div>` mới ra `1px` — CSS có, chỉ là
   * `:last-child` tính sai cấp.
   *
   * Thẻ component MỚI là con trực tiếp của `<ul>`, nên quy tắc phải nằm ở đây.
   * (Ngoài ra `[class.last:border-b-0]` còn dính bẫy Angular cắt tên class ở
   * dấu hai chấm — một lý do nữa để nó chưa bao giờ chạy.)
   */
  host: { class: 'block w-full' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlListGroupItem {
  readonly active = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly href = input<string | null>(null);

  readonly itemClick = output<MouseEvent>();

  /**
   * Đọc kiểu từ `ol-list-group` bọc ngoài, cùng khuôn với `ol-accordion-item`.
   * Chỉ kiểu `divider` mới kẻ đường ngăn giữa các mục; dùng riêng lẻ (không có
   * vỏ) thì vẫn kẻ để giữ hành vi sẵn có.
   */
  private readonly parentListGroup = inject(
    forwardRef(() => OlListGroup),
    { optional: true },
  );

  readonly hasDivider = computed(() => (this.parentListGroup?.type() ?? 'divider') === 'divider');

  /**
   * Màu chữ theo trục `State` của Figma #1149:70209 (đọc 2026-09-16):
   *
   *   Initial       #4a5565  -> `text-body`
   *   Hover/Active  #101828  -> `text-heading`
   *   Disabled      #99a1af  -> `text-fg-disabled`
   *
   * Đo trước khi sửa: mục thường ra `rgb(16,24,40)` — tức là ĐÃ bằng màu
   * Hover/Active, nên hover không đổi gì và mục thường đậm hơn Figma. Nguyên
   * nhân: component không đặt màu cho trạng thái thường, chữ thừa kế màu của
   * trang. `Disabled` thì vốn đã khớp đúng.
   *
   * Gộp thành MỘT chuỗi thay vì nhiều `[class.X]`: class tĩnh và class binding
   * cùng thuộc tính tranh nhau theo thứ tự luật CSS chứ không theo thứ tự viết,
   * và hai `[class.X]` trùng tên bị Angular gộp — cái sau thắng im lặng.
   */
  readonly textClasses = computed(() => {
    if (this.disabled()) return 'cursor-not-allowed text-fg-disabled';
    if (this.active()) return 'text-heading font-semibold';
    return 'text-body hover:text-heading';
  });

  handleClick(event: MouseEvent): void {
    // Trước đây thân hàm rỗng nên `itemClick` không bao giờ phát, dù docs đã
    // bind ở ba chỗ và bảng API vẫn hứa "phát ra khi người dùng bấm".
    // Cùng khuôn với `ol-dropdown-item`: mục bị khoá thì nuốt sự kiện.
    if (this.disabled()) return;
    this.itemClick.emit(event);
  }
}
