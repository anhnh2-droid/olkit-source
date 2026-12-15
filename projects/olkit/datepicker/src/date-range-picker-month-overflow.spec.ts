import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import { OlDateRangePicker } from './date-range-picker.component';
import { OlDatepickerStateService } from './services/datepicker-state.service';
import { DateRange } from './datepicker.types';

/**
 * BUG-041 — `ol-date-range-picker inline` (dualMonth mặc định) bấm 31/08 thì
 * lịch bên phải nhảy từ tháng 9 sang tháng 10, không thấy 06/09 để chốt dải.
 *
 * Chế độ inline tự ghi `value` rồi `initRange` kéo `viewDate` về đầu dải, nên
 * lỗi xảy ra cả khi người dùng KHÔNG gắn `[value]`.
 */
@Component({
  standalone: true,
  imports: [OlDateRangePicker],
  template: `<ol-date-range-picker [inline]="true" (rangeChange)="range = $event" />`,
})
class InlineHost {
  range: DateRange | null = null;
}

describe('ol-date-range-picker inline — không tràn tháng (BUG-041)', () => {
  it('bấm 31/08 thì lịch thứ hai vẫn là tháng 9 và chốt được 06/09', () => {
    const fixture = TestBed.createComponent(InlineHost);
    fixture.detectChanges();
    const state = fixture.debugElement
      .query(By.directive(OlDateRangePicker))
      .injector.get(OlDatepickerStateService);
    state.viewDate.set(new Date(2026, 7, 1));
    fixture.detectChanges();

    const panes = () =>
      Array.from(fixture.nativeElement.querySelectorAll('ol-day-view')) as HTMLElement[];
    const dayButton = (pane: HTMLElement, day: string, which: 'first' | 'last') => {
      const hits = Array.from(pane.querySelectorAll('button')).filter(
        (b) => b.textContent!.trim() === day,
      );
      return which === 'first' ? hits[0] : hits[hits.length - 1];
    };
    const titles = () =>
      Array.from(fixture.nativeElement.querySelectorAll('span.text-heading.select-none')).map(
        (el) => (el as HTMLElement).textContent!.trim(),
      );

    expect(panes().length).toBe(2);
    // Lưới 8/2026 mở đầu bằng 26–31/07, nên "31" của tháng 8 là nút cuối cùng.
    dayButton(panes()[0], '31', 'last').click();
    fixture.detectChanges();

    expect(titles()).toEqual(['Tháng 8/2026', 'Tháng 9/2026']);

    dayButton(panes()[1], '6', 'first').click();
    fixture.detectChanges();

    const range = fixture.componentInstance.range!;
    expect(range[0]!.toDateString()).toBe(new Date(2026, 7, 31).toDateString());
    expect(range[1]!.toDateString()).toBe(new Date(2026, 8, 6).toDateString());
  });
});
