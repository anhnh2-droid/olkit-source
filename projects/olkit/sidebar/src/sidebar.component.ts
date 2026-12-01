import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ol-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // Móc cho CSS của nơi dùng; con (`ol-sidebar-item`, `ol-sidebar-submenu`)
    // đọc thẳng `collapsed()` qua DI, không cần class này.
    '[class.collapsed]': 'collapsed()',
    '[attr.data-collapsed]': 'collapsed() || null',
  },
})
export class OlSidebar {
  readonly collapsed = model<boolean>(false);
  readonly width = input<string>('260px');
  readonly collapsedWidth = input<string>('72px');
  readonly collapsible = input<boolean>(true);
  readonly bordered = input<boolean>(true);

  /**
   * Hiện thanh kéo ở mép phải để thu gọn / mở rộng.
   *
   * Mặc định TẮT: `toggle()` vốn để nơi dùng tự dựng nút bên ngoài, bật sẵn
   * sẽ thêm một nút vào mọi sidebar đang chạy mà không ai yêu cầu.
   *
   * Thanh này ẩn dưới `md` — ở màn hẹp sidebar thường được thay bằng ngăn kéo
   * trượt, và một vạch 8px cạnh mép màn hình rất khó trúng bằng ngón tay.
   */
  readonly showRail = input<boolean>(false);

  /**
   * Vị trí thanh kéo.
   *
   * - `outside` (mặc định): nằm NGOÀI mép, sidebar tự chừa `me-4` — xem
   *   chú thích bố cục 4 + 8 + 4 trong template.
   * - `inside`: nằm sát TRONG mép, rộng `w-7`, không chừa thêm 16px. Dùng khi
   *   layout ngoài không muốn có thêm một cột trống cạnh sidebar.
   */
  readonly railPlacement = input<'outside' | 'inside'>('outside');

  /** Đệm vùng cuộn: `default` = `px-3 py-4`, `compact` = `p-2`. */
  readonly bodyPadding = input<'default' | 'compact'>('default');

  /**
   * Chữ trên tooltip của thanh kéo — theo trạng thái SẼ TỚI, không phải trạng
   * thái đang đứng. Người dùng đọc nhãn để biết bấm vào thì được gì.
   */
  readonly railLabel = computed(() => (this.collapsed() ? 'Mở rộng' : 'Thu gọn'));

  readonly currentWidth = computed(() => {
    return this.collapsed() ? this.collapsedWidth() : this.width();
  });

  readonly sidebarClasses = computed(() => {
    const classes = [
      // `relative` để thanh kéo `absolute -end-4` bám đúng mép phải sidebar.
      // Thiếu nó thì nút neo theo tổ tiên định vị gần nhất — thường là `body`,
      // và nút văng ra mép màn hình.
      'relative flex flex-col h-full bg-neutral-primary transition-all duration-300 ease-in-out select-none',
    ];
    if (this.bordered()) {
      classes.push('border-r border-default');
    }
    /**
     * Chừa 16px bên phải cho thanh kéo: 4px hở · vạch 8px · 4px hở.
     *
     * Sidebar TỰ chừa chứ không trông chờ layout ngoài. Nút dùng `absolute`
     * nên không chiếm chỗ trong luồng; không có `me-4` thì nó nằm đè lên nội
     * dung bên cạnh, và khoảng hở hai bên phụ thuộc vào việc người dùng có
     * nhớ đặt `gap` hay không.
     *
     * Chỉ thêm khi nút thật sự hiện — `showRail` tắt hoặc `collapsible` tắt
     * thì 16px này là khoảng trống không ai giải thích được.
     */
    if (this.showRail() && this.collapsible() && this.railPlacement() === 'outside') {
      classes.push('me-4');
    }
    return classes.join(' ');
  });

  readonly railClasses = computed(() =>
    [
      'group/rail absolute top-1/2 z-20 hidden h-12 -translate-y-1/2 cursor-pointer items-center justify-center outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-brand md:flex',
      this.railPlacement() === 'inside' ? 'end-0 w-7' : 'end-[-13px] w-2',
    ].join(' '),
  );

  readonly bodyClasses = computed(() =>
    [
      'flex-1 overflow-y-auto overflow-x-hidden space-y-4',
      this.bodyPadding() === 'compact' ? 'p-2' : 'px-3 py-4',
    ].join(' '),
  );

  toggle(): void {
    if (!this.collapsible()) return;
    this.collapsed.update((v) => !v);
  }
}
