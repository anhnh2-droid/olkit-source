import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  OL_APP_NAV_TEMPLATES,
  OlAppNav,
  OlAvatar,
  OlDropdownItem,
  OlIcon,
  OlSegmented,
  type AppNavConfig,
  type AppNavItem,
  type AppNavUserAction,
  type SegmentedOption,
} from '@edmicro/olkit';
import { AuthService } from '../../../../core/services/auth.service';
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
 *   tooltip khi thu gọn, mục đang chọn            → `ol-app-nav` (thư viện)
 *   bộ chọn vai Quản trị / Giảng dạy (`ROLE_MAP`)  → template `olAppNavHeader`
 *   ô "Niên khoá" của Quản trị trường             → template `olAppNavFooter`
 *   khối tài khoản (Hồ sơ · Đổi niên khoá · Đăng xuất) → template `olAppNavUserMenu`
 *   menu theo vai (`features/*.ts`)               → `shared/models/menu-*.ts`
 *   `role.directive.ts` (ẩn mục theo quyền)        → bỏ: menu đã lọc theo vai từ dữ liệu
 *
 * Mobile: `ol-app-nav layout="auto"` tự vẽ thanh đáy + khay; ba template trên
 * hiện cả trong khay.
 */
@Component({
  selector: 'app-sidebar-nav',
  standalone: true,
  imports: [OlAppNav, OL_APP_NAV_TEMPLATES, OlAvatar, OlDropdownItem, OlIcon, OlSegmented],
  templateUrl: './sidebar-nav.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarNav {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly config = input.required<AppNavConfig>();
  readonly activeId = input<string>('');
  /** Thu gọn — khung (`sidebars`) quyết, kể cả trạng thái "rê chuột xem tạm". */
  readonly collapsed = input<boolean>(false);
  readonly menuOpen = model<boolean>(false);

  /** `ol-app-nav` muốn đổi thu gọn (bấm mục cha khi thu gọn → mở rộng). */
  readonly collapsedChange = output<boolean>();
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
    void this.router.navigateByUrl('/onluyenv4');
  }

  // ── Ô niên khoá (code-demo `semester-container`, chỉ không gian Quản trị) ──

  readonly showSchoolYear = computed(() => this.auth.role() === 'school-admin');

  /** Năm học bắt đầu tháng 8: tháng 10/2026 → "2026 - 2027"; tháng 3/2026 → "2025 - 2026". */
  readonly schoolYear = computed(() => {
    const now = new Date();
    const start = now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1;
    return `${start} - ${start + 1}`;
  });

  // ── Xem thử với vai (bản mẫu chưa có đăng nhập thật) ────────────────

  readonly roles = ALL_ROLES;
  readonly roleLabels = ROLE_LABELS;
  readonly accountType = this.auth.accountType;

  switchRole(role: UserRole, close: () => void): void {
    close();
    this.menuOpen.set(false);
    if (role === this.accountType()) return;
    this.auth.setRole(role);
    void this.router.navigateByUrl('/onluyenv4');
  }
}
