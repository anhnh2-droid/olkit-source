import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  BREADCRUMB_SIZES,
  BreadcrumbSeparator,
  BreadcrumbSize,
  OlBreadcrumb,
} from './breadcrumb.component';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';

export type BreadcrumbItemStatus = 'initial' | 'hover' | 'active';

@Component({
  selector: 'ol-breadcrumb-item',
  standalone: true,
  imports: [CommonModule, RouterModule, OlIcon],
  templateUrl: './breadcrumb-item.component.html',
  host: {
    /*
     * Thẻ tuỳ biến KHÔNG khai `display` thì mặc định là `inline`, và bản cũ
     * không khai `host` nào cả. Hậu quả: host chứa `<li>` inline-flex nên nó
     * tính chiều cao theo dòng chữ — cộng thêm khoảng trống dưới baseline cho
     * phần đuôi chữ. Mục CÓ ICON có `<svg>` 16px đẩy dòng cao hơn, nên host
     * của nó cao 23px trong khi mục không icon chỉ 20px.
     *
     * `<ol>` bên ngoài dùng `items-center`, mà căn giữa ba hộp CAO KHÁC NHAU
     * thì chữ không thể thẳng hàng: đo /breadcrumb 2026-09-24, chữ của mục có
     * icon nằm cao hơn hai mục sau đúng **1,5px** — thấy rõ bằng mắt trên
     * thanh "Trang chủ › Bài tập › Học sinh".
     *
     * `inline-flex` làm host thành hộp flex, chiều cao bám đúng nội dung
     * (20px) và không còn khoảng baseline. Ba host bằng nhau thì `items-center`
     * căn ra cùng một đường.
     */
    class: 'inline-flex',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      'alt-arrow-right':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m9 5l7 7l-7 7"/></svg>',
    }),
  ],
})
export class OlBreadcrumbItem {
  readonly label = input<string>('');
  readonly routerLink = input<string | any[] | null>(null);
  readonly href = input<string | null>(null);
  readonly icon = input<string | null>(null);
  readonly current = input<boolean>(false);
  readonly active = input<boolean>(false);
  readonly status = input<BreadcrumbItemStatus>('initial');
  readonly showSeparator = input<boolean>(true);
  readonly separator = input<BreadcrumbSeparator | null>(null);
  /** Để trống thì theo `size` của `ol-breadcrumb` cha. */
  readonly size = input<BreadcrumbSize | null>(null);

  /**
   * Chặng không bấm được — ví dụ cấp cha mà người dùng chưa có quyền xem.
   *
   * VƯỢT FIGMA CÓ CHỦ Ý (2026-09-23): `ol-breadcrumb-item` #1148:31348 chỉ vẽ
   * ba Status — Initial · Hover · Active. Không có Disabled. Đây là mở rộng
   * theo yêu cầu, không phải đọc sót thiết kế; đừng gỡ khi đối chiếu Figma.
   *
   * Khác `current`: `current` là trang ĐANG đứng (mục cuối, có `aria-current`),
   * còn `disabled` là chặng có tồn tại nhưng không đi tới được.
   */
  readonly disabled = input<boolean>(false);

  /**
   * Cho phép bấm để chuyển trang hay không. Mặc định **bật** — giữ hành vi cũ.
   *
   * Tắt khi muốn chặng VẪN hiện như liên kết (chữ xanh khi rê chuột, Tab tới
   * được, trình đọc màn hình vẫn đọc là liên kết) nhưng KHÔNG tự điều hướng —
   * ví dụ cần hỏi xác nhận trước khi rời trang đang sửa dở, hoặc nơi dùng tự
   * xử lý điều hướng qua `(itemClick)`.
   *
   * Khác `disabled`: `disabled` bỏ HẲN thẻ `<a>`, chặng thành chữ xám không
   * bấm được và không Tab tới được. `[clickable]="false"` giữ nguyên vẻ ngoài
   * và trợ năng của liên kết, chỉ chặn hành vi điều hướng.
   *
   * Chặn bằng `preventDefault()` trong `(click)` chứ không bỏ `[routerLink]`:
   * bỏ binding thì `<a>` mất `href`, trình đọc màn hình không còn coi nó là
   * liên kết, và người dùng mất luôn khả năng xem đích đến ở thanh trạng thái.
   */
  readonly clickable = input<boolean>(true);

  /**
   * Phát khi người dùng bấm vào chặng — kể cả khi `[clickable]="false"`.
   *
   * Nhờ vậy nơi dùng chặn điều hướng mặc định rồi tự quyết: hỏi xác nhận, lưu
   * nháp, hay điều hướng bằng đường khác.
   */
  readonly itemClick = output<MouseEvent>();

  private readonly parentBreadcrumb = inject(
    forwardRef(() => OlBreadcrumb),
    {
      optional: true,
    },
  );

  readonly isCurrent = computed(
    () => this.current() || this.active() || this.status() === 'active',
  );

  readonly effectiveSeparator = computed<BreadcrumbSeparator>(() => {
    return this.separator() || this.parentBreadcrumb?.separator() || 'chevron';
  });

  readonly effectiveSize = computed<BreadcrumbSize>(
    () => this.size() ?? this.parentBreadcrumb?.size() ?? 'base',
  );

  private readonly sizeTokens = computed(() => BREADCRUMB_SIZES[this.effectiveSize()]);

  /** Cỡ chữ + khoảng cách của nhãn chặng (`a` hoặc `span`). */
  protected readonly labelSizeClasses = computed(() => {
    const { gap, text } = this.sizeTokens();
    return `${gap} ${text}`;
  });
  protected readonly itemGap = computed(() => this.sizeTokens().gap);
  protected readonly iconSize = computed(() => this.sizeTokens().icon);
  protected readonly separatorTextClass = computed(() => this.sizeTokens().separatorText);
  protected readonly separatorIconSize = computed(() => this.sizeTokens().separatorIcon);

  /**
   * `disabled` phải chặn ở ĐÂY, không chỉ đổi màu: còn sinh thẻ `<a href>` thì
   * vẫn bấm được, vẫn Tab tới được, vẫn mở bằng chuột giữa — tô mờ chỉ làm
   * người dùng tưởng nó hỏng.
   */
  readonly isLink = computed(
    () =>
      !this.isCurrent() && !this.disabled() && (this.routerLink() !== null || this.href() !== null),
  );

  /**
   * `href` tĩnh dựng từ `routerLink()`, dùng cho nhánh `clickable=false`.
   *
   * Giữ được thuộc tính `href` thật trên thẻ `<a>` nên trợ năng không đổi;
   * `preventDefault()` trong `onClick` lo phần chặn đi.
   */
  protected readonly staticHref = computed(() => {
    const link = this.routerLink();
    if (link === null) return this.href() ?? '';
    return Array.isArray(link) ? link.join('/').replace(/\/{2,}/g, '/') : String(link);
  });

  /**
   * Chặn điều hướng khi `[clickable]="false"`, nhưng VẪN phát `itemClick` để
   * nơi dùng tự xử lý.
   *
   * `preventDefault()` chặn cả `routerLink` lẫn `href`: RouterLink bỏ qua sự
   * kiện đã bị chặn, còn trình duyệt không đi theo `href` nữa.
   */
  protected onClick(event: MouseEvent): void {
    if (!this.clickable()) event.preventDefault();
    this.itemClick.emit(event);
  }
}
