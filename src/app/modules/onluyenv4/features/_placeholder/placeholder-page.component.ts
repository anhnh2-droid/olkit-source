import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { OlEmpty } from '@edmicro/olkit';

/**
 * Màn chưa dựng — "Đang xây dựng".
 *
 * ## Vì sao cần
 *
 * Menu có 23 mục nhưng lượt này chỉ dựng trang chủ. Không có gì để render thì
 * bấm vào mục menu sẽ ra **trang trắng** — người xem không phân biệt được
 * "chưa làm" với "vỡ". Bộ rà tự động cũng báo đỏ vì trang rỗng.
 *
 * Một component dùng chung cho cả 23 mục, tên màn lấy từ `data.title` của
 * route nên không phải viết 23 file giống hệt nhau.
 *
 * Khi dựng màn thật: đổi `loadComponent` của mục đó trong
 * `onluyenv4.routes.ts` sang component mới. Không phải sửa gì ở đây.
 */
@Component({
  selector: 'app-placeholder-page',
  standalone: true,
  imports: [OlEmpty],
  template: `
    <div class="flex min-h-[60vh] items-center justify-center">
      <ol-empty
        icon="solar:ruler-pen-bold-duotone"
        [title]="title()"
        description="Màn hình này đang được xây dựng. Cấu trúc thư mục và tài liệu hướng dẫn đã sẵn sàng ở docs/cau-truc.md."
      />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceholderPageComponent {
  private readonly route = inject(ActivatedRoute);

  /**
   * Tên màn, đọc từ `data.title` của route.
   *
   * Dùng `toSignal` trên `route.data` thì thừa: route tĩnh, dữ liệu không đổi
   * sau khi component dựng. Đọc một lần từ ảnh chụp hiện tại là đủ.
   */
  readonly title = computed(() => (this.route.snapshot.data['title'] as string) ?? 'Đang xây dựng');
}
