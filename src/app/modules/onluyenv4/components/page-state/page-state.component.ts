import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { OlButton, OlEmpty, OlIcon } from '@edmicro/olkit';

/** Trạng thái một vùng dữ liệu. */
export type PageState = 'loading' | 'error' | 'empty' | 'ready';

/**
 * Ba trạng thái không-có-nội-dung của một vùng dữ liệu, gộp một chỗ.
 *
 * ## Vì sao gộp
 *
 * Mọi màn lấy dữ liệu đều có bốn nhánh: đang tải · lỗi · rỗng · có dữ liệu.
 * Viết tay từng màn thì nhánh **lỗi** hay bị bỏ quên — nó hiếm xảy ra lúc dựng
 * nên không ai thấy thiếu, và khi mạng hỏng thật thì màn hình trắng trơn không
 * nói gì.
 *
 * Dùng component này thì quên một nhánh là lộ ra ngay: `state` là kiểu hợp,
 * TypeScript bắt thiếu.
 *
 * ## Không bao nội dung
 *
 * Component chỉ vẽ ba trạng thái KHÔNG có dữ liệu. Nhánh `ready` để màn tự lo
 * — bao cả nội dung vào đây thì mọi màn phải nhét template của mình qua
 * `ng-content`, và bố cục lưới bên ngoài không còn tác dụng lên thẻ con.
 *
 * ```html
 * @if (state() === 'ready') {
 *   <div class="grid gap-4">…</div>
 * } @else {
 *   <app-page-state [state]="state()" (retry)="reload()" />
 * }
 * ```
 *
 * Khung xương thì mỗi màn tự vẽ theo hình dạng nội dung của mình — một khung
 * xương chung cho mọi màn sẽ nhảy bố cục khi dữ liệu về.
 */
@Component({
  selector: 'app-page-state',
  standalone: true,
  imports: [OlEmpty, OlButton, OlIcon],
  template: `
    @switch (state()) {
      @case ('loading') {
        <!--
          Vòng quay chỉ dùng khi màn KHÔNG tự vẽ khung xương. Khung xương tốt
          hơn vì nó giữ chỗ đúng hình dạng nội dung sắp tới.
        -->
        <div class="flex items-center justify-center gap-2 py-12 text-body-subtle">
          <ol-icon name="solar:refresh-bold-duotone" size="base" class="animate-spin" />
          <span class="text-sm">Đang tải…</span>
        </div>
      }

      @case ('error') {
        <div class="py-8">
          <ol-empty
            icon="solar:danger-triangle-bold-duotone"
            [title]="errorTitle()"
            [description]="errorDescription()"
            size="sm"
          />
          <div class="mt-3 flex justify-center">
            <ol-button size="sm" color="secondary" (btnClick)="retry.emit()">Thử lại</ol-button>
          </div>
        </div>
      }

      @case ('empty') {
        <div class="py-8">
          <ol-empty
            [icon]="emptyIcon()"
            [title]="emptyTitle()"
            [description]="emptyDescription()"
            size="sm"
          />
        </div>
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageStateComponent {
  readonly state = input.required<PageState>();

  readonly emptyIcon = input<string>('solar:inbox-bold-duotone');
  readonly emptyTitle = input<string>('Chưa có dữ liệu');
  readonly emptyDescription = input<string>('');

  readonly errorTitle = input<string>('Không tải được dữ liệu');
  readonly errorDescription = input<string>('Kiểm tra kết nối mạng rồi thử lại.');

  /** Bấm "Thử lại" — màn tự gọi lại API. */
  readonly retry = output<void>();
}
