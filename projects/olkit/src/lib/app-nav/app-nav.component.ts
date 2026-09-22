import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { OlAvatar } from '../avatar/avatar.component';
import { OlBadge } from '../badge/badge.component';
import { OlIcon } from '../icon/icon.component';
import { OlTooltipDirective } from '../tooltip/tooltip.directive';
import type { AppNavConfig, AppNavItem } from './app-nav.types';

/**
 * `ol-app-nav` — menu điều hướng dọc của Ôn Luyện.
 *
 * Figma `ol-app-nav` (#5303:30109), 6 biến thể: 3 quyền × 2 trạng thái.
 *
 * ## Khác gì `ol-sidebar`
 *
 * `ol-sidebar` là thanh bên ĐA DỤNG: nền sáng theo token, nhận nội dung tuỳ ý
 * qua `ng-content`, có menu con accordion. Component này là thanh điều hướng
 * RIÊNG của sản phẩm Ôn Luyện: nền gradient navy cố định, cấu trúc chốt sẵn
 * (logo → menu chính → đường kẻ → menu phụ → thẻ tài khoản), nhận dữ liệu qua
 * một đối tượng thay vì qua slot.
 *
 * Không gộp hai cái làm một: gộp thì `ol-sidebar` phải mang theo nền gradient
 * và bố cục ba vùng mà 90% nơi dùng không cần.
 *
 * ## Dữ liệu từ ngoài, không nhúng cứng
 *
 * Ba quyền trong Figma là NỘI DUNG mẫu. Component nhận `config` — nơi dùng nạp
 * từ hằng số, tệp JSON, hay API đều được. Thêm quyền thứ tư chỉ là thêm một
 * mảng, không phải sửa component.
 *
 * ## Nền gradient nằm ngoài thang token
 *
 * Figma chốt `linear-gradient(164.52deg, #445A9A, #0F2977)`. Hai màu này không
 * có trong `primitives.css` và cũng không nên có — chúng là bản sắc của MỘT
 * sản phẩm, không phải bậc màu dùng chung. Khai biến cục bộ trong template.
 *
 * Hệ quả: chữ trên nền này luôn trắng, không đổi theo chế độ sáng/tối. Đúng
 * như Figma mô tả ("dùng trên nền tối, chữ và biểu tượng đều `text-white`").
 */
