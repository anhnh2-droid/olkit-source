import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { type IconShapeColor, OlIcon, OlIconShape, provideOlIcons } from '@edmicro/olkit-icons';
import { OL_CLOSE_HINT, OL_HEADER_SIZE_CLASSES, type OlHeaderSize } from '@edmicro/olkit/core';
import { OlKbd } from '@edmicro/olkit/kbd';

/**
 * Tiêu đề Modal — khớp Figma `ol-modal-header` (node 1149:71403).
 * Figma có 7 biến thể: Default, Heading & supporting text, Icon + Heading &
 * helper text, With Logo, Logo & icons, Avatar group, Breadcrumb.
 * Component lo phần khung dùng chung; nội dung giàu hơn lắp qua <ng-content>.
 */
/*
 * GHÉP VỚI `ol-modal`: lắp thẳng vào, KHÔNG phải tắt gì cả.
 *
 * `ol-modal` dùng `contentChild(OlModalHeader)` để tự nhận ra có header lồng
 * vào rồi thôi không dựng phần đầu mặc định (xem `showDefaultHeader`).
 *
 * ```html
 * <ol-modal [(isOpen)]="open">
 *   <ol-modal-header heading="Tiêu đề" (closeClick)="open.set(false)" />
 *   …nội dung…
 * </ol-modal>
 * ```
 *
 * Trước đây phải tự tắt bằng `title=""` kèm `[dismissible]="false"`, quên một
 * trong hai là lồng HAI khung header chồng nhau và nút đóng hiện hai lần —
 * build vẫn xanh nên chỉ nhìn mới thấy.
 *
 * Nút đóng: header này có `closeClick` riêng, người dùng tự nối. `ol-modal`
 * không chen nút vào header lồng ngoài.
 */
