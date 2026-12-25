import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  effect,
  inject,
  input,
  isDevMode,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlDropdown } from '@edmicro/olkit/dropdown';
import { OlDropdownItem } from '@edmicro/olkit/dropdown';
import { OlButton } from '@edmicro/olkit/button';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { OlLogo, type LogoTone } from '@edmicro/olkit/logo';
import { OlOverlayContainer } from '@edmicro/olkit/core';
import { OlTooltipDirective } from '@edmicro/olkit/tooltip';
import {
  OlAppNavFooterDef,
  OlAppNavHeaderDef,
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
  type AppNavGroup,
  type AppNavItem,
  type AppNavItemVariant,
  type AppNavLayout,
  type AppNavSize,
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
 * tài khoản và menu tài khoản. `mobileParentTiles` cho mục cha lên thanh đáy —
 * chạm thì mở khay ở nhánh đó. Hai phần này `position: fixed` theo màn hình;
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
    OlIcon,
    OlButton,
    OlLogo,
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
  providers: [
    provideOlIcons({
      'solar:hamburger-menu-linear':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5" d="M3 6h18M3 12h18M3 18h18"/></svg>',
      'alt-arrow-right':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m9 5l7 7l-7 7"/></svg>',
    }),
  ],
})
export class OlAppNav {
  private readonly overlayContainer: OlOverlayContainer;
  private readonly router: Router;

  /**
   * URL hiện tại (bỏ query/hash) — nguồn của mục đang chọn và nhánh tự mở.
   *
   * Không dùng `routerLinkActive` nữa: nó không biết `activeRoutes`, không cho
   * biết mục CHA có con đang mở, và không chạy với mục cha (là nút, không có
   * `routerLink`). Tự so URL thì một luật áp cho cả cây.
   */
  private readonly currentUrl: ReturnType<typeof toSignal<string>>;

  /** Id các mục cha đang mở. */
  private readonly expandedIds = signal<ReadonlySet<string>>(new Set());

  /**
   * `expandAll`: id các mục cha đã mở sẵn một lần. Mục cha chỉ mở sẵn khi
   * MỚI xuất hiện — `config` dựng lại (đổi huy hiệu…) không mở lại nhánh
   * người dùng đã đóng.
   */
  private readonly seededParentIds = new Set<string>();

  /** Hàm gỡ khay mobile khỏi ngăn xếp Escape. `null` khi khay đóng. */
  private releaseEscape: (() => void) | null = null;

  constructor() {
    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build
    this.overlayContainer = inject(OlOverlayContainer);
    this.router = inject(Router);

    // Khởi tạo currentUrl sau khi router đã sẵn sàng
    this.currentUrl = toSignal(
      this.router.events.pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        map((e) => e.urlAfterRedirects),
      ),
      { initialValue: this.router.url },
    );

    /**
     * Vào trang nào thì mở sẵn nhánh chứa trang đó — người dùng mở link trực
     * tiếp vẫn thấy mình đang ở đâu trong cây.
     *
     * Mỗi lần ĐỔI TRANG, các nhánh mở = đúng đường tới trang đó (THAY, không
     * cộng dồn) — giữ luật "chỉ một nhánh mở mỗi cấp" kể cả khi điều hướng
     * từ menu nổi, liên kết trong trang hay nút Back.
     *
     * `expandAll`: CỘNG thay vì thay — mở thêm đường tới trang và các mục cha
     * mới xuất hiện, giữ nguyên nhánh người dùng đã mở/đóng.
     */
    effect(() => {
      this.currentUrl();
      const roots = this.allGroups()
        .map((g) => g.items)
        .reduce((a, b) => a.concat(b), []);
      const ids = this.activeAncestorIds(roots);
      if (this.expandAll()) {
        const fresh = AppNavTreeIds.parents(roots).filter((id) => !this.seededParentIds.has(id));
        fresh.forEach((id) => this.seededParentIds.add(id));
        const add = [...ids, ...fresh];
        this.expandedIds.update((set) =>
          add.every((id) => set.has(id)) ? set : new Set([...set, ...add]),
        );
        return;
      }
      this.expandedIds.update((set) =>
        set.size === ids.length && ids.every((id) => set.has(id)) ? set : new Set(ids),
      );
    });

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

