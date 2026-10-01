import type { BadgeColor, ProgressColor } from '@edmicro/olkit';
import type { ReportThresholds, StudentRating } from '../../../data/api.types';

/**
 * Định dạng và tô màu cho màn báo cáo.
 *
 * ## Ngưỡng đọc từ backend, không viết cứng
 *
 * Bản thiết kế viết cứng `v >= 8 ? xanh : v >= 6.5 ? mực : đỏ` trong script.
 * Nhưng hợp đồng API trả `thresholds` trong `/teacher/report/context` — nên
 * mọi hàm ở đây NHẬN ngưỡng làm tham số. Trường nào đổi quy chế thì chỉ backend
 * đổi, giao diện không phải phát hành lại.
 *
 * ## Tông, không phải màu
 *
 * Hàm trả TÊN tông (`success`, `danger`…), rồi bảng `TONE_TEXT` đổi sang class
 * token. Không trả mã màu: bản thiết kế dùng `#166534`/`#B42318` viết thẳng —
 * lệch cả design system của chính nó (`--success: #007A55`, `--danger:
 * #C70036`) và không đổi theo chế độ tối.
 */

export type ReportTone = 'success' | 'brand' | 'warning' | 'danger' | 'neutral' | 'muted';

/** Điểm thang 10, dấu thập phân theo `subject.decimalSeparator`. `null` → "—". */
export function formatScore(value: number | null, separator = ','): string {
  if (value == null) return '—';
  return value.toFixed(1).replace('.', separator);
}

/** Phút → `2h05`. 0 phút → "—" (chưa tự học, không phải "0h00"). */
export function formatMinutes(minutes: number): string {
  if (!minutes) return '—';
  return `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, '0')}`;
}

/** ISO → `12/9`, ngày và tháng không đệm số 0 như bản thiết kế. */
export function formatDayMonth(iso: string): string {
  const [, m, d] = iso.slice(0, 10).split('-').map(Number);
  return `${d}/${m}`;
}

/** Chữ cái đầu của TÊN (từ cuối) — cách người Việt gọi nhau. */
export function initialOf(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  return (parts[parts.length - 1] ?? '').charAt(0).toUpperCase();
}

export function scoreTone(value: number | null, t: ReportThresholds): ReportTone {
  if (value == null) return 'muted';
  if (value >= t.score.good) return 'success';
  if (value >= t.score.pass) return 'neutral';
  return 'danger';
}

export function completionTone(value: number, t: ReportThresholds): ReportTone {
  if (value >= t.completion.good) return 'success';
  if (value >= t.completion.ok) return 'brand';
  if (value >= t.completion.warn) return 'warning';
  return 'danger';
}

/**
 * Tông → class chữ.
 *
 * `text-fg-*` chứ KHÔNG `text-success`: class `text-<tên>` lấy theo `--color-<tên>`,
 * và `--color-success` là kênh NỀN — chữ ra màu nền nhạt, gần như vô hình.
 */
export const TONE_TEXT: Record<ReportTone, string> = {
  success: 'text-fg-success',
  brand: 'text-fg-brand',
  warning: 'text-fg-warning',
  danger: 'text-fg-danger',
  neutral: 'text-heading',
  muted: 'text-body-subtle',
};

export const TONE_PROGRESS: Record<ReportTone, ProgressColor> = {
  success: 'success',
  brand: 'brand',
  warning: 'warning',
  danger: 'danger',
  neutral: 'dark',
  muted: 'gray',
};

export const RATING_BADGE: Record<StudentRating, BadgeColor> = {
  TOT: 'success',
  DAT: 'brand',
  CAN_CHU_Y: 'warning',
  CHUA_LAM_BAI: 'danger',
};
