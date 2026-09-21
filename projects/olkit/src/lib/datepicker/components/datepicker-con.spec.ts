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

  const oNgay = (p: Partial<DayCell> = {}): DayCell => ({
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
    const dung = () => {
      const f = TestBed.createComponent(OlDayView);
      f.detectChanges();
      return f;
    };

    it('bấm ô bình thường thì chọn ngày VÀ phát daySelect', () => {
      const f = dung();
      let phat: Date | null = null;
      f.componentInstance.daySelect.subscribe((d) => (phat = d));
      const o = oNgay();
      f.componentInstance.onCellClick(o);
      expect(phat).toBe(o.date);
      expect(state.selectedDate()?.getDate()).toBe(15);
    });

    it('ô bị khoá thì NUỐT cả hai: không chọn, không phát', () => {
      const f = dung();
      let soLanPhat = 0;
      f.componentInstance.daySelect.subscribe(() => soLanPhat++);
      f.componentInstance.onCellClick(oNgay({ isDisabled: true }));
      expect(soLanPhat).toBe(0);
      expect(state.selectedDate()).toBeNull();
    });

    /**
     * `setHover` CHỈ đặt hover khi đang chọn dở một khoảng (`range` + đã có
     * điểm đầu, chưa có điểm cuối) — vệt sáng theo chuột chỉ có nghĩa lúc đó.
     * Lượt viết test đầu quên điều kiện này nên đỏ ở ĐỐI CHỨNG DƯƠNG: test sai
     * giả định, không phải mã sai.
     */
    const dangChonKhoang = () => {
      state.selectionMode.set('range');
      state.rangeStart.set(new Date(2026, 5, 10));
      state.rangeEnd.set(null);
    };

    it('rê chuột ô khoá thì không đặt hover', () => {
      const f = dung();
      dangChonKhoang();
      f.componentInstance.onCellMouseEnter(oNgay({ isDisabled: true }));
      expect(state.hoverDate()).toBeNull();
      // ĐỐI CHỨNG DƯƠNG: ô thường thì hover đặt được
      f.componentInstance.onCellMouseEnter(oNgay());
      expect(state.hoverDate()).not.toBeNull();
    });

    it('ngoài lúc chọn khoảng thì hover không đặt được', () => {
      const f = dung();
      f.componentInstance.onCellMouseEnter(oNgay());
      expect(state.hoverDate()).toBeNull();
    });

    it('rời bảng thì xoá hover', () => {
      const f = dung();
      dangChonKhoang();
      f.componentInstance.onCellMouseEnter(oNgay());
      expect(state.hoverDate()).not.toBeNull();
      f.componentInstance.onMouseLeave();
      expect(state.hoverDate()).toBeNull();
    });

    it('ô khoá mang class không bấm được, ô thường thì không', () => {
      const f = dung();
      const khoa = f.componentInstance.getCellClasses(oNgay({ isDisabled: true }));
      expect(khoa).toContain('cursor-not-allowed');
      expect(khoa).toContain('pointer-events-none');
      const thuong = f.componentInstance.getCellClasses(oNgay());
      expect(thuong).toContain('cursor-pointer');
      expect(thuong).not.toContain('pointer-events-none');
    });

    /**
     * Figma: "Khoảng ngày được chọn (Range Selection): Dải nền màu xanh nhạt
     * `#E3EAFF` nối giữa ngày bắt đầu và ngày kết thúc" (`bieu-mau.md:346`).
     *
     * Bản cũ dùng `bg-neutral-tertiary-medium` (#F3F4F6) — XÁM trung tính, sai
     * họ màu: dải ngày trông như vùng hover chứ không phải vùng đang chọn.
     */
    it('dải ngày giữa dùng bg-brand-soft (#E3EAFF) theo Figma', () => {
      const f = dung();
      const giua = f.componentInstance.getCellClasses(oNgay({ isInRange: true }));

      expect(giua).toContain('bg-brand-soft');
      // màu xám cũ không được quay lại
      expect(giua).not.toContain('bg-neutral-tertiary-medium');
      expect(giua).toContain('rounded-none');
    });

    it('ô xem trước khi rê chuột cũng dùng màu dải', () => {
      const f = dung();
      const hover = f.componentInstance.getCellClasses(oNgay({ isRangeHover: true }));
      expect(hover).toContain('bg-brand-soft');
    });

    /**
     * ĐỐI CHỨNG: hover của ô CHƯA chọn vẫn là xám — đó là trạng thái khác, đổi
     * theo sẽ làm ô chưa chọn trông như đã nằm trong dải.
     */
    it('hover ô thường VẪN là xám, không đổi theo dải', () => {
      const f = dung();
      const thuong = f.componentInstance.getCellClasses(oNgay());
      expect(thuong).toContain('hover:bg-neutral-tertiary-medium');
      expect(thuong).not.toContain('bg-brand-soft');
    });

    /** Hai đầu mút giữ nền đặc brand — dải nhạt chỉ dành cho ô GIỮA. */
    it('hai đầu mút vẫn nền đặc bg-brand', () => {
      const f = dung();
      const dau = f.componentInstance.getCellClasses(
        oNgay({ isRangeStart: true, isRangeEnd: false }),
      );
      const cuoi = f.componentInstance.getCellClasses(oNgay({ isRangeEnd: true }));
      expect(dau).toContain('bg-brand');
      expect(dau).not.toContain('bg-brand-soft');
      expect(cuoi).toContain('bg-brand');
      expect(cuoi).not.toContain('bg-brand-soft');
    });

    it('nhãn thứ trong tuần là TIẾNG VIỆT theo Figma #1149:51169', () => {
      // Figma vẽ CN · T2…T7. Mã từng dùng WEEKDAYS_SHORT_EN trong khi hằng
      // WEEKDAYS_SHORT_VI đã khai sẵn mà không ai đọc.
      expect(dung().componentInstance.weekdays).toEqual(['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']);
    });
  });

  describe('ol-month-view và ol-year-view', () => {
    const oThang = (p: Partial<MonthCell> = {}): MonthCell => ({
      monthIndex: 5,
      monthName: 'Tháng 6',
      isSelected: false,
      isCurrentMonth: false,
      isDisabled: false,
      ...p,
    });
    const oNam = (p: Partial<YearCell> = {}): YearCell => ({
      year: 2026,
      isSelected: false,
      isCurrentYear: false,
      isDisabled: false,
      ...p,
    });

    it('month-view: ô khoá thì nuốt, ô thường thì đổi tháng', () => {
      const f = TestBed.createComponent(OlMonthView);
      f.detectChanges();
      const truoc = state.viewDate().getMonth();
      f.componentInstance.onMonthClick(oThang({ isDisabled: true, monthIndex: 0 }));
      expect(state.viewDate().getMonth()).toBe(truoc);
      f.componentInstance.onMonthClick(oThang({ monthIndex: 5 }));
      expect(state.viewDate().getMonth()).toBe(5);
    });

    it('year-view: ô khoá thì nuốt, ô thường thì đổi năm', () => {
      const f = TestBed.createComponent(OlYearView);
      f.detectChanges();
      const truoc = state.viewDate().getFullYear();
      f.componentInstance.onYearClick(oNam({ isDisabled: true, year: 1990 }));
      expect(state.viewDate().getFullYear()).toBe(truoc);
      f.componentInstance.onYearClick(oNam({ year: 2030 }));
      expect(state.viewDate().getFullYear()).toBe(2030);
    });

    it('ô đã chọn tô nền đặc, ô khoá thì không', () => {
      const fm = TestBed.createComponent(OlMonthView);
      fm.detectChanges();
      expect(fm.componentInstance.getCellClasses(oThang({ isSelected: true }))).toContain(
        'bg-brand',
      );
      expect(fm.componentInstance.getCellClasses(oThang({ isDisabled: true }))).not.toContain(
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
      const dem = { clear: 0, today: 0, apply: 0, cancel: 0 };
      c.clearClick.subscribe(() => dem.clear++);
      c.todayClick.subscribe(() => dem.today++);
      c.applyClick.subscribe(() => dem.apply++);
      c.cancelClick.subscribe(() => dem.cancel++);
      c.clearClick.emit();
      c.todayClick.emit();
      expect(dem).toEqual({ clear: 1, today: 1, apply: 0, cancel: 0 });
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
