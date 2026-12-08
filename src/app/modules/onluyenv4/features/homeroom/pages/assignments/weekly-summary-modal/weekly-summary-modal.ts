import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  model,
  signal,
} from '@angular/core';
import { OlEmpty } from '@edmicro/olkit/empty';
import { OlModal, OlModalHeader } from '@edmicro/olkit/modal';
import {
  homeroomAssignments,
  homeroomStudents,
  homeroomSubmissions,
} from '../../../../../core/data/homeroom-builder';
import { rangeLabel, thisWeek } from '../../../../../shared/utils/homeroom-query';
import { assignmentsInRange, completionTiles } from '../../../../../shared/utils/homeroom-stats';
import type { CompletionBand, DateRangeKeys } from '../../../../../shared/models/homeroom.types';
import { DateRangeFilter } from '../../../components/date-range-filter/date-range-filter';

interface BandStyle {
  label: string;
  /** Ô học sinh: nền + viền. */
  tile: string;
  /** Số "19/20". */
  value: string;
}

/**
 * Bốn dải hoàn thành — màu theo Figma `15:1711`, quy về token olkit.
 *
 * Dải "tốt": viền Figma là emerald-300, không có token → `border-success-subtle`
 * (emerald-200), lệch nhẹ có ghi ở `docs/pages/homeroom.md`.
 */
export const BAND_STYLES: Record<CompletionBand, BandStyle> = {
  excellent: {
    label: 'Hoàn thành tốt (90% – 100%)',
    tile: 'bg-success-medium border-success-subtle',
    value: 'text-fg-success-strong',
  },
  good: {
    label: 'Hoàn thành khá (75% – 89%)',
    tile: 'bg-success-soft border-success-subtle',
    value: 'text-fg-success',
  },
  improve: {
    label: 'Cần cải thiện (50% – 74%)',
    tile: 'bg-warning-soft border-warning-subtle',
    value: 'text-fg-warning',
  },
  weak: {
    label: 'Cần cố gắng (dưới 50%)',
    tile: 'bg-danger-soft border-danger-subtle',
    value: 'text-fg-danger-strong',
  },
};

const BAND_ORDER: readonly CompletionBand[] = ['excellent', 'good', 'improve', 'weak'];

/**
 * Popup Tổng hợp nhanh — Figma `15:1481` (popup `15:1711`).
 *
 * Mỗi học sinh một ô: số bài đã nộp / được giao trong khoảng ngày, thiếu bao
 * nhiêu, quá hạn bao nhiêu; nền theo dải hoàn thành. Mặc định TUẦN NÀY (tiêu
 * đề thiết kế "Tuần này · 17/09 – 23/09") và có bộ chọn khoảng riêng — độc lập
 * với khoảng ngày của màn bên dưới.
 *
 * Mở lại popup thì về tuần này: khoảng chọn trong popup là để xem nhanh, không
 * phải lựa chọn cần nhớ.
 *
 * Lưới ô dựng bằng `<div>` + class token: olkit chưa có thẻ tô màu theo dải
 * (`ol-card` ép nền trắng) — người dùng duyệt 2026-10-02.
 */
@Component({
  selector: 'app-weekly-summary-modal',
  standalone: true,
  imports: [OlModal, OlEmpty, DateRangeFilter],
  templateUrl: './weekly-summary-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeeklySummaryModal {
  readonly isOpen = model(false);
  readonly classId = input.required<string>();
  readonly className = input.required<string>();
  readonly today = input<Date>(new Date());

  readonly bands = BAND_ORDER.map((band) => ({ band, ...BAND_STYLES[band] }));
  readonly styles = BAND_STYLES;

  readonly range = signal<DateRangeKeys>(thisWeek(new Date()));

  private readonly assignments = computed(() =>
    assignmentsInRange(homeroomAssignments(this.today()), this.range()),
  );

  readonly tiles = computed(() =>
    completionTiles(
      homeroomStudents(this.classId()),
      this.assignments(),
      homeroomSubmissions(this.classId(), this.today()),
    ),
  );

  readonly subtitle = computed(() => {
    const isThisWeek =
      this.range().from === thisWeek(this.today()).from &&
      this.range().to === thisWeek(this.today()).to;
    const period = isThisWeek ? 'Tuần này · ' : '';
    return `${period}${rangeLabel(this.range())} · tất cả môn · ${this.assignments().length} bài đã giao`;
  });

  constructor() {
    effect(() => {
      if (this.isOpen()) this.range.set(thisWeek(this.today()));
    });
  }
}