  /**
   * Logo — ba cách, theo thứ tự ưu tiên:
   *
   * 1. `<ng-template olAppNavLogo let-collapsed>` — tự vẽ hoàn toàn.
   * 2. `logoSrc` (+ `logoMarkSrc` khi thu gọn) — ảnh của nơi dùng.
   * 3. Mặc định: `ol-logo` của kit — mở thì bản DÀI, thu gọn thì bản VUÔNG.
   */
  readonly logoSrc = input<string>('');

  /**
   * Ảnh logo vuông khi thu gọn (khung 70px không đủ chỗ logo dài). Bỏ trống
   * thì thu gọn vẫn dùng `logoSrc`, co vừa ô 40px.
   */
  readonly logoMarkSrc = input<string>('');

  /**
   * Tông logo của kit. Mặc định `auto`: chế độ sáng dùng logo MÀU, `.dark`
   * dùng logo trắng (người dùng chốt 2026-10-06 — bản trước mặc định `white`
   * ở cả hai chế độ). Muốn luôn trắng thì truyền `white`.
   */
  readonly logoTone = input<LogoTone>('auto');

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
  private readonly userDropdown = viewChild<OlDropdown>('userDropdown');

  /**
   * Bố cục theo bề ngang. Mặc định `desktop` — giữ nguyên hành vi các bản
   * trước. `auto`: dưới `md` chuyển sang thanh đáy + khay menu. Xem `AppNavLayout`.
   */
  readonly layout = input<AppNavLayout>('desktop');

  /**
   * Số mục lên thanh đáy mobile (đầu nhóm `main`); ô cuối luôn là nút Menu.
   * Bỏ qua khi `config.mobileBar` có khai — khi đó danh sách quyết định.
   *
   * Bốn: màn 375px chia 5 ô mỗi ô 75px — vừa icon 24px và một dòng nhãn 10px.
   * Sáu ô thì mỗi ô 62px, nhãn bắt đầu bị cắt.
   */
  readonly mobilePrimaryCount = input<number>(4);

  /**
   * Cho mục CHA lên thanh đáy (cả đường `mobilePrimaryCount` lẫn `config.mobileBar`).
   * Chạm ô cha thì mở khay với đúng nhánh đó mở sẵn; chạm lần nữa thì đóng khay.
   * Ô cha được tô khi trang đang xem nằm trong nhánh. Mục cha vẫn ở khay — con
   * của nó chỉ vẽ ở đó.
   *
   * Tắt mặc định: giữ hành vi các bản trước (ô thanh đáy chỉ là mục lá).
   */
  readonly mobileParentTiles = input<boolean>(false);

  /**
   * Mở sẵn MỌI mục cha (mọi cấp, cả menu dọc lẫn khay mobile) và bỏ luật
   * accordion — mỗi nhánh mở/đóng độc lập. Hợp với menu ngắn, ít mục cha,
   * muốn thấy hết mục con ngay.
   *
   * Nhánh người dùng đã đóng giữ đóng khi `config` dựng lại hay đổi trang;
   * chỉ đường tới trang đang mở và mục cha MỚI xuất hiện là tự mở.
   *
   * Tắt mặc định: giữ hành vi các bản trước (chỉ nhánh chứa trang đang mở).
   */
  readonly expandAll = input<boolean>(false);

  /** Khay menu mobile đang mở. Hai chiều: `[(mobileMenuOpen)]` — khung đóng khi chuyển trang. */
  readonly mobileMenuOpen = model<boolean>(false);

  /**
   * Chỗ đặt menu tài khoản trong khay mobile:
   * - `bottom` (mặc định, như các bản trước): trọn menu ở cuối khay.
   * - `split`: việc thường (Trang cá nhân, Đổi mật khẩu… — mục không `danger`)
   *   lên ĐẦU khay ngay dưới thẻ tài khoản; mục `danger` (Đăng xuất) thành nút
   *   CHỈ ICON đỏ bên phải thẻ tài khoản. Template `olAppNavUserMenu` nhận
   *   `part: 'top' | 'bottom'` để tự chia — và KHÔNG vẽ mục danger ở `bottom`.
   */
  readonly mobileUserMenu = input<'bottom' | 'split'>('bottom');

  /** Chữ trên nút Menu của thanh đáy. */
  readonly mobileMenuLabel = input<string>('Menu');

  /** Đổi màu nền */
  readonly bgColor = input<string>('bg-brand');

