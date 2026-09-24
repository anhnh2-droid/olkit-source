import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OlIcon } from '../icon/icon.component';

@Component({
  selector: 'ol-navbar-item',
  standalone: true,
  imports: [CommonModule, RouterModule, OlIcon],
  templateUrl: './navbar-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlNavbarItem {
  readonly routerLink = input<string | any[] | null>(null);
  readonly routerLinkActive = input<string>('active');
  readonly routerLinkActiveOptions = input<{ exact: boolean }>({ exact: false });
  readonly href = input<string | null>(null);
  readonly icon = input<string | null>(null);
  readonly label = input<string | null>(null);
  readonly active = input<boolean>(false);
  readonly disabled = input<boolean>(false);

  readonly itemClasses = computed(() => {
    return [
      'inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0',
      /**
       * Hover CHỈ cho mục KHÔNG active — cùng lý do với `ol-sidebar-item`:
       * `:hover` tính như một class nên hover (0,2,0) thắng nền active
       * (0,1,0), di chuột vào mục đang mở là mất trạng thái. Xem chú thích
       * đầy đủ ở đó.
       */
      'text-body not-[.active]:hover:text-fg-brand not-[.active]:hover:bg-brand-softer',
      /**
       * Trạng thái active — BÁM THEO `ol-sidebar-item`, xem ba đời màu ở đó.
       *
       * Đồng bộ 2026-09-24. Trước đó navbar kẹt lại ở ĐỜI 2 (`bg-brand` đặc +
       * chữ trắng + gạch mép trái 4px): commit 89b2e49 ngày 21/09 đổi cả hai
       * component sang đời 2 cùng lúc, nhưng khi sidebar chuyển sang đời 3
       * (c978f10 + 224d048 ngày 23/09 — nền nhạt `bg-brand-soft`, gỡ gạch
       * mép) thì navbar không được đổi theo. Chú thích ở đây vẫn ghi "cùng
       * luật với ol-sidebar-item" trong khi hai bên đã khác hẳn.
       *
       * Gỡ luôn gạch mép trái, cùng lý do sidebar đã gỡ: nền đã đánh dấu đủ
       * rõ, gạch là dấu hiệu thứ hai cho cùng một trạng thái, và nó ăn 4px
       * đệm trái làm chữ mục active lệch so với các mục còn lại — ở navbar
       * xếp NGANG thì lệch này thấy rõ hơn sidebar xếp dọc.
       *
       * VẪN LỆCH FIGMA CÓ CHỦ Ý. Figma `ol-navbar-item` #6375:261 cho
       * `State=Active` chỉ đổi màu chữ (`text-body` -> `text-fg-brand`),
       * KHÔNG nền, KHÔNG viền — đọc biến bind ngày 2026-09-24. Đó chính là
       * phương án đã bị bác hai lần vì nổi bật chỉ 1.06 lần so với nền trang.
       * Nợ: cập nhật Figma cho khớp đời 3, cho cả sidebar lẫn navbar.
       */
      '[&.active]:text-fg-brand [&.active]:bg-brand-soft [&.active]:font-semibold',
      this.active() ? 'active text-fg-brand bg-brand-soft font-semibold' : '',
      /** Hover của mục ĐANG active: ĐẬM thêm một bậc, không nhạt đi. */
      '[&.active]:hover:bg-brand-medium',
      this.disabled() ? 'opacity-50 pointer-events-none' : 'cursor-pointer',
    ]
      .filter(Boolean)
      .join(' ');
  });
}
