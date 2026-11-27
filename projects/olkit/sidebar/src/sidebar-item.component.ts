import {
  afterEveryRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OlIcon } from '@edmicro/olkit-icons';
import { OlBadge, BadgeColor } from '@edmicro/olkit/badge';
import { OlSidebar } from './sidebar.component';
import { SIDEBAR_BADGE_CLASS } from './sidebar-badge';

@Component({
  selector: 'ol-sidebar-item',
  standalone: true,
  imports: [CommonModule, RouterModule, OlIcon, OlBadge, NgTemplateOutlet],
  templateUrl: './sidebar-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.collapsed]': 'collapsed()',
    '[attr.data-collapsed]': 'collapsed() || null',
  },
})
export class OlSidebarItem {
  /** Nội dung chiếu vào là cha của element injector, nên tìm thấy `ol-sidebar` bọc ngoài. */
  private readonly sidebar = inject(OlSidebar, { optional: true });

  /** Theo `ol-sidebar` cha; đứng ngoài sidebar thì luôn `false`. */
  readonly collapsed = computed(() => this.sidebar?.collapsed() ?? false);

  readonly routerLink = input<string | any[] | null>(null);
  readonly routerLinkActive = input<string>('active');
  readonly routerLinkActiveOptions = input<{ exact: boolean }>({ exact: false });
  readonly href = input<string | null>(null);
  readonly icon = input<string | null>(null);
  readonly badge = input<string | number | null>(null);
  readonly badgeColor = input<BadgeColor>('brand');
  readonly active = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly dot = input<boolean>(false);

  private readonly labelEl = viewChild<ElementRef<HTMLElement>>('nhan');
  private readonly labelText = signal('');

  /**
   * Tooltip gốc khi thu gọn — nhãn đã `sr-only` nên rê chuột là cách duy nhất
   * người nhìn biết mục này là gì.
   *
   * Lấy chữ SAU khi render chứ không bind thẳng `nhan.textContent`: lúc thẻ
   * `<a>` được tính binding, `ngTemplateOutlet` chưa chiếu nhãn vào nên chữ
   * còn rỗng — đo thử: khởi tạo ở trạng thái thu gọn thì `title=""`, và
   * OnPush không tính lại nên rỗng mãi.
   */
  readonly titleText = computed(() => (this.collapsed() ? this.labelText() || null : null));

  constructor() {
    afterEveryRender({
      read: () => {
        this.labelText.set(this.labelEl()?.nativeElement.textContent?.trim() ?? '');
      },
    });
  }

  protected readonly innerClasses = computed(
    () => `flex items-center min-w-0 ${this.collapsed() ? 'gap-0' : 'gap-3'}`,
  );

  /** Thu gọn: `sr-only` chứ KHÔNG `hidden` — nhãn vẫn là tên trợ năng của liên kết. */
  protected readonly labelClasses = computed(() => (this.collapsed() ? 'sr-only' : 'truncate'));

  protected readonly badgeClasses = computed(() =>
    this.collapsed() ? `${SIDEBAR_BADGE_CLASS} absolute top-0.5 end-0.5` : SIDEBAR_BADGE_CLASS,
  );

  /**
   * Bo 12px = `--radius-md`. Figma `ol-sidebar-item` (#1149:82699) để `cornerRadius: 12` ở
   * 7/8 variant. `rounded-xl` là 24px, gấp đôi thiết kế.
   */
  readonly itemClasses = computed(() => {
    return [
      'group flex items-center gap-3 py-2.5 text-sm font-medium rounded-md transition-all duration-150',
      // Thu gọn: chỉ còn icon ở giữa; `relative` để badge neo vào góc mục.
      this.collapsed() ? 'relative justify-center px-0' : 'justify-between px-3',
      /**
       * Hover CHỈ áp dụng cho mục KHÔNG active — `not-[.active]:` là bắt buộc,
       * không phải cho gọn.
       *
       * `:hover` tính như một class nên `hover:bg-neutral-secondary-medium` đạt
       * độ đặc hiệu (0,2,0), thắng `bg-brand` (0,1,0) của trạng thái active.
       * Thắng bất kể thứ tự luật, nên đảo vị trí trong chuỗi class KHÔNG sửa
       * được. Kết quả: di chuột vào mục đang mở thì nền đặc brand bị thay bằng
       * xám nhạt — mục active trông như mất trạng thái.
       *
       * Loại trừ bằng `.active` (class, do `routerLinkActive` gắn lúc chạy)
       * thay vì bằng `this.active()`: nhánh router không đi qua input nào nên
       * `computed()` không thấy, chỉ selector CSS mới bắt được cả hai đường.
       */
      'text-body not-[.active]:hover:text-fg-brand not-[.active]:hover:bg-brand-softer',
      /**
       * Trạng thái active: NỀN NHẠT brand + chữ brand. Không gạch mép trái —
       * xem lý do ở cuối khối này.
       *
       * Ba đời màu, ghi lại để không quay vòng:
       *
       *   1. `bg-neutral-secondary-medium` (#F9FAFB) — xám trung tính, nổi bật
       *      so với nền trang chỉ **1.06** lần nên mục đang mở gần như không
       *      thấy. Bỏ.
       *   2. `bg-brand` (#2B4182) + chữ trắng — nổi bật 9.63, rất rõ nhưng
       *      nặng: một hàng đặc màu giữa danh sách nền trắng.
       *   3. **Hiện tại** `bg-brand-soft` (#E3EAFF = brand-100) + chữ
       *      `text-fg-brand` — cùng họ màu với hover (`bg-brand-softer`,
       *      #F5F8FF = brand-50), đậm hơn đúng một bậc nên phân biệt được mà
       *      không cắt vụn danh sách.
       *
       * Chữ PHẢI đổi theo nền: `text-white` của đời 2 trên nền nhạt là không
       * đọc nổi (tương phản 1.9). `text-fg-brand` trên `bg-brand-soft` đạt
       * WCAG AA ở cả hai chế độ.
       *
       * Dùng lớp ngữ nghĩa `brand-soft`/`brand-softer` chứ KHÔNG `brand-100`/
       * `brand-50`: hai bậc số không lật theo `.dark`, nên chế độ tối sẽ ra
       * nền trắng-xanh trên nền đen. Lớp ngữ nghĩa tự lật sang brand-900/950.
       *
       * KHÔNG còn gạch mép trái 4px (đã gỡ): nền `bg-brand-soft` tự nó đã
       * đánh dấu mục đang mở đủ rõ, gạch thêm là dấu hiệu thứ hai cho cùng
       * một trạng thái. Nó còn ăn 4px đệm trái nên chữ của mục active lệch
       * so với các mục còn lại. Gỡ rồi thì `ol-sidebar-item` và
       * `ol-sidebar-submenu` cùng không có gạch — trước đây lệch nhau.
       */
      '[&.active]:text-fg-brand [&.active]:bg-brand-soft [&.active]:font-semibold',
      this.active() ? 'active text-fg-brand bg-brand-soft font-semibold' : '',
      /**
       * Hover của mục ĐANG active: ĐẬM thêm, không nhạt đi.
       *
       * `bg-brand-medium` = brand-200 (#D2DCFA) so với `bg-brand-soft` =
       * brand-100 (#E3EAFF) — đậm hơn đúng một bậc, vẫn giữ chữ brand đọc
       * được, và vẫn phân biệt được với hover của mục thường (brand-50).
       */
      '[&.active]:hover:bg-brand-medium',
      this.disabled() ? 'opacity-50 pointer-events-none' : 'cursor-pointer',
    ]
      .filter(Boolean)
      .join(' ');
  });
}
