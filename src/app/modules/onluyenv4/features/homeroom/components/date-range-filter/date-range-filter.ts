import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  OlDateRangePicker,
  type DateRange,
  type DatepickerPreset,
} from '@edmicro/olkit/datepicker';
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
 * Ô ÔM NỘI DUNG (người dùng yêu cầu 2026-10-05): `ol-date-range-picker` kiểu
 * `joined` giãn hai ô ngày (`flex-1`, input `w-full`) ra hết chỗ, hai ngày cách
 * xa nhau quanh chữ "đến". Host `w-fit` + mỗi input TRẦN bề ngang
 * `dd/mm/yyyy` (10ch) + lề icon `ps-8` + `pe-2` = `10ch + 2.5rem` — olkit chưa
 * có tuỳ chọn ôm nội dung, chỉnh từ ngoài thay vì sửa `projects/olkit/`.
 * Dùng `max-w` chứ không `w`: ghim cứng thì ở 320px ô không co được, tràn 24px.
 *
 * Chỉ phát `rangeChange` khi đủ HAI đầu: chọn được một ngày rồi đóng lịch thì
 * giữ khoảng cũ, không để màn rơi vào trạng thái "từ ngày X tới ?".
 */
@Component({
  selector: 'app-date-range-filter',
  standalone: true,
  imports: [OlDateRangePicker],
  templateUrl: './date-range-filter.html',
  host: { class: 'block w-fit max-w-full [&_input]:max-w-[calc(10ch+2.5rem)]' },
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
