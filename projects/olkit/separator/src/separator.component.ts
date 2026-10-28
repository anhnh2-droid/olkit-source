import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type SeparatorOrientation = 'horizontal' | 'vertical';

/**
 * Đường ngăn giữa hai khối nội dung.
 *
 * Chưa có node Figma — component này sinh ra từ mã đang chạy chứ không từ thiết
 * kế. Khảo sát thư viện trước khi viết: KHÔNG có thẻ `<hr>` nào; đường kẻ dọc
 * được dựng tay ở bốn chỗ với BA token khác nhau (`bg-neutral-quaternary` ở
 * rich-text-editor, `bg-default` ở ol-helper, `bg-current opacity-30` ở
 * ol-badge); đường ngăn ngang thì dùng `border-t` mười lượt. Chốt một token
 * `bg-default` — cùng kênh với viền mặc định, là cái mà ol-helper đã dùng.
 *
 * Biến thể có chữ ở giữa (kiểu "hoặc") gộp vào đây thay vì tách component, vì
 * nó chỉ là cùng một đường kẻ bị chữ cắt làm đôi.
 */
@Component({
  selector: 'ol-separator',
  standalone: true,
  template: `
    @if (label() && orientation() === 'horizontal') {
      <div
        role="separator"
        aria-orientation="horizontal"
        [attr.aria-label]="label()"
        class="flex items-center gap-3"
      >
        <span class="h-px flex-1 bg-default"></span>
        <span class="shrink-0 text-xs text-body-subtle">{{ label() }}</span>
        <span class="h-px flex-1 bg-default"></span>
      </div>
    } @else {
      <div role="separator" [attr.aria-orientation]="orientation()" [class]="lineClasses()"></div>
    }
  `,
  // Thẻ tuỳ biến mặc định là `display: inline`, bề rộng chạy theo NỘI DUNG —
  // nên `w-full` của khối gốc bên trong tính theo chính nó, không theo cha.
  // Đo /blocks ở khung 360px: host rộng 272px trong khi cha rộng 304px — hụt 32px. Cùng quy ước
  // với họ form (18 component đang dùng `block w-full`).
  host: {
    class: 'block w-full',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlSeparator {
  readonly orientation = input<SeparatorOrientation>('horizontal');

  /** Chữ chen giữa đường kẻ. Chỉ có tác dụng khi nằm ngang. */
  readonly label = input<string>('');

  /**
   * Bản dọc dùng `self-stretch` nên phải nằm trong khung flex; `min-h-4` để nó
   * không biến mất khi khung chưa có chiều cao.
   */
  readonly lineClasses = computed(() =>
    this.orientation() === 'vertical'
      ? 'w-px self-stretch min-h-4 bg-default'
      : 'h-px w-full bg-default',
  );
}