  /**
   * Cỡ menu dọc. `sm`: mục 34px (cảm ứng 40px), chữ 14px, icon 18px, đệm 10px ở cả lúc mở lẫn
   * thu gọn nên icon không xê dịch. Thanh đáy và khay điện thoại không đổi.
   */
  readonly size = input<AppNavSize>('base');

  /** `bottom`: khe `olAppNavFooter` ở menu dọc nằm sát trên thẻ tài khoản thay vì ngay dưới các mục. */
  readonly footerPlacement = input<'flow' | 'bottom'>('flow');

  protected readonly small = computed(() => this.size() === 'sm');
  protected readonly large = computed(() => this.size() === 'lg');

  /** Khay có gì để mở không; mọi mục đã lên thanh đáy mà không có tài khoản, khe nào thì bỏ nút Menu. */
  protected readonly hasSheet = computed(
    () =>
      this.sheetGroups().length > 0 ||
      !!this.config().user ||
      !!this.headerDef() ||
      !!this.footerDef(),
  );

  protected readonly topBlockClasses = computed(() => {
    const pad = this.small()
      ? 'gap-4 px-2.5 pointer-coarse:px-2'
      : `gap-5 ${this.collapsed() ? 'px-3.75' : 'px-4'}`;
    return this.footerPlacement() === 'bottom' ? `${pad} shrink-0 grow` : pad;
  });

  protected readonly bottomBlockClasses = computed(() =>
    this.small()
      ? 'pt-1 pb-2.5 px-2.5 pointer-coarse:px-2'
      : `gap-1 pt-2 pb-4 ${this.collapsed() ? 'px-3.75' : 'px-4'}`,
  );

  // ── Template truyền vào ─────────────────────────────────────────────
  readonly itemDef = contentChild(OlAppNavItemDef);
  readonly headerDef = contentChild(OlAppNavHeaderDef);
  readonly footerDef = contentChild(OlAppNavFooterDef);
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

  /** Mọi nhóm, giữ thứ tự khai. */
  private readonly allGroups = computed<AppNavGroup[]>(() => this.config().groups);

  /** Nhóm phần trên — vẽ theo nhóm để hiện `label`. */
  readonly mainGroups = computed<AppNavGroup[]>(() =>
    this.allGroups().filter((g) => g.section === 'main' && g.items.length > 0),
  );

  /** Mục gốc của phần trên, phẳng (cho thanh đáy mobile). */
  readonly mainItems = computed<AppNavItem[]>(() =>
    this.mainGroups()
      .map((g) => g.items)
      .reduce((a, b) => a.concat(b), []),
  );

  /** Mục của phần dưới, nằm sát thẻ tài khoản. */
  readonly footerItems = computed<AppNavItem[]>(() =>
    this.config()
      .groups.filter((g) => g.section === 'footer')
      .map((g) => g.items)
      .reduce((a, b) => a.concat(b), []),
  );

  /**
   * Mục lên thanh đáy mobile. Có `config.mobileBar` → đúng các id đó, đúng
   * thứ tự đó (mọi nhóm, mọi cấp). Không có → `mobilePrimaryCount` mục gốc ĐẦU
   * TIÊN của phần trên. Cả hai chỉ nhận mục có `route` và KHÔNG có con — ô
   * thanh đáy là một cú chạm điều hướng, không chứa được menu con. Bật
   * `mobileParentTiles` thì nhận thêm mục cha: ô cha mở khay ở nhánh đó.
   */
  readonly primaryItems = computed(() => {
    const ids = this.config().mobileBar;
    const fitsBar = (i: AppNavItem) => (i.children?.length ? this.mobileParentTiles() : !!i.route);
    if (!ids) {
      return this.mainItems().filter(fitsBar).slice(0, this.mobilePrimaryCount());
    }
    // `mobileBar`: theo đúng thứ tự khai, tìm ở mọi nhóm, mọi cấp.
    const byId = new Map<string, AppNavItem>();
    const collect = (items: readonly AppNavItem[]) =>
      items.forEach((i) => {
        byId.set(i.id, i);
        if (i.children) collect(i.children);
      });
    collect(
      this.allGroups()
        .map((g) => g.items)
        .reduce((a, b) => a.concat(b), []),
    );
    return ids
      .map((id) => {
        const item = byId.get(id);
        const ok = !!item && fitsBar(item);
        if (!ok && isDevMode()) {
          console.warn(
            `[ol-app-nav] mobileBar: "${id}" ${item ? 'không có route hoặc là mục cha' : 'không có trong groups'} — bỏ qua.`,
          );
        }
        return ok ? [item!] : [];
      })
      .reduce((a, b) => a.concat(b), []);
  });

