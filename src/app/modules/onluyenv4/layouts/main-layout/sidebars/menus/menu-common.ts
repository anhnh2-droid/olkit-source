import { APP_NAV_DEFAULT_USER_ACTIONS, type AppNavUserAction } from '@edmicro/olkit/app-nav';

/**
 * Menu tài khoản riêng theo vai — `settingUser*` của code-demo (loop-web).
 *
 * Vai không khai `user.actions` dùng mặc định của `ol-app-nav`
 * (Trang cá nhân · Đổi mật khẩu · Đăng xuất). Khung xử lý theo `id` —
 * `main-layout.ts` `onUserAction`.
 */
const [PROFILE, CHANGE_PASSWORD, LOGOUT] = APP_NAV_DEFAULT_USER_ACTIONS;

/** Giáo viên: thêm "Đổi niên khoá" (`settingUserTeacher`). */
export const TEACHER_ACTIONS: AppNavUserAction[] = [
  PROFILE,
  { id: 'change-school-year', label: 'Đổi niên khoá', icon: 'solar:calendar-mark-linear' },
  CHANGE_PASSWORD,
  LOGOUT,
];

/** Phòng / Sở: "Theo dõi thanh toán" nằm trong menu tài khoản (`settingUserManager`). */
export const MANAGER_ACTIONS: AppNavUserAction[] = [
  {
    id: 'payments',
    label: 'Theo dõi thanh toán',
    icon: 'solar:wallet-money-linear',
    route: '/onluyenv4/payments',
  },
  PROFILE,
  CHANGE_PASSWORD,
  LOGOUT,
];
