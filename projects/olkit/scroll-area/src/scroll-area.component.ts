import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  viewChild,
} from '@angular/core';

/**
 * Kiểu thanh cuộn: ẩn hẳn, mảnh, hoặc để nguyên của hệ điều hành.
 */
export type ScrollAreaScrollbar = 'hidden' | 'thin' | 'auto';
export type ScrollAreaAxis = 'vertical' | 'horizontal' | 'both';

/**
 * Vùng cuộn có kiểm soát thanh cuộn.
 *
 * Chưa có node Figma. Lý do viết: `ol-timepicker` đang lặp nguyên chuỗi
 * `[scrollbar-width:none] [&::-webkit-scrollbar]:hidden` ở HAI chỗ — cột giờ và
 * cột phút. Gom lại một chỗ, và đặt tên cho ý định ("ẩn thanh cuộn") thay vì
 * để một chuỗi biến thể tuỳ ý nằm rải rác.
 *
 * `thin` dùng `scrollbar-width: thin`, thứ Chromium mới hỗ trợ từ 2024 — trình
 * duyệt cũ sẽ rơi về thanh cuộn thường, không vỡ bố cục.
 */
@Component({
  selector: 'ol-scroll-area',
  standalone: true,
  template: `
    <div #viewport [class]="classes()">
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlScrollArea {
  readonly scrollbar = input<ScrollAreaScrollbar>('thin');
  readonly axis = input<ScrollAreaAxis>('vertical');

  /** Cuộn mượt khi nhảy tới một mục bằng mã. */
  readonly smooth = input<boolean>(false);

  /**
   * Class thêm cho chính khung cuộn — đệm, khoảng cách giữa các mục. Phải đặt
   * ở ĐÂY chứ không phải trên thẻ `<ol-scroll-area>`: đệm trên thẻ ngoài không
   * nằm trong vùng cuộn nên mục đầu và mục cuối sẽ dính mép.
   */
  readonly innerClass = input<string>('');

  private readonly viewportRef = viewChild<ElementRef<HTMLElement>>('viewport');

  /**
   * Phần tử cuộn thật, để nơi gọi đặt `scrollTop` hay đo `clientHeight`.
   * `ol-timepicker` cần nó để kéo giờ đang chọn vào giữa khung.
   */
  get viewportElement(): HTMLElement | null {
    return this.viewportRef()?.nativeElement ?? null;
  }

  readonly classes = computed(() => {
    const axis =
      this.axis() === 'horizontal'
        ? 'overflow-x-auto overflow-y-hidden'
        : this.axis() === 'both'
          ? 'overflow-auto'
          : 'overflow-y-auto overflow-x-hidden';

    const scrollbarClass =
      this.scrollbar() === 'hidden'
        ? ' [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
        : this.scrollbar() === 'thin'
          ? ' [scrollbar-width:thin]'
          : '';

    const extra = this.innerClass() ? ' ' + this.innerClass() : '';
    return (
      'h-full w-full ' + axis + scrollbarClass + (this.smooth() ? ' scroll-smooth' : '') + extra
    );
  });
}
