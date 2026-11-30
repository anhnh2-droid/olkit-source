import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { OlAlertDialog } from '@edmicro/olkit/alert-dialog';
import { type AppNavItem, type AppNavUserAction, type AppNavConfig } from '@edmicro/olkit/app-nav';
import { OlPattern } from '@edmicro/olkit/pattern';
import { OlProgressBarTop, OlLoadingOverlay } from '@edmicro/olkit/progress';
import { AuthService } from '../../core/services/auth.service';
import { ColorSchemeService } from '../../core/services/color-scheme.service';
import { DialogService } from '../../core/services/dialog.service';
import { LoadingService } from '../../core/services/loading.service';
import { NotifyService } from '../../core/services/notify.service';
import { AccountPasswordModal } from './account-password-modal/account-password-modal';
import { ChangelogModal } from './changelog-modal/changelog-modal';
import { PatternPicker } from './pattern-picker/pattern-picker';
import { Headerbar } from './headerbar/headerbar';
import { SchoolYearModal } from './school-year-modal/school-year-modal';
import { NAV_MENUS, USER_ACTIONS } from './sidebars/menus/nav-menus';
import { Sidebars } from './sidebars/sidebars';
import type { HeaderConfig, HeaderCrumb } from '../../shared/models/header.types';
import { menuTrail } from '../../shared/utils/menu-trail';
import { HeaderSlotStore } from '../../core/services/header-slot.store';
import { HomePatternStore } from '../../core/services/home-pattern.store';

/**
 * Khung ứng dụng — menu trái · thanh trên · vùng nội dung · navbar đáy.
 *
 * Mọi màn nghiệp vụ nằm trong `<router-outlet />` ở giữa. Khung không biết gì
 * về từng màn: nó chỉ lo điều hướng, trạng thái tải, hộp xác nhận.
 *
 * ## Chia phần (mỗi phần một thư mục con trong `main-layout/`)
 *
 * - `sidebar/` — menu trái + nút thu gọn (từ `md`)
 * - `headerbar/` — thanh trên: tiêu đề, ô ID, chuỗi ngày học, thông báo, sáng/tối
 * - dưới `md`: thanh đáy + khay menu do chính `ol-app-nav` vẽ (`layout="auto"` ở `sidebar/`)
 *
 * File này giữ trạng thái DÙNG CHUNG giữa các phần: thu gọn menu, bề ngang
 * màn, mục đang mở (suy từ URL), tấm menu mobile mở hay đóng. Phần con nhận
 * qua `input()` / `model()`, không tự giữ bản sao.
 *
 * ## Vì sao `--sidebar-width` là biến CSS
 *
 * Thanh trên và vùng nội dung phải dịch theo bề rộng menu khi thu gọn. Làm
 * bằng lớp Tailwind thì cần hai nhánh `ml-[270px]` / `ml-[70px]` ở MỌI phần tử
 * liên quan, và hiệu ứng trượt không mượt vì lớp đổi đột ngột. Một biến CSS
 * trên phần tử gốc: đổi một chỗ, cả khung trượt cùng nhịp 200ms với menu.
 *
 * ## Ba thứ đặt ở đây vì chỉ được có MỘT trong cả ứng dụng
 *
 * - `<ol-progress-bar-top />` — thanh tải ở đỉnh, tự chạy theo điều hướng
 * - `<ol-loading-overlay>` — lớp phủ chặn thao tác, gọi qua `LoadingService`
 * - `<ol-alert-dialog>` — hộp xác nhận, gọi qua `DialogService.confirm()`
 *
 * Đặt ở từng màn thì mỗi màn một bản, và hai hộp chồng nhau khi chuyển trang.
 */
