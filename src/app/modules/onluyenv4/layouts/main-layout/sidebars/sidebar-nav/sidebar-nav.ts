import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import {
  OlAppNav,
  OL_APP_NAV_TEMPLATES,
  type AppNavConfig,
  type AppNavItem,
  type AppNavUserAction,
} from '@edmicro/olkit/app-nav';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlButton } from '@edmicro/olkit/button';
import { OlButtonGroup } from '@edmicro/olkit/button-group';
import { OlDropdown, OlDropdownItem } from '@edmicro/olkit/dropdown';
import { OlSegmented, type SegmentedOption } from '@edmicro/olkit/forms-segmented';
import { OlIcon } from '@edmicro/olkit-icons';
import { AuthService } from '../../../../core/services/auth.service';
import { SchoolYearStore } from '../../../../core/services/school-year.store';
import { ColorSchemeService } from '../../../../core/services/color-scheme.service';
import { APP_VERSION } from '../../../../shared/models/app-version';
import { COLOR_SCHEME_LABELS, type ColorSchemeMode } from '../../../../shared/models/color-scheme';
import {
  ALL_ROLES,
  ROLE_LABELS,
  WORKSPACE_LABELS,
  type UserRole,
  type Workspace,
} from '../../../../shared/models/user-role';

/**
 * Ruột menu — `SidebarNavComponent` của code-demo (loop-web), dựng bằng
 * `ol-app-nav` + ng-template thay cho ~1.700 dòng html/scss tự vẽ.
 *
 * Phần code-demo tự vẽ → ở đây:
 *
 *   danh sách mục, nhóm có tiêu đề, menu con 3 cấp,
 *   tooltip / menu con nổi khi thu gọn, mục đang chọn → `ol-app-nav` (thư viện)
 *   bộ chọn vai Quản trị / Giảng dạy (`ROLE_MAP`)  → template `olAppNavHeader`
 *   ô "Niên khoá" của Quản trị trường             → template `olAppNavHeader` (đầu menu)
 *   khối tài khoản (Hồ sơ · Đổi niên khoá · Đăng xuất) → template `olAppNavUserMenu`
 *   (+ bộ chọn giao diện Sáng / Tối / Hệ thống)
 *   menu theo vai (`features/*.ts`)               → `../menus/menu-*.ts`
 *   `role.directive.ts` (ẩn mục theo quyền)        → bỏ: menu đã lọc theo vai từ dữ liệu
 *
 * Mobile: `ol-app-nav layout="auto"` tự vẽ thanh đáy + khay; ba template trên
 * hiện cả trong khay.
 */
