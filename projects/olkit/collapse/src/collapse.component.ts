import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

let nextCollapseId = 0;

@Component({
  selector: 'ol-collapse',
  standalone: true,
  templateUrl: './collapse.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlCollapse {
  readonly collapsed = model<boolean>(true);

  /**
   * `id` của vùng nội dung, để nút điều khiển bên ngoài trỏ tới bằng
   * `aria-controls`.
   *
   * `ol-collapse` CHỈ bọc nội dung — nút bấm do người dùng tự đặt bên ngoài
   * (xem demo `/collapse`), nên lib không gắn `aria-expanded` thay họ được.
   * Cái lib làm được là cho vùng một `id` ổn định:
   *
   * ```html
   * <ol-button [attr.aria-expanded]="!gap()" [attr.aria-controls]="noiDung.contentId()">
   *   {{ gap() ? 'Mở ra' : 'Thu gọn' }}
   * </ol-button>
   * <ol-collapse #noiDung [(collapsed)]="gap">…</ol-collapse>
   * ```
   */
  readonly contentId = input<string>(`ol-collapse-${++nextCollapseId}`);

  toggle(): void {
    // Trước đây thân hàm rỗng nên gọi `toggle()` không gập được gì, dù
    // `collapsed` là `model()` và template đã bind `[class.hidden]`.
    // Cùng khuôn với `ol-accordion-item.toggle()`.
    this.collapsed.set(!this.collapsed());
  }
}
