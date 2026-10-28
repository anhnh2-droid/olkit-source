import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { DatePipe, Location, NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import { OlAppHeader, OL_APP_HEADER_TEMPLATES } from '@edmicro/olkit/app-header'
import { OlDropdown, OlDropdownItem } from '@edmicro/olkit/dropdown';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { solar_bell_bold_duotone, solar_fire_bold_duotone } from '@edmicro/olkit-icons/solar';
import { AuthService } from '../../../core/services/auth.service';
import { HeaderSlotStore } from '../../../core/services/header-slot.store';
import { StreakService } from '../../../core/services/streak.service';
import { NOTIFICATIONS } from '../../../core/data/layout-data';
import {
  HEADER_STREAK_ROLES,
  type HeaderBack,
  type HeaderConfig,
  type HeaderCrumb,
} from '../../../shared/models/header.types';
import type { NotificationItem } from '../../../shared/models/layout.types';
import { StreakMenu } from './streak-menu/streak-menu';

/**
 * Thanh trên — dựng trên `ol-app-header` (kit): [←] tiêu đề · ô truy cập theo
 * ID (giữa hàng, co theo chỗ; dưới 1280px là nút kính lúp) · khe nút của màn ·
 * chip chuỗi ngày (chỉ học sinh) · thông báo.
 *
 * Header theo từng màn (`HeaderConfig` ở route `data.header`, gộp ở
 * `MainLayout`):
 *   full    như trên
 *   custom  khung giữ nguyên, ruột là `<ng-template appHeaderContent>` của màn
 *   none    `MainLayout` không vẽ thanh này
 * Nút ← : màn khai lúc chạy (`HeaderSlotStore.setBack`) thắng route
 * (`back` / `'history'`).
 */
@Component({
  selector: 'app-headerbar',
  standalone: true,
  imports: [
    DatePipe,
    NgTemplateOutlet,
    OlAppHeader,
    OL_APP_HEADER_TEMPLATES,
    OlIcon,
    OlDropdown,
    StreakMenu,
  ],
  templateUrl: './headerbar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ solar_bell_bold_duotone, solar_fire_bold_duotone })]
})
export class Headerbar {
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly currentUser = inject(AuthService);
  /** Khe do màn khai: nút riêng, ruột `custom`, nút ←. */
  protected readonly slot = inject(HeaderSlotStore);

  /**
   * Chuỗi ngày học — service ở `core/` chứ không trong `features/`.
   *
   * Nó hiện ở HEADER nên đi theo người dùng suốt phiên, mọi màn đều thấy.
   * Khung gọi vào `features/` là ngược tầng.
   */
  private readonly streakService = inject(StreakService);

  protected readonly streakCount = this.streakService.streakCount;
  protected readonly streakDays = this.streakService.days;

  /** Nhãn mục menu đang mở, làm tiêu đề trang. */
  readonly activeLabel = input<string>('Trang chủ');

  /**
   * Đường dẫn (khung dựng từ menu + route + màn). ≥ 2 mục thì thay dòng vai
   * phía trên tiêu đề, và TIÊU ĐỀ là mục cuối (trang đang xem).
   */
  readonly breadcrumbs = input<HeaderCrumb[]>([]);
  readonly title = computed(() => {
    const crumbs = this.breadcrumbs();
    return crumbs.length >= 2 ? crumbs[crumbs.length - 1].label : this.activeLabel();
  });

  /** Cấu hình header của màn đang mở (route `data.header`). */
  readonly config = input<HeaderConfig>({});

  readonly roleLabel = this.currentUser.roleLabel;
  readonly subtitle = computed(() => `${this.roleLabel()} · Ôn Luyện`);

  /** Chip chuỗi ngày — chỉ các vai trong `HEADER_STREAK_ROLES` (học sinh). */
  readonly showStreak = computed(() => HEADER_STREAK_ROLES.includes(this.currentUser.role()));

  readonly isCustom = computed(() => this.config().variant === 'custom');
  /** `custom` mặc định dính đỉnh cả desktop (luôn thấy đồng hồ khi cuộn). */
  readonly sticky = computed(() => this.config().sticky ?? this.isCustom());
  /** Ô truy cập theo ID — chỉ khi route khai `search: true` (trang chủ). */
  readonly showSearch = computed(() => this.config().search === true);

  /** Ruột `custom` — màn chưa đăng ký thì rơi về ruột `full`. */
  readonly customContent = computed(() => (this.isCustom() ? this.slot.content() : null));

  /** Nút ← : màn khai lúc chạy > route `back` > không có. */
  readonly back = computed<HeaderBack | null>(() => {
    const fromPage = this.slot.back();
    if (fromPage) return fromPage;
    const target = this.config().back;
    if (!target) return null;
    return { label: this.config().backLabel ?? '', onBack: () => this.goTo(target) };
  });

  goBack(): void {
    this.back()?.onBack();
  }

  /**
   * `'history'`: về trang trước — nhưng nếu đây là trang ĐẦU TIÊN mở (vào
   * thẳng bằng link) thì `Location.back()` thoát khỏi app, nên về trang chủ.
   */
  private goTo(target: string): void {
    if (target !== 'history') {
      void this.router.navigateByUrl(target);
      return;
    }
    const hasPrevious = !!this.router.lastSuccessfulNavigation()?.previousNavigation;
    if (hasPrevious) this.location.back();
    else void this.router.navigateByUrl('/onluyenv4');
  }

  // ── Thông báo ──────────────────────────────────────────────────────

  /**
   * Thông báo trong thanh trên.
   *
   * Dữ liệu mẫu từ `core/data/layout.json` (qua `core/data/layout-data.ts`).
   * Đánh dấu đã đọc chỉ đổi trong bộ nhớ — tải lại trang là về như cũ.
   */
  readonly notifications = signal<ReadonlyArray<NotificationItem>>(NOTIFICATIONS);

  readonly unreadCount = computed(() => this.notifications().filter((n) => !n.isRead).length);

  /** ID nội dung người dùng gõ ở ô truy cập (hai chiều với `ol-app-header`). */
  readonly contentId = signal<string>('');

  /**
   * Mở bài học theo ID — `ol-app-header` phát `(search)` khi bấm Enter, đã cắt
   * khoảng trắng và bỏ qua ô rỗng.
   *
   * CÒN NỢ: backend chưa có endpoint tra ID ra bài học. Tạm điều hướng sang
   * màn học liệu; khi có API thì tra trước rồi mới đi.
   */
  openContentById(id: string): void {
    if (!id.trim()) return;
    void this.router.navigateByUrl(`/onluyenv4/materials`);
  }

  markRead(id: string): void {
    this.notifications.update((list) =>
      list.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
    );
  }

  markAllRead(): void {
    this.notifications.update((list) => list.map((item) => ({ ...item, isRead: true })));
  }
}