  /**
   * Nhóm vào khay mobile: mọi nhóm (kể cả `footer` — dưới `md` không còn menu
   * dọc nào chứa chúng), bỏ các mục LÁ đã lên thanh đáy, giữ tiêu đề nhóm.
   * Mục cha trên thanh đáy vẫn ở lại — con của nó chỉ vẽ trong khay.
   */
  readonly sheetGroups = computed<AppNavGroup[]>(() => {
    const onBar = new Set(
      this.primaryItems()
        .filter((i) => !i.children?.length)
        .map((i) => i.id),
    );
    return [...this.mainGroups(), ...this.allGroups().filter((g) => g.section === 'footer')]
      .map((g) => ({ ...g, items: g.items.filter((i) => !onBar.has(i.id)) }))
      .filter((g) => g.items.length > 0);
  });

  /** Phần còn lại, phẳng — giữ cho nơi dùng đã đọc trước đây. */
  readonly overflowItems = computed(() =>
    this.sheetGroups()
      .map((g) => g.items)
      .reduce((a, b) => a.concat(b), []),
  );

  /**
   * Khoảng cách popup tài khoản → thẻ, để popup nằm HẲN ngoài sidebar, cách
   * mép 8px. Thẻ thụt trong sidebar: mở rộng đệm 16px (`px-4`, bản gọn);
   * thu gọn nút giữa khung 70px còn 15px. Đo 2026-10-06 sau bản gọn: khe 8px
   * ở cả hai trạng thái (offset 8 cố định từng làm popup chồng mép sidebar).
   */
  readonly userMenuOffset = computed(() => (this.collapsed() ? 23 : 24));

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
  itemContext(item: AppNavItem, variant: AppNavItemVariant, level = 1): AppNavItemContext {
    return {
      $implicit: item,
      collapsed: variant === 'rail' && this.collapsed(),
      active: this.isItemActive(item),
      variant,
      level,
      expanded: this.isExpanded(item),
    };
  }

  /** Ngữ cảnh khe đầu / chân menu. */
  slotContext(variant: 'rail' | 'sheet') {
    const collapsed = variant === 'rail' && this.collapsed();
    return { $implicit: collapsed, collapsed, variant };
  }

  // ── Cây: đang chọn · nhánh mở ────────────────────────────────────────

