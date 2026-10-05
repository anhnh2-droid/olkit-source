import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlDateRangePicker, type DateRange } from '@edmicro/olkit';
import { dateRangeOf, homeroomPresets, rangeKeysOf } from '../../../../shared/utils/homeroom-query';
import type { DateRangeKeys } from '../../../../shared/models/homeroom.types';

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
 * Bề ngang GHIM `max-w-80` (320px) ở host: `ol-date-range-picker` kiểu `joined`
 * giãn hai ô ngày (`flex-1`) ra hết chỗ (tới 576px), hai ngày cách xa nhau một
 * khoảng trống lớn quanh chữ "đến". Người dùng yêu cầu 2026-10-05 cho hai ngày
 * gần nhau lại; 320px vừa đủ hai ngày `dd/mm/yyyy` + icon + "đến".
 *
 * Chỉ phát `rangeChange` khi đủ HAI đầu: chọn được một ngày rồi đóng lịch thì
 * giữ khoảng cũ, không để màn rơi vào trạng thái "từ ngày X tới ?".
 */
@Component({
  selector: 'app-date-range-filter',
  standalone: true,
  imports: [OlDateRangePicker],
  templateUrl: './date-range-filter.html',
  host: { class: 'block w-full max-w-80' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateRangeFilter {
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
