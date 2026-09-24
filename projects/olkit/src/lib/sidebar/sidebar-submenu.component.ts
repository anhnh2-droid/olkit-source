import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon } from '../icon/icon.component';
import { OlBadge, BadgeColor } from '../badge/badge.component';

@Component({
  selector: 'ol-sidebar-submenu',
  standalone: true,
  imports: [CommonModule, OlIcon, OlBadge],
  templateUrl: './sidebar-submenu.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlSidebarSubmenu {
  readonly label = input<string>('');
  readonly icon = input<string | null>(null);
  readonly badge = input<string | number | null>(null);
  readonly badgeColor = input<BadgeColor>('brand');
  readonly isOpen = model<boolean>(false);
  readonly active = input<boolean>(false);

  /**
   * Bo 12px = `--radius-md`. Figma `ol-sidebar-submenu` (#1149:82699) để `cornerRadius: 12` ở
   * 7/8 variant. `rounded-xl` là 24px, gấp đôi thiết kế.
   */
  readonly triggerClasses = computed(() => {
    return [
      'group w-full flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-all duration-150 cursor-pointer text-left',
      /**
       * Hover CHỈ áp cho nút KHÔNG mở — `not-[.active]:` là bắt buộc.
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
      'text-body not-[.active]:hover:text-fg-brand not-[.active]:hover:bg-brand-softer',
      /**
       * Nút mở hoặc đang chứa mục active: cùng nền nhạt với `ol-sidebar-item`.
       *
       * Gắn kèm chuỗi literal `active` để selector `not-[.active]:` ở trên bắt
       * được — thiếu nó thì hover vẫn áp lên chính nút đang mở.
       *
       * KHÔNG có gạch mép trái — và `ol-sidebar-item` nay cũng không, nên hai
       * thành phần cùng nhóm đánh dấu active giống hệt nhau. Trước đây chỉ
       * mục lá có gạch, chú thích cũ ở đây viện lý do đó; lý do đã hết.
       */
      this.active() || this.isOpen()
        ? 'active text-fg-brand bg-brand-soft font-semibold hover:bg-brand-medium'
        : '',
    ]
      .filter(Boolean)
      .join(' ');
  });

  toggle(): void {
    this.isOpen.update((v) => !v);
  }
}
