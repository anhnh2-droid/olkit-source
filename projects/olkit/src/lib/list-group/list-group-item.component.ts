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

  handleClick(event: MouseEvent): void {
    // Trước đây thân hàm rỗng nên `itemClick` không bao giờ phát, dù docs đã
    // bind ở ba chỗ và bảng API vẫn hứa "phát ra khi người dùng bấm".
    // Cùng khuôn với `ol-dropdown-item`: mục bị khoá thì nuốt sự kiện.
    if (this.disabled()) return;
    this.itemClick.emit(event);
  }
}
