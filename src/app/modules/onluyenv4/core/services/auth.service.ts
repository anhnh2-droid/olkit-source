import { Injectable, computed, signal } from '@angular/core';
import { NAV_MENUS } from '../../shared/models/nav-menus';
import {
  ACCOUNT_WORKSPACES,
  ROLE_LABELS,
  UserRole,
  type Workspace,
} from '../../shared/models/user-role';

/**
 * Người dùng đang đăng nhập.
 *
 * ## Hiện tại: chưa có đăng nhập thật
 *
 * Quyền đặt bằng tay qua `setRole()` để xem trước sáu loại tài khoản. Khi nối
 * xác thực thật, quyền sẽ đọc từ JWT trong `localStorage`.
 *
 * Khi đó chỉ thân service này đổi. Component chỉ đọc `role()`, `config()`,
 * `displayName()` nên không phải sửa.
 *
 * ## Vì sao quyền nằm ở đây chứ không trong khung ứng dụng
 *
 * Bản trước giữ `role` là signal cục bộ của khung. Nhưng quyền quyết định cả
 * menu, cả nội dung từng màn, cả việc màn nào được vào — ba nơi ở ba tầng khác
 * nhau. Để trong khung thì màn nghiệp vụ không đọc được mà không truyền vòng
 * qua nhiều lớp.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  /** Loại tài khoản đang đăng nhập (6 loại — `UserRole`). */
  private readonly account = signal<UserRole>('student');

  /** Không gian đang chọn của tài khoản nhiều vai; `null` với tài khoản một vai. */
  private readonly currentWorkspace = signal<Workspace | null>(null);

  /** Loại tài khoản — khác `role()` khi Quản trị trường đang ở "Giảng dạy". */
  readonly accountType = this.account.asReadonly();
  readonly workspace = this.currentWorkspace.asReadonly();

  /** Các không gian tài khoản này có (rỗng nếu chỉ một vai). */
  readonly workspaces = computed<Workspace[]>(() =>
    ACCOUNT_WORKSPACES[this.account()] ? ['MANAGING', 'TEACHING'] : [],
  );

  /**
   * Vai dùng cho MENU, trang chủ và `roleGuard`: loại tài khoản, hoặc vai của
   * không gian đang chọn (Quản trị trường › Giảng dạy → `teacher`).
   */
  readonly role = computed<UserRole>(() => {
    const map = ACCOUNT_WORKSPACES[this.account()];
    const ws = this.currentWorkspace();
    return map && ws ? map[ws] : this.account();
  });

  /** Nhãn tiếng Việt của loại tài khoản, ví dụ `Học sinh`. */
  readonly roleLabel = computed(() => ROLE_LABELS[this.account()]);

  /** Cấu hình menu của vai hiện tại — nguồn cho `ol-app-nav`. */
  readonly config = computed(() => NAV_MENUS[this.role()]);

  /** Tên hiển thị. Lấy từ dữ liệu menu; sau này lấy từ JWT. */
  readonly displayName = computed(() => this.config().user?.name ?? '');

  /**
   * Chữ cái đầu cho ô tròn đại diện.
   *
   * Lấy **hai từ cuối**: tên người Việt đặt họ trước, "Nguyễn Nhật Linh" phải
   * ra "NL" chứ không "NN".
   */
  readonly initials = computed(() => {
    const name = this.displayName().trim();
    if (!name) return '';

    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(-2)
      .map((word) => word[0]?.toUpperCase() ?? '')
      .join('');
  });

  /** Mọi id mục menu quyền này được vào — dùng cho `roleGuard`. */
  readonly allowedIds = computed(
    () => new Set(this.config().groups.flatMap((group) => group.items.map((item) => item.id))),
  );

  /**
   * Đổi loại tài khoản. Tạm thời cho bản xem trước ("Xem thử với vai" trong
   * menu tài khoản); sau này đọc từ JWT. Tài khoản nhiều vai mở ở "Quản trị".
   */
  setRole(role: UserRole): void {
    this.account.set(role);
    this.currentWorkspace.set(ACCOUNT_WORKSPACES[role] ? 'MANAGING' : null);
  }

  /** Đổi không gian (bộ chọn Quản trị / Giảng dạy). Bỏ qua nếu tài khoản không có không gian đó. */
  setWorkspace(workspace: Workspace): void {
    if (this.workspaces().includes(workspace)) this.currentWorkspace.set(workspace);
  }
}
