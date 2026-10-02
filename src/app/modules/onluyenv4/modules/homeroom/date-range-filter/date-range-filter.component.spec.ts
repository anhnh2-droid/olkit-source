import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OlDateRangePicker } from '@edmicro/olkit';
import { beforeEach, describe, expect, it } from 'vitest';
import { toDateKey } from '../../../common/functions/homeroom-query';
import type { DateRangeKeys } from '../../../common/models/homeroom.types';
import { DateRangeFilterComponent } from './date-range-filter.component';

/** Ngày địa phương — tháng đếm từ 1 cho dễ đọc. */
const day = (y: number, m: number, d: number) => new Date(y, m - 1, d);

/**
 * Bộ lọc khoảng ngày của màn Lớp chủ nhiệm.
 *
 * Khoá: chỉ phát `rangeChange` khi đủ HAI đầu và khác khoảng đang có — chọn
 * một ngày rồi đóng lịch không được đẩy màn vào trạng thái "từ X tới ?". Và
 * mốc nhanh tính theo `today` truyền vào, không theo đồng hồ máy.
 */
describe('DateRangeFilterComponent', () => {
  let fixture: ComponentFixture<DateRangeFilterComponent>;
  let component: DateRangeFilterComponent;
  let emitted: DateRangeKeys[];

  const SEPTEMBER: DateRangeKeys = { from: '2026-09-01', to: '2026-09-30' };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [DateRangeFilterComponent] });
    fixture = TestBed.createComponent(DateRangeFilterComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('range', SEPTEMBER);
    // Thứ Sáu 02/10/2026
    fixture.componentRef.setInput('today', day(2026, 10, 2));
    fixture.detectChanges();

    emitted = [];
    component.rangeChange.subscribe((r) => emitted.push(r));
  });

  it('đối chứng dương: đủ hai đầu và khác khoảng cũ thì phát đúng khoá ngày', () => {
    component.onChange([day(2026, 9, 5), day(2026, 9, 12)]);
    expect(emitted).toEqual([{ from: '2026-09-05', to: '2026-09-12' }]);
  });

  it('chọn ngược (đầu sau cuối) thì phát khoảng đã đảo lại', () => {
    component.onChange([day(2026, 9, 20), day(2026, 9, 3)]);
    expect(emitted).toEqual([{ from: '2026-09-03', to: '2026-09-20' }]);
  });

  it('trùng khoảng đang có thì không phát', () => {
    component.onChange([day(2026, 9, 1), day(2026, 9, 30)]);
    expect(emitted).toEqual([]);
  });

  it('mới một đầu, hoặc xoá trắng, thì không phát', () => {
    component.onChange([day(2026, 9, 5), null]);
    component.onChange([null, day(2026, 9, 12)]);
    component.onChange([null, null]);
    component.onChange(null);
    expect(emitted).toEqual([]);
  });

  it('truyền xuống ol-date-range-picker khoảng đang có và 5 mốc nhanh tính từ `today`', () => {
    const picker = fixture.debugElement.query(By.directive(OlDateRangePicker))
      .componentInstance as OlDateRangePicker;

    const [from, to] = picker.value()!;
    expect([toDateKey(from!), toDateKey(to!)]).toEqual(['2026-09-01', '2026-09-30']);

    const presets = picker.presets();
    expect(presets.map((p) => p.label)).toEqual([
      'Hôm nay',
      'Tuần này',
      '7 ngày qua',
      '30 ngày qua',
      'Tháng này',
    ]);
    const keysOf = (label: string) =>
      presets
        .find((p) => p.label === label)!
        .range()
        .map(toDateKey);
    expect(keysOf('Hôm nay')).toEqual(['2026-10-02', '2026-10-02']);
    // Tuần tính từ thứ Hai
    expect(keysOf('Tuần này')).toEqual(['2026-09-28', '2026-10-04']);
    expect(keysOf('7 ngày qua')).toEqual(['2026-09-26', '2026-10-02']);
    expect(keysOf('Tháng này')).toEqual(['2026-10-01', '2026-10-31']);
  });
});
