import type { AssignmentMode } from '../models/assignment-report.types';

/**
 * Định dạng chữ của Báo cáo thống kê bài tập — hàm thuần, dùng chung cho màn
 * hình và file Excel để hai nơi cùng một cách viết.
 */

const pad = (n: number) => String(n).padStart(2, '0');

/** `"Kiểm tra · 45 phút"` · `"Không giới hạn"` (đúng nhãn Figma G01). */
export function modeLabel(mode: AssignmentMode): string {
  if (mode.minutes === null) return 'Không giới hạn';
  return `${mode.kind === 'test' ? 'Kiểm tra' : 'Luyện tập'} · ${mode.minutes} phút`;
}

/** ISO → `"26/10 · 07:00"` theo giờ địa phương. */
export function dayMonthTime(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** ISO → `"26/10/2026 07:00"` — dùng cho file xuất (có năm, tránh nhầm niên khoá). */
export function fullDateTime(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** `YYYY-MM-DD` → `DD/MM/YYYY`. */
export function dateKeyLabel(key: string): string {
  const [y, m, d] = key.split('-');
  return `${d}/${m}/${y}`;
}

/** Điểm thang 10, 1 chữ số thập phân, dấu phẩy; `null` → `"—"`. */
export function scoreText(value: number | null): string {
  if (value === null) return '—';
  return (Math.round(value * 10) / 10).toFixed(1).replace('.', ',');
}

/** `85` → `"85%"`; `null` → `"—"`. */
export function percentText(value: number | null): string {
  return value === null ? '—' : `${value}%`;
}

/** ISO → `"16/09/2026, 16:55"` — ngày giao / hạn nộp ở màn Chi tiết bài tập (Figma `211:2688`). */
export function dateTimeComma(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
