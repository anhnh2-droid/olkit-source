import type { AppNavConfig, AppNavUserAction } from '@edmicro/olkit/app-nav';
import type { UserRole } from '../../../../shared/models/user-role';
import { MANAGER_ACTIONS, TEACHER_ACTIONS } from './menu-common';
import { ADMIN_MENU } from './menu-admin';
import { MANAGER_MENU } from './menu-manager';
import { SCHOOL_ADMIN_MENU } from './menu-school-admin';
import { PARENT_MENU } from './menu-parent';
import { STUDENT_MENU } from './menu-student';
import { TEACHER_MENU } from './menu-teacher';

/**
 * Menu sáu vai — DỮ LIỆU, không phải mã. Mỗi vai một tệp `menu-<vai>.ts`,
 * chuyển từ `code-demo/features/*.ts` (sidebar loop-web, 2026-10-06); tệp này
 * chỉ gom lại thành bảng tra theo vai.
 *
 * Nằm cạnh sidebar (`layouts/main-layout/sidebars/menus/`, người dùng chọn
 * 2026-10-06) vì chỉ khung đọc nó. Hệ quả: `core/` KHÔNG được import thư mục
 * này (phụ thuộc một chiều) — tên người dùng mẫu vì thế tách ra
 * `shared/models/demo-users.ts`, `main-layout.ts` ghép lại thành `config`.
 *
 * Đây là thứ nơi dùng thật sẽ thay: nạp từ API theo quyền tài khoản, hoặc
 * đọc từ tệp JSON. Component `ol-app-nav` không biết gì về các vai này.
 *
 * Icon dùng TÊN CÓ TIỀN TỐ BỘ (`lucide:crown`, `solar:home-2-bold-duotone`).
 * Tên trần chỉ tra được với 23 bí danh trong `aliasMap`; ngoài danh sách đó,
 * `crown` hay `lightbulb` đều là icon ma dù registry 13.062 khoá có chứa
 * chúng dưới dạng đủ tiền tố. Đo bằng `check:icons` trước khi ghi vào đây.
 */
export const NAV_MENUS: Record<UserRole, AppNavConfig> = {
  student: STUDENT_MENU,
  parent: PARENT_MENU,
  teacher: TEACHER_MENU,
  manager: MANAGER_MENU,
  admin: ADMIN_MENU,
  'school-admin': SCHOOL_ADMIN_MENU,
};

/** Menu tài khoản riêng theo vai; vai vắng mặt dùng mặc định của `ol-app-nav`. */
export const USER_ACTIONS: Partial<Record<UserRole, AppNavUserAction[]>> = {
  teacher: TEACHER_ACTIONS,
  manager: MANAGER_ACTIONS,
};
