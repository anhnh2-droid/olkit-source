import type { AppNavConfig } from '@edmicro/olkit';
import { ADMIN_MENU } from './menu-admin';
import { MANAGER_MENU } from './menu-manager';
import { SCHOOL_ADMIN_MENU } from './menu-school-admin';
import { PARENT_MENU, STUDENT_MENU } from './menu-student';
import { TEACHER_MENU } from './menu-teacher';
import type { UserRole } from './user-role';

/**
 * Menu sáu vai — DỮ LIỆU, không phải mã. Mỗi vai một tệp `menu-<vai>.ts`,
 * chuyển từ `code-demo/features/*.ts` (sidebar loop-web, 2026-10-06); tệp này
 * chỉ gom lại thành bảng tra theo vai.
 *
 * Đây là thứ nơi dùng thật sẽ thay: nạp từ API theo quyền tài khoản, hoặc
 * đọc từ tệp JSON. Component `ol-app-nav` không biết gì về các vai này.
 *
 * Icon dùng TÊN CÓ TIỀN TỐ BỘ (`lucide:crown`, `solar:home-2-bold-duotone`).
 * Tên trần chỉ tra được với 23 bí danh trong `aliasMap`; ngoài danh sách đó,
 * `crown` hay `lightbulb` đều là icon ma dù registry 13.062 khoá có chứa
 * chúng dưới dạng đủ tiền tố. Đo bằng `check:icons` trước khi ghi vào đây.
 */
// `UserRole`, `ROLE_LABELS` nằm ở `shared/models/user-role.ts` — dùng chung cho
// menu, `AuthService` và `core/guards/role.guard.ts`. Xuất lại để nơi cũ không vỡ.
export { ROLE_LABELS, type UserRole } from './user-role';

export const NAV_MENUS: Record<UserRole, AppNavConfig> = {
  student: STUDENT_MENU,
  parent: PARENT_MENU,
  teacher: TEACHER_MENU,
  manager: MANAGER_MENU,
  admin: ADMIN_MENU,
  'school-admin': SCHOOL_ADMIN_MENU,
};
