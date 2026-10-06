/** Chế độ màu người dùng chọn trong menu tài khoản. */
export type ColorSchemeMode = 'light' | 'dark' | 'system';

export const COLOR_SCHEME_LABELS: Record<ColorSchemeMode, string> = {
  light: 'Sáng',
  dark: 'Tối',
  system: 'Hệ thống',
};

/** Khoá lưu lựa chọn trong `StorageService` (tự thêm tiền tố `onluyenv4.`). */
export const COLOR_SCHEME_KEY = 'color-scheme';
