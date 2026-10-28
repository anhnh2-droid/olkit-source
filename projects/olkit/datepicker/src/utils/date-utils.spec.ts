import {
  cloneDate,
  endOfDay,
  formatDate,
  generateMonthMatrix,
  generateMonthsMatrix,
  generateYearsMatrix,
  isBetween,
  isDateDisabled,
  isSameDay,
  isSameMonth,
  isSameYear,
  isToday,
  parseDate,
  startOfDay,
} from './date-utils';

/**
 * Spec cho lớp hàm thuần của `ol-datepicker`.
 *
 * Toàn bộ logic lịch nằm ở đây chứ không ở component, nên khoá được ở mức này
 * thì sáu view con (day/month/year, header, footer, popup) chỉ còn phần hiển
 * thị. Không đụng DOM, không đụng token màu.
 *
 * Ngày cố định dùng trong spec: 15/03/2026 (Chủ nhật) — chọn tháng 3 vì nó bắt
 * đầu vào Chủ nhật ở năm này, tức trường hợp biên của lưới 6 tuần.
 */
describe('date-utils', () => {
  const d = (y: number, m: number, day: number) => new Date(y, m - 1, day);

  describe('startOfDay / endOfDay / cloneDate', () => {
    it('startOfDay xoá giờ phút giây, endOfDay đẩy tới 23:59:59.999', () => {
      const source = new Date(2026, 2, 15, 13, 45, 30, 500);

      expect(startOfDay(source).getHours()).toBe(0);
      expect(startOfDay(source).getMinutes()).toBe(0);
      expect(startOfDay(source).getMilliseconds()).toBe(0);

      expect(endOfDay(source).getHours()).toBe(23);
      expect(endOfDay(source).getMinutes()).toBe(59);
      expect(endOfDay(source).getMilliseconds()).toBe(999);
    });

    /** Cả ba hàm phải trả đối tượng MỚI — sửa kết quả không được ảnh hưởng đầu vào. */
    it('không hàm nào sửa đối tượng gốc', () => {
      const source = new Date(2026, 2, 15, 13, 45);
      const before = source.getTime();

      cloneDate(source).setFullYear(1999);
      startOfDay(source).setDate(1);
      endOfDay(source).setMonth(11);

      expect(source.getTime()).toBe(before);
    });
  });

  describe('isSameDay / isSameMonth / isSameYear', () => {
    it('so sánh theo mốc, bỏ qua giờ', () => {
      const morning = new Date(2026, 2, 15, 1, 0);
      const evening = new Date(2026, 2, 15, 23, 0);

      expect(isSameDay(morning, evening)).toBe(true);
      expect(isSameMonth(morning, d(2026, 3, 1))).toBe(true);
      expect(isSameYear(morning, d(2026, 12, 31))).toBe(true);
    });

    it('null và undefined trả false chứ không ném lỗi', () => {
      const date = d(2026, 3, 15);

      expect(isSameDay(null, date)).toBe(false);
      expect(isSameDay(date, undefined)).toBe(false);
      expect(isSameMonth(null, null)).toBe(false);
      expect(isSameYear(undefined, date)).toBe(false);
    });

    it('cùng ngày khác tháng thì isSameDay false', () => {
      expect(isSameDay(d(2026, 3, 15), d(2026, 4, 15))).toBe(false);
    });
  });

  it('isToday chỉ đúng với hôm nay', () => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    expect(isToday(today)).toBe(true);
    expect(isToday(yesterday)).toBe(false);
  });

  describe('isBetween', () => {
    const start = d(2026, 3, 10);
    const end = d(2026, 3, 20);

    it('inclusive mặc định tính cả hai đầu mút', () => {
      expect(isBetween(start, start, end)).toBe(true);
      expect(isBetween(end, start, end)).toBe(true);
      expect(isBetween(d(2026, 3, 15), start, end)).toBe(true);
    });

    it('inclusive=false loại hai đầu mút', () => {
      expect(isBetween(start, start, end, false)).toBe(false);
      expect(isBetween(end, start, end, false)).toBe(false);
      expect(isBetween(d(2026, 3, 15), start, end, false)).toBe(true);
    });

    /** Truyền ngược thứ tự vẫn phải đúng — hàm tự lấy min/max. */
    it('đảo đầu cuối không đổi kết quả', () => {
      expect(isBetween(d(2026, 3, 15), end, start)).toBe(true);
    });

    it('thiếu một đầu thì trả false', () => {
      expect(isBetween(d(2026, 3, 15), start, null)).toBe(false);
      expect(isBetween(d(2026, 3, 15), null, end)).toBe(false);
    });
  });

  describe('isDateDisabled', () => {
    const date = d(2026, 3, 15);

    it('chặn ngoài khoảng min/max, so theo mốc ngày chứ không theo giờ', () => {
      expect(isDateDisabled(date, d(2026, 3, 16), null)).toBe(true);
      expect(isDateDisabled(date, null, d(2026, 3, 14))).toBe(true);

      // đúng biên: bằng min hoặc bằng max thì KHÔNG bị chặn
      expect(isDateDisabled(date, d(2026, 3, 15), d(2026, 3, 15))).toBe(false);

      // min mang giờ muộn trong cùng ngày vẫn không chặn ngày đó
      expect(isDateDisabled(date, new Date(2026, 2, 15, 23, 0), null)).toBe(false);
    });

    it('daysDisabled đánh theo thứ trong tuần, 0 là Chủ nhật', () => {
      // 15/03/2026 là Chủ nhật
      expect(date.getDay()).toBe(0);
      expect(isDateDisabled(date, null, null, [0])).toBe(true);
      expect(isDateDisabled(date, null, null, [1, 2, 3])).toBe(false);
    });

    /**
     * Thứ tự ưu tiên là điểm dễ hiểu nhầm nhất: khi `datesEnabled` khác rỗng nó
     * biến thành DANH SÁCH TRẮNG — mọi ngày ngoài danh sách bị chặn, kể cả khi
     * không có tên trong `datesDisabled`.
     */
    it('datesEnabled khác rỗng là danh sách trắng', () => {
      expect(isDateDisabled(date, null, null, null, null, [d(2026, 3, 20)])).toBe(true);
      expect(isDateDisabled(date, null, null, null, null, [date])).toBe(false);
    });

    it('datesEnabled rỗng thì bỏ qua, không chặn gì', () => {
      expect(isDateDisabled(date, null, null, null, null, [])).toBe(false);
    });

    it('datesDisabled chặn đúng ngày có tên', () => {
      expect(isDateDisabled(date, null, null, null, [date])).toBe(true);
      expect(isDateDisabled(date, null, null, null, [d(2026, 3, 16)])).toBe(false);
    });

    it('min/max xét trước danh sách trắng', () => {
      // có tên trong datesEnabled nhưng vẫn nằm ngoài min -> vẫn bị chặn
      expect(isDateDisabled(date, d(2026, 4, 1), null, null, null, [date])).toBe(true);
    });
  });

  describe('formatDate', () => {
    const date = d(2026, 3, 5);

    it('mặc định DD/MM/YYYY, có đệm số 0', () => {
      expect(formatDate(date)).toBe('05/03/2026');
    });

    it('nhận các khuôn khác', () => {
      expect(formatDate(date, 'YYYY-MM-DD')).toBe('2026-03-05');
      expect(formatDate(date, 'MM/DD/YYYY')).toBe('03/05/2026');
      expect(formatDate(date, 'DD.MM.YY')).toBe('05.03.26');
    });

    /**
     * Hàm thay `YYYY` TRƯỚC `YY`. Nếu đảo thứ tự thì `YYYY` sẽ bị `YY` ăn mất
     * hai ký tự đầu và ra `2626`. Khoá lại để không ai đổi thứ tự replace.
     */
    it('YYYY không bị YY cắn mất', () => {
      expect(formatDate(date, 'YYYY')).toBe('2026');
    });

    it('rỗng khi không có ngày hoặc ngày hỏng', () => {
      expect(formatDate(null)).toBe('');
      expect(formatDate(undefined)).toBe('');
      expect(formatDate(new Date('khong-phai-date'))).toBe('');
    });
  });

  describe('parseDate', () => {
    it('đọc đúng khuôn mặc định', () => {
      const result = parseDate('05/03/2026');
      expect(result).not.toBeNull();
      expect(isSameDay(result, d(2026, 3, 5))).toBe(true);
    });

    it('chấp nhận cả ba dấu ngăn: / - .', () => {
      for (const text of ['05/03/2026', '05-03-2026', '05.03.2026']) {
        expect(isSameDay(parseDate(text), d(2026, 3, 5))).toBe(true);
      }
    });

    it('đọc theo khuôn được chỉ định', () => {
      expect(isSameDay(parseDate('2026-03-05', 'YYYY-MM-DD'), d(2026, 3, 5))).toBe(true);
      expect(isSameDay(parseDate('03/05/2026', 'MM/DD/YYYY'), d(2026, 3, 5))).toBe(true);
    });

    /**
     * Chỗ này hàm làm hơn mức bình thường: sau khi dựng `new Date(...)` nó đối
     * chiếu lại ngày/tháng/năm. Không có bước đó thì 31/02 sẽ lặng lẽ thành
     * 03/03 chứ không báo lỗi.
     */
    it('từ chối ngày tràn tháng thay vì tự dồn morning tháng sau', () => {
      expect(parseDate('31/02/2026')).toBeNull();
      expect(parseDate('31/04/2026')).toBeNull();
      expect(parseDate('30/02/2026')).toBeNull();
    });

    it('nhận 29/02 của năm nhuận và từ chối của năm thường', () => {
      expect(isSameDay(parseDate('29/02/2024'), d(2024, 2, 29))).toBe(true);
      expect(parseDate('29/02/2026')).toBeNull();
    });

    it('trả null khi chuỗi rỗng, thiếu phần, hoặc số ngoài khoảng', () => {
      expect(parseDate('')).toBeNull();
      expect(parseDate('   ')).toBeNull();
      expect(parseDate('05/03')).toBeNull();
      expect(parseDate('05/13/2026')).toBeNull();
      expect(parseDate('00/03/2026')).toBeNull();
      expect(parseDate('abc/def/ghi')).toBeNull();
    });

    it('khuôn lạ thì giao cho Date tự đọc', () => {
      expect(parseDate('2026-03-05T00:00:00', 'LA')).not.toBeNull();
      expect(parseDate('khong-phai-date', 'LA')).toBeNull();
    });
  });

  describe('generateMonthMatrix', () => {
    const march = d(2026, 3, 15);

    it('mỗi tuần đủ 7 ngày, số tuần là 5 hoặc 6', () => {
      for (const month of [d(2026, 2, 1), d(2026, 3, 1), d(2024, 2, 1)]) {
        const grid = generateMonthMatrix(month);
        expect(grid.every((week) => week.length === 7)).toBe(true);
        expect([4, 5, 6]).toContain(grid.length);
      }
    });

    /**
     * Hàng thứ 6 gồm TOÀN ngày tháng sau bị bỏ. Đo 84 tháng (2024–2030): 66
     * tháng (78,6%) rơi vào ca này — dòng số mờ vô nghĩa dưới đáy lịch.
     *
     * Hai ca dưới là ĐỐI CHỨNG DƯƠNG và ÂM của cùng một luật, nên phải giữ cả
     * hai: chỉ kiểm ca cắt thì một bản sửa cắt cứng `slice(0, 5)` vẫn xanh,
     * trong khi nó ăn mất ngày 30 và 31 của tháng 8/2026.
     */
    it('bỏ hàng cuối khi nó toàn ngày ngoài tháng (9/2026)', () => {
      const grid = generateMonthMatrix(d(2026, 9, 15));
      expect(grid.length).toBe(5);
      expect(grid.flat().filter((o) => o.isCurrentMonth).length).toBe(30);
      // không hàng nào còn toàn ngày ngoài tháng
      expect(grid.filter((week) => week.every((o) => !o.isCurrentMonth))).toEqual([]);
    });

    it('GIỮ 6 hàng khi hàng cuối còn ngày trong tháng (8/2026)', () => {
      const grid = generateMonthMatrix(d(2026, 8, 15));
      expect(grid.length).toBe(6);
      // 30 và 31 nằm ở hàng cuối — cắt cứng xuống 5 là mất chúng
      const lastRowDays = grid[5].filter((o) => o.isCurrentMonth).map((o) => o.dayNumber);
      expect(lastRowDays).toEqual([30, 31]);
      expect(grid.flat().filter((o) => o.isCurrentMonth).length).toBe(31);
    });

    it('mọi tháng 2024–2030: đủ ngày, không hàng rỗng', () => {
      const rowCountTally: Record<number, number> = {};
      for (let y = 2024; y <= 2030; y++) {
        for (let m = 1; m <= 12; m++) {
          const grid = generateMonthMatrix(d(y, m, 1));
          const daysInMonth = new Date(y, m, 0).getDate();
          // 1. không mất ngày nào của tháng
          expect(grid.flat().filter((o) => o.isCurrentMonth).length).toBe(daysInMonth);
          // 2. không còn hàng nào toàn ngày ngoài tháng
          expect(grid.filter((week) => week.every((o) => !o.isCurrentMonth))).toEqual([]);
          rowCountTally[grid.length] = (rowCountTally[grid.length] ?? 0) + 1;
        }
      }
      // ĐỐI CHỨNG: cả ba nhánh phải chạy thật. Neo vào phân bố cụ thể để một
      // bản sửa cắt cứng (luôn 5 hàng) không thể xanh — nó sẽ ra {5: 84}.
      expect(rowCountTally).toEqual({ 4: 1, 5: 65, 6: 18 });
      // 2/2026 vừa khít 4 tuần -> HAI hàng cuối rỗng, phải bỏ cả hai
      expect(generateMonthMatrix(d(2026, 2, 1)).length).toBe(4);
    });

    it('cột đầu luôn là Chủ nhật', () => {
      const grid = generateMonthMatrix(march);
      expect(grid.every((week) => week[0].date.getDay() === 0)).toBe(true);
    });

    it('ngày tràn từ tháng trước/sau có isCurrentMonth false', () => {
      const grid = generateMonthMatrix(d(2026, 4, 15)).flat();
      const inMonth = grid.filter((control) => control.isCurrentMonth);

      expect(inMonth.length).toBe(30); // tháng 4 có 30 ngày
      expect(inMonth.every((control) => control.date.getMonth() === 3)).toBe(true);
      expect(grid.some((control) => !control.isCurrentMonth)).toBe(true);
    });

    it('đánh dấu ngày đang chọn', () => {
      const selected = d(2026, 3, 15);
      const control = generateMonthMatrix(march, { selectedDate: selected })
        .flat()
        .find((c) => isSameDay(c.date, selected));

      expect(control?.isSelected).toBe(true);
    });

    it('đánh dấu hai đầu và phần giữa của dải', () => {
      const start = d(2026, 3, 10);
      const end = d(2026, 3, 20);
      const grid = generateMonthMatrix(march, { rangeStart: start, rangeEnd: end }).flat();

      expect(grid.find((control) => isSameDay(control.date, start))?.isRangeStart).toBe(true);
      expect(grid.find((control) => isSameDay(control.date, end))?.isRangeEnd).toBe(true);
      expect(grid.find((control) => isSameDay(control.date, d(2026, 3, 15)))?.isInRange).toBe(true);

      // hai đầu mút KHÔNG tính là isInRange (isBetween gọi với inclusive=false)
      expect(grid.find((control) => isSameDay(control.date, start))?.isInRange).toBe(false);
    });

    /** Chọn ngược thứ tự thì hàm tự hoán đổi để tô đúng chiều. */
    it('dải chọn ngược vẫn tô đúng', () => {
      const grid = generateMonthMatrix(march, {
        rangeStart: d(2026, 3, 20),
        rangeEnd: d(2026, 3, 10),
      }).flat();

      expect(grid.find((control) => isSameDay(control.date, d(2026, 3, 10)))?.isRangeStart).toBe(
        true,
      );
      expect(grid.find((control) => isSameDay(control.date, d(2026, 3, 20)))?.isRangeEnd).toBe(
        true,
      );
    });

    /**
     * Khi mới chọn một đầu và đang rê chuột, `hoverDate` đóng vai đầu còn lại
     * để xem trước dải. Cờ `isRangeHover` phân biệt trạng thái xem trước này với
     * dải đã chốt.
     */
    it('hoverDate dựng dải xem trước khi chưa chọn đầu thứ hai', () => {
      const grid = generateMonthMatrix(march, {
        rangeStart: d(2026, 3, 10),
        hoverDate: d(2026, 3, 20),
      }).flat();

      const middle = grid.find((control) => isSameDay(control.date, d(2026, 3, 15)));
      expect(middle?.isInRange).toBe(true);
      expect(middle?.isRangeHover).toBe(true);
    });

    it('truyền ràng buộc xuống từng ô', () => {
      const grid = generateMonthMatrix(march, { minDate: d(2026, 3, 10) }).flat();

      expect(grid.find((control) => isSameDay(control.date, d(2026, 3, 5)))?.isDisabled).toBe(true);
      expect(grid.find((control) => isSameDay(control.date, d(2026, 3, 15)))?.isDisabled).toBe(
        false,
      );
    });
  });

  describe('generateMonthsMatrix', () => {
    it('4 hàng × 3 cột, đủ 12 tháng theo thứ tự', () => {
      const grid = generateMonthsMatrix(d(2026, 3, 15));

      expect(grid.length).toBe(4);
      expect(grid.every((h) => h.length === 3)).toBe(true);
      expect(grid.flat().map((control) => control.monthIndex)).toEqual([...Array(12).keys()]);
    });

    it('đánh dấu tháng đang chọn trong đúng năm', () => {
      const grid = generateMonthsMatrix(d(2026, 3, 15), d(2026, 5, 1)).flat();

      expect(grid[4].isSelected).toBe(true);
      // cùng tháng nhưng khác năm thì không tính
      expect(generateMonthsMatrix(d(2026, 3, 15), d(2025, 5, 1)).flat()[4].isSelected).toBe(false);
    });

    /** Chặn theo THÁNG: chỉ khoá khi cả tháng nằm ngoài khoảng. */
    it('tháng chứa min hoặc max không bị khoá', () => {
      const grid = generateMonthsMatrix(d(2026, 3, 15), null, d(2026, 3, 20)).flat();

      expect(grid[1].isDisabled).toBe(true); // tháng 2 hết hẳn trước min
      expect(grid[2].isDisabled).toBe(false); // tháng 3 chứa min
      expect(grid[3].isDisabled).toBe(false);
    });
  });

  describe('generateYearsMatrix', () => {
    it('4 hàng × 3 cột, 12 năm liên tiếp', () => {
      const { matrix } = generateYearsMatrix(d(2026, 3, 15));

      expect(matrix.length).toBe(4);
      expect(matrix.flat().length).toBe(12);

      const years = matrix.flat().map((control) => control.year);
      expect(years).toEqual(years.map((_, i) => years[0] + i));
    });

    /**
     * Thập kỷ cố ý lệch một năm mỗi đầu: lưới chứa 2019–2030 nhưng tiêu đề chỉ
     * ghi 2020–2029. Hai năm thừa là phần "tràn" hiển thị mờ, y như ngày tràn ở
     * lưới tháng. Khoá lại vì nhìn số liệu rất dễ tưởng lệch.
     */
    it('lưới rộng hơn nhãn đúng một năm mỗi đầu', () => {
      const { startYear, endYear, matrix } = generateYearsMatrix(d(2026, 3, 15));
      const years = matrix.flat().map((control) => control.year);

      expect(startYear).toBe(2020);
      expect(endYear).toBe(2029);
      expect(years[0]).toBe(2019);
      expect(years[years.length - 1]).toBe(2030);
    });

    it('đánh dấu năm đang chọn', () => {
      const { matrix } = generateYearsMatrix(d(2026, 3, 15), d(2026, 1, 1));
      expect(matrix.flat().find((control) => control.year === 2026)?.isSelected).toBe(true);
    });

    it('khoá năm ngoài khoảng min/max', () => {
      const { matrix } = generateYearsMatrix(d(2026, 3, 15), null, d(2025, 1, 1), d(2027, 1, 1));
      const lookup = (y: number) => matrix.flat().find((control) => control.year === y)?.isDisabled;

      expect(lookup(2024)).toBe(true);
      expect(lookup(2025)).toBe(false);
      expect(lookup(2027)).toBe(false);
      expect(lookup(2028)).toBe(true);
    });
  });
});
