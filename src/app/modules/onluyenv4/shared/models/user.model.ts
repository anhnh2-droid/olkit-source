import type { UserRole } from './user-role';

/** Người dùng đăng nhập — hình dạng giả định cho tới khi có API thật. */
export interface User {
  id: string;
  name: string;
  role: UserRole;
}
