import rawReport from './lms-hanoi-report.json';
import type {
  LmsHanoiReport,
  LmsMetric,
  LmsMetricGroupId,
  LmsMetricValue,
  LmsMetricValueKind,
  LmsSchool,
  LmsSnapshot,
} from '../../shared/models/lms-hanoi-report.types';
import { epochMinutesAgo } from '../../shared/utils/date';

/**
 * Đọc ảnh chụp số liệu Trục LMS Hà Nội từ `lms-hanoi-report.json`.
 *
 * ## Vì sao là ảnh chụp, không phải bộ sinh
 *
 * Trục chụp 23 chỉ số của trường tại một thời điểm rồi đẩy sang; màn chỉ hiện
 * đúng ảnh đó. Nên file này **không tính gì** — không nhân hệ số theo kỳ,
 * không nội suy. JSON ghi sao thì màn hiện vậy, và đọc JSON là biết ngay màn
 * hiện số nào (bản trước nhân `base × periodFactors × jitter` nên phải chạy
 * mới biết).
 *
 * ## Thời điểm chụp
 *
 * JSON ghi `takenMinutesAgo` — ĐỘ LỆCH, không ghim ngày (`docs/structure.md`
 * mục 4). Đổi ra mốc thật lúc đọc, nên mở màn lúc nào cũng thấy "ảnh chụp 14
 * phút trước" thay vì một ngày chết cứng trong quá khứ.
 *
 * `nowMs` nhận từ ngoài để spec ghim được đồng hồ; mã chạy thật không truyền.
 */

/** Một chỉ số như ghi trong JSON — giá trị THẬT của ảnh chụp, không phải số gốc để nhân. */
interface RawMetric {
  id: string;
  group: string;
  label: string;
  description: string;
  kind: string;
  value?: number;
  total?: number;
  minutes?: number;
  flag?: boolean;
  byHour?: number[];
  unit?: string;
  note?: string;
}

function valueOf(raw: RawMetric): LmsMetricValue {
  const kind = raw.kind as LmsMetricValueKind;
  switch (kind) {
    case 'flag':
      return { kind, value: raw.flag === true };
    case 'count':
      return { kind, value: raw.value ?? 0, unit: raw.unit ?? '' };
    case 'ratio':
      return { kind, value: raw.value ?? 0, total: raw.total ?? 0 };
    case 'percent':
      return { kind, value: raw.value ?? 0 };
    case 'duration':
      return { kind, minutes: raw.minutes ?? 0 };
    case 'hourly':
      return { kind, byHour: raw.byHour ?? [], unit: raw.unit ?? '' };
  }
}

/** Trường đang đăng nhập — một trường duy nhất, màn không có bộ chọn trường. */
export const LMS_SCHOOL: LmsSchool = rawReport.school;

/** Thông tin ảnh chụp, đã đổi độ lệch ra mốc thật. */
export function lmsSnapshot(nowMs = Date.now()): LmsSnapshot {
  const raw = rawReport.snapshot;
  return {
    takenMinutesAgo: raw.takenMinutesAgo,
    takenAtEpochSec: epochMinutesAgo(raw.takenMinutesAgo, nowMs),
    windowDays: raw.windowDays,
    everyMinutes: raw.everyMinutes,
  };
}

/** Ảnh chụp hiện hành: 23 chỉ số đúng thứ tự hiện trên bảng. */
export function buildLmsReport(nowMs = Date.now()): LmsHanoiReport {
  const metrics: LmsMetric[] = (rawReport.metrics as RawMetric[]).map((raw) => ({
    id: raw.id,
    group: raw.group as LmsMetricGroupId,
    label: raw.label,
    description: raw.description,
    value: valueOf(raw),
    ...(raw.note ? { note: raw.note } : {}),
  }));

  return { school: LMS_SCHOOL, snapshot: lmsSnapshot(nowMs), metrics };
}
