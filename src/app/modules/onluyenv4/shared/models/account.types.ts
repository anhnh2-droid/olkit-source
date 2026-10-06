/** Ba ô của popup Đổi mật khẩu (người dùng tự đổi mật khẩu của mình). */
export interface PasswordChangeInput {
  current: string;
  next: string;
  confirm: string;
}

/** Lỗi theo từng ô — ô hợp lệ thì không có khoá. Rỗng `{}` = gửi được. */
export type PasswordChangeErrors = Partial<Record<keyof PasswordChangeInput, string>>;

/** Một năm học trong popup Đổi niên khoá — `start` 2026 ↔ "2026 - 2027". */
export interface SchoolYearOption {
  start: number;
  label: string;
}
