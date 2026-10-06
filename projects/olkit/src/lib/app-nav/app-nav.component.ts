import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  effect,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { OlAvatar } from '../avatar/avatar.component';
import { OlBadge } from '../badge/badge.component';
import { OlDropdown } from '../dropdown/dropdown.component';
import { OlDropdownItem } from '../dropdown/dropdown-item.component';
import { OlIcon } from '../icon/icon.component';
import { OlOverlayContainer } from '../shared/services/overlay-container.service';
import { OlTooltipDirective } from '../tooltip/tooltip.directive';
import {
  OlAppNavItemDef,
  OlAppNavLogoDef,
  OlAppNavUserDef,
  OlAppNavUserMenuDef,
  type AppNavItemContext,
  type AppNavUserMenuContext,
} from './app-nav-templates';
import {
  APP_NAV_DEFAULT_USER_ACTIONS,
  type AppNavConfig,
  type AppNavItem,
  type AppNavItemVariant,
  type AppNavLayout,
  type AppNavUserAction,
} from './app-nav.types';

let nextId = 0;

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
 * ## Dữ liệu + template từng vùng
 *
 * Danh sách mục vẫn đi qua `config` (nạp từ JSON/API theo vai). Phần RUỘT của
 * bốn vùng thay được bằng `<ng-template>` truyền vào — xem `app-nav-templates.ts`:
 * `olAppNavItem` · `olAppNavLogo` · `olAppNavUser` · `olAppNavUserMenu`. Vỏ
 * (liên kết, mục đang chọn, tooltip, mở/đóng popup) vẫn do component giữ.
 *
 * ## Mobile
 *
 * `layout="auto"`: dưới `md` menu dọc ẩn, thay bằng thanh đáy (`mobilePrimaryCount`
 * mục đầu nhóm chính + nút Menu) và khay menu trượt lên chứa phần còn lại, thẻ
 * tài khoản và menu tài khoản. Hai phần này `position: fixed` theo màn hình;
 * muốn xem trước trong khung (trang docs) thì bọc khung bằng `transform` —
 * phần tử `fixed` khi đó neo theo khung thay vì màn hình.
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
    OlDropdown,
    OlDropdownItem,
    OlTooltipDirective,
  ],
  templateUrl: './app-nav.component.html',
  host: {
    class: 'block',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlAppNav {
  private readonly overlayContainer = inject(OlOverlayContainer);

  /** Hàm gỡ khay mobile khỏi ngăn xếp Escape. `null` khi khay đóng. */
  private releaseEscape: (() => void) | null = null;

  constructor() {
    /**
     * Khay mobile vào ngăn xếp Escape chung của thư viện khi mở, ra khi đóng.
     *
     * Không tự nghe `document:keydown.escape`: trình nghe chung chạy ở pha
     * capture và chặn lan truyền, nên trình nghe riêng không bao giờ nhận
     * được phím; và nếu có nhận thì một phím đóng MỌI lớp đang mở.
     */
    effect(() => {
      if (this.mobileMenuOpen()) {
        this.releaseEscape ??= this.overlayContainer.register(() => this.mobileMenuOpen.set(false));
      } else {
        this.releaseEscape?.();
        this.releaseEscape = null;
      }
    });
  }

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

  /**
   * Phát khi bấm thẻ tài khoản (cả khi menu tài khoản mở ra sau đó). Giữ để
   * tương thích các bản trước; chọn một mục trong menu thì nghe `userAction`.
   */
  readonly userClick = output<void>();

  /** Phát khi chọn một mục trong menu tài khoản — `profile`, `change-password`, `logout`… */
  readonly userAction = output<AppNavUserAction>();

  /** Popup tài khoản (desktop) đang mở. Hai chiều: `[(userMenuOpen)]`. */
  readonly userMenuOpen = model<boolean>(false);

  /**
   * Bố cục theo bề ngang. Mặc định `desktop` — giữ nguyên hành vi các bản
   * trước. `auto`: dưới `md` chuyển sang thanh đáy + khay menu. Xem `AppNavLayout`.
   */
  readonly layout = input<AppNavLayout>('desktop');

  /**
   * Số mục lên thanh đáy mobile (đầu nhóm `main`); ô cuối luôn là nút Menu.
   *
   * Bốn: màn 375px chia 5 ô mỗi ô 75px — vừa icon 24px và một dòng nhãn 10px.
   * Sáu ô thì mỗi ô 62px, nhãn bắt đầu bị cắt.
   */
  readonly mobilePrimaryCount = input<number>(4);

  /** Khay menu mobile đang mở. Hai chiều: `[(mobileMenuOpen)]` — khung đóng khi chuyển trang. */
  readonly mobileMenuOpen = model<boolean>(false);

  /** Chữ trên nút Menu của thanh đáy. */
  readonly mobileMenuLabel = input<string>('Menu');

  // ── Template truyền vào ─────────────────────────────────────────────
  readonly itemDef = contentChild(OlAppNavItemDef);
  readonly logoDef = contentChild(OlAppNavLogoDef);
  readonly userDef = contentChild(OlAppNavUserDef);
  readonly userMenuDef = contentChild(OlAppNavUserMenuDef);

  /** Id khay mobile — `aria-controls` của nút Menu trỏ vào. */
  readonly sheetId = `ol-app-nav-sheet-${nextId++}`;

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

  /** Mục lên thanh đáy mobile. */
  readonly primaryItems = computed(() => this.mainItems().slice(0, this.mobilePrimaryCount()));

  /**
   * Phần còn lại, vào khay menu mobile — gồm cả nhóm `footer`: dưới `md`
   * không còn menu dọc nào chứa chúng, bỏ sót là chúng biến mất.
   */
  readonly overflowItems = computed(() => [
    ...this.mainItems().slice(this.mobilePrimaryCount()),
    ...this.footerItems(),
  ]);

  /** Menu tài khoản đã chốt: `user.actions`, hoặc mặc định khi không khai. */
  readonly userActions = computed<readonly AppNavUserAction[]>(
    () => this.config().user?.actions ?? APP_NAV_DEFAULT_USER_ACTIONS,
  );

  /** Class menu dọc theo `layout`. */
  readonly railDisplay = computed(() => {
    switch (this.layout()) {
      case 'mobile':
        return 'hidden';
      case 'auto':
        return 'hidden md:flex';
      default:
        return 'flex';
    }
  });

  /** Có vẽ thanh đáy + khay không, và ẩn từ `md` khi `auto`. */
  readonly hasMobile = computed(() => this.layout() !== 'desktop');
  readonly mobileDisplay = computed(() => (this.layout() === 'auto' ? 'md:hidden' : ''));

  /** Ngữ cảnh template một mục. */
  itemContext(
    item: AppNavItem,
    variant: AppNavItemVariant,
    routeActive = false,
  ): AppNavItemContext {
    return {
      $implicit: item,
      collapsed: variant === 'rail' && this.collapsed(),
      active: routeActive || this.activeId() === item.id,
      variant,
    };
  }

  /** Ngữ cảnh template menu tài khoản. */
  readonly userMenuContext = computed<AppNavUserMenuContext | null>(() => {
    const user = this.config().user;
    if (!user) return null;
    return {
      $implicit: user,
      actions: this.userActions(),
      initials: this.userInitials(),
      select: (action) => this.onUserAction(action),
      close: () => this.userMenuOpen.set(false),
    };
  });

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

  /** Nút thẻ tài khoản ở đáy menu dọc. */
  userCardClasses(): string {
    const base =
      'flex cursor-pointer items-center rounded-md transition-colors hover:bg-[var(--bg-app-nav-hover,#5168ac)]';
    return this.collapsed() ? `${base} justify-center p-1` : `${base} w-full gap-2 p-1 text-start`;
  }

  /** Một ô thanh đáy mobile. Mục có route thì `routerLinkActive` tô thêm `text-fg-brand`. */
  barItemClasses(item: AppNavItem, routeActive: boolean): string {
    const base =
      'flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 py-2 transition-colors';
    if (item.disabled) return `${base} opacity-40 pointer-events-none text-body-subtle`;
    return routeActive || this.activeId() === item.id
      ? `${base} text-fg-brand`
      : `${base} text-body-subtle hover:text-heading`;
  }

  /** Một dòng trong khay mobile. */
  sheetItemClasses(item: AppNavItem, routeActive: boolean): string {
    const base =
      'flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-start transition-colors';
    if (item.disabled) return `${base} opacity-40 pointer-events-none text-body`;
    return routeActive || this.activeId() === item.id
      ? `${base} bg-brand-softer text-fg-brand`
      : `${base} text-body hover:bg-neutral-secondary`;
  }

  /**
   * Một mục menu tài khoản trong khay. Mục `danger` đổi CẢ nền lẫn chữ khi
   * hover: `text-fg-danger` trên `bg-danger-soft` chỉ đạt 4,09 (dưới AA 4,5),
   * nên chữ kéo xuống `fg-danger-strong` cho khớp nền.
   */
  sheetActionClasses(action: AppNavUserAction): string {
    const base =
      'flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-start transition-colors';
    return action.danger
      ? `${base} text-fg-danger hover:bg-danger-soft hover:text-fg-danger-strong`
      : `${base} text-body hover:bg-neutral-secondary`;
  }

  onItemClick(item: AppNavItem): void {
    if (item.disabled) return;
    this.mobileMenuOpen.set(false);
    this.itemClick.emit(item);
  }

  /** Chọn một mục menu tài khoản — đóng popup/khay rồi phát cho nơi dùng. */
  onUserAction(action: AppNavUserAction): void {
    this.userMenuOpen.set(false);
    this.mobileMenuOpen.set(false);
    this.userAction.emit(action);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }

  toggle(): void {
    this.collapsed.update((v) => !v);
  }
}
