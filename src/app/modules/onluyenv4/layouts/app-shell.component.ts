import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import {
  OlAlertDialog,
  OlAppNav,
  OlDropdown,
  OlIcon,
  OlInput,
  OlLoadingOverlay,
  OlProgressBarTop,
  type AppNavItem,
} from '@edmicro/olkit';
import { CurrentUserService } from '../common/services/current-user.service';
import { DialogService } from '../common/services/dialog.service';
import { StreakService } from '../common/services/streak.service';
import { StreakMenuComponent } from './streak-menu/streak-menu.component';
import { LoadingService } from '../common/services/loading.service';
import { NotifyService } from '../common/services/notify.service';
import { NOTIFICATIONS } from '../data/dashboard/notifications.data';
import type { NotificationItem } from '../data/api.types';

/**
 * Khung ứng dụng — menu trái · thanh trên · vùng nội dung · navbar đáy.
 *
 * Mọi màn nghiệp vụ nằm trong `<router-outlet />` ở giữa. Khung không biết gì
 * về từng màn: nó chỉ lo điều hướng, trạng thái tải, hộp xác nhận.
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
  selector: 'app-app-shell',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    RouterOutlet,
    OlAppNav,
    OlIcon,
    OlInput,
    OlDropdown,
    OlProgressBarTop,
    OlLoadingOverlay,
    OlAlertDialog,
    StreakMenuComponent,
  ],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShellComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);

  private readonly currentUser = inject(CurrentUserService);
  private readonly dialog = inject(DialogService);
  private readonly notify = inject(NotifyService);
  readonly loading = inject(LoadingService);

  /**
   * Chuỗi ngày học — ở `core/` chứ không `features/dashboard/`.
   *
   * Nó hiện ở HEADER nên đi theo người dùng suốt phiên, mọi màn đều thấy.
   * Khung gọi vào `features/` là ngược tầng; xem chú thích trong chính service.
   */
  private readonly streakService = inject(StreakService);

  protected readonly streakCount = this.streakService.streakCount;
  protected readonly streakDays = this.streakService.days;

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

  // ── Người dùng và menu ─────────────────────────────────────────────

  readonly config = this.currentUser.config;
  readonly roleLabel = this.currentUser.roleLabel;
  readonly userInitials = this.currentUser.initials;

  /**
   * Đường dẫn hiện tại, để tô sáng mục menu và dựng tiêu đề trang.
   *
   * `startWith` lấy đường dẫn ngay lúc dựng: `NavigationEnd` chỉ phát khi
   * CHUYỂN trang, nên vào thẳng một địa chỉ thì không có sự kiện nào và tiêu
   * đề sẽ rỗng cho tới lần điều hướng đầu tiên.
   */
  private readonly currentUrl = signal<string>(this.router.url);

  /** Id mục menu đang mở — suy từ đường dẫn, không giữ trạng thái riêng. */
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

  // ── Navbar đáy trên di động ────────────────────────────────────────

  /**
   * Số chức năng hiện thẳng trên navbar đáy.
   *
   * Bốn, vì ô thứ năm là nút Menu. Trên màn 375px, 5 ô cho mỗi ô 75px — vừa đủ
   * icon 24px và một dòng nhãn 10px không xuống dòng. Sáu ô thì mỗi ô 62px và
   * nhãn bắt đầu bị cắt.
   */
  private static readonly PRIMARY_COUNT = 4;

  private readonly mainItems = computed(
    () => this.config().groups.find((group) => group.section === 'main')?.items ?? [],
  );

  /**
   * Bốn mục lên navbar đáy — lấy thẳng từ đầu nhóm chính.
   *
   * Không khai cờ riêng trong dữ liệu: đổi quyền là đổi luôn bốn mục, không
   * phải sửa cả ba bộ menu cho khớp.
   */
  readonly primaryItems = computed(() =>
    this.mainItems().slice(0, AppShellComponent.PRIMARY_COUNT),
  );

  /**
   * Phần còn lại, vào tấm menu.
   *
   * Gồm cả nhóm phụ chứ không chỉ phần đuôi nhóm chính — dưới `md` không còn
   * thanh bên nào chứa chúng, bỏ sót là chúng biến mất khỏi giao diện.
   */
  readonly overflowItems = computed(() => [
    ...this.mainItems().slice(AppShellComponent.PRIMARY_COUNT),
    ...this.config()
      .groups.filter((group) => group.section !== 'main')
      .flatMap((group) => group.items),
  ]);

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
   */
  readonly columnOffset = computed(() =>
    this.isNarrow() ? '0px' : 'calc(var(--sidebar-width) + 3rem)',
  );

  // ── Thông báo ──────────────────────────────────────────────────────

  /**
   * Thông báo trong thanh trên.
   *
   * Đọc thẳng từ tầng dữ liệu, chưa qua service vì chưa có endpoint đánh dấu
   * đã đọc — xem đề nghị số 2 trong `../docs/api-contract.md`. Khi backend bổ
   * sung, phần này chuyển thành một service như các màn khác.
   */
  readonly notifications = signal<ReadonlyArray<NotificationItem>>(NOTIFICATIONS);

  readonly unreadCount = computed(() => this.notifications().filter((n) => !n.isRead).length);

  // ── Hộp xác nhận dùng chung ────────────────────────────────────────

  readonly confirmDialog = this.dialog.current;

  readonly darkMode = signal<boolean>(
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark'),
  );

  /**
   * ID nội dung người dùng gõ ở thanh trên.
   *
   * `signal` chứ không `FormControl`: ô này chỉ có một giá trị, không cần
   * validator, không nằm trong biểu mẫu nào lớn hơn.
   */
  readonly contentId = signal<string>('');

  /**
   * Mở bài học theo ID.
   *
   * Chặn `submit` mặc định để trình duyệt không tải lại trang. ID rỗng thì
   * không làm gì — bấm Enter trên ô trống mà nhảy trang là hành vi lạ.
   *
   * CÒN NỢ: backend chưa có endpoint tra ID ra bài học. Tạm điều hướng sang
   * màn học liệu; khi có API thì tra trước rồi mới đi.
   */
  openContentById(event: Event): void {
    event.preventDefault();
    const id = this.contentId().trim();
    if (!id) return;
    void this.router.navigateByUrl(`/onluyenv4/hoc-lieu-so`);
  }

  constructor() {
    // Nạp MỘT LẦN cho cả phiên — service tự chặn gọi lại.
    this.streakService.load();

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
        // Chuyển trang thì đóng tấm menu: người dùng vừa chọn xong, để nó mở
        // là che mất chính màn họ vừa mở.
        this.menuOpen.set(false);
      });
  }

  /** Bấm một mục menu. Điều hướng do `routerLink` lo, đây chỉ đóng tấm menu. */
  onItemClick(_item: AppNavItem): void {
    this.menuOpen.set(false);
  }

  markRead(id: string): void {
    this.notifications.update((list) =>
      list.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
    );
  }

  markAllRead(): void {
    this.notifications.update((list) => list.map((item) => ({ ...item, isRead: true })));
  }

  /** Người dùng bấm xác nhận trong hộp thoại dùng chung. */
  onConfirmAccept(): void {
    this.dialog.accept();
  }

  /** Người dùng huỷ, bấm ra ngoài, hoặc nhấn Esc. */
  onConfirmDismiss(): void {
    this.dialog.dismiss();
  }

  async onLogout(): Promise<void> {
    this.menuOpen.set(false);

    const confirmed = await this.dialog.confirm({
      heading: 'Đăng xuất?',
      description: 'Bạn sẽ cần đăng nhập lại để tiếp tục học.',
      confirmText: 'Đăng xuất',
      tone: 'warning',
    });
    if (!confirmed) return;

    this.notify.info('Bản mẫu chưa nối xác thực nên chưa đăng xuất thật.');
  }

  toggleDark(): void {
    const next = !this.darkMode();
    this.darkMode.set(next);
    document.documentElement.classList.toggle('dark', next);
  }
}
