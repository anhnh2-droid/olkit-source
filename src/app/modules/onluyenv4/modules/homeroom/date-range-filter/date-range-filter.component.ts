import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlDateRangePicker, type DateRange } from '@edmicro/olkit';
import {
  dateRangeOf,
  homeroomPresets,
  rangeKeysOf,
} from '../../../common/functions/homeroom-query';
import type { DateRangeKeys } from '../../../common/models/homeroom.types';

/**
 * Chọn khoảng ngày của màn Lớp chủ nhiệm — `ol-date-range-picker` + mốc nhanh.
 *
 * Dùng ở Báo cáo bài tập, popup Tổng hợp nhanh và Bài tập của một học sinh.
 *
 * LỆCH FIGMA CÓ CHỦ Ý (người dùng duyệt 2026-10-02, `docs/pages/homeroom.md`
 * mục 5): bảng của thiết kế có cột mốc tô màu, lưới tháng "Năm học" và chân
 * Hủy · Áp dụng — olkit chưa có, dùng nguyên `ol-date-range-picker` thay vì tự
 * dựng bảng riêng.
 *
 * Chỉ phát `rangeChange` khi đủ HAI đầu: chọn được một ngày rồi đóng lịch thì
 * giữ khoảng cũ, không để màn rơi vào trạng thái "từ ngày X tới ?".
 */
@Component({
  selector: 'app-date-range-filter',
  standalone: true,
  imports: [OlDateRangePicker],
  templateUrl: './date-range-filter.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateRangeFilterComponent {
  readonly range = input.required<DateRangeKeys>();
  /** Mốc "hôm nay" của các mốc nhanh — truyền vào để test cố định được. */
  readonly today = input<Date>(new Date());
  readonly ariaLabel = input<string>('Khoảng thời gian');

  readonly rangeChange = output<DateRangeKeys>();

  readonly value = computed<DateRange>(() => dateRangeOf(this.range()));
  readonly presets = computed(() => homeroomPresets(this.today()));

  onChange(value: DateRange | null): void {
    const keys = rangeKeysOf(value);
    if (!keys) return;
    const current = this.range();
    if (keys.from === current.from && keys.to === current.to) return;
    this.rangeChange.emit(keys);
  }
}
