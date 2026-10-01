import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Đầu trang: tiêu đề, mô tả, và chỗ cắm hàng nút bên phải.
 *
 * ## Vì sao là component chứ không chép mỗi màn một đoạn
 *
 * Mọi màn nghiệp vụ mở đầu bằng cùng một khối. Chép tay thì khoảng cách và cỡ
 * chữ trôi khỏi nhau sau vài màn — màn này `mb-4`, màn kia `mb-6`, và không ai
 * nhận ra cho tới lúc xem hai màn cạnh nhau.
 *
 * ## Không nhận `breadcrumb` làm dữ liệu
 *
 * Đường dẫn phân cấp nhận qua slot chứ không qua mảng: `ol-breadcrumb` đã có
 * sẵn cách khai riêng, bọc thêm một lớp dữ liệu nữa chỉ để truyền xuống là
 * thừa, và mỗi lần thư viện thêm thuộc tính lại phải mở rộng lớp bọc.
 *
 * ```html
 * <app-page-header title="Lớp học số" description="Các lớp bạn đang tham gia">
 *   <ol-breadcrumb breadcrumb>…</ol-breadcrumb>
 *   <ol-button actions>Tham gia lớp</ol-button>
 * </app-page-header>
 * ```
 */
@Component({
  selector: 'app-page-header',
  standalone: true,
  template: `
    <div class="mb-4">
      <ng-content select="[breadcrumb]" />

      <div class="mt-1 flex flex-wrap items-start justify-between gap-3">
        <div class="min-w-0">
          <h1 class="text-xl font-bold text-heading">{{ title() }}</h1>
          @if (description()) {
            <p class="mt-1 text-sm text-body-subtle">{{ description() }}</p>
          }
        </div>

        <!--
          Hàng nút KHÔNG co: nút giữ nguyên bề rộng và đẩy tiêu đề co lại,
          chứ không phải ngược lại. Tiêu đề cắt bớt vẫn đọc được, nút cắt bớt
          thì mất chữ trên nhãn.
        -->
        <div class="flex shrink-0 flex-wrap items-center gap-2">
          <ng-content select="[actions]" />
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly description = input<string>('');
}
