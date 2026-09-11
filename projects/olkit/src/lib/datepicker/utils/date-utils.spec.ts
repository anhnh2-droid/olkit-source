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
      const goc = new Date(2026, 2, 15, 13, 45, 30, 500);

      expect(startOfDay(goc).getHours()).toBe(0);
      expect(startOfDay(goc).getMinutes()).toBe(0);
      expect(startOfDay(goc).getMilliseconds()).toBe(0);

      expect(endOfDay(goc).getHours()).toBe(23);
      expect(endOfDay(goc).getMinutes()).toBe(59);
      expect(endOfDay(goc).getMilliseconds()).toBe(999);
    });

    /** Cả ba hàm phải trả đối tượng MỚI — sửa kết quả không được ảnh hưởng đầu vào. */
    it('không hàm nào sửa đối tượng gốc', () => {
      const goc = new Date(2026, 2, 15, 13, 45);
      const truoc = goc.getTime();

      cloneDate(goc).setFullYear(1999);
      startOfDay(goc).setDate(1);
      endOfDay(goc).setMonth(11);

      expect(goc.getTime()).toBe(truoc);
    });
  });

  describe('isSameDay / isSameMonth / isSameYear', () => {
    it('so sánh theo mốc, bỏ qua giờ', () => {
      const sang = new Date(2026, 2, 15, 1, 0);
      const toi = new Date(2026, 2, 15, 23, 0);

      expect(isSameDay(sang, toi)).toBe(true);
      expect(isSameMonth(sang, d(2026, 3, 1))).toBe(true);
      expect(isSameYear(sang, d(2026, 12, 31))).toBe(true);
    });

    it('null và undefined trả false chứ không ném lỗi', () => {
      const ngay = d(2026, 3, 15);

      expect(isSameDay(null, ngay)).toBe(false);
      expect(isSameDay(ngay, undefined)).toBe(false);
      expect(isSameMonth(null, null)).toBe(false);
      expect(isSameYear(undefined, ngay)).toBe(false);
    });

    it('cùng ngày khác tháng thì isSameDay false', () => {
      expect(isSameDay(d(2026, 3, 15), d(2026, 4, 15))).toBe(false);
    });
  });

  it('isToday chỉ đúng với hôm nay', () => {
    const homNay = new Date();
    const homQua = new Date();
    homQua.setDate(homQua.getDate() - 1);

    expect(isToday(homNay)).toBe(true);
    expect(isToday(homQua)).toBe(false);
  });

  describe('isBetween', () => {
    const dau = d(2026, 3, 10);
    const cuoi = d(2026, 3, 20);

    it('inclusive mặc định tính cả hai đầu mút', () => {
      expect(isBetween(dau, dau, cuoi)).toBe(true);
      expect(isBetween(cuoi, dau, cuoi)).toBe(true);
      expect(isBetween(d(2026, 3, 15), dau, cuoi)).toBe(true);
    });

    it('inclusive=false loại hai đầu mút', () => {
      expect(isBetween(dau, dau, cuoi, false)).toBe(false);
      expect(isBetween(cuoi, dau, cuoi, false)).toBe(false);
      expect(isBetween(d(2026, 3, 15), dau, cuoi, false)).toBe(true);
    });

    /** Truyền ngược thứ tự vẫn phải đúng — hàm tự lấy min/max. */
    it('đảo đầu cuối không đổi kết quả', () => {
      expect(isBetween(d(2026, 3, 15), cuoi, dau)).toBe(true);
    });

    it('thiếu một đầu thì trả false', () => {
      expect(isBetween(d(2026, 3, 15), dau, null)).toBe(false);
      expect(isBetween(d(2026, 3, 15), null, cuoi)).toBe(false);
    });
  });

  describe('isDateDisabled', () => {
    const ngay = d(2026, 3, 15);

    it('chặn ngoài khoảng min/max, so theo mốc ngày chứ không theo giờ', () => {
      expect(isDateDisabled(ngay, d(2026, 3, 16), null)).toBe(true);
      expect(isDateDisabled(ngay, null, d(2026, 3, 14))).toBe(true);

      // đúng biên: bằng min hoặc bằng max thì KHÔNG bị chặn
      expect(isDateDisabled(ngay, d(2026, 3, 15), d(2026, 3, 15))).toBe(false);

      // min mang giờ muộn trong cùng ngày vẫn không chặn ngày đó
      expect(isDateDisabled(ngay, new Date(2026, 2, 15, 23, 0), null)).toBe(false);
    });

    it('daysDisabled đánh theo thứ trong tuần, 0 là Chủ nhật', () => {
      // 15/03/2026 là Chủ nhật
      expect(ngay.getDay()).toBe(0);
      expect(isDateDisabled(ngay, null, null, [0])).toBe(true);
      expect(isDateDisabled(ngay, null, null, [1, 2, 3])).toBe(false);
    });

    /**
     * Thứ tự ưu tiên là điểm dễ hiểu nhầm nhất: khi `datesEnabled` khác rỗng nó
     * biến thành DANH SÁCH TRẮNG — mọi ngày ngoài danh sách bị chặn, kể cả khi
     * không có tên trong `datesDisabled`.
     */
    it('datesEnabled khác rỗng là danh sách trắng', () => {
      expect(isDateDisabled(ngay, null, null, null, null, [d(2026, 3, 20)])).toBe(true);
      expect(isDateDisabled(ngay, null, null, null, null, [ngay])).toBe(false);
    });

    it('datesEnabled rỗng thì bỏ qua, không chặn gì', () => {
      expect(isDateDisabled(ngay, null, null, null, null, [])).toBe(false);
    });

    it('datesDisabled chặn đúng ngày có tên', () => {
      expect(isDateDisabled(ngay, null, null, null, [ngay])).toBe(true);
      expect(isDateDisabled(ngay, null, null, null, [d(2026, 3, 16)])).toBe(false);
    });

    it('min/max xét trước danh sách trắng', () => {
      // có tên trong datesEnabled nhưng vẫn nằm ngoài min -> vẫn bị chặn
      expect(isDateDisabled(ngay, d(2026, 4, 1), null, null, null, [ngay])).toBe(true);
    });
  });

  describe('formatDate', () => {
    const ngay = d(2026, 3, 5);

    it('mặc định DD/MM/YYYY, có đệm số 0', () => {
      expect(formatDate(ngay)).toBe('05/03/2026');
    });

    it('nhận các khuôn khác', () => {
      expect(formatDate(ngay, 'YYYY-MM-DD')).toBe('2026-03-05');
      expect(formatDate(ngay, 'MM/DD/YYYY')).toBe('03/05/2026');
      expect(formatDate(ngay, 'DD.MM.YY')).toBe('05.03.26');
    });

    /**
     * Hàm thay `YYYY` TRƯỚC `YY`. Nếu đảo thứ tự thì `YYYY` sẽ bị `YY` ăn mất
     * hai ký tự đầu và ra `2626`. Khoá lại để không ai đổi thứ tự replace.
     */
    it('YYYY không bị YY cắn mất', () => {
      expect(formatDate(ngay, 'YYYY')).toBe('2026');
    });

    it('rỗng khi không có ngày hoặc ngày hỏng', () => {
      expect(formatDate(null)).toBe('');
      expect(formatDate(undefined)).toBe('');
      expect(formatDate(new Date('khong-phai-ngay'))).toBe('');
    });
  });

  describe('parseDate', () => {
    it('đọc đúng khuôn mặc định', () => {
      const kq = parseDate('05/03/2026');
      expect(kq).not.toBeNull();
      expect(isSameDay(kq, d(2026, 3, 5))).toBe(true);
    });

    it('chấp nhận cả ba dấu ngăn: / - .', () => {
      for (const chuoi of ['05/03/2026', '05-03-2026', '05.03.2026']) {
        expect(isSameDay(parseDate(chuoi), d(2026, 3, 5))).toBe(true);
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
    it('từ chối ngày tràn tháng thay vì tự dồn sang tháng sau', () => {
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
      expect(parseDate('khong-phai-ngay', 'LA')).toBeNull();
    });
  });

  describe('generateMonthMatrix', () => {
    const thang3 = d(2026, 3, 15);

    it('luôn 6 tuần × 7 ngày, không phụ thuộc tháng', () => {
      for (const thang of [d(2026, 2, 1), d(2026, 3, 1), d(2024, 2, 1)]) {
        const luoi = generateMonthMatrix(thang);
        expect(luoi.length).toBe(6);
        expect(luoi.every((tuan) => tuan.length === 7)).toBe(true);
      }
    });

    it('cột đầu luôn là Chủ nhật', () => {
      const luoi = generateMonthMatrix(thang3);
      expect(luoi.every((tuan) => tuan[0].date.getDay() === 0)).toBe(true);
    });

    it('ngày tràn từ tháng trước/sau có isCurrentMonth false', () => {
      const luoi = generateMonthMatrix(d(2026, 4, 15)).flat();
      const trongThang = luoi.filter((o) => o.isCurrentMonth);

      expect(trongThang.length).toBe(30); // tháng 4 có 30 ngày
      expect(trongThang.every((o) => o.date.getMonth() === 3)).toBe(true);
      expect(luoi.some((o) => !o.isCurrentMonth)).toBe(true);
    });

    it('đánh dấu ngày đang chọn', () => {
      const chon = d(2026, 3, 15);
      const o = generateMonthMatrix(thang3, { selectedDate: chon })
        .flat()
        .find((c) => isSameDay(c.date, chon));

      expect(o?.isSelected).toBe(true);
    });

    it('đánh dấu hai đầu và phần giữa của dải', () => {
      const dau = d(2026, 3, 10);
      const cuoi = d(2026, 3, 20);
      const luoi = generateMonthMatrix(thang3, { rangeStart: dau, rangeEnd: cuoi }).flat();

      expect(luoi.find((o) => isSameDay(o.date, dau))?.isRangeStart).toBe(true);
      expect(luoi.find((o) => isSameDay(o.date, cuoi))?.isRangeEnd).toBe(true);
      expect(luoi.find((o) => isSameDay(o.date, d(2026, 3, 15)))?.isInRange).toBe(true);

      // hai đầu mút KHÔNG tính là isInRange (isBetween gọi với inclusive=false)
      expect(luoi.find((o) => isSameDay(o.date, dau))?.isInRange).toBe(false);
    });

    /** Chọn ngược thứ tự thì hàm tự hoán đổi để tô đúng chiều. */
    it('dải chọn ngược vẫn tô đúng', () => {
      const luoi = generateMonthMatrix(thang3, {
        rangeStart: d(2026, 3, 20),
        rangeEnd: d(2026, 3, 10),
      }).flat();

      expect(luoi.find((o) => isSameDay(o.date, d(2026, 3, 10)))?.isRangeStart).toBe(true);
      expect(luoi.find((o) => isSameDay(o.date, d(2026, 3, 20)))?.isRangeEnd).toBe(true);
    });

    /**
     * Khi mới chọn một đầu và đang rê chuột, `hoverDate` đóng vai đầu còn lại
     * để xem trước dải. Cờ `isRangeHover` phân biệt trạng thái xem trước này với
     * dải đã chốt.
     */
    it('hoverDate dựng dải xem trước khi chưa chọn đầu thứ hai', () => {
      const luoi = generateMonthMatrix(thang3, {
        rangeStart: d(2026, 3, 10),
        hoverDate: d(2026, 3, 20),
      }).flat();

      const giua = luoi.find((o) => isSameDay(o.date, d(2026, 3, 15)));
      expect(giua?.isInRange).toBe(true);
      expect(giua?.isRangeHover).toBe(true);
    });

    it('truyền ràng buộc xuống từng ô', () => {
      const luoi = generateMonthMatrix(thang3, { minDate: d(2026, 3, 10) }).flat();

      expect(luoi.find((o) => isSameDay(o.date, d(2026, 3, 5)))?.isDisabled).toBe(true);
      expect(luoi.find((o) => isSameDay(o.date, d(2026, 3, 15)))?.isDisabled).toBe(false);
    });
  });

  describe('generateMonthsMatrix', () => {
    it('4 hàng × 3 cột, đủ 12 tháng theo thứ tự', () => {
      const luoi = generateMonthsMatrix(d(2026, 3, 15));

      expect(luoi.length).toBe(4);
      expect(luoi.every((h) => h.length === 3)).toBe(true);
      expect(luoi.flat().map((o) => o.monthIndex)).toEqual([...Array(12).keys()]);
    });

    it('đánh dấu tháng đang chọn trong đúng năm', () => {
      const luoi = generateMonthsMatrix(d(2026, 3, 15), d(2026, 5, 1)).flat();

      expect(luoi[4].isSelected).toBe(true);
      // cùng tháng nhưng khác năm thì không tính
      expect(generateMonthsMatrix(d(2026, 3, 15), d(2025, 5, 1)).flat()[4].isSelected).toBe(false);
    });

    /** Chặn theo THÁNG: chỉ khoá khi cả tháng nằm ngoài khoảng. */
    it('tháng chứa min hoặc max không bị khoá', () => {
      const luoi = generateMonthsMatrix(d(2026, 3, 15), null, d(2026, 3, 20)).flat();

      expect(luoi[1].isDisabled).toBe(true); // tháng 2 hết hẳn trước min
      expect(luoi[2].isDisabled).toBe(false); // tháng 3 chứa min
      expect(luoi[3].isDisabled).toBe(false);
    });
  });

  describe('generateYearsMatrix', () => {
    it('4 hàng × 3 cột, 12 năm liên tiếp', () => {
      const { matrix } = generateYearsMatrix(d(2026, 3, 15));

      expect(matrix.length).toBe(4);
      expect(matrix.flat().length).toBe(12);

      const nam = matrix.flat().map((o) => o.year);
      expect(nam).toEqual(nam.map((_, i) => nam[0] + i));
    });

    /**
     * Thập kỷ cố ý lệch một năm mỗi đầu: lưới chứa 2019–2030 nhưng tiêu đề chỉ
     * ghi 2020–2029. Hai năm thừa là phần "tràn" hiển thị mờ, y như ngày tràn ở
     * lưới tháng. Khoá lại vì nhìn số liệu rất dễ tưởng lệch.
     */
    it('lưới rộng hơn nhãn đúng một năm mỗi đầu', () => {
      const { startYear, endYear, matrix } = generateYearsMatrix(d(2026, 3, 15));
      const nam = matrix.flat().map((o) => o.year);

      expect(startYear).toBe(2020);
      expect(endYear).toBe(2029);
      expect(nam[0]).toBe(2019);
      expect(nam[nam.length - 1]).toBe(2030);
    });

    it('đánh dấu năm đang chọn', () => {
      const { matrix } = generateYearsMatrix(d(2026, 3, 15), d(2026, 1, 1));
      expect(matrix.flat().find((o) => o.year === 2026)?.isSelected).toBe(true);
    });

    it('khoá năm ngoài khoảng min/max', () => {
      const { matrix } = generateYearsMatrix(d(2026, 3, 15), null, d(2025, 1, 1), d(2027, 1, 1));
      const tra = (y: number) => matrix.flat().find((o) => o.year === y)?.isDisabled;

      expect(tra(2024)).toBe(true);
      expect(tra(2025)).toBe(false);
      expect(tra(2027)).toBe(false);
      expect(tra(2028)).toBe(true);
    });
  });
});