@Component({
  selector: 'ol-app-nav',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    RouterLink,
    RouterLinkActive,
    OlIcon,
    OlAvatar,
    OlBadge,
    OlTooltipDirective,
  ],
  templateUrl: './app-nav.component.html',
  host: {
    class: 'block',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlAppNav {
  /** Danh sách menu và thẻ tài khoản. Xem `AppNavConfig`. */
  readonly config = input.required<AppNavConfig>();

  /**
   * Thu gọn còn 70px, chỉ hiện icon.
   *
   * `model()` để nơi dùng bind hai chiều `[(collapsed)]` — nút thu gọn thường
   * nằm ngoài component (trên thanh header), nhưng cũng có nơi tự điều khiển.
   */
  readonly collapsed = model<boolean>(false);

  /**
   * Mục đang chọn, theo `id`.
   *
   * Dùng khi menu KHÔNG đi qua router — ví dụ một trang đơn đổi nội dung bằng
   * signal. Có `route` thì `routerLinkActive` tự lo, không cần đặt cái này.
   */
  readonly activeId = input<string | null>(null);

  /** Ảnh logo. Bỏ trống thì dựng chữ "Ôn luyện" bằng text. */
  readonly logoSrc = input<string>('');

  /** Chiều rộng khi mở. Figma: 270px. */
  readonly width = input<string>('270px');

  /** Chiều rộng khi thu gọn. Figma: 70px. */
  readonly collapsedWidth = input<string>('70px');

  /** Phát khi bấm một mục. Mục có `route` thì router đã lo điều hướng. */
  readonly itemClick = output<AppNavItem>();

  /** Phát khi bấm thẻ tài khoản — nơi dùng mở menu đổi tài khoản, đăng xuất. */
  readonly userClick = output<void>();

  /**
   * Hiện thanh kéo (rail) ở mép phải để thu gọn / mở lại.
   *
   * Tắt mặc định vì nó chỉ hợp khi menu đứng cạnh nội dung trong một layout
   * thật. Dùng menu rời (như trang docs) thì thanh này lơ lửng vô nghĩa.
   */
  readonly showRail = input<boolean>(false);

  /** Chữ trên tooltip của thanh kéo, đổi theo trạng thái. */
  readonly railLabel = computed(() => (this.collapsed() ? 'Mở rộng' : 'Thu gọn'));

  /** Mục của phần trên. */
  readonly mainItems = computed<AppNavItem[]>(() =>
    this.config()
      .groups.filter((g) => g.section === 'main')
      .flatMap((g) => g.items),
  );

  /** Mục của phần dưới, nằm sát thẻ tài khoản. */
  readonly footerItems = computed<AppNavItem[]>(() =>
    this.config()
      .groups.filter((g) => g.section === 'footer')
      .flatMap((g) => g.items),
  );

  /** Đường kẻ chỉ vẽ khi phần dưới có mục — không thì thừa một vạch. */
  readonly showDivider = computed(() => this.footerItems().length > 0);

  readonly navWidth = computed(() => (this.collapsed() ? this.collapsedWidth() : this.width()));

  /**
   * Class cho một mục, theo trạng thái.
   *
   * Figma `ol-app-sidebar-item` (#5301:338): cao 44, bo 12, đệm 10, khe 8.
   *
   *   Initial   trong suốt
   *   Hover     nền brand/600
   *   Active    nền bg-warning, chữ đậm
   *   Disabled  mờ 40%
   *
   * Gộp vào MỘT chuỗi thay vì nhiều `[class.x]`: hai binding cùng tên thuộc
   * tính thì cái sau thắng, cái trước mất im lặng.
   */
  itemClasses(item: AppNavItem): string {
    /**
     * `rounded-md` = 12px theo Figma `ol-app-sidebar-item` (#5301:338).
     *
     * KHÔNG dùng `rounded-xl`: trong thang này `--radius-xl` là **24px**, gấp
     * đôi thiết kế — đo trên trình duyệt thấy mục bo 24px. Đúng cái bẫy đã ghi
     * trong CLAUDE.md cho `ol-sidebar-item`.
     *
     * ## Thu gọn: bỏ đệm ngang và căn giữa
     *
     * Đệm 10px mỗi bên chỉ đúng khi mục rộng 230px (270 trừ hai lề 20px). Ở
     * bề rộng 70px, vùng chứa còn `padding: 0 20px` nên mục chỉ rộng **30px**
     * — icon 24px không lọt vào phần trong 10px, bị đẩy **lệch 5px** khỏi tâm.
     * Đo trên Chrome ở trạng thái thu gọn.
     *
     * Nên khi thu gọn: đệm ngang về 0, `justify-center`, và mục rộng đúng ô
     * vuông 44px cho đều với chiều cao.
     */
    const base = this.collapsed()
      ? 'mx-auto flex size-11 shrink-0 items-center justify-center rounded-md text-base transition-colors ol-app-nav-item'
      : 'flex h-11 items-center gap-2 rounded-md p-2.5 text-base transition-colors ol-app-nav-item';
    if (item.disabled) return `${base} opacity-40 pointer-events-none`;

    const active = this.activeId() === item.id;
    return active
      ? `${base} ol-app-nav-item-active font-medium`
      : `${base} cursor-pointer hover:bg-[var(--bg-app-nav-hover,#5168ac)]`;
  }

  /**
   * Chữ cái đầu cho ảnh đại diện, khi không có ảnh.
   *
   * `ol-avatar` IN NGUYÊN chuỗi truyền vào `text` chứ không tự cắt — truyền cả
   * họ tên thì nó hiện trọn tên trong vòng tròn 40px. Lấy chữ cái đầu của HAI
   * từ CUỐI: tên Việt để họ trước, "Nguyễn Nhật Linh" phải ra "NL" chứ không
   * phải "NN".
   */
  readonly userInitials = computed(() => {
    const name = this.config().user?.name?.trim();
    if (!name) return '';
    const parts = name.split(/\s+/).filter(Boolean);
    const lastTwo = parts.slice(-2);
    return lastTwo.map((w) => w[0]?.toUpperCase() ?? '').join('');
  });

  onItemClick(item: AppNavItem): void {
    if (item.disabled) return;
    this.itemClick.emit(item);
  }

  toggle(): void {
    this.collapsed.update((v) => !v);
  }
}
