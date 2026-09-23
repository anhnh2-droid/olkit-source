import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ol-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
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
   * Chữ trên tooltip của thanh kéo — theo trạng thái SẼ TỚI, không phải trạng
   * thái đang đứng. Người dùng đọc nhãn để biết bấm vào thì được gì.
   */
  readonly railLabel = computed(() => (this.collapsed() ? 'Mở rộng' : 'Thu gọn'));

  readonly currentWidth = computed(() => {
    return this.collapsed() ? this.collapsedWidth() : this.width();
  });

  readonly sidebarClasses = computed(() => {
    const classes = [
      // `relative` để thanh kéo `absolute end-0` bám đúng mép phải sidebar.
      // Thiếu nó thì nút neo theo tổ tiên định vị gần nhất — thường là `body`,
      // và nút văng ra mép màn hình.
      'relative flex flex-col h-full bg-neutral-primary transition-all duration-300 ease-in-out select-none',
    ];
    if (this.bordered()) {
      classes.push('border-r border-default');
    }
    return classes.join(' ');
  });

  toggle(): void {
    if (!this.collapsible()) return;
    this.collapsed.update((v) => !v);
  }
}
