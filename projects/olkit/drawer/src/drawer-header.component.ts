import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { OL_CLOSE_HINT, OL_HEADER_SIZE_CLASSES, type OlHeaderSize } from '@edmicro/olkit/core';
import { OlKbd } from '@edmicro/olkit/kbd';
import { OlIcon, OlIconShape, provideOlIcons, type IconShapeColor } from '@edmicro/olkit-icons';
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
  imports: [OlIcon, OlIconShape, OlKbd],
  styles: `
    @media (pointer: fine) {
      .ol-close-hinted {
        width: auto;
        gap: 0.25rem;
        padding-inline: 0.375rem;
      }
    }
  `,
  template: `
    <!--
      PHẲNG, KHÔNG đường kẻ — CỐ Ý LỆCH FIGMA (2026-09-23), cùng lý do và cùng
      món nợ với \`ol-modal-header\`.

      Đệm chỉ có chiều DỌC (\`py-3\`): \`ol-drawer\` bọc ngoài đã có \`p-3\` lo
      phần ngang. Để \`p-3\` ở cả hai là cộng dồn 12 + 12 — đo /drawer trước
      khi sửa: tiêu đề cách mép 29px còn chữ thân 17px, lệch đúng 12px.
    -->
    <div
      class="flex justify-between gap-3 py-3"
      [class.items-start]="!!descriptionText()"
      [class.items-center]="!descriptionText()"
    >
      @if (icon()) {
        <ol-icon-shape
          [icon]="icon()"
          [size]="sizeClasses().iconShape"
          [color]="iconColor()"
          type="square"
          class="shrink-0"
        />
      }
      <div class="min-w-0 flex-1">
        @if (heading()) {
          <!-- Gói rỗng thì \`empty:hidden\` gỡ khỏi flex: không thêm \`gap-2\` thừa. -->
          <div class="flex min-w-0 items-center gap-2">
            @switch (headingLevel()) {
              @case (1) {
                <h1
                  [id]="headingId()"
                  class="min-w-0 truncate font-bold text-heading"
                  [class]="sizeClasses().heading"
                >
                  {{ heading() }}
                </h1>
              }
              @case (3) {
                <h3
                  [id]="headingId()"
                  class="min-w-0 truncate font-bold text-heading"
                  [class]="sizeClasses().heading"
                >
                  {{ heading() }}
                </h3>
              }
              @case (4) {
                <h4
                  [id]="headingId()"
                  class="min-w-0 truncate font-bold text-heading"
                  [class]="sizeClasses().heading"
                >
                  {{ heading() }}
                </h4>
              }
              @case (5) {
                <h5
                  [id]="headingId()"
                  class="min-w-0 truncate font-bold text-heading"
                  [class]="sizeClasses().heading"
                >
                  {{ heading() }}
                </h5>
              }
              @case (6) {
                <h6
                  [id]="headingId()"
                  class="min-w-0 truncate font-bold text-heading"
                  [class]="sizeClasses().heading"
                >
                  {{ heading() }}
                </h6>
              }
              @default {
                <h2
                  [id]="headingId()"
                  class="min-w-0 truncate font-bold text-heading"
                  [class]="sizeClasses().heading"
                >
                  {{ heading() }}
                </h2>
              }
            }
            <span class="shrink-0 empty:hidden"><ng-content select="[headingSuffix]" /></span>
          </div>
        }
        @if (descriptionText()) {
          <p [id]="descriptionId()" class="mt-1 text-body" [class]="sizeClasses().description">
            {{ descriptionText() }}
          </p>
        }
        <ng-content />
      </div>
      @if (showClose()) {
        <button
          type="button"
          (click)="onCloseClick()"
          data-ol-dismiss
          [attr.aria-label]="closeLabel()"
          [class]="sizeClasses().closeButton"
          [class.ol-close-hinted]="!!closeHint"
          class="relative pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5 pointer-coarse:after:content-[''] inline-flex shrink-0 items-center justify-center rounded-md text-body-subtle transition-colors hover:bg-neutral-tertiary hover:text-heading focus:outline-hidden focus:ring-2 focus:ring-brand-subtle cursor-pointer"
        >
          @if (closeHint; as hint) {
            <ol-kbd size="sm" aria-hidden="true" class="hidden pointer-fine:inline-flex">{{
              hint
            }}</ol-kbd>
          }
          <ol-icon name="lucide_x" [size]="sizeClasses().closeIcon" />
          <span class="sr-only">{{ closeLabel() }}</span>
        </button>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
    '[class]':
      "sticky() ? 'sticky -top-3 -mt-3 pt-3 -mx-[var(--ol-overlay-padding,0.75rem)] px-[var(--ol-overlay-padding,0.75rem)] z-raised bg-neutral-primary' : ''",
  },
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

  /**
   * Nội dung gắn `headingSuffix` (vd huy hiệu trạng thái) lắp ngay cạnh tiêu
   * đề — chỉ hiện khi có `heading`.
   */
  readonly heading = input<string>('');

  /**
   * Cỡ cả phần đầu: khung icon, tiêu đề, mô tả và nút đóng cùng đổi. Dùng
   * chung thang với `ol-modal-header` qua `OL_HEADER_SIZE_CLASSES` của core.
   */
  readonly size = input<OlHeaderSize>('base');

  protected readonly sizeClasses = computed(() => OL_HEADER_SIZE_CLASSES[this.size()]);

  /** Icon đầu tiêu đề. Rỗng thì KHÔNG dựng khung. Xem `ol-modal-header`. */
  readonly icon = input<string>('');

  /**
   * Màu khung icon. `white` là mặc định Figma (nền trắng + viền);
   * `brand`/`red`/`yellow`/`green` cho nền nhạt, không viền — vd hộp xác nhận.
   */
  readonly iconColor = input<IconShapeColor>('white');

  /** Mô tả phụ dưới tiêu đề. Cùng tên với `ol-modal-header`. */
  readonly description = input<string>('');

  /** @deprecated Dùng `description`. Giữ để không phá mã đang chạy. */
  readonly helperText = input<string>('');

  /** Cái nào được TRUYỀN thì thắng. Xem chú thích ở `ol-modal-header`. */
  readonly descriptionText = computed(() => this.description() || this.helperText());

  readonly showClose = input<boolean>(true);

  /**
   * Ghim khi thân ngăn kéo cuộn. Mặc định tắt: nền ghim là `bg-neutral-primary`,
   * ngăn kéo đổi nền qua `panelClass` sẽ lộ mảng khác màu.
   */
  readonly sticky = input<boolean>(false);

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

  /** Phím in trên nút đóng, khai một lần cho cả app bằng `OL_CLOSE_HINT`. */
  protected readonly closeHint = inject(OL_CLOSE_HINT);

  readonly closeClick = output<void>();

  protected onCloseClick(): void {
    this.closeClick.emit();
    if (this.autoClose()) this.drawer?.requestClose();
  }
}
