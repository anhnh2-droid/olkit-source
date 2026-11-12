import type { ProgressColor } from '@edmicro/olkit/progress';
import type { LmsBadge, LmsMetric, LmsMetricValue } from '../models/lms-hanoi-report.types';

/**
 * Định dạng cột *Dữ liệu* của màn Trục LMS Hà Nội.
 *
 * Sáu kiểu giá trị (`flag · count · ratio · percent · duration · hourly`) hiện
 * sáu kiểu ô khác nhau, nên mỗi kiểu một hàm thuần ở đây và template chỉ
 * `@switch` trên `kind`. Thêm kiểu mới thì sửa cả ba chỗ: `LmsMetricValue`,
 * file này, và `metric-table.html`.
 *
 * Trả TÊN tông (`success`, `warning`…) chứ không mã màu — cùng lối
 * `report-format.ts`, để chế độ tối đổi theo token.
 */

/** Tông màu của một ô phần trăm. */
export type LmsTone = 'success' | 'brand' | 'warning' | 'danger';

/** Ngưỡng tô màu cột phần trăm và tỷ lệ kích hoạt. */
export const LMS_PERCENT_THRESHOLDS = { good: 80, ok: 65, warn: 50 } as const;

/** Số nguyên có dấu chấm ngăn nghìn — `58600` → `58.600`. */
export function formatNumber(value: number): string {
  return value.toLocaleString('vi-VN');
}

/** `2450`, `tài khoản` → `2.450 tài khoản`. Đơn vị rỗng thì chỉ còn số. */
export function formatCount(value: number, unit: string): string {
  return unit ? `${formatNumber(value)} ${unit}` : formatNumber(value);
}

/** `120`, `128` → `120 / 128`. */
export function formatRatio(value: number, total: number): string {
  return `${formatNumber(value)} / ${formatNumber(total)}`;
}

