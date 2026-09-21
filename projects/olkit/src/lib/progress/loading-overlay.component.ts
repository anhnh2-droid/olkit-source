import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { OlSpinner } from '../spinner/spinner.component';

/**
 * Lớp phủ mờ + spinner, **CHẶN** thao tác trong lúc tải hoặc lưu.
 *
 * Khác ba thứ đã có trong lib:
 * - `ol-spinner` — vòng xoay đơn lẻ, không phủ, không chặn
 * - `ol-skeleton` — THAY CHỖ nội dung, không phủ lên
 * - `ol-table-loading` — skeleton hàng bảng, chỉ cho bảng
 *
 * Hai chế độ qua input `fullscreen`:
 *
 * ```html
 * <!-- phủ MỘT VÙNG: cha PHẢI có `relative` -->
 * <div class="relative">
 *   <ol-loading-overlay [loading]="dangTai()" text="Đang tải..." />
 *   <ol-table ... />
 * </div>
 *
 * <!-- phủ TOÀN MÀN -->
 * <ol-loading-overlay [loading]="dangLuu()" [fullscreen]="true" text="Đang lưu..." />
 * ```
 *
 * **Ràng buộc của chế độ phủ vùng**: phần tử cha phải có `position: relative`
 * (hoặc `absolute`/`fixed`). Thiếu nó thì `absolute inset-0` neo theo tổ tiên
 * được định vị gần nhất — có thể là cả trang. Đây là ràng buộc của CSS, lib
 * không tự thêm `relative` vào cha được vì không với tới phần tử đó.
 *
 * **Figma chưa vẽ component này** (node `3283:24173` chỉ có thanh tiến trình
 * trong luồng). Đã ghi vào `FIGMA-CAN-VE-THEM.md`; dựng bằng token sẵn có
 * (`bg-overlay-backdrop` mà modal/drawer/command đang dùng) và sẽ đối chiếu
 * lại khi thiết kế vẽ xong.
 */
@Component({
  selector: 'ol-loading-overlay',
  standalone: true,
  imports: [OlSpinner],
  template: `
    @if (loading()) {
      <!--
        'role="status"' + 'aria-live="polite"': trình đọc màn hình thông báo khi
        bắt đầu tải mà không cắt ngang thứ người dùng đang nghe. KHÁC thanh
        'ol-progress-bar-top' (trang trí, 'aria-hidden') — overlay CHẶN thao
        tác nên người dùng cần biết vì sao không bấm được.
      -->
      <div
        role="status"
        aria-live="polite"
        [attr.aria-label]="ariaLabel()"
        [class]="wrapperClasses()"
      >
        <ol-spinner [size]="spinnerSize()" color="brand" />

        @if (text()) {
          <p class="text-sm font-medium text-heading">{{ text() }}</p>
        }
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlLoadingOverlay {
  readonly loading = input<boolean>(false);

  /** Chữ dưới spinner. Rỗng thì chỉ hiện spinner. */
  readonly text = input<string>('');

  /**
   * Phủ toàn màn thay vì phủ vùng cha.
   *
   * Phủ vùng (mặc định) dùng cho bảng đang tải, form đang lưu. Phủ toàn màn
   * dùng khi không được cho bấm bất cứ gì khác.
   */
  readonly fullscreen = input<boolean>(false);

  /** Theo nếp `ol-table-loading`: nhãn mặc định tiếng Việt. */
  readonly ariaLabel = input<string>('Đang tải');

  /** Spinner to hơn ở chế độ toàn màn cho cân với diện tích phủ. */
  readonly spinnerSize = computed<'base' | 'lg'>(() => (this.fullscreen() ? 'lg' : 'base'));

  readonly wrapperClasses = computed(() => {
    const shared =
      'flex flex-col items-center justify-center gap-3 bg-overlay-backdrop backdrop-blur-xs';
    // `z-modal` ở chế độ toàn màn: phải trên mọi nội dung trang. Phủ vùng thì
    // chỉ cần trên nội dung trong cùng khung nên `z-raised` là đủ — dùng
    // `z-modal` ở đó sẽ đè cả dropdown của component khác.
    return this.fullscreen()
      ? `${shared} fixed inset-0 z-modal`
      : `${shared} absolute inset-0 z-raised`;
  });
}