  /** Bỏ query/hash và `/` cuối — `/a/b/?x=1#y` → `/a/b`. */
  private static normalize(url: string): string {
    const path = url.split(/[?#]/)[0].replace(/\/+$/, '');
    return path || '/';
  }

  /** `route` khớp URL hiện tại: đúng hệt, hoặc URL nằm dưới nó (`route/…`). `/` chỉ khớp đúng. */
  isRouteActive(route: string): boolean {
    const current = OlAppNav.normalize(this.currentUrl());
    const target = OlAppNav.normalize(route);
    if (target === '/') return current === '/';
    return current === target || current.startsWith(target + '/');
  }

  /**
   * Mục đang chọn: `activeId` trùng, hoặc `route` / `activeRoutes` khớp URL.
   * Mục CHA không bao giờ "đang chọn" — trang nằm ở con; cha chỉ được đánh
   * dấu "chứa mục đang chọn" (`hasActiveChild`).
   */
  isItemActive(item: AppNavItem): boolean {
    if (item.children?.length) return false;
    if (this.activeId() === item.id) return true;
    return [item.route, ...(item.activeRoutes ?? [])].some((r) => !!r && this.isRouteActive(r));
  }

  /** Mục có con (cháu…) đang chọn. */
  hasActiveChild(item: AppNavItem): boolean {
    return (item.children ?? []).some((c) => this.isItemActive(c) || this.hasActiveChild(c));
  }

  isExpanded(item: AppNavItem): boolean {
    return !!item.children?.length && this.expandedIds().has(item.id);
  }

  /**
   * Mở / đóng một nhánh (menu dọc đang mở, hoặc khay mobile).
   *
   * Kiểu ACCORDION — mỗi cấp chỉ một nhánh mở: mở một mục thì đóng các mục
   * CÙNG CẤP (kèm mọi nhánh con của chúng). Cấp 1 tính chung mọi nhóm, cả
   * nhóm `footer`; cấp 2 · 3 tính trong cùng mục cha. Menu dài (Quản trị
   * trường 5 nhóm) mà mở nhiều nhánh một lúc thì cuộn mãi không hết.
   * `expandAll` bỏ luật này: các nhánh mở/đóng độc lập.
   */
  toggleExpand(item: AppNavItem): void {
    if (this.expandedIds().has(item.id)) {
      this.expandedIds.update((set) => {
        const next = new Set(set);
        for (const id of AppNavTreeIds.subtree(item)) next.delete(id);
        return next;
      });
      return;
    }
    this.expand(item);
  }

  /** Mở một nhánh, đóng các nhánh cùng cấp (luật accordion của `toggleExpand`, trừ khi `expandAll`). */
  private expand(item: AppNavItem): void {
    this.expandedIds.update((set) => {
      const next = new Set(set);
      if (this.expandAll()) return next.add(item.id);
      const roots = this.allGroups()
        .map((g) => g.items)
        .reduce((a, b) => a.concat(b), []);
      for (const sibling of AppNavTreeIds.siblings(roots, item.id)) {
        if (sibling.id === item.id) continue;
        for (const id of AppNavTreeIds.subtree(sibling)) next.delete(id);
      }
      next.add(item.id);
      return next;
    });
  }

  /**
   * Chạm ô CHA trên thanh đáy (`mobileParentTiles`): mở khay với đúng nhánh đó
   * mở sẵn. Khay đang mở ở chính nhánh này thì đóng — ô cha bấm lần hai như nút Menu.
   */
  openBarBranch(item: AppNavItem): void {
    if (item.disabled) return;
    if (this.mobileMenuOpen() && this.isExpanded(item)) {
      this.mobileMenuOpen.set(false);
      return;
    }
    this.expand(item);
    this.mobileMenuOpen.set(true);
  }

  // ── Menu nổi khi thu gọn ─────────────────────────────────────────────
  //
  // Thu gọn 70px không có chỗ cho menu con. Rê chuột (hoặc bấm / Enter) vào
  // mục cha thì menu con hiện NỔI bên phải. Không mở rộng cả menu dọc.
  //
  // Tự giữ trạng thái mở thay vì `trigger="hover"` của `ol-dropdown`: panel
  // của nó treo ra `body`, nên chuột đi từ nút sang panel là rời vùng nghe
  // của dropdown và panel đóng giữa đường. Ở đây cả nút lẫn ruột panel (ruột
  // là template của chính component này) cùng huỷ hẹn giờ đóng.

  /** Id mục cha đang mở menu nổi. */
  readonly flyoutId = signal<string | null>(null);
  private flyoutCloseTimer: ReturnType<typeof setTimeout> | null = null;

  /** Rê vào nút hoặc panel: mở (và huỷ hẹn đóng). */
  openFlyout(id: string): void {
    this.cancelFlyoutClose();
    this.flyoutId.set(id);
  }

  cancelFlyoutClose(): void {
    if (this.flyoutCloseTimer) clearTimeout(this.flyoutCloseTimer);
    this.flyoutCloseTimer = null;
  }

  /** Rời nút hoặc panel: đóng sau 150ms — đủ để chuột băng qua khe giữa hai cái. */
  scheduleFlyoutClose(): void {
    this.cancelFlyoutClose();
    this.flyoutCloseTimer = setTimeout(() => {
      this.flyoutCloseTimer = null;
      this.flyoutId.set(null);
    }, 150);
  }

  /** `ol-dropdown` báo mở/đóng (bấm nút, bấm ra ngoài, Esc). */
  onFlyoutOpenChange(id: string, open: boolean): void {
    this.cancelFlyoutClose();
    this.flyoutId.set(open ? id : this.flyoutId() === id ? null : this.flyoutId());
  }

  /** Chọn một mục trong menu nổi: đóng menu, phát `itemClick` (router lo điều hướng). */
  onFlyoutSelect(item: AppNavItem): void {
    this.cancelFlyoutClose();
    this.flyoutId.set(null);
    this.onItemClick(item);
  }

  /** Id mọi mục cha nằm trên đường tới mục đang chọn. */
  private activeAncestorIds(items: readonly AppNavItem[]): string[] {
    const out: string[] = [];
    for (const item of items) {
      if (!item.children?.length) continue;
      if (this.hasActiveChild(item)) out.push(item.id);
      out.push(...this.activeAncestorIds(item.children));
    }
    return out;
  }

  /** Ngữ cảnh template menu tài khoản — popup desktop và khay mobile. */
  readonly userMenuPopupContext = computed(() => this.buildUserMenuContext('popup', 'all'));
  readonly userMenuSheetContext = computed(() =>
    this.buildUserMenuContext('sheet', this.mobileUserMenu() === 'split' ? 'bottom' : 'all'),
  );
  readonly userMenuSheetTopContext = computed(() => this.buildUserMenuContext('sheet', 'top'));

  /** Mục `danger` (Đăng xuất) — `split`: nút icon đỏ trên thẻ tài khoản đầu khay. */
  readonly cardActions = computed(() => this.userActions().filter((a) => a.danger));

  /**
   * Mục tài khoản mặc định (không template) cho phần khay đang vẽ. `split`:
   * việc thường ở `top`, mục danger đã lên thẻ tài khoản nên `bottom` rỗng.
   */
  sheetActionsFor(part: 'all' | 'top' | 'bottom'): readonly AppNavUserAction[] {
    const all = this.userActions();
    if (part === 'top') return all.filter((a) => !a.danger);
    if (part === 'bottom') return [];
    return all;
  }

  private buildUserMenuContext(
    variant: 'popup' | 'sheet',
    part: 'all' | 'top' | 'bottom',
  ): AppNavUserMenuContext | null {
    const user = this.config().user;
    if (!user) return null;
    return {
      $implicit: user,
      actions: this.userActions(),
      initials: this.userInitials(),
      select: (action) => this.onUserAction(action),
      close: () =>
        variant === 'popup' ? this.userMenuOpen.set(false) : this.mobileMenuOpen.set(false),
      variant,
      part,
    };
  }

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
  private smallItemClasses(level: number): string {
    const base =
      'flex h-8.5 pointer-coarse:h-10 items-center rounded-base text-sm transition-colors ol-app-nav-item';
    // Chữ cấp 2 thẳng hàng chữ cấp 1: đệm 10 + icon 18 + khe 10 = 38px.
    if (level > 1) return `${base} gap-2.5 pe-2.5 ${level === 2 ? 'ps-9.5' : 'ps-13.5'}`;
    return this.collapsed()
      ? `${base} mx-auto w-9 pointer-coarse:w-10 shrink-0 justify-center`
      : `${base} gap-2.5 px-2.5`;
  }

  private largeItemClasses(level: number): string {
    const base =
      'flex h-12 items-center rounded-md text-base transition-colors ol-app-nav-item';
    if (level > 1) return `${base} gap-2.5 pe-3 ${level === 2 ? 'ps-11' : 'ps-15'}`;
    return this.collapsed()
      ? `${base} mx-auto size-12 shrink-0 justify-center`
      : `${base} gap-3 px-3`;
  }

  itemClasses(item: AppNavItem, level = 1): string {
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
    /**
     * GỌN (người dùng chọn 2026-10-06, lệch Figma 44px có chủ ý; bản 36px/14px
     * "bé quá"): MỌI cấp cao 40px (`h-10`), chữ 16px — cha và con bằng nhau.
     * Cấp 1 đệm ngang 10px; cấp 2 · 3 không icon, thụt 40 · 56px để chữ thẳng
     * hàng chữ cấp 1 (đệm 10 + icon 20 + khe 10 = 40). Thu gọn: ô vuông 40px.
     */
    const base = this.small()
      ? this.smallItemClasses(level)
      : this.large()
        ? this.largeItemClasses(level)
        : level > 1
          ? `flex h-10 items-center gap-2.5 rounded-md pe-2.5 text-base transition-colors ol-app-nav-item ${level === 2 ? 'ps-10' : 'ps-14'}`
          : this.collapsed()
            ? 'mx-auto flex size-10 shrink-0 items-center justify-center rounded-md text-base transition-colors ol-app-nav-item'
            : 'flex h-10 items-center gap-2.5 rounded-md px-2.5 text-base transition-colors ol-app-nav-item';
    if (item.disabled) return `${base} opacity-40 pointer-events-none`;

    /**
     * Mục CHA — ba trạng thái, nền vàng luôn để dành cho trang đang xem:
     *
     *   thu gọn + chứa trang đang xem   tô như mục chọn (con bị giấu, chỉ còn
     *                                   cha để chỉ chỗ)
     *   đang MỞ                         giữ nền nổi + chữ đậm — người dùng
     *                                   yêu cầu 2026-10-06: trước chỉ có nền
     *                                   khi rê chuột, rời chuột là không thấy
     *                                   nhánh nào đang mở. Cấp 1 nền
     *                                   brand-600 (như hover); cấp 2 nền trắng
     *                                   10% để phân cấp
     *   đóng + chứa trang đang xem      chữ đậm
     */
    if (item.children?.length) {
      if (this.collapsed() && level === 1 && this.hasActiveChild(item)) {
        return `${base} ol-app-nav-item-active font-medium`;
      }
      if (this.isExpanded(item) && !this.collapsed()) {
        return level === 1
          ? `${base} ol-app-nav-item-open cursor-pointer font-semibold bg-[var(--bg-app-nav-hover,#5168ac)]`
          : `${base} ol-app-nav-item-open cursor-pointer font-semibold bg-white/10 hover:bg-[var(--bg-app-nav-hover,#5168ac)]`;
      }
      return this.hasActiveChild(item)
        ? `${base} cursor-pointer font-semibold hover:bg-[var(--bg-app-nav-hover,#5168ac)]`
        : `${base} cursor-pointer hover:bg-[var(--bg-app-nav-hover,#5168ac)]`;
    }

    return this.isItemActive(item)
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
  /**
   * Nút thẻ tài khoản ở đáy menu dọc.
   *
   * Mở rộng: đệm phải 10px (`pe-2.5`, bằng đệm mục menu phía trên) — bản trước
   * `p-1` 4px làm mũi tên dính sát viền bo (người dùng chỉ ra 2026-10-06).
   * Đang mở menu tài khoản thì GIỮ nền nổi như mục cha đang mở.
   */
  userCardClasses(): string {
    const open = this.userMenuOpen() ? ' bg-[var(--bg-app-nav-hover,#5168ac)]' : '';
    const base =
      'group/user flex cursor-pointer items-center rounded-md transition-colors hover:bg-[var(--bg-app-nav-hover,#5168ac)]' +
      open;
    return this.collapsed()
      ? `${base} justify-center p-1`
      : `${base} w-full gap-2.5 py-1.5 ps-1.5 pe-2.5 text-start`;
  }

  /**
   * Một ô thanh đáy mobile — tô `text-fg-brand` khi đang xem trang đó, hoặc
   * (ô cha) một trang trong nhánh.
   */
  barItemClasses(item: AppNavItem): string {
    const tile = this.barTileClasses(this.isBarActive(item));
    return item.disabled ? `${tile} opacity-40 pointer-events-none` : tile;
  }

  protected isBarActive(item: AppNavItem): boolean {
    return this.isItemActive(item) || this.hasActiveChild(item);
  }

  /**
   * Nút Menu sáng khi khay mở, hoặc khi trang đang xem chỉ có trong khay —
   * không thì thanh đáy không chỉ ra được đang ở đâu.
   */
  protected menuTileActive(): boolean {
    if (this.mobileMenuOpen()) return true;
    return (
      !this.primaryItems().some((i) => this.isBarActive(i)) &&
      this.sheetGroups().some((g) => g.items.some((i) => this.isBarActive(i)))
    );
  }

  /** Khung một ô thanh đáy, dùng chung cho mục trang và nút Menu. */
  protected barTileClasses(active: boolean): string {
    const base =
      'group/tile flex min-w-0 flex-1 cursor-pointer select-none flex-col items-center justify-center gap-0.5 transition-colors duration-200 focus-visible:outline-none';
    return active
      ? `${base} font-semibold text-fg-brand`
      : `${base} font-medium text-body-subtle hover:text-heading`;
  }

  /**
   * Viên nền ôm icon: đang chọn thì nền màu thương hiệu nở ra từ giữa (lớp
   * `before` co giãn, icon đứng yên), nhấn thì icon lún nhẹ.
   */
  protected barPillClasses(active: boolean): string {
    return [
      'relative isolate flex h-7 w-14 items-center justify-center rounded-full',
      'transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-active/tile:scale-90 motion-reduce:transition-none',
      'before:absolute before:inset-0 before:-z-10 before:rounded-full before:transition-[scale,opacity,background-color] before:duration-300 before:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:before:transition-none',
      'group-focus-visible/tile:ring-2 group-focus-visible/tile:ring-brand/40',
      active
        ? 'before:scale-100 before:bg-brand-soft before:opacity-100'
        : 'before:scale-x-50 before:bg-neutral-tertiary before:opacity-0 group-hover/tile:before:scale-100 group-hover/tile:before:opacity-100',
    ].join(' ');
  }

  /** Một vạch của biểu tượng Menu; `openClasses` là tư thế khi khay mở (✕). */
  protected menuLineClasses(openClasses: string): string {
    const base =
      'origin-center [transform-box:fill-box] transition-[translate,rotate,scale,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';
    return this.mobileMenuOpen() ? `${base} ${openClasses}` : base;
  }

  /** Một dòng trong khay mobile. */
  sheetItemClasses(item: AppNavItem, level = 1): string {
    // 40px · chữ 14px · icon 16px — cùng nhịp với ol-dropdown-item của menu tài
    // khoản trong khay. Thẻ nổi (2026-10-06): mỗi dòng bo `rounded-md` riêng,
    // nền rê chuột / đang chọn là một viên bo tròn chứ không kéo hết bề ngang.
    // Cấp 2 thụt ps-8 = 8 + icon 16 + khe 8: chữ thẳng hàng chữ cấp 1.
    const indent = level === 1 ? 'ps-2' : level === 2 ? 'ps-8' : 'ps-12';
    const base = `flex h-10 w-full cursor-pointer items-center gap-2 rounded-md pe-2 text-start text-sm font-medium transition-colors ${indent}`;
    if (item.disabled) return `${base} opacity-40 pointer-events-none text-body`;
    if (item.children?.length) {
      // Đang mở: nền xám nhạt + chữ đậm (cùng luật với menu dọc).
      if (this.isExpanded(item)) return `${base} bg-neutral-secondary font-semibold text-heading`;
      return this.hasActiveChild(item)
        ? `${base} font-semibold text-heading hover:bg-neutral-secondary`
        : `${base} text-body hover:bg-neutral-secondary`;
    }
    return this.isItemActive(item)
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
      'flex h-10 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-start text-sm font-medium transition-colors';
    return action.danger
      ? `${base} text-fg-danger hover:bg-danger-soft hover:text-fg-danger-strong`
      : `${base} text-body hover:bg-neutral-secondary`;
  }

  onItemClick(item: AppNavItem): void {
    if (item.disabled) return;
    if (item.children?.length) {
      this.toggleExpand(item);
      return;
    }
    this.mobileMenuOpen.set(false);
    this.itemClick.emit(item);
  }

  /** Chọn một mục menu tài khoản — đóng popup/khay rồi phát cho nơi dùng. */
  onUserAction(action: AppNavUserAction): void {
    // `hide()` đóng ngay tại chỗ. Chỉ đặt cờ thì popup đóng ở lượt vẽ sau và
    // kéo theo mọi lớp nổi nơi dùng vừa mở trong `(userAction)`.
    this.userDropdown()?.hide();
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

/** Tra cứu trong cây mục — tách khỏi component để đọc gọn. */
const AppNavTreeIds = {
  /** Id của mục và mọi con cháu. */
  subtree(item: AppNavItem): string[] {
    return [
      item.id,
      ...(item.children ?? [])
        .map((c) => AppNavTreeIds.subtree(c))
        .reduce((a, b) => a.concat(b), []),
    ];
  },

  /** Id mọi mục có con, mọi cấp. */
  parents(items: readonly AppNavItem[]): string[] {
    return items
      .filter((i) => !!i.children?.length)
      .map((i) => [i.id, ...AppNavTreeIds.parents(i.children!)])
      .reduce((a, b) => a.concat(b), []);
  },

  /** Danh sách anh em (cùng cấp, cùng cha) chứa mục `id`; rỗng nếu không thấy. */
  siblings(items: readonly AppNavItem[], id: string): readonly AppNavItem[] {
    if (items.some((i) => i.id === id)) return items;
    for (const item of items) {
      const found = AppNavTreeIds.siblings(item.children ?? [], id);
      if (found.length) return found;
    }
    return [];
  },
};
