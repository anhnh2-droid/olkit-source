import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { OlIcon, OlIconShape, provideOlIcons } from '@edmicro/olkit-icons';
import { OL_DRAWER } from './drawer-context';

let nextId = 0;

/**
 * Tiêu đề của Drawer — khớp Figma `ol-drawer-header` (node 1149:37184).
 * Figma có 8 biến thể: Heading, Logo, With icon, With breadcrumb,
 * With user group, Logo & text, With avatar, Logo & icons.
 * Ở đây dựng phần khung dùng chung (tiêu đề + mô tả + nút đóng); các biến thể
 * giàu nội dung hơn lắp qua <ng-content> theo đúng cách compose của thư viện.
 */
@Component({
  selector: 'ol-drawer-header',
  standalone: true,
  imports: [OlIcon, OlIconShape],
  template: `
    <!--
      PHẲNG, KHÔNG đường kẻ — CỐ Ý LỆCH FIGMA (2026-09-23), cùng lý do và cùng
      món nợ với \`ol-modal-header\`.

      Đệm chỉ có chiều DỌC (\`py-3\`): \`ol-drawer\` bọc ngoài đã có \`p-3\` lo
      phần ngang. Để \`p-3\` ở cả hai là cộng dồn 12 + 12 — đo /drawer trước
      khi sửa: tiêu đề cách mép 29px còn chữ thân 17px, lệch đúng 12px.
    -->
    <div class="flex items-start justify-between gap-3 py-3">
      @if (icon()) {
        <ol-icon-shape [icon]="icon()" size="lg" color="white" type="square" class="shrink-0" />
      }
      <div class="min-w-0 flex-1">
        @if (heading()) {
          @switch (headingLevel()) {
            @case (1) {
              <h1 [id]="headingId()" class="truncate text-base font-semibold text-heading">
                {{ heading() }}
              </h1>
            }
            @case (3) {
              <h3 [id]="headingId()" class="truncate text-base font-semibold text-heading">
                {{ heading() }}
              </h3>
            }
            @case (4) {
              <h4 [id]="headingId()" class="truncate text-base font-semibold text-heading">
                {{ heading() }}
              </h4>
            }
            @case (5) {
              <h5 [id]="headingId()" class="truncate text-base font-semibold text-heading">
                {{ heading() }}
              </h5>
            }
            @case (6) {
              <h6 [id]="headingId()" class="truncate text-base font-semibold text-heading">
                {{ heading() }}
              </h6>
            }
            @default {
              <h2 [id]="headingId()" class="truncate text-base font-semibold text-heading">
                {{ heading() }}
              </h2>
            }
          }
        }
        @if (descriptionText()) {
          <p [id]="descriptionId()" class="mt-1 text-sm text-body">{{ descriptionText() }}</p>
        }
        <ng-content />
      </div>
      @if (showClose()) {
        <button
          type="button"
          (click)="onCloseClick()"
          data-ol-dismiss
          [attr.aria-label]="closeLabel()"
          class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-body-subtle transition-colors hover:bg-neutral-tertiary hover:text-heading focus:outline-hidden focus:ring-2 focus:ring-brand-subtle cursor-pointer"
        >
          <ol-icon name="lucide_x" size="xs" />
          <span class="sr-only">{{ closeLabel() }}</span>
        </button>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  providers: [
    provideOlIcons({
      'lucide:x':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 6L6 18M6 6l12 12"/></svg>',
    }),
  ],
})
export class OlDrawerHeader {
  private readonly uid = nextId++;
  private readonly drawer = inject(OL_DRAWER, { optional: true });

  /**
   * Bậc thẻ tiêu đề (h1–h6). Mặc định 2 — giữ nguyên bậc đang chạy.
   *
   * Khoá cứng một bậc thì nơi gọi không sửa được: đặt component này sau
   * `<h2>` của trang là nhảy bậc.
   */
  readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6>(2);
  readonly heading = input<string>('');

  /** Icon đầu tiêu đề. Rỗng thì KHÔNG dựng khung. Xem `ol-modal-header`. */
  readonly icon = input<string>('');

  /** Mô tả phụ dưới tiêu đề. Cùng tên với `ol-modal-header`. */
  readonly description = input<string>('');

  /** @deprecated Dùng `description`. Giữ để không phá mã đang chạy. */
  readonly helperText = input<string>('');

  /** Cái nào được TRUYỀN thì thắng. Xem chú thích ở `ol-modal-header`. */
  readonly descriptionText = computed(() => this.description() || this.helperText());

  readonly showClose = input<boolean>(true);

  /** Tên truy cập của nút đóng (`aria-label` + chữ ẩn). */
  readonly closeLabel = input<string>('Đóng');

  /**
   * `id` của thẻ tiêu đề và dòng mô tả. `ol-drawer` đọc hai giá trị này để
   * gắn `aria-labelledby` / `aria-describedby` cho panel — trình đọc màn hình
   * đọc đúng tiêu đề nhìn thấy thay vì nhãn chung `ariaLabel`.
   *
   * Tự sinh, duy nhất trong trang; truyền vào khi cần id cố định.
   */
  readonly headingId = input<string>(`ol-drawer-heading-${this.uid}`);
  readonly descriptionId = input<string>(`ol-drawer-description-${this.uid}`);

  /**
   * Nằm trong `ol-drawer` thì bấm X đóng luôn ngăn kéo (sau khi phát
   * `closeClick`). `false`: chỉ phát `closeClick` — cho nơi cần hỏi xác nhận
   * trước khi đóng. Đứng ngoài `ol-drawer` thì không có gì để đóng.
   */
  readonly autoClose = input<boolean>(true);

  readonly closeClick = output<void>();

  protected onCloseClick(): void {
    this.closeClick.emit();
    if (this.autoClose()) this.drawer?.close();
  }
}
