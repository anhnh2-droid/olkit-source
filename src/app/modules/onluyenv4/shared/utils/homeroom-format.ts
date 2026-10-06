/**
 * Định dạng chữ cho màn Lớp chủ nhiệm — hàm thuần.
 */

/** Chữ cái đầu avatar: HAI TỪ CUỐI — tên Việt đặt họ trước ("Nguyễn Văn An" → "VA"). */
export function nameInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');
}

/** Bỏ dấu tiếng Việt, viết thường, bỏ khoảng trắng: "Nguyễn Văn An" → "nguyenvanan". */
export function accountSlug(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/** `YYYY-MM-DD` → `dd/mm`. */
export function formatDayMonthKey(key: string): string {
  const [, m, d] = key.split('-');
  return `${d}/${m}`;
}

/**
 * `YYYY-MM-DD` → `dd/mm/yyyy`; `null` → "--" (người dùng 2026-10-06; Figma ghi
 * "dd/mm/yyyy" trông như ô nhập trống).
 */
export function formatDateKey(key: string | null): string {
  if (!key) return '--';
  const [y, m, d] = key.split('-');
  return `${d}/${m}/${y}`;
}

/** Điểm một chữ số thập phân, dấu phẩy; `null` → "—". */
export function formatHomeroomScore(score: number | null): string {
  return score == null ? '—' : score.toFixed(1).replace('.', ',');
}

/**
 * Lần đăng nhập gần nhất, từ số phút trước `now`.
 *
 * Gần thì nói tương đối (giáo viên cần biết "em này vừa vào chưa"), xa thì ghi
 * ngày giờ cụ thể. `null` → "Chưa đăng nhập".
 */
export function formatLastLogin(minutesAgo: number | null, now = new Date()): string {
  if (minutesAgo == null) return 'Chưa đăng nhập';
  if (minutesAgo < 1) return 'Vừa xong';
  if (minutesAgo < 60) return `${minutesAgo} phút trước`;
  if (minutesAgo < 24 * 60) return `${Math.floor(minutesAgo / 60)} giờ trước`;
  const at = new Date(now.getTime() - minutesAgo * 60_000);
  const hh = String(at.getHours()).padStart(2, '0');
  const mi = String(at.getMinutes()).padStart(2, '0');
  const dd = String(at.getDate()).padStart(2, '0');
  const mm = String(at.getMonth() + 1).padStart(2, '0');
  return `${hh}:${mi} ${dd}/${mm}/${at.getFullYear()}`;
}
