import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'ol-list-group-item',
  standalone: true,
  templateUrl: './list-group-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListGroupItemComponent {
  readonly active = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly href = input<string | null>(null);

  readonly itemClick = output<MouseEvent>();

  handleClick(event: MouseEvent): void {
    // Trước đây thân hàm rỗng nên `itemClick` không bao giờ phát, dù docs đã
    // bind ở ba chỗ và bảng API vẫn hứa "phát ra khi người dùng bấm".
    // Cùng khuôn với `ol-dropdown-item`: mục bị khoá thì nuốt sự kiện.
    if (this.disabled()) return;
    this.itemClick.emit(event);
  }
}
