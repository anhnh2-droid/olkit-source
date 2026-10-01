import { Injectable, computed, signal } from '@angular/core';
import { NAV_MENUS } from '../../layouts/nav-menus';
import { ROLE_LABELS, UserRole } from '../models/user-role';

/**
 * Người dùng đang đăng nhập.
 *
 * ## Hiện tại: chưa có đăng nhập thật
 *
 * Quyền đặt bằng tay qua `setRole()` để xem trước ba bản giao diện. Khi nối
 * xác thực thật, quyền sẽ đọc từ JWT trong `localStorage` — hợp đồng token xem
 * `../../docs/api-contract.md` mục 1.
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
export class CurrentUserService {
  private readonly currentRole = signal<UserRole>('student');

  readonly role = this.currentRole.asReadonly();

  /** Nhãn tiếng Việt của quyền, ví dụ `Học sinh`. */
  readonly roleLabel = computed(() => ROLE_LABELS[this.currentRole()]);

  /** Cấu hình menu của quyền hiện tại — nguồn cho `ol-app-nav`. */
  readonly config = computed(() => NAV_MENUS[this.currentRole()]);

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

  /** Đổi quyền. Tạm thời cho bản xem trước; sau này bỏ khi có đăng nhập thật. */
  setRole(role: UserRole): void {
    this.currentRole.set(role);
  }
}
