import { inject } from '@angular/core';
import type { CanMatchFn } from '@angular/router';
import { CurrentUserService } from '../common/services/current-user.service';
import type { UserRole } from '../common/models/user-role';

/**
 * Bật chặn quyền theo vai.
 *
 * TẮT cho tới khi có đăng nhập thật: hiện vai luôn là học sinh (không có chỗ
 * đổi vai trong app), bật lên là giáo viên không vào được `/reports`.
 */
export const ROLE_GUARD_ENABLED = false;

/** Guard kèm danh sách vai — spec đọc `roles` để đối chiếu menu ↔ route. */
export type RoleGuardFn = CanMatchFn & { readonly roles: readonly UserRole[] };

/** Vai `role` có thuộc danh sách `roles` không. Tách riêng để kiểm thử. */
export function isRoleAllowed(roles: readonly UserRole[], role: UserRole): boolean {
  return roles.includes(role);
}

/**
 * Chặn route theo vai — dùng ở `canMatch`, KHÔNG ở `canActivate`.
 *
 * `canMatch` trả `false` thì Router thử route kế tiếp cùng đường dẫn, nên
 * CÙNG một URL mở được màn khác nhau theo vai:
 *
 * ```ts
 * { path: '', canMatch: [roleGuard(['student'])], loadComponent: … home-student },
 * { path: '', canMatch: [roleGuard(['teacher'])], loadComponent: … home-teacher },
 * ```
 *
 * URL không vai nào khớp thì rơi xuống route `forbidden`.
 */
export function roleGuard(roles: readonly UserRole[]): RoleGuardFn {
  const guard: CanMatchFn = () =>
    !ROLE_GUARD_ENABLED || isRoleAllowed(roles, inject(CurrentUserService).role());
  return Object.assign(guard, { roles });
}
