/**
 * Loại tài khoản của onluyenv4 — sáu loại theo sidebar code-demo (loop-web).
 *
 *   student       Học sinh
 *   parent        Phụ huynh
 *   teacher       Giáo viên
 *   manager       Phòng / Sở giáo dục (duyệt bài giảng, học liệu)
 *   admin         Ban giám hiệu (Hiệu trưởng / Hiệu phó)
 *   school-admin  Quản trị trường — có HAI không gian: Quản trị và Giảng dạy
 *
 * Thêm loại thì thêm ở đây trước, rồi `ROLE_LABELS`, `ALL_ROLES`, menu
 * (`nav-menus.ts`) và trang chủ (`HOME_SLUGS`).
 */
export type UserRole = 'student' | 'parent' | 'teacher' | 'manager' | 'admin' | 'school-admin';

export const ROLE_LABELS: Record<UserRole, string> = {
  student: 'Học sinh',
  parent: 'Phụ huynh',
  teacher: 'Giáo viên',
  manager: 'Phòng / Sở GD',
  admin: 'Ban giám hiệu',
  'school-admin': 'Quản trị trường',
};

/** Mọi vai — dùng cho route ai cũng vào được. */
export const ALL_ROLES: readonly UserRole[] = [
  'student',
  'parent',
  'teacher',
  'manager',
  'admin',
  'school-admin',
];

/**
 * Không gian làm việc của tài khoản nhiều vai — `ROLE_MAP` của code-demo.
 * Bộ chọn hiện ở đầu menu khi tài khoản có từ hai không gian.
 */
export type Workspace = 'MANAGING' | 'TEACHING';

export const WORKSPACE_LABELS: Record<Workspace, string> = {
  MANAGING: 'Quản trị',
  TEACHING: 'Giảng dạy',
};

/**
 * Tài khoản có nhiều không gian → vai dùng để chọn MENU trong từng không gian.
 * Quản trị trường đổi sang "Giảng dạy" thì thấy đúng menu giáo viên.
 */
export const ACCOUNT_WORKSPACES: Partial<Record<UserRole, Record<Workspace, UserRole>>> = {
  'school-admin': { MANAGING: 'school-admin', TEACHING: 'teacher' },
};
