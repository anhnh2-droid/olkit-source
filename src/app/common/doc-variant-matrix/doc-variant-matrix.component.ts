import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  contentChild,
  input,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

/**
 * Bảng hai chiều cho thấy HẾT tổ hợp variant, thay cho vài ví dụ rời rạc.
 *
 * Vì sao tự thiết kế: reui KHÔNG có thứ này — trang component của nó chỉ liệt
 * kê ví dụ kèm số đếm. Nhu cầu lấy từ ba chỗ đang viết tay trong docs:
 *   `icon-shape-doc`  6 size × 7 màu, có chú thích px dưới mỗi size
 *   `tabs-doc`        4 type × 4 state
 *   `buttons-doc`     ma trận màu × kích thước
 *
 * Nội dung từng ô do nơi gọi quyết định, truyền qua `ng-template` đặt tên
 * `#cell` với hai biến ngữ cảnh:
 *
 * ```html
 * <app-doc-variant-matrix rowLabel="Size" [rows]="sizes" [columns]="colors">
 *   <ng-template #cell let-row let-col="col">
 *     <ol-icon-shape [size]="row" [color]="col" icon="star" />
 *   </ng-template>
 * </app-doc-variant-matrix>
 * ```
 *
 * Ba chỗ viết tay kia đang dùng **390 lượt màu thô** (`bg-brand-700`,
 * `text-gray-900 dark:text-white`…). Component này chỉ dùng token semantic, nên
 * chuyển sang dùng nó cũng là dọn luôn phần màu.
 */
@Component({
  selector: 'app-doc-variant-matrix',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './doc-variant-matrix.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block w-full' },
})
export class DocVariantMatrixComponent {
  /** Tiêu đề nhóm ma trận, ví dụ "A. Hình tròn (Type = Circle)". */
  readonly title = input<string>('');
  readonly description = input<string>('');

  /** Nhãn ô góc trên bên trái — tên của trục hàng. */
  readonly rowLabel = input<string>('');

  /** Trục dọc: mỗi giá trị một hàng. */
  readonly rows = input<string[]>([]);

  /** Trục ngang: mỗi giá trị một cột. */
  readonly columns = input<string[]>([]);

  /**
   * Chú thích phụ dưới nhãn hàng, tra theo giá trị hàng.
   * `icon-shape` cần ghi "16px (icon 10)" dưới `xs`.
   */
  readonly rowHints = input<Record<string, string>>({});

  /**
   * Mẫu dựng nội dung một ô. Không truyền thì ô để trống — bảng vẫn dựng đủ
   * khung để thấy được kích thước ma trận.
   */
  readonly cell = contentChild<TemplateRef<unknown>>('cell');

  hintFor(row: string): string {
    return this.rowHints()[row] ?? '';
  }
}
