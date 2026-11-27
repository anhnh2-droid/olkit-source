import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon } from '@edmicro/olkit-icons';
import { OlBadge, BadgeColor } from '@edmicro/olkit/badge';
import { OlSidebar } from './sidebar.component';
import { SIDEBAR_BADGE_CLASS } from './sidebar-badge';

@Component({
  selector: 'ol-sidebar-submenu',
  standalone: true,
  imports: [CommonModule, OlIcon, OlBadge],
  templateUrl: './sidebar-submenu.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.collapsed]': 'collapsed()',
    '[attr.data-collapsed]': 'collapsed() || null',
  },
})
export class OlSidebarSubmenu {
  private readonly sidebar = inject(OlSidebar, { optional: true });

  /**
   * Theo `ol-sidebar` cha. Thu gọn thì ẩn nút mở nhóm (kể cả nút có icon — một
   * luật cho dễ đoán) và luôn hiện các mục con, nếu không nhóm đang đóng sẽ
   * biến mất hẳn khỏi sidebar.
   */
  readonly collapsed = computed(() => this.sidebar?.collapsed() ?? false);

  readonly label = input<string>('');
  readonly icon = input<string | null>(null);
  readonly badge = input<string | number | null>(null);
  readonly badgeColor = input<BadgeColor>('brand');
  readonly isOpen = model<boolean>(false);
  readonly active = input<boolean>(false);

  /**
   * `header`: nút mở nhóm trông như tiêu đề mục — chữ hoa nhỏ, nhạt, không tô
   * nền active. Dùng khi nhóm luôn mở và chỉ để đặt tên cho các mục con.
   */
  readonly variant = input<'default' | 'header'>('default');

  protected readonly badgeClass = SIDEBAR_BADGE_CLASS;

  /**
   * Bo 12px = `--radius-md`. Figma `ol-sidebar-submenu` (#1149:82699) để `cornerRadius: 12` ở
   * 7/8 variant. `rounded-xl` là 24px, gấp đôi thiết kế.
   */
  readonly triggerClasses = computed(() => {
    const header = this.variant() === 'header';
    return [
      'group w-full flex items-center justify-between gap-3 px-3 rounded-md transition-all duration-150 cursor-pointer text-left font-medium',
      header ? 'py-1.5 text-xs uppercase text-body-subtle' : 'py-2.5 text-sm text-body',
      /**
       * Hover CHỈ áp cho nút KHÔNG active — `not-[.active]:` là bắt buộc.
       *
       * `:hover` tính như một class nên đạt độ đặc hiệu (0,2,0), thắng nền
       * active (0,1,0) bất kể thứ tự luật. Bản cũ dùng hover TRẦN nên chưa lộ
       * lỗi chỉ vì active lúc đó là chữ brand, không có nền — thêm nền vào là
       * hover nuốt ngay.
       *
       * Màu khớp `ol-sidebar-item`: hover `brand-softer` (#F5F8FF = brand-50).
       * Hai thành phần cùng nằm trong một sidebar mà khác màu hover thì nhìn
       * như hai hệ thiết kế ghép lại.
       */
      'not-[.active]:hover:text-fg-brand not-[.active]:hover:bg-brand-softer',
      /**
       * Chỉ `active()` mới tô nền — MỞ không phải là ACTIVE. Trước đây nhóm
       * đang mở cũng sáng lên, nên một nhóm luôn mở trông như mục đang chọn;
       * mũi tên xoay 90° đã đủ báo nhóm đang mở.
       *
       * Gắn kèm chuỗi literal `active` để selector `not-[.active]:` ở trên bắt
       * được. `header` không bao giờ tô nền active.
       */
      this.active() && !header
        ? 'active text-fg-brand bg-brand-soft font-semibold hover:bg-brand-medium'
        : '',
    ]
      .filter(Boolean)
      .join(' ');
  });

  /** Viền 1px, thụt `ms-3 ps-2`: bản cũ `ml-5 pl-4 pr-1` làm mục con quá hẹp ở sidebar 260px. */
  readonly childrenClasses = computed(() => {
    if (this.collapsed()) return 'py-1 my-1 space-y-1';
    return [
      'ms-3 ps-2 pe-0 py-1 my-1 space-y-1 border-s border-default-subtle transition-all duration-150',
      this.isOpen() ? '' : 'hidden',
    ]
      .filter(Boolean)
      .join(' ');
  });

  toggle(): void {
    this.isOpen.update((v) => !v);
  }
}
