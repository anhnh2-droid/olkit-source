import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { OlSkeleton } from '../skeleton/skeleton.component';

/**
 * Khung chờ của bảng — hiện trong lúc dữ liệu đang về.
 *
 * Figma `ol-table-loading` (trang ⤷ Tables, đọc 2026-09-16) ghi rõ mục đích:
 * *"giữ đúng số cột và chiều cao dòng của bảng thật để không giật bố cục khi
 * dữ liệu về. Không có dữ liệu thì chuyển sang Bảng rỗng."*
 *
 * Số đo lấy từ Figma: đầu bảng cao 38px nền `bg-brand-softer` (#f5f8ff), mỗi
 * dòng cao 40px nền trắng, viền dưới `border-default-subtle`.
 *
 * Đây là MẢNH GHÉP RỜI, không phải trạng thái bên trong `ol-table`: người dùng
 * tự quyết định hiện nó hay hiện bảng thật, đúng lối "khung + tự đặt `<tr>`".
 */
@Component({
  selector: 'ol-table-loading',
  standalone: true,
  imports: [OlSkeleton],
  template: `
    <div
      class="w-full overflow-hidden rounded-base border border-default-subtle"
      role="status"
      [attr.aria-label]="ariaLabel()"
    >
      @if (showHeader()) {
        <div
          class="flex h-[38px] items-center gap-4 border-b border-default-subtle bg-brand-softer px-4"
        >
          @for (c of colList(); track c) {
            <div class="flex-1"><ol-skeleton type="text" height="12px" /></div>
          }
        </div>
      }

      @for (r of rowList(); track r) {
        <div
          class="flex h-10 items-center gap-4 border-b border-default-subtle px-4 last:border-b-0"
        >
          @for (c of colList(); track c) {
            <div class="flex-1"><ol-skeleton type="text" height="12px" /></div>
          }
        </div>
      }
    </div>
  `,
  host: { class: 'block w-full' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlTableLoading {
  /** Số cột — phải khớp bảng thật, nếu không bố cục sẽ giật khi dữ liệu về. */
  readonly columns = input<number>(4);
  /** Số dòng giả. Figma vẽ 5. */
  readonly rows = input<number>(5);
  /** Vẽ cả hàng tiêu đề giả. */
  readonly showHeader = input<boolean>(true);
  readonly ariaLabel = input<string>('Đang tải dữ liệu bảng');

  /**
   * `Array(n)` ném `Invalid array length` với số âm hoặc lẻ, và treo máy với
   * số rất lớn — cùng họ lỗi BUG-010. Kẹp về khoảng dùng được trước khi dựng.
   */
  private readonly sach = (n: number, max: number) => {
    const v = Math.floor(Number(n));
    if (!Number.isFinite(v) || v < 1) return 1;
    return Math.min(v, max);
  };

  protected readonly colList = computed(() =>
    Array.from({ length: this.sach(this.columns(), 24) }, (_, i) => i),
  );
  protected readonly rowList = computed(() =>
    Array.from({ length: this.sach(this.rows(), 50) }, (_, i) => i),
  );
}
