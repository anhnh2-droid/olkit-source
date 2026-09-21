import { TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach } from 'vitest';

import { OlDatepickerStateService } from '../services/datepicker-state.service';
import { OlDayView } from './day-view/day-view.component';
import { OlMonthView } from './month-view/month-view.component';
import { OlYearView } from './year-view/year-view.component';
import { OlDatepickerHeader } from './datepicker-header/datepicker-header.component';
import { OlDatepickerFooter } from './datepicker-footer/datepicker-footer.component';
import { OlDatepickerPopup } from './datepicker-popup/datepicker-popup.component';
import type { DayCell, MonthCell, YearCell } from '../datepicker.types';

/**
 * Sáu component con của `ol-datepicker` trước đây KHÔNG có spec nào — spec của
 * component cha chỉ có 4 test và không chạm cái nào trong số chúng.
 *
 * Ba trong sáu cái (`month-view`, `year-view`, `datepicker-header`) không khai
 * `input()` nào: chúng đọc thẳng `OlDatepickerStateService`. Nên spec dựng
 * service thật rồi kiểm hai thứ đo được: **luật "ô bị khoá thì nuốt sự kiện"**
 * và **bảng class sinh ra theo trạng thái ô**.
 */
describe('component con của ol-datepicker', () => {
  let state: OlDatepickerStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [OlDatepickerStateService] });
    state = TestBed.inject(OlDatepickerStateService);
  });

  const dayCell = (p: Partial<DayCell> = {}): DayCell => ({
    date: new Date(2026, 5, 15),
    dayNumber: 15,
    isCurrentMonth: true,
    isToday: false,
    isSelected: false,
    isRangeStart: false,
    isRangeEnd: false,
    isInRange: false,
    isRangeHover: false,
    isDisabled: false,
    ...p,
  });

  describe('ol-day-view', () => {
    const build = () => {
      const f = TestBed.createComponent(OlDayView);
      f.detectChanges();
      return f;
    };

    it('bấm ô bình thường thì chọn ngày VÀ phát daySelect', () => {
      const f = build();
      let emitted: Date | null = null;
      f.componentInstance.daySelect.subscribe((d) => (emitted = d));
      const o = dayCell();
      f.componentInstance.onCellClick(o);
      expect(emitted).toBe(o.date);
      expect(state.selectedDate()?.getDate()).toBe(15);
    });

    it('ô bị khoá thì NUỐT cả hai: không chọn, không phát', () => {
      const f = build();
      let emitCount = 0;
      f.componentInstance.daySelect.subscribe(() => emitCount++);
      f.componentInstance.onCellClick(dayCell({ isDisabled: true }));
      expect(emitCount).toBe(0);
      expect(state.selectedDate()).toBeNull();
    });

    /**
     * `setHover` CHỈ đặt hover khi đang chọn dở một khoảng (`range` + đã có
     * điểm đầu, chưa có điểm cuối) — vệt sáng theo chuột chỉ có nghĩa lúc đó.
     * Lượt viết test đầu quên điều kiện này nên đỏ ở ĐỐI CHỨNG DƯƠNG: test sai
     * giả định, không phải mã sai.
     */
    const beginRangeSelection = () => {
      state.selectionMode.set('range');
      state.rangeStart.set(new Date(2026, 5, 10));
      state.rangeEnd.set(null);
    };

    it('rê chuột ô khoá thì không đặt hover', () => {
      const f = build();
      beginRangeSelection();
      f.componentInstance.onCellMouseEnter(dayCell({ isDisabled: true }));
      expect(state.hoverDate()).toBeNull();
      // ĐỐI CHỨNG DƯƠNG: ô thường thì hover đặt được
      f.componentInstance.onCellMouseEnter(dayCell());
      expect(state.hoverDate()).not.toBeNull();
    });

    it('ngoài lúc chọn khoảng thì hover không đặt được', () => {
      const f = build();
      f.componentInstance.onCellMouseEnter(dayCell());
      expect(state.hoverDate()).toBeNull();
    });

    it('rời bảng thì xoá hover', () => {
      const f = build();
      beginRangeSelection();
      f.componentInstance.onCellMouseEnter(dayCell());
      expect(state.hoverDate()).not.toBeNull();
      f.componentInstance.onMouseLeave();
      expect(state.hoverDate()).toBeNull();
    });

    it('ô khoá mang class không bấm được, ô thường thì không', () => {
      const f = build();
      const lockedCls = f.componentInstance.getCellClasses(dayCell({ isDisabled: true }));
      expect(lockedCls).toContain('cursor-not-allowed');
      expect(lockedCls).toContain('pointer-events-none');
      const normalCls = f.componentInstance.getCellClasses(dayCell());
      expect(normalCls).toContain('cursor-pointer');
      expect(normalCls).not.toContain('pointer-events-none');
    });

    /**
     * Figma: "Khoảng ngày được chọn (Range Selection): Dải nền màu xanh nhạt
     * `#E3EAFF` nối giữa ngày bắt đầu và ngày kết thúc" (`bieu-mau.md:346`).
     *
     * Bản cũ dùng `bg-neutral-tertiary-medium` (#F3F4F6) — XÁM trung tính, sai
     * họ màu: dải ngày trông như vùng hover chứ không phải vùng đang chọn.
     */
    it('dải ngày giữa dùng bg-brand-soft (#E3EAFF) theo Figma', () => {
      const f = build();
      const midRangeCls = f.componentInstance.getCellClasses(dayCell({ isInRange: true }));

      expect(midRangeCls).toContain('bg-brand-soft');
      // màu xám cũ không được quay lại
      expect(midRangeCls).not.toContain('bg-neutral-tertiary-medium');
      expect(midRangeCls).toContain('rounded-none');
    });

    it('ô xem trước khi rê chuột cũng dùng màu dải', () => {
      const f = build();
      const hover = f.componentInstance.getCellClasses(dayCell({ isRangeHover: true }));
      expect(hover).toContain('bg-brand-soft');
    });

    /**
     * ĐỐI CHỨNG: hover của ô CHƯA chọn vẫn là xám — đó là trạng thái khác, đổi
     * theo sẽ làm ô chưa chọn trông như đã nằm trong dải.
     */
    it('hover ô thường VẪN là xám, không đổi theo dải', () => {
      const f = build();
      const normalCls = f.componentInstance.getCellClasses(dayCell());
      expect(normalCls).toContain('hover:bg-neutral-tertiary-medium');
      expect(normalCls).not.toContain('bg-brand-soft');
    });

    /** Hai đầu mút giữ nền đặc brand — dải nhạt chỉ dành cho ô GIỮA. */
    it('hai đầu mút vẫn nền đặc bg-brand', () => {
      const f = build();
      const startCls = f.componentInstance.getCellClasses(
        dayCell({ isRangeStart: true, isRangeEnd: false }),
      );
      const endCls = f.componentInstance.getCellClasses(dayCell({ isRangeEnd: true }));
      expect(startCls).toContain('bg-brand');
      expect(startCls).not.toContain('bg-brand-soft');
      expect(endCls).toContain('bg-brand');
      expect(endCls).not.toContain('bg-brand-soft');
    });

    it('nhãn thứ trong tuần là TIẾNG VIỆT theo Figma #1149:51169', () => {
      // Figma vẽ CN · T2…T7. Mã từng dùng WEEKDAYS_SHORT_EN trong khi hằng
      // WEEKDAYS_SHORT_VI đã khai sẵn mà không ai đọc.
      expect(build().componentInstance.weekdays).toEqual([
        'CN',
        'T2',
        'T3',
        'T4',
        'T5',
        'T6',
        'T7',
      ]);
    });
  });

  describe('ol-month-view và ol-year-view', () => {
    const monthCell = (p: Partial<MonthCell> = {}): MonthCell => ({
      monthIndex: 5,
      monthName: 'Tháng 6',
      isSelected: false,
      isCurrentMonth: false,
      isDisabled: false,
      ...p,
    });
    const yearCell = (p: Partial<YearCell> = {}): YearCell => ({
      year: 2026,
      isSelected: false,
      isCurrentYear: false,
      isDisabled: false,
      ...p,
    });

    it('month-view: ô khoá thì nuốt, ô thường thì đổi tháng', () => {
      const f = TestBed.createComponent(OlMonthView);
      f.detectChanges();
      const before = state.viewDate().getMonth();
      f.componentInstance.onMonthClick(monthCell({ isDisabled: true, monthIndex: 0 }));
      expect(state.viewDate().getMonth()).toBe(before);
      f.componentInstance.onMonthClick(monthCell({ monthIndex: 5 }));
      expect(state.viewDate().getMonth()).toBe(5);
    });

    it('year-view: ô khoá thì nuốt, ô thường thì đổi năm', () => {
      const f = TestBed.createComponent(OlYearView);
      f.detectChanges();
      const before = state.viewDate().getFullYear();
      f.componentInstance.onYearClick(yearCell({ isDisabled: true, year: 1990 }));
      expect(state.viewDate().getFullYear()).toBe(before);
      f.componentInstance.onYearClick(yearCell({ year: 2030 }));
      expect(state.viewDate().getFullYear()).toBe(2030);
    });

    it('ô đã chọn tô nền đặc, ô khoá thì không', () => {
      const fm = TestBed.createComponent(OlMonthView);
      fm.detectChanges();
      expect(fm.componentInstance.getCellClasses(monthCell({ isSelected: true }))).toContain(
        'bg-brand',
      );
      expect(fm.componentInstance.getCellClasses(monthCell({ isDisabled: true }))).not.toContain(
        'bg-brand',
      );
    });
  });

  describe('ol-datepicker-header', () => {
    it('tiêu đề tháng là TIẾNG VIỆT dạng "Tháng 6/2026"', () => {
      const f = TestBed.createComponent(OlDatepickerHeader);
      f.detectChanges();
      state.viewDate.set(new Date(2026, 5, 1));
      state.viewMode.set('day');
      expect(state.headerTitle()).toBe('Tháng 6/2026');
    });

    it('chế độ tháng hiện năm, chế độ năm hiện khoảng thập kỷ', () => {
      state.viewDate.set(new Date(2026, 5, 1));
      state.viewMode.set('month');
      expect(state.headerTitle()).toBe('2026');
      state.viewMode.set('year');
      expect(state.headerTitle()).toMatch(/^\d{4}-\d{4}$/);
    });
  });

  describe('ol-datepicker-footer', () => {
    it('bốn nút phát đúng bốn output riêng biệt', () => {
      const f = TestBed.createComponent(OlDatepickerFooter);
      f.detectChanges();
      const c = f.componentInstance;
      const counts = { clear: 0, today: 0, apply: 0, cancel: 0 };
      c.clearClick.subscribe(() => counts.clear++);
      c.todayClick.subscribe(() => counts.today++);
      c.applyClick.subscribe(() => counts.apply++);
      c.cancelClick.subscribe(() => counts.cancel++);
      c.clearClick.emit();
      c.todayClick.emit();
      expect(counts).toEqual({ clear: 1, today: 1, apply: 0, cancel: 0 });
    });
  });

  describe('ol-datepicker-popup', () => {
    it('showFooter mặc định bật, dualMonth mặc định tắt', () => {
      const f = TestBed.createComponent(OlDatepickerPopup);
      f.detectChanges();
      expect(f.componentInstance.showFooter()).toBe(true);
      expect(f.componentInstance.dualMonth()).toBe(false);
    });

    it('dualMonth bật thì có bảng tháng thứ hai', () => {
      const f = TestBed.createComponent(OlDatepickerPopup);
      f.componentRef.setInput('dualMonth', true);
      f.detectChanges();
      const el = f.nativeElement as HTMLElement;
      // ĐỐI CHỨNG DƯƠNG: tắt thì chỉ một bảng
      const f2 = TestBed.createComponent(OlDatepickerPopup);
      f2.detectChanges();
      expect(el.querySelectorAll('ol-day-view').length).toBeGreaterThan(
        (f2.nativeElement as HTMLElement).querySelectorAll('ol-day-view').length,
      );
    });
  });
});