@Component({
  selector: 'ol-modal-header',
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
      PHẲNG, KHÔNG đường kẻ — CỐ Ý LỆCH FIGMA (2026-09-23) theo yêu cầu thiết
      kế. Figma \`ol-modal-header\` #1149:71403 vẫn còn \`border-b border-default\`
      và mô tả component còn ghi "đường kẻ dưới" là quy ước chung ba overlay.
      CÒN NỢ sửa Figma cho khớp — đừng thêm lại khi đối chiếu thấy lệch.
    -->
    <div
      class="flex justify-between gap-3 p-3 px-[var(--ol-overlay-padding,0.75rem)] py-[var(--ol-overlay-padding,0.75rem)]"
      [class]="rowAlign()"
    >
      @if (icon()) {
        <ol-icon-shape
          [icon]="icon()"
          [size]="sizeStyles().iconShape"
          [color]="iconColor()"
          type="square"
          class="shrink-0"
        />
      }
      <div class="min-w-0 flex-1">
        @if (heading()) {
          <!--
            Hàng tiêu đề: thẻ h + khe [headingSuffix] (badge, nhãn) ngay sau chữ.
            Thẻ h mang min-w-0 để truncate còn cắt được trong flex. Khe không
            chiếu gì thì empty:hidden ẩn hẳn — không ăn gap-2, không đổi dáng.

            Chữ tiêu đề đi qua [textContent], không nội suy: prettier bẻ thẻ h
            dài ra nhiều dòng, nội suy sẽ mang theo khoảng trắng đầu/cuối.
          -->
          <div class="flex min-w-0 items-center gap-2">
            @switch (headingLevel()) {
              @case (1) {
                <h1
                  class="min-w-0 truncate font-bold text-heading"
                  [class]="sizeStyles().heading"
                  [textContent]="heading()"
                ></h1>
              }
              @case (2) {
                <h2
                  class="min-w-0 truncate font-bold text-heading"
                  [class]="sizeStyles().heading"
                  [textContent]="heading()"
                ></h2>
              }
              @case (4) {
                <h4
                  class="min-w-0 truncate font-bold text-heading"
                  [class]="sizeStyles().heading"
                  [textContent]="heading()"
                ></h4>
              }
              @case (5) {
                <h5
                  class="min-w-0 truncate font-bold text-heading"
                  [class]="sizeStyles().heading"
                  [textContent]="heading()"
                ></h5>
              }
              @case (6) {
                <h6
                  class="min-w-0 truncate font-bold text-heading"
                  [class]="sizeStyles().heading"
                  [textContent]="heading()"
                ></h6>
              }
              @default {
                <h3
                  class="min-w-0 truncate font-bold text-heading"
                  [class]="sizeStyles().heading"
                  [textContent]="heading()"
                ></h3>
              }
            }
            <span class="shrink-0 empty:hidden"><ng-content select="[headingSuffix]" /></span>
          </div>
        }
        @if (descriptionText()) {
          <p class="mt-1 text-body" [class]="sizeStyles().description">{{ descriptionText() }}</p>
        }
        <ng-content />
      </div>
      @if (showClose()) {
        <button
          type="button"
          (click)="closeClick.emit()"
          data-ol-dismiss
          aria-label="Đóng hộp thoại"
          [class]="sizeStyles().closeButton"
          [class.ol-close-hinted]="!!closeHint"
          class="relative pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5 pointer-coarse:after:content-[''] inline-flex shrink-0 items-center justify-center rounded-md text-body-subtle transition-colors hover:bg-neutral-tertiary hover:text-heading focus:outline-hidden focus:ring-2 focus:ring-brand-subtle cursor-pointer"
        >
          @if (closeHint; as hint) {
            <ol-kbd size="sm" aria-hidden="true" class="hidden pointer-fine:inline-flex">{{
              hint
            }}</ol-kbd>
          }
          <ol-icon name="lucide_x" [size]="sizeStyles().closeIcon" />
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
export class OlModalHeader {
  /**
   * Bậc thẻ tiêu đề (h1–h6). Mặc định 3 — giữ nguyên bậc đang chạy.
   *
   * Khoá cứng một bậc thì nơi gọi không sửa được: đặt component này sau
   * `<h2>` của trang là nhảy bậc.
   */
  readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6>(3);
  /**
   * Tiêu đề. Khe `[headingSuffix]` (badge cạnh tiêu đề) nằm cùng hàng với nó,
   * nên KHÔNG truyền `heading` thì khe đó cũng không hiện.
   */
  readonly heading = input<string>('');

  /**
   * Icon đầu tiêu đề. Rỗng thì KHÔNG dựng khung — không để lại thẻ trống.
   *
   * Figma `Type=Icon + Heading & helper text` (#1149:71412) vẽ khung 48px bo
   * 12px, icon 28px bên trong. Đó đúng là `ol-icon-shape` size `lg`, nên dùng
   * lại thay vì tự vẽ khung.
   *
   * `color="white"` chứ KHÔNG `gray`: Figma bind nền
   * `bg-neutral-primary-medium` (trắng) kèm viền `border-default-medium`, mà
   * trong `ol-icon-shape` chỉ nhánh `white` có cặp đó — `gray` ra nền xám đặc
   * và KHÔNG viền. Đo /modal lượt đầu: nền rgb(243,244,246), viền 0px.
   */
  readonly icon = input<string>('');

  /**
   * Màu khung icon. `white` là mặc định Figma (nền trắng + viền).
   * `brand`/`red`/`yellow`/`green` ra nền nhạt KHÔNG viền — hợp hộp thoại
   * xác nhận, khỏi phải `::ng-deep` đè lên `ol-icon-shape`.
   */
  readonly iconColor = input<IconShapeColor>('white');

  /**
   * Mô tả phụ dưới tiêu đề.
   *
   * Tên `description` theo `ol-alert-dialog` — thứ dựng trên chính `ol-modal`
   * — và `ol-empty`. `helperText` mang nghĩa "chú thích dưới ô nhập" ở họ form
   * (16 component dùng), đặt cho tiêu đề hộp thoại là lệch nghĩa.
   */
  readonly description = input<string>('');

  /** @deprecated Dùng `description`. Giữ để không phá mã đang chạy. */
  readonly supportingText = input<string>('');
  /** @deprecated Dùng `description`. Tên cũ của `ol-drawer-header`. */
  readonly helperText = input<string>('');

  /**
   * Cái nào được TRUYỀN thì thắng — không phụ thuộc giá trị.
   *
   * `ol-badge` từng hoà giải hai input cùng nghĩa bằng cách so với giá trị mặc
   * định (`theme` thắng trừ khi nó bằng `'gray'`), nên truyền cả hai thì một
   * cái bị nuốt im lặng. Ở đây chuỗi rỗng là "không truyền", nên chỉ cần lấy
   * cái đầu tiên khác rỗng.
   */
  readonly descriptionText = computed(
    () => this.description() || this.supportingText() || this.helperText(),
  );

  readonly showClose = input<boolean>(true);

  /**
   * Cỡ cả phần đầu: khung icon, tiêu đề, mô tả và nút đóng đổi cùng nhau.
   * Mặc định `base` — đúng số đang chạy (khung icon 48px, tiêu đề `text-xl`).
   *
   * Thang dùng chung với `ol-drawer-header` qua `OL_HEADER_SIZE_CLASSES`
   * (`@edmicro/olkit/core`) — sửa ở đó, đừng tách bản riêng ở đây.
   */
  readonly size = input<OlHeaderSize>('base');

  protected readonly sizeStyles = computed(() => OL_HEADER_SIZE_CLASSES[this.size()]);

  /**
   * Chỉ có tiêu đề thì căn giữa theo chiều dọc — căn đầu thì chữ dính mép
   * trên khung icon 48px và nút đóng cũng lệch lên. Có mô tả thì căn đầu vì
   * mô tả dài xuống dòng, căn giữa sẽ đẩy tiêu đề trôi xuống giữa khối.
   */
  protected readonly rowAlign = computed(() =>
    this.descriptionText() ? 'items-start' : 'items-center',
  );

  /** Phím in trên nút đóng, khai một lần cho cả app bằng `OL_CLOSE_HINT`. */
  protected readonly closeHint = inject(OL_CLOSE_HINT);

  readonly closeClick = output<void>();
}
