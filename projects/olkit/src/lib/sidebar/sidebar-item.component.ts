import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OlIcon } from '../icon/icon.component';
import { OlBadge, BadgeTheme } from '../badge/badge.component';

@Component({
  selector: 'ol-sidebar-item',
  standalone: true,
  imports: [CommonModule, RouterModule, OlIcon, OlBadge, NgTemplateOutlet],
  templateUrl: './sidebar-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlSidebarItem {
  readonly routerLink = input<string | any[] | null>(null);
  readonly routerLinkActive = input<string>('active');
  readonly routerLinkActiveOptions = input<{ exact: boolean }>({ exact: false });
  readonly href = input<string | null>(null);
  readonly icon = input<string | null>(null);
  readonly badge = input<string | number | null>(null);
  readonly badgeTheme = input<BadgeTheme>('brand');
  readonly active = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly dot = input<boolean>(false);

  /**
   * Bo 12px = `--radius-md`. Figma `ol-sidebar-item` (#1149:82699) để `cornerRadius: 12` ở
   * 7/8 variant. `rounded-xl` là 24px, gấp đôi thiết kế.
   */
  readonly itemClasses = computed(() => {
    return [
      'group flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-all duration-150',
      'text-body hover:text-fg-brand hover:bg-neutral-secondary-medium',
      /**
       * Trạng thái active: NỀN ĐẶC brand + chữ trắng + gạch mép trái 4px.
       *
       * Bản cũ dùng `bg-neutral-secondary-medium` (#F9FAFB) — xám trung tính,
       * gần như không phân biệt được với nền trang (nổi bật chỉ 1.06 lần) nên
       * mục đang mở không rõ.
       *
       * Figma (#3279:34616) quy định nền `#F5F8FF` + gạch mép trái
       * `border-l-4 border-brand-700`. Người dùng chốt đậm hơn spec: nền đặc
       * `bg-brand` (#2B4182) + chữ trắng — nổi bật **9.63** so với nền trang,
       * tương phản chữ 9.63 (sáng) / 5.35 (tối), đạt WCAG ở cả hai chế độ.
       *
       * **LỆCH FIGMA có chủ ý** — cần cập nhật Figma sau.
       *
       * Gạch dùng `border-white` chứ KHÔNG `border-brand-700` như Figma
       * ghi: trên nền đặc thì `brand-700` trùng đúng màu nền (đo nổi bật = 1.0,
       * tức vô hình). `brand-subtle` nổi 7.04 mà vẫn cùng họ màu.
       */
      '[&.active]:text-white [&.active]:bg-brand [&.active]:font-semibold [&.active]:border-l-4 [&.active]:border-white',
      this.active() ? 'text-white bg-brand font-semibold border-l-4 border-white' : '',
      this.disabled() ? 'opacity-50 pointer-events-none' : 'cursor-pointer',
    ]
      .filter(Boolean)
      .join(' ');
  });
}
