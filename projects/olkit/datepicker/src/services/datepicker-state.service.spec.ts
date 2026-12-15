import { TestBed } from '@angular/core/testing';
import { OlDatepickerStateService } from './datepicker-state.service';
import { isSameDay, startOfDay } from '../utils/date-utils';

/**
 * Spec cho lớp trạng thái dùng chung của `ol-datepicker` và
 * `ol-date-range-picker`.
 *
 * Service này giữ toàn bộ luồng chọn ngày (chế độ đơn/dải, điều hướng
 * ngày→tháng→năm, xem trước dải khi rê chuột), nên sáu view con chỉ còn việc
 * hiển thị. Không đụng DOM, không đụng token màu.
 */
describe('OlDatepickerStateService', () => {
  let s: OlDatepickerStateService;

  const d = (y: number, m: number, day: number) => new Date(y, m - 1, day);

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [OlDatepickerStateService] });
    s = TestBed.inject(OlDatepickerStateService);
  });

  describe('khởi tạo', () => {
    it('mặc định: xem theo ngày, chưa chọn gì, viewDate là ngày 1 tháng này', () => {
      expect(s.viewMode()).toBe('day');
      expect(s.selectionMode()).toBe('single');
      expect(s.selectedDate()).toBeNull();
      expect(s.rangeStart()).toBeNull();
      expect(s.rangeEnd()).toBeNull();
      const now = new Date();
      expect(isSameDay(s.viewDate(), new Date(now.getFullYear(), now.getMonth(), 1))).toBe(true);
    });

    it('initSingle đặt chế độ đơn và nhảy tới tháng của giá trị', () => {
      s.initSingle(d(2026, 3, 15));

      expect(s.selectionMode()).toBe('single');
      expect(isSameDay(s.selectedDate(), d(2026, 3, 15))).toBe(true);
      expect(isSameDay(s.viewDate(), d(2026, 3, 1))).toBe(true);
    });

    /** Giá trị null chỉ đổi chế độ, KHÔNG kéo viewDate đi đâu. */
    it('initSingle(null) giữ nguyên viewDate', () => {
      s.viewDate.set(d(2026, 6, 1));
      s.initSingle(null);

      expect(s.selectedDate()).toBeNull();
      expect(isSameDay(s.viewDate(), d(2026, 6, 1))).toBe(true);
    });

    it('initRange đặt chế độ dải và nhảy tới tháng của đầu dải', () => {
      s.initRange([d(2026, 3, 10), d(2026, 3, 20)]);

      expect(s.selectionMode()).toBe('range');
      expect(isSameDay(s.rangeStart(), d(2026, 3, 10))).toBe(true);
      expect(isSameDay(s.rangeEnd(), d(2026, 3, 20))).toBe(true);
      expect(isSameDay(s.viewDate(), d(2026, 3, 1))).toBe(true);
    });

    it('initRange nhận dải mới có một đầu', () => {
      s.initRange([d(2026, 3, 10), null]);

      expect(isSameDay(s.rangeStart(), d(2026, 3, 10))).toBe(true);
      expect(s.rangeEnd()).toBeNull();
    });

    it('cả hai init đều cắt giờ về đầu ngày', () => {
      s.initSingle(new Date(2026, 2, 15, 13, 45));
      expect(s.selectedDate()!.getHours()).toBe(0);

      s.initRange([new Date(2026, 2, 10, 8, 0), new Date(2026, 2, 20, 22, 0)]);
      expect(s.rangeStart()!.getHours()).toBe(0);
      expect(s.rangeEnd()!.getHours()).toBe(0);
    });
  });

  describe('điều hướng', () => {
    beforeEach(() => s.viewDate.set(d(2026, 3, 15)));

    /** Bước nhảy phụ thuộc view đang mở: tháng ↔ năm ↔ thập kỷ. */
    it('bước nhảy đổi theo viewMode', () => {
      s.setViewMode('day');
      s.navigateNext();
      expect(s.viewDate().getMonth()).toBe(3); // tháng 3 -> tháng 4

      s.viewDate.set(d(2026, 3, 15));
      s.setViewMode('month');
      s.navigateNext();
      expect(s.viewDate().getFullYear()).toBe(2027);

      s.viewDate.set(d(2026, 3, 15));
      s.setViewMode('year');
      s.navigateNext();
      expect(s.viewDate().getFullYear()).toBe(2036);
    });

    it('lùi rồi tiến trả về đúng tháng cũ ở cả ba view', () => {
      for (const mode of ['day', 'month', 'year'] as const) {
        s.viewDate.set(d(2026, 3, 15));
        s.setViewMode(mode);
        s.navigatePrevious();
        s.navigateNext();
        expect(isSameDay(s.viewDate(), d(2026, 3, 1))).toBe(true);
      }
    });

    it('lùi qua mốc năm', () => {
      s.viewDate.set(d(2026, 1, 15));
      s.setViewMode('day');
      s.navigatePrevious();

      expect(s.viewDate().getFullYear()).toBe(2025);
      expect(s.viewDate().getMonth()).toBe(11);
    });

    it('toggleViewMode chạy vòng ngày -> tháng -> năm -> ngày', () => {
      expect(s.viewMode()).toBe('day');
      s.toggleViewMode();
      expect(s.viewMode()).toBe('month');
      s.toggleViewMode();
      expect(s.viewMode()).toBe('year');
      s.toggleViewMode();
      expect(s.viewMode()).toBe('day');
    });

    /** Chọn từ lưới thu hẹp dần: năm → tháng → ngày. */
    it('selectYear về view tháng, selectMonth về view ngày', () => {
      s.setViewMode('year');
      s.selectYear(2030);
      expect(s.viewDate().getFullYear()).toBe(2030);
      expect(s.viewMode()).toBe('month');

      s.selectMonth(11);
      expect(s.viewDate().getMonth()).toBe(11);
      expect(s.viewMode()).toBe('day');
    });

    /**
     * BUG-041: `viewDate` từng giữ ngày thật nên `setMonth`/`setFullYear` tràn
     * khi tháng đích ngắn hơn — 31/08 + 1 tháng = "31/09" = 01/10.
     */
    describe('không tràn tháng từ ngày 29/30/31', () => {
      it('dải bắt đầu 31/08: lịch thứ hai là tháng 9', () => {
        s.initRange([d(2026, 8, 31), null]);

        expect(s.viewDateNextMonth().getMonth()).toBe(8);
        expect(s.headerTitleNextMonth()).toBe('Tháng 9/2026');
        const sep6 = s
          .dayMatrixNextMonth()
          .flat()
          .find((c) => isSameDay(c.date, d(2026, 9, 6)));
        expect(sep6?.isCurrentMonth).toBe(true);
      });

      /** `viewDate` là signal công khai, ai đó vẫn có thể ghi ngày 31 vào. */
      it('viewDate bị ghi thẳng ngày 31/08 vẫn cho tháng kế là tháng 9', () => {
        s.viewDate.set(d(2026, 8, 31));
        expect(s.viewDateNextMonth().getMonth()).toBe(8);
      });

      it('"tiến" từ 31/01 ra tháng 2, "lùi" từ 31/03 cũng ra tháng 2', () => {
        s.setViewMode('day');
        s.initSingle(d(2026, 1, 31));
        s.navigateNext();
        expect(s.viewDate().getMonth()).toBe(1);
        expect(s.viewDate().getFullYear()).toBe(2026);

        s.initSingle(d(2026, 3, 31));
        s.navigatePrevious();
        expect(s.viewDate().getMonth()).toBe(1);
      });

      it('chọn tháng 2 khi đang xem từ ngày 31/01 vẫn ra tháng 2', () => {
        s.initSingle(d(2026, 1, 31));
        s.setViewMode('month');
        s.selectMonth(1);
        expect(s.viewDate().getMonth()).toBe(1);
      });

      it('chọn năm từ 29/02/2028 (nhuận) sang 2029 vẫn ở tháng 2', () => {
        s.initSingle(d(2028, 2, 29));
        s.setViewMode('year');
        s.selectYear(2029);
        expect(s.viewDate().getFullYear()).toBe(2029);
        expect(s.viewDate().getMonth()).toBe(1);
      });

      it('"tiến" một năm ở view tháng từ 29/02/2028 vẫn ở tháng 2', () => {
        s.initSingle(d(2028, 2, 29));
        s.setViewMode('month');
        s.navigateNext();
        expect(s.viewDate().getFullYear()).toBe(2029);
        expect(s.viewDate().getMonth()).toBe(1);
      });

      it('selectDay 31/08 rồi "tiến" ra tháng 9', () => {
        s.initSingle(null);
        s.selectDay(d(2026, 8, 31));
        s.navigateNext();
        expect(s.viewDate().getMonth()).toBe(8);
      });
    });
  });

  describe('chọn ngày — chế độ đơn', () => {
    beforeEach(() => s.initSingle(null));

    it('chọn xong ngay lần đầu', () => {
      const result = s.selectDay(d(2026, 3, 15));

      expect(result.completed).toBe(true);
      expect(isSameDay(result.value as Date, d(2026, 3, 15))).toBe(true);
      expect(isSameDay(s.selectedDate(), d(2026, 3, 15))).toBe(true);
    });

    it('chọn ngày khác thì thay hẳn giá trị cũ', () => {
      s.selectDay(d(2026, 3, 15));
      s.selectDay(d(2026, 4, 20));

      expect(isSameDay(s.selectedDate(), d(2026, 4, 20))).toBe(true);
      expect(isSameDay(s.viewDate(), d(2026, 4, 1))).toBe(true);
    });

    it('setHover không có tác dụng ở chế độ đơn', () => {
      s.setHover(d(2026, 3, 15));
      expect(s.hoverDate()).toBeNull();
    });
  });

  describe('chọn ngày — chế độ dải', () => {
    beforeEach(() => s.initRange(null));

    it('lần chọn đầu mở dải, chưa hoàn tất', () => {
      const result = s.selectDay(d(2026, 3, 10));

      expect(result.completed).toBe(false);
      expect(result.value).toEqual([s.rangeStart(), null]);
      expect(s.rangeEnd()).toBeNull();
    });

    it('lần chọn thứ hai chốt dải', () => {
      s.selectDay(d(2026, 3, 10));
      const result = s.selectDay(d(2026, 3, 20));

      expect(result.completed).toBe(true);
      expect(isSameDay(s.rangeStart(), d(2026, 3, 10))).toBe(true);
      expect(isSameDay(s.rangeEnd(), d(2026, 3, 20))).toBe(true);
    });

    /** Người dùng hay bấm ngày cuối trước — service tự xếp lại cho đúng chiều. */
    it('chọn ngược thứ tự thì tự hoán đổi hai đầu', () => {
      s.selectDay(d(2026, 3, 20));
      const result = s.selectDay(d(2026, 3, 10));

      expect(result.completed).toBe(true);
      expect(isSameDay(s.rangeStart(), d(2026, 3, 10))).toBe(true);
      expect(isSameDay(s.rangeEnd(), d(2026, 3, 20))).toBe(true);
      expect(result.value).toEqual([s.rangeStart(), s.rangeEnd()]);
    });

    it('chọn cùng một ngày hai lần ra dải một ngày', () => {
      s.selectDay(d(2026, 3, 15));
      const result = s.selectDay(d(2026, 3, 15));

      expect(result.completed).toBe(true);
      expect(isSameDay(s.rangeStart(), s.rangeEnd())).toBe(true);
    });

    /** Dải đã chốt rồi thì cú bấm tiếp theo bắt đầu dải MỚI, không nới dải cũ. */
    it('chọn lần thứ ba mở dải mới', () => {
      s.selectDay(d(2026, 3, 10));
      s.selectDay(d(2026, 3, 20));

      const result = s.selectDay(d(2026, 4, 5));

      expect(result.completed).toBe(false);
      expect(isSameDay(s.rangeStart(), d(2026, 4, 5))).toBe(true);
      expect(s.rangeEnd()).toBeNull();
    });

    it('setHover chỉ nhận khi đang dở dải', () => {
      // chưa chọn đầu nào
      s.setHover(d(2026, 3, 15));
      expect(s.hoverDate()).toBeNull();

      // đang dở -> nhận
      s.selectDay(d(2026, 3, 10));
      s.setHover(d(2026, 3, 15));
      expect(isSameDay(s.hoverDate(), d(2026, 3, 15))).toBe(true);

      // đã chốt -> không nhận nữa
      s.selectDay(d(2026, 3, 20));
      s.setHover(d(2026, 4, 1));
      expect(s.hoverDate()).toBeNull();
    });

    it('chốt dải thì xoá hover đang xem trước', () => {
      s.selectDay(d(2026, 3, 10));
      s.setHover(d(2026, 3, 15));
      s.selectDay(d(2026, 3, 20));

      expect(s.hoverDate()).toBeNull();
    });
  });

  describe('selectToday và clear', () => {
    it('chế độ đơn: chọn hôm nay và về view ngày', () => {
      s.initSingle(null);
      s.setViewMode('year');

      const result = s.selectToday();

      expect(result.completed).toBe(true);
      expect(s.viewMode()).toBe('day');
      expect(isSameDay(s.selectedDate(), new Date())).toBe(true);
    });

    /** Ở chế độ dải, "hôm nay" đặt CẢ HAI đầu — dải một ngày, không phải dải dở. */
    it('chế độ dải: hôm nay đặt cả hai đầu', () => {
      s.initRange(null);

      const result = s.selectToday();

      expect(result.completed).toBe(true);
      expect(isSameDay(s.rangeStart(), new Date())).toBe(true);
      expect(isSameDay(s.rangeEnd(), new Date())).toBe(true);
    });

    it('clear xoá mọi lựa chọn nhưng giữ chế độ và viewDate', () => {
      s.initRange([d(2026, 3, 10), d(2026, 3, 20)]);
      s.clear();

      expect(s.rangeStart()).toBeNull();
      expect(s.rangeEnd()).toBeNull();
      expect(s.selectedDate()).toBeNull();
      expect(s.hoverDate()).toBeNull();
      expect(s.selectionMode()).toBe('range');
      expect(isSameDay(s.viewDate(), d(2026, 3, 1))).toBe(true);
    });
  });

  describe('dữ liệu dẫn xuất', () => {
    beforeEach(() => s.viewDate.set(d(2026, 3, 15)));

    it('dayMatrix là lưới 7 cột của tháng đang xem', () => {
      const grid = s.dayMatrix();

      // Tháng 3/2026 còn 5 hàng: hàng thứ 6 toàn ngày tháng 4 nên bị bỏ.
      // Xem spec date-utils để biết luật cắt và hai ca đối chứng.
      expect(grid.length).toBe(5);
      expect(grid.filter((tuan) => tuan.every((o) => !o.isCurrentMonth))).toEqual([]);
      expect(grid.every((tuan) => tuan.length === 7)).toBe(true);
      expect(grid.flat().filter((control) => control.isCurrentMonth).length).toBe(31);
    });

    it('dayMatrix cập nhật khi đổi viewDate', () => {
      const before = s
        .dayMatrix()
        .flat()
        .filter((control) => control.isCurrentMonth).length;
      s.viewDate.set(d(2026, 2, 15));
      const after = s
        .dayMatrix()
        .flat()
        .filter((control) => control.isCurrentMonth).length;

      expect(before).toBe(31); // tháng 3
      expect(after).toBe(28); // tháng 2/2026 không nhuận
    });

    it('dayMatrix nhận ràng buộc từ signal min/max', () => {
      s.minDate.set(d(2026, 3, 10));
      const control = s
        .dayMatrix()
        .flat()
        .find((c) => isSameDay(c.date, d(2026, 3, 5)));

      expect(control?.isDisabled).toBe(true);
    });

    it('monthMatrix 4×3 và yearDecadeData 12 năm', () => {
      expect(s.monthMatrix().length).toBe(4);
      expect(s.monthMatrix().flat().length).toBe(12);
      expect(s.yearDecadeData().matrix.flat().length).toBe(12);
    });

    /** Tiêu đề đổi theo view đang mở — đây là thứ người dùng bấm để lên cấp. */
    it('headerTitle đổi theo viewMode', () => {
      s.setViewMode('day');
      expect(s.headerTitle()).toContain('2026');

      s.setViewMode('month');
      expect(s.headerTitle()).toBe('2026');

      s.setViewMode('year');
      expect(s.headerTitle()).toBe('2020-2029');
    });

    /** Bản dải hai tháng cần lưới tháng kế tiếp để hiện song song. */
    it('viewDateNextMonth và lưới kèm theo trỏ đúng tháng after', () => {
      expect(s.viewDateNextMonth().getMonth()).toBe(3);
      expect(
        s
          .dayMatrixNextMonth()
          .flat()
          .filter((control) => control.isCurrentMonth).length,
      ).toBe(30);
      expect(s.headerTitleNextMonth()).toContain('2026');
    });

    it('tháng 12 thì tháng kế tiếp sang năm after', () => {
      s.viewDate.set(d(2026, 12, 15));

      expect(s.viewDateNextMonth().getMonth()).toBe(0);
      expect(s.viewDateNextMonth().getFullYear()).toBe(2027);
    });
  });
});
