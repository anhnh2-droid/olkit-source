import type { ParamMap, Params } from '@angular/router';
import type { DatepickerPreset, DateRange } from '@edmicro/olkit/datepicker';
import type { DateRangeKeys } from '../models/homeroom.types';
import { formatDayMonthKey } from './homeroom-format';

/**
 * Khoảng ngày và lớp của màn Lớp chủ nhiệm ↔ query string — hàm thuần.
 *
 * Lớp và khoảng ngày nằm trên URL (`?class=6A1&from=2026-09-01&to=2026-09-30`)
 * để chuyển tab, mở một học sinh rồi quay lại vẫn giữ nguyên lựa chọn, và gửi
 * đường dẫn cho người khác mở ra đúng chỗ.
 */

const KEY = { classId: 'class', from: 'from', to: 'to' } as const;
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

/** `Date` → `YYYY-MM-DD` theo giờ ĐỊA PHƯƠNG (`toISOString` cắt theo UTC, lệch một ngày). */
export function toDateKey(date: Date): string {
  return date.toLocaleDateString('sv-SE');
}

/** `YYYY-MM-DD` → `Date` lúc 0 giờ địa phương. */
export function fromDateKey(key: string): Date {
  return new Date(`${key}T00:00:00`);
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** Tháng chứa `today`, từ ngày 1 tới ngày cuối tháng. */
export function thisMonth(today: Date): DateRangeKeys {
  const first = new Date(today.getFullYear(), today.getMonth(), 1);
  const last = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  return { from: toDateKey(first), to: toDateKey(last) };
}

/** Tuần chứa `today`, thứ Hai tới Chủ nhật. */
export function thisWeek(today: Date): DateRangeKeys {
  const offset = (today.getDay() + 6) % 7; // thứ Hai = 0
  const monday = addDays(today, -offset);
  return { from: toDateKey(monday), to: toDateKey(addDays(monday, 6)) };
}

/** `n` ngày gần nhất, tính cả hôm nay. */
export function lastDays(today: Date, n: number): DateRangeKeys {
  return { from: toDateKey(addDays(today, -(n - 1))), to: toDateKey(today) };
}

/** Mốc nhanh cho `ol-date-range-picker`. */
export function homeroomPresets(today: Date): DatepickerPreset[] {
  const toRange = (r: DateRangeKeys): [Date, Date] => [fromDateKey(r.from), fromDateKey(r.to)];
  return [
    { label: 'Hôm nay', range: () => toRange(lastDays(today, 1)) },
    { label: 'Tuần này', range: () => toRange(thisWeek(today)) },
    { label: '7 ngày qua', range: () => toRange(lastDays(today, 7)) },
    { label: '30 ngày qua', range: () => toRange(lastDays(today, 30)) },
    { label: 'Tháng này', range: () => toRange(thisMonth(today)) },
  ];
}

/** Khoảng trên URL; thiếu hoặc sai dạng → `fallback`. `from` sau `to` thì đảo lại. */
export function readRange(params: ParamMap, fallback: DateRangeKeys): DateRangeKeys {
  const from = params.get(KEY.from);
  const to = params.get(KEY.to);
  if (!from || !to || !DATE_KEY.test(from) || !DATE_KEY.test(to)) return fallback;
  return from <= to ? { from, to } : { from: to, to: from };
}

/** Lớp trên URL nếu có trong danh sách, không thì lớp đầu tiên. */
export function readClassId(params: ParamMap, classIds: readonly string[]): string {
  const id = params.get(KEY.classId);
  return id && classIds.includes(id) ? id : classIds[0];
}

/** Query cho một khoảng ngày. */
export function writeRange(range: DateRangeKeys): Params {
  return { [KEY.from]: range.from, [KEY.to]: range.to };
}

/** Query cho một lớp. */
export function writeClassId(classId: string): Params {
  return { [KEY.classId]: classId };
}

/** `DateRange` của `ol-date-range-picker` → khoá ngày; thiếu một đầu → `null`. */
export function rangeKeysOf(value: DateRange | null): DateRangeKeys | null {
  if (!value || !value[0] || !value[1]) return null;
  const [a, b] = [toDateKey(value[0]), toDateKey(value[1])];
  return a <= b ? { from: a, to: b } : { from: b, to: a };
}

/** Khoá ngày → `DateRange` cho `ol-date-range-picker`. */
export function dateRangeOf(range: DateRangeKeys): DateRange {
  return [fromDateKey(range.from), fromDateKey(range.to)];
}

/** "01/09 – 30/09". */
export function rangeLabel(range: DateRangeKeys): string {
  return `${formatDayMonthKey(range.from)} – ${formatDayMonthKey(range.to)}`;
}