@Component({
  selector: 'app-sidebar-nav',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    OlAppNav,
    OL_APP_NAV_TEMPLATES,
    OlAvatar,
    OlButton,
    OlButtonGroup,
    OlDropdown,
    OlDropdownItem,
    OlIcon,
    OlSegmented,
  ],
  templateUrl: './sidebar-nav.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarNav {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly colorScheme = inject(ColorSchemeService);

  readonly config = input.required<AppNavConfig>();
  readonly activeId = input<string>('');
  /** Thu gọn — khung (`sidebars`) quyết. */
  readonly collapsed = input<boolean>(false);
  readonly menuOpen = model<boolean>(false);

  readonly itemClick = output<AppNavItem>();
  readonly userAction = output<AppNavUserAction>();

  // ── Bộ chọn không gian (code-demo `listRole` / `selectRole`) ─────────

  /** Chỉ hiện khi tài khoản có từ hai không gian. */
  readonly workspaceOptions = computed<SegmentedOption[]>(() =>
    this.auth.workspaces().map((w) => ({ label: WORKSPACE_LABELS[w], value: w })),
  );
  readonly workspace = this.auth.workspace;

  selectWorkspace(value: string | number | null): void {
    if (value !== 'MANAGING' && value !== 'TEACHING') return;
    if (value === this.workspace()) return;
    this.auth.setWorkspace(value as Workspace);
    // Về trang chủ của không gian mới (trang đang xem có thể không có ở không
    // gian kia). Khung đóng khay mobile mỗi lần chuyển trang — nhưng ở đây
    // người dùng đang đứng TRONG khay để xem menu mới, nên báo khung GIỮ khay
    // (`info.keepMenuOpen`, đọc ở `MainLayout`; người dùng 2026-10-06: "ấn tab
    // tự ẩn menu là sai"). Mở lại sau khi chuyển KHÔNG được: `menuOpen` đi qua
    // ba tầng, lúc lời hứa xong tầng này còn giữ `true` cũ nên set(true) im lặng.
    void this.router.navigateByUrl('/onluyenv4', { info: { keepMenuOpen: true } });
  }

  // ── Ô niên khoá (code-demo `semester-container`, chỉ không gian Quản trị — đầu menu) ──

  readonly showSchoolYear = computed(() => this.auth.role() === 'school-admin');

  /** Niên khoá đang chọn — đổi ở popup "Đổi niên khoá" (`SchoolYearStore`). */
  readonly schoolYear = inject(SchoolYearStore).label;

  // ── Có gì mới (nhật ký thay đổi) ────────────────────────────────────

  /** Phiên bản app — hiện cạnh "Có gì mới". */
  readonly appVersion = APP_VERSION;
  /** Mục giả để phát qua `select()` — `MainLayout.onUserAction` mở popup. */
  readonly changelogAction: AppNavUserAction = {
    id: 'changelog',
    label: 'Có gì mới',
    icon: 'solar:notes-linear',
  };

  // ── Giao diện Sáng / Tối / Hệ thống ─────────────────────────────────

  readonly colorSchemeMode = this.colorScheme.mode;
  /** Nhóm nút chỉ icon — nhãn làm tên đọc + tooltip. */
  readonly colorSchemeOptions = (
    [
      ['light', 'solar:sun-2-linear'],
      ['dark', 'solar:moon-linear'],
      ['system', 'solar:monitor-linear'],
    ] as const
  ).map(([value, icon]) => ({ value, icon, label: COLOR_SCHEME_LABELS[value] }));

  selectColorScheme(value: ColorSchemeMode | string | number | null): void {
    if (value === 'light' || value === 'dark' || value === 'system') {
      this.colorScheme.setMode(value as ColorSchemeMode);
    }
  }

  // ── Xem thử với vai (bản mẫu chưa có đăng nhập thật) ────────────────

  readonly roles = ALL_ROLES;
  readonly roleLabels = ROLE_LABELS;
  readonly accountType = this.auth.accountType;

  /**
   * Menu con "Xem thử với vai". Popup: nổi sang phải, giữ mở khi chuột băng
   * từ dòng sang panel (panel `ol-dropdown` treo ra `body`, rời dòng là rời
   * vùng nghe — cùng cách `ol-app-nav` làm menu nổi khi thu gọn). Khay mobile:
   * xổ xuống tại chỗ.
   */
  readonly rolesOpen = signal<boolean>(false);
  private rolesCloseTimer: ReturnType<typeof setTimeout> | null = null;

  openRoles(): void {
    this.cancelCloseRoles();
    this.rolesOpen.set(true);
  }

  cancelCloseRoles(): void {
    if (this.rolesCloseTimer) clearTimeout(this.rolesCloseTimer);
    this.rolesCloseTimer = null;
  }

  scheduleCloseRoles(): void {
    this.cancelCloseRoles();
    this.rolesCloseTimer = setTimeout(() => {
      this.rolesCloseTimer = null;
      this.rolesOpen.set(false);
    }, 150);
  }

  onRolesOpenChange(open: boolean): void {
    this.cancelCloseRoles();
    this.rolesOpen.set(open);
  }

  switchRole(role: UserRole, close: () => void): void {
    this.cancelCloseRoles();
    this.rolesOpen.set(false);
    close();
    this.menuOpen.set(false);
    if (role === this.accountType()) return;
    this.auth.setRole(role);
    void this.router.navigateByUrl('/onluyenv4');
  }
}