@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    OlProgressBarTop,
    OlLoadingOverlay,
    OlAlertDialog,
    Sidebars,
    Headerbar,
    AccountPasswordModal,
    SchoolYearModal,
    ChangelogModal,
    PatternPicker,
    OlPattern,
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayout {
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);

  private readonly currentUser = inject(AuthService);
  private readonly dialog = inject(DialogService);
  private readonly notify = inject(NotifyService);
  readonly loading = inject(LoadingService);

  /**
   * Áp chế độ màu đã lưu NGAY khi vào khu app — không đợi người dùng mở menu
   * tài khoản (nơi đặt bộ chọn).
   */
  private readonly colorScheme = inject(ColorSchemeService);

  readonly collapsed = signal<boolean>(false);

  /**
   * Dưới 768px menu TỰ thu gọn.
   *
   * Đo ở 500×812 trước khi có xử lý này: menu vẫn 270px nên nội dung chỉ còn
   * 198px, trang có cuộn ngang và 5 phần tử tràn khỏi mép phải.
   *
   * Dùng `matchMedia` chứ không `window.resize`: nó chỉ phát khi VƯỢT ngưỡng,
   * không phát mỗi pixel kéo chuột.
   *
   * Phòng `typeof window` vì mã này có thể chạy ngoài trình duyệt (kết xuất
   * phía máy chủ, môi trường kiểm thử) — ở đó `window` không tồn tại và
   * component sẽ đổ ngay lúc khởi tạo.
   */
  private readonly narrowScreen =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(max-width: 767px)')
      : null;

  /**
   * Màn hẹp hay không, dưới dạng signal.
   *
   * `MediaQueryList` không phải signal nên đọc thẳng `matches` trong
   * `computed()` sẽ KHÔNG phản ứng khi bề ngang đổi. Phải gương ra signal và
   * cập nhật trong trình nghe `change`.
   */
  private readonly isNarrow = signal<boolean>(this.narrowScreen?.matches ?? false);

  /** Tấm menu mobile đang mở hay không. */
  readonly menuOpen = signal<boolean>(false);

  /** Popup Đổi mật khẩu / Đổi niên khoá — mở từ menu tài khoản. */
  readonly passwordOpen = signal<boolean>(false);
  readonly schoolYearOpen = signal<boolean>(false);
  /** Popup "Có gì mới" — nhật ký thay đổi app. */
  readonly changelogOpen = signal<boolean>(false);

  // ── Người dùng và menu ─────────────────────────────────────────────

  /**
   * Cấu hình `ol-app-nav`: menu của vai (`sidebars/menus/`) + thẻ tài khoản
   * (người dùng từ `AuthService`, menu tài khoản riêng của vai nếu có).
   */
  readonly config = computed<AppNavConfig>(() => {
    const role = this.currentUser.role();
    return {
      ...NAV_MENUS[role],
      user: { ...this.currentUser.user(), actions: USER_ACTIONS[role] },
    };
  });

  /**
   * Đường dẫn hiện tại, để tô sáng mục menu và dựng tiêu đề trang.
   *
   * `startWith` lấy đường dẫn ngay lúc dựng: `NavigationEnd` chỉ phát khi
   * CHUYỂN trang, nên vào thẳng một địa chỉ thì không có sự kiện nào và tiêu
   * đề sẽ rỗng cho tới lần điều hướng đầu tiên.
   */
  private readonly currentUrl = signal<string>(this.router.url);

  /**
   * Header của màn đang mở — gộp `data.header` của các route đang khớp, từ
   * ngoài vào trong (route con ghi đè route cha). `variant: 'none'` thì không
   * vẽ thanh trên. Xem `shared/models/header.types.ts`.
   */
  readonly headerConfig = signal<HeaderConfig>({});

  /** Màn thi: ẩn menu trái + navbar đáy, trang tự vẽ header/footer. */
  readonly isExamChrome = computed(() => this.headerConfig().chrome === 'exam');

  /** `data.title` của route sâu nhất (trang chờ, tab con…) — một mục đường dẫn. */
  private readonly routeTitle = signal<string>('');
  private readonly headerSlot = inject(HeaderSlotStore);

  /**
   * Đường dẫn trên header: Trang chủ › mục menu (cha › con, khớp URL) ›
   * `data.title` của route nếu khác mục cuối › mục cuối do màn khai
   * (`HeaderSlotStore.setCrumb`, ví dụ tên học sinh). Trang chủ: rỗng —
   * header giữ dòng vai.
   */
  readonly breadcrumbs = computed<HeaderCrumb[]>(() => {
    if (this.showPattern()) return [];
    const title = this.routeTitle();
    // Route khai `header.hideBreadcrumbs`: chỉ còn 1 mục (tiêu đề) nên
    // `ol-app-header` tự ẩn dòng breadcrumb (`showBreadcrumbs` cần ≥ 2 mục).
    if (this.headerConfig().hideBreadcrumbs) {
      return title ? [{ label: title }] : [{ label: 'Trang chủ', link: '/onluyenv4' }];
    }
    const crumbs: HeaderCrumb[] = [{ label: 'Trang chủ', link: '/onluyenv4' }];
    for (const item of menuTrail(this.config().groups, this.currentUrl())) {
      if (item.route === '/onluyenv4') continue;
      crumbs.push({ label: item.label, link: item.route });
    }
    if (title && title !== crumbs[crumbs.length - 1].label) crumbs.push({ label: title });
    const tail = this.headerSlot.crumb()?.();
    if (tail) crumbs.push({ label: tail });
    return crumbs;
  });

  private readHeaderConfig(): HeaderConfig {
    let config: HeaderConfig = {};
    let route: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
    while (route) {
      const own = route.routeConfig?.data?.['header'] as HeaderConfig | undefined;
      if (own) config = { ...config, ...own };
      route = route.firstChild;
    }
    return config;
  }

  /** `data.title` khai ở route SÂU nhất có title (dữ liệu route con kế thừa cha). */
  private readRouteTitle(): string {
    let title = '';
    let route: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
    while (route) {
      const own = route.routeConfig?.data?.['title'];
      if (typeof own === 'string') title = own;
      route = route.firstChild;
    }
    return title;
  }

  /** Id mục menu đang mở — suy từ đường dẫn, không giữ trạng thái riêng. */
  /**
   * Hoạ tiết nền chỉ ở Trang chủ (`/onluyenv4` và trang chủ theo vai
   * `/onluyenv4/home-<vai>s`); mọi trang khác nền mặc định — người dùng yêu
   * cầu 2026-10-02. So theo đường dẫn chứ không import route của `features/`
   * (khung không phụ thuộc màn).
   */
  /** Hoạ tiết trang chủ đang thử (bộ chọn tạm `app-pattern-picker`). */
  readonly homePattern = inject(HomePatternStore).setting;
  /** Kiểu kit đang chọn (`null` = hoạ tiết cũ — môn học, vẽ bằng CSS). */
  readonly kitPattern = computed(() => {
    const type = this.homePattern().type;
    return this.showPattern() && type !== 'subjects' ? type : null;
  });
  /** Lớp CSS hoạ tiết cũ — chỉ khi trang chủ VÀ đang chọn `subjects`. */
  readonly showSubjectsPattern = computed(
    () => this.showPattern() && this.homePattern().type === 'subjects',
  );

  readonly showPattern = computed(() =>
    /^\/onluyenv4(\/home-[a-z]+)?\/?$/.test(this.currentUrl().split(/[?#]/)[0]),
  );

  readonly activeId = computed(() => {
    const url = this.currentUrl().split('?')[0];
    const items = this.config().groups.flatMap((group) => group.items);

    // Khớp đường dẫn DÀI NHẤT trước: `/onluyenv4` là tiền tố của mọi mục, nên
    // so theo thứ tự khai báo sẽ luôn khớp nhầm vào "Trang chủ".
    const matched = items
      .filter((item) => item.route && (url === item.route || url.startsWith(`${item.route}/`)))
      .sort((a, b) => (b.route?.length ?? 0) - (a.route?.length ?? 0))[0];

    return matched?.id ?? '';
  });

  /** Nhãn mục đang mở, làm tiêu đề trang. */
  readonly activeLabel = computed(() => {
    const id = this.activeId();
    const items = this.config().groups.flatMap((group) => group.items);
    return items.find((item) => item.id === id)?.label ?? 'Trang chủ';
  });

  // ── Kích thước khung ───────────────────────────────────────────────

  /** Bề rộng menu — thanh trên và nội dung dịch theo giá trị này. */
  readonly navWidth = computed(() => (this.collapsed() ? '70px' : '270px'));

  /**
   * Lề trái của cột phải.
   *
   * Desktop: bề rộng menu + 3rem (16px lề menu + 32px chỗ nút thu gọn).
   *
   * Mobile: **0**. Menu trái ẩn hẳn dưới `md`, nên chừa lề cho nó là cắt mất
   * bề ngang không vì lý do gì — ở 375px cột chỉ còn 241px, mất thêm 118px nữa
   * là không còn gì để hiện.
   *
   * Màn thi: **0** cả desktop — menu trái đã ẩn, không còn gì để chừa lề.
   */
  readonly columnOffset = computed(() =>
    this.isExamChrome() || this.isNarrow() ? '0px' : 'calc(var(--sidebar-width) + 3rem)',
  );

  // ── Hộp xác nhận dùng chung ────────────────────────────────────────

  readonly confirmDialog = this.dialog.current;

  constructor() {
    if (this.narrowScreen) {
      if (this.narrowScreen.matches) this.collapsed.set(true);

      const onChange = (event: MediaQueryListEvent) => {
        this.collapsed.set(event.matches);
        this.isNarrow.set(event.matches);
        // Sang desktop thì tấm menu mobile không còn chỗ hiện (`md:hidden`) —
        // để `menuOpen` kẹt `true` là lớp phủ vẫn tính toán và `aria-expanded`
        // nói dối, dù mắt không thấy gì.
        if (!event.matches) this.menuOpen.set(false);
      };

      this.narrowScreen.addEventListener('change', onChange);
      this.destroyRef.onDestroy(() => this.narrowScreen?.removeEventListener('change', onChange));
    }

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        map((event) => event.urlAfterRedirects),
        startWith(this.router.url),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((url) => {
        this.currentUrl.set(url);
        this.headerConfig.set(this.readHeaderConfig());
        this.routeTitle.set(this.readRouteTitle());
        // Chuyển trang thì đóng tấm menu: người dùng vừa chọn xong, để nó mở
        // là che mất chính màn họ vừa mở. Trừ khi lệnh điều hướng xin giữ
        // (`info.keepMenuOpen` — đổi tab Quản trị / Giảng dạy ngay trong khay).
        const info = this.router.lastSuccessfulNavigation()?.extras.info as
          { keepMenuOpen?: boolean } | undefined;
        if (!info?.keepMenuOpen) this.menuOpen.set(false);
      });
  }

  /** Bấm một mục menu. Điều hướng do `routerLink` lo, đây chỉ đóng tấm menu. */
  onItemClick(_item: AppNavItem): void {
    this.menuOpen.set(false);
  }

  /**
   * Menu tài khoản (popup desktop / khay mobile) — `APP_NAV_DEFAULT_USER_ACTIONS`.
   *
   * Chưa nối xác thực: Trang cá nhân và Đổi mật khẩu sang trang chờ
   * (`profile`, `change-password` trong `onluyenv4.routes.ts`); Đăng xuất hỏi
   * xác nhận rồi báo bản mẫu — giữ đúng hành vi nút Đăng xuất của khay cũ.
   */
  async onUserAction(action: AppNavUserAction): Promise<void> {
    this.menuOpen.set(false);
    switch (action.id) {
      case 'profile':
        await this.router.navigateByUrl('/onluyenv4/profile');
        return;
      // Hai việc nhỏ mở POPUP tại chỗ, không rời trang đang xem (người dùng
      // yêu cầu 2026-10-06; bản trước chuyển sang trang chờ riêng).
      case 'change-password':
        this.passwordOpen.set(true);
        return;
      case 'change-school-year':
        this.schoolYearOpen.set(true);
        return;
      case 'changelog':
        this.changelogOpen.set(true);
        return;
      case 'logout': {
        const confirmed = await this.dialog.confirm({
          heading: 'Đăng xuất?',
          description: 'Bạn sẽ cần đăng nhập lại để tiếp tục học.',
          confirmText: 'Đăng xuất',
          tone: 'warning',
        });
        if (confirmed) this.notify.info('Bản mẫu chưa nối xác thực nên chưa đăng xuất thật.');
        return;
      }
    }
  }

  /** Người dùng bấm xác nhận trong hộp thoại dùng chung. */
  onConfirmAccept(): void {
    this.dialog.accept();
  }

  /** Người dùng huỷ, bấm ra ngoài, hoặc nhấn Esc. */
  onConfirmDismiss(): void {
    this.dialog.dismiss();
  }
}