/** Phần trăm của một tỷ lệ, làm tròn. Mẫu số 0 → 0 (không chia cho 0). */
export function ratioPercent(value: number, total: number): number {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

/**
 * Phút → `44.232 phút`.
 *
 * Thời lượng để nguyên PHÚT, không quy ra giờ (người dùng chốt 2026-11-11).
 * Giữ đơn vị "phút" vì con số trần không nói được nó là giờ hay phút; đúng 0
 * phút trả `0 phút`, không phải "—" — chỉ số bằng 0 vẫn là một con số
 * (`docs/pages/lms-hanoi-report.md` mục 4c).
 *
 * KHÔNG dùng `formatMinutes()` của `report-format.ts`: nó cho `4473h20`, tức
 * quy ra giờ — đúng thứ màn này vừa bỏ.
 */
export function formatMinutesValue(minutes: number): string {
  return `${formatNumber(minutes)} phút`;
}

/** Đỉnh của chuỗi 24 giờ và giờ đạt đỉnh. Chuỗi toàn 0 → `null`. */
export function hourlyPeak(byHour: readonly number[]): { value: number; hour: number } | null {
  let hour = -1;
  let value = 0;
  byHour.forEach((v, h) => {
    if (v > value) {
      value = v;
      hour = h;
    }
  });
  return hour === -1 ? null : { value, hour };
}

/** `412 HS · lúc 20:00`. Chưa có ai trực tuyến thì nói thẳng. */
export function formatHourlyPeak(byHour: readonly number[], unit: string): string {
  const peak = hourlyPeak(byHour);
  if (!peak) return 'Chưa có HS trực tuyến';
  return `${formatCount(peak.value, unit)} · lúc ${String(peak.hour).padStart(2, '0')}:00`;
}

/** Tông theo ngưỡng — dùng cho cả `percent` lẫn phần trăm của `ratio`. */
export function percentTone(value: number): LmsTone {
  if (value >= LMS_PERCENT_THRESHOLDS.good) return 'success';
  if (value >= LMS_PERCENT_THRESHOLDS.ok) return 'brand';
  if (value >= LMS_PERCENT_THRESHOLDS.warn) return 'warning';
  return 'danger';
}

/** Tông → class chữ. `text-fg-*` chứ không `text-<tên>` (xem `report-format.ts`). */
export const LMS_TONE_TEXT: Record<LmsTone, string> = {
  success: 'text-fg-success',
  brand: 'text-fg-brand',
  warning: 'text-fg-warning',
  danger: 'text-fg-danger',
};

/** Tông → màu thanh `ol-progress`. */
export const LMS_TONE_PROGRESS: Record<LmsTone, ProgressColor> = {
  success: 'success',
  brand: 'brand',
  warning: 'warning',
  danger: 'danger',
};

/**
 * Chữ thuần của một ô dữ liệu — dùng cho `aria-label` và sau này cho xuất file.
 *
 * Ô `flag`, `ratio`, `percent` trên màn là badge và thanh tiến trình; trình đọc
 * màn hình cần một chuỗi đọc được, nên mọi kiểu đều quy về chữ ở đây.
 */
export function metricValueText(value: LmsMetricValue): string {
  switch (value.kind) {
    case 'flag':
      return value.value ? 'Có' : 'Không';
    case 'count':
      return formatCount(value.value, value.unit);
    case 'ratio':
      return `${formatRatio(value.value, value.total)} (${ratioPercent(value.value, value.total)}%)`;
    case 'percent':
      return `${value.value}%`;
    case 'duration':
      return formatMinutesValue(value.minutes);
    case 'hourly':
      return formatHourlyPeak(value.byHour, value.unit);
  }
}

/**
 * Trường có đang kết nối Trục không — đọc chỉ số `lms-operating`.
 *
 * Tách thành hàm thuần thay vì viết thẳng trong component để kiểm được CẢ HAI
 * nhánh: dữ liệu mẫu luôn là "Có", nên nhánh "Không" (`app-page-state`) sẽ
 * không có ca kiểm nào nếu chỉ dựng qua màn.
 */
export function isLmsConnected(metrics: readonly LmsMetric[]): boolean {
  const metric = metrics.find((m) => m.id === 'lms-operating');
  return metric?.value.kind === 'flag' ? metric.value.value : false;
}

/**
 * Cột *Dữ liệu* — **MỘT con số**, không thanh, không mẫu số, không đơn vị lặp
 * lại tên chỉ số.
 *
 * - `count` bỏ đơn vị: "Tổng tài khoản GV" đã nói rõ đơn vị là tài khoản;
 *   nhắc lại ở mọi dòng chỉ làm cột khó dò.
 * - `ratio` ra TỬ SỐ: "GV đã kích hoạt" là 120. Mẫu số 128 đã là một dòng
 *   riêng ("Tổng tài khoản GV") nên viết "120 / 128" là chép lại số của dòng
 *   khác, và làm cột không còn dò dọc được.
 * - `duration` để nguyên PHÚT: "44.232 phút", không quy ra giờ. Bản trước làm
 *   tròn xuống giờ nên rụng mất phút lẻ; để phút thì số là số thật.
 * - `flag` không phải số — template cho nó ra badge (xem `metricBadge()`).
 *
 * Chuỗi đầy đủ — mẫu số, đơn vị — vẫn dựng được bằng `metricValueText()`;
 * template dùng nó cho `aria-label` nên trình đọc màn hình không mất thông tin
 * nào.
 */
export function metricFigure(value: LmsMetricValue): string {
  switch (value.kind) {
    case 'flag':
      return value.value ? 'Có' : 'Không';
    case 'count':
      return formatNumber(value.value);
    case 'ratio':
      return formatNumber(value.value);
    case 'percent':
      return `${value.value}%`;
    case 'duration':
      return formatMinutesValue(value.minutes);
    case 'hourly':
      return formatNumber(hourlyPeak(value.byHour)?.value ?? 0);
  }
}

/**
 * Ô cột *Dữ liệu* — **MỌI kiểu giá trị đều ra badge** (người dùng chốt
 * 2026-11-12). Không kiểu nào trả `null` nữa.
 *
 * Nhãn badge vẫn là chuỗi của `metricFigure()`, nên chữ hiện trên màn không
 * đổi — chỉ cái vỏ đổi: chữ trần thành badge. Nhờ vậy 23 ô cùng MỘT hình
 * dạng; bản trước badge chỉ ở hai dòng cờ nên dò dọc vẫn vấp chỗ badge chỗ
 * chữ.
 *
 * ## Màu: chỉ tô khi con số TỰ NÓ nói được tốt/xấu
 *
 * - `flag` — trạng thái: `Có` xanh, `Không` xám.
 * - `percent` — có ngưỡng (`LMS_PERCENT_THRESHOLDS`) nên tô theo
 *   `percentTone()`. Bốn tên tông (`success · brand · warning · danger`) trùng
 *   luôn tên màu badge nên dùng thẳng, không cần bảng tra.
 * - Còn lại — `count`, `ratio`, `duration`, `hourly` — **xám**. Chúng là số
 *   đếm trần, không có ngưỡng tốt/xấu; tô màu là bịa ra ngữ nghĩa không có.
 *   Riêng `ratio` hiện TỬ SỐ chứ không phải phần trăm, nên tô theo phần trăm
 *   ẩn phía sau thì màu nói một đằng số nói một nẻo.
 */
export function metricBadge(value: LmsMetricValue): LmsBadge {
  const label = metricFigure(value);
  switch (value.kind) {
    case 'flag':
      return value.value ? { label: 'Có', color: 'success' } : { label: 'Không', color: 'gray' };
    case 'percent':
      return { label, color: percentTone(value.value) };
    default:
      return { label, color: 'gray' };
  }
}

/**
 * Epoch GIÂY → `14:32 · 11/11/2026` theo giờ địa phương.
 *
 * Mốc cập nhật phải nói rõ GIỜ, không chỉ ngày: Trục chụp nhiều lần một ngày
 * nên "11/11/2026" không đủ để biết đang xem ảnh nào.
 *
 * Không có hàm "N phút trước" đi kèm: hàng phụ của dải đã bỏ (2026-11-11), và
 * giữ lại một hàm không ai gọi chỉ làm người đọc sau tưởng màn có hiện độ cũ.
 */
export function formatSnapshotTime(epochSec: number): string {
  const d = new Date(epochSec * 1000);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${two(d.getHours())}:${two(d.getMinutes())} · ${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()}`;
}
