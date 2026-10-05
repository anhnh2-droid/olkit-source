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

/** `YYYY-MM-DD` → `dd/mm/yyyy`; `null` → chỗ trống như thiết kế. */
export function formatDateKey(key: string | null): string {
  if (!key) return 'dd/mm/yyyy';
  const [y, m, d] = key.split('-');
  return `${d}/${m}/${y}`;
}

/** Điểm một chữ số thập phân, dấu phẩy; `null` → "—". */
export function formatHomeroomScore(score: number | null): string {
  return score == null ? '—' : score.toFixed(1).replace('.', ',');
}
