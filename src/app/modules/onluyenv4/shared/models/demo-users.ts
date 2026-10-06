import type { UserRole } from './user-role';

/** Người dùng mẫu hiện trên thẻ tài khoản và lời chào trang chủ. */
export interface DemoUser {
  name: string;
  /** Dòng phụ dưới tên — email. */
  subtitle: string;
}

/**
 * Một người dùng mẫu cho mỗi vai — thay bằng dữ liệu JWT khi có đăng nhập thật.
 *
 * Tách khỏi menu (`layouts/main-layout/sidebars/menus/`) 2026-10-06: `AuthService`
 * ở `core/` cần tên người dùng, mà `core/` không được import `layouts/`.
 */
export const DEMO_USERS: Record<UserRole, DemoUser> = {
  student: { name: 'Nguyễn Nhật Linh', subtitle: 'hocsinh.demo@onluyen.vn' },
  parent: { name: 'Trần Minh Đức', subtitle: 'phuhuynh.demo@onluyen.vn' },
  teacher: { name: 'Nguyễn Thị Lan', subtitle: 'giaovien.demo@onluyen.vn' },
  manager: { name: 'Lê Văn Hùng', subtitle: 'phong.demo@onluyen.vn' },
  admin: { name: 'Phạm Quốc Bảo', subtitle: 'hieutruong.demo@onluyen.vn' },
  'school-admin': { name: 'Đỗ Thị Hạnh', subtitle: 'quantri.demo@onluyen.vn' },
};
