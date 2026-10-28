import { DayCell, MonthCell, YearCell } from '../datepicker.types';

/**
 * Giao diện datepicker dùng bản **_VI** theo Figma #1149:51169 (`CN`·`T2`…`T7`,
 * tiêu đề `Tháng 6/2025`). Bản `_EN` giữ lại cho nơi gọi cần tiếng Anh, hiện
 * không component nào đọc — đừng tưởng là rác rồi xoá.
 */
export const WEEKDAYS_SHORT_VI = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
export const WEEKDAYS_SHORT_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const MONTHS_SHORT_VI = [
  'Thg 1',
  'Thg 2',
  'Thg 3',
  'Thg 4',
  'Thg 5',
  'Thg 6',
  'Thg 7',
  'Thg 8',
  'Thg 9',
  'Thg 10',
  'Thg 11',
  'Thg 12',
];

export const MONTHS_FULL_VI = [
  'Tháng 1',
  'Tháng 2',
  'Tháng 3',
  'Tháng 4',
  'Tháng 5',
  'Tháng 6',
  'Tháng 7',
  'Tháng 8',
  'Tháng 9',
  'Tháng 10',
  'Tháng 11',
  'Tháng 12',
];

export const MONTHS_FULL_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function cloneDate(date: Date): Date {
  return new Date(date.getTime());
}

export function startOfDay(date: Date): Date {
  const d = cloneDate(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date: Date): Date {
  const d = cloneDate(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function isSameDay(d1: Date | null | undefined, d2: Date | null | undefined): boolean {
  if (!d1 || !d2) return false;
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

export function isSameMonth(d1: Date | null | undefined, d2: Date | null | undefined): boolean {
  if (!d1 || !d2) return false;
  return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth();
}

export function isSameYear(d1: Date | null | undefined, d2: Date | null | undefined): boolean {
  if (!d1 || !d2) return false;
  return d1.getFullYear() === d2.getFullYear();
}

export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

export function isBetween(
  date: Date,
  start: Date | null | undefined,
  end: Date | null | undefined,
  inclusive = true,
): boolean {
  if (!start || !end) return false;
  const time = startOfDay(date).getTime();
  const startTime = startOfDay(start).getTime();
  const endTime = startOfDay(end).getTime();

  const min = Math.min(startTime, endTime);
  const max = Math.max(startTime, endTime);

  return inclusive ? time >= min && time <= max : time > min && time < max;
}

export function isDateDisabled(
  date: Date,
  minDate?: Date | null,
  maxDate?: Date | null,
  daysDisabled?: number[] | null,
  datesDisabled?: Date[] | null,
  datesEnabled?: Date[] | null,
): boolean {
  const target = startOfDay(date).getTime();

  if (minDate && target < startOfDay(minDate).getTime()) {
    return true;
  }

  if (maxDate && target > startOfDay(maxDate).getTime()) {
    return true;
  }

  if (daysDisabled && daysDisabled.includes(date.getDay())) {
    return true;
  }

  if (datesEnabled && datesEnabled.length > 0) {
    const isExplicitlyEnabled = datesEnabled.some((d) => isSameDay(d, date));
    if (!isExplicitlyEnabled) return true;
  }

  if (datesDisabled && datesDisabled.length > 0) {
    const isExplicitlyDisabled = datesDisabled.some((d) => isSameDay(d, date));
    if (isExplicitlyDisabled) return true;
  }

  return false;
}

export function formatDate(date: Date | null | undefined, format = 'DD/MM/YYYY'): string {
  if (!date || isNaN(date.getTime())) return '';

  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear().toString();

  return format
    .replace('YYYY', year)
    .replace('YY', year.slice(-2))
    .replace('MM', month)
    .replace('DD', day);
}

export function parseDate(dateStr: string, format = 'DD/MM/YYYY'): Date | null {
  if (!dateStr || !dateStr.trim()) return null;

  const clean = dateStr.trim();
  let day = 1;
  let month = 1;
  let year = new Date().getFullYear();

  if (format === 'DD/MM/YYYY') {
    const parts = clean.split(/[-/.]/);
    if (parts.length >= 3) {
      day = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10);
      year = parseInt(parts[2], 10);
    } else {
      return null;
    }
  } else if (format === 'YYYY-MM-DD') {
    const parts = clean.split(/[-/.]/);
    if (parts.length >= 3) {
      year = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10);
      day = parseInt(parts[2], 10);
    } else {
      return null;
    }
  } else if (format === 'MM/DD/YYYY') {
    const parts = clean.split(/[-/.]/);
    if (parts.length >= 3) {
      month = parseInt(parts[0], 10);
      day = parseInt(parts[1], 10);
      year = parseInt(parts[2], 10);
    } else {
      return null;
    }
  } else {
    const d = new Date(clean);
    return isNaN(d.getTime()) ? null : d;
  }

  if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > 31) return null;

  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed;
}

/**
 * Dựng lưới ngày cho khung lịch: 6 tuần, rồi BỎ tuần cuối nếu nó không chứa
 * ngày nào của tháng đang xem.
 *
 * Vì sao: bản cũ luôn trả cứng 6 hàng. Đo 84 tháng (2024–2030) thì **66 tháng
 * (78,6%)** có hàng thứ 6 gồm TOÀN ngày tháng sau — một dòng số mờ vô nghĩa
 * nằm dưới cùng, người dùng tưởng bấm được. Không phải ca hiếm mà là đa số.
 *
 * Không cắt cứng xuống 5 hàng: 18 tháng còn lại (ví dụ 8/2026, hàng cuối
 * `30 31 1 2 3 4 5`) thực sự cần hàng thứ 6 — cắt cứng là mất ngày 30, 31.
 * Điều kiện phải là "toàn bộ hàng nằm ngoài tháng", không phải "đủ 6 hàng".
 */
export function generateMonthMatrix(
  viewDate: Date,
  options: {
    selectedDate?: Date | null;
    rangeStart?: Date | null;
    rangeEnd?: Date | null;
    hoverDate?: Date | null;
    minDate?: Date | null;
    maxDate?: Date | null;
    daysDisabled?: number[] | null;
    datesDisabled?: Date[] | null;
    datesEnabled?: Date[] | null;
  } = {},
): DayCell[][] {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  // First day of current month
  const firstDay = new Date(year, month, 1);
  const firstDayOfWeek = firstDay.getDay(); // 0 (Sun) to 6 (Sat)

  // Starting date is the first Sunday on or before firstDay
  const startDate = new Date(year, month, 1 - firstDayOfWeek);

  const matrix: DayCell[][] = [];
  let current = cloneDate(startDate);

  const selDate = options.selectedDate;
  const rStart = options.rangeStart;
  const rEnd = options.rangeEnd;
  const hDate = options.hoverDate;

  // Determine active range bounds for highlight
  let effectiveRangeStart: Date | null = null;
  let effectiveRangeEnd: Date | null = null;

  if (rStart && rEnd) {
    effectiveRangeStart = rStart.getTime() <= rEnd.getTime() ? rStart : rEnd;
    effectiveRangeEnd = rStart.getTime() <= rEnd.getTime() ? rEnd : rStart;
  } else if (rStart && hDate) {
    effectiveRangeStart = rStart.getTime() <= hDate.getTime() ? rStart : hDate;
    effectiveRangeEnd = rStart.getTime() <= hDate.getTime() ? hDate : rStart;
  } else if (rStart) {
    effectiveRangeStart = rStart;
    effectiveRangeEnd = null;
  }

  for (let week = 0; week < 6; week++) {
    const row: DayCell[] = [];
    for (let day = 0; day < 7; day++) {
      const cellDate = cloneDate(current);
      const isCurrMonth = cellDate.getMonth() === month;
      const isCellToday = isToday(cellDate);
      const isSelected = selDate ? isSameDay(cellDate, selDate) : false;

      const isRangeStart = effectiveRangeStart ? isSameDay(cellDate, effectiveRangeStart) : false;
      const isRangeEnd = effectiveRangeEnd ? isSameDay(cellDate, effectiveRangeEnd) : false;
      const isInRange =
        effectiveRangeStart && effectiveRangeEnd
          ? isBetween(cellDate, effectiveRangeStart, effectiveRangeEnd, false)
          : false;

      const isRangeHover = !!(rStart && !rEnd && hDate && isInRange);

      const isDisabled = isDateDisabled(
        cellDate,
        options.minDate,
        options.maxDate,
        options.daysDisabled,
        options.datesDisabled,
        options.datesEnabled,
      );

      row.push({
        date: cellDate,
        dayNumber: cellDate.getDate(),
        isCurrentMonth: isCurrMonth,
        isToday: isCellToday,
        isSelected: isSelected || (isRangeStart && isRangeEnd) || (isRangeStart && !rEnd),
        isRangeStart,
        isRangeEnd,
        isInRange,
        isRangeHover,
        isDisabled,
      });

      current.setDate(current.getDate() + 1);
    }
    matrix.push(row);
  }

  // Bỏ MỌI hàng đuôi không chứa ngày nào của tháng đang xem.
  //
  // Phải lặp, không được `pop()` một lần: tháng 2/2026 có 28 ngày và bắt đầu
  // đúng Chủ nhật, nên vừa khít 4 tuần và HAI hàng cuối đều rỗng. Bỏ một hàng
  // vẫn sót lại một dòng số mờ — đo 84 tháng thì đúng ca này lọt lưới.
  while (matrix.length > 1 && matrix[matrix.length - 1].every((cell) => !cell.isCurrentMonth)) {
    matrix.pop();
  }

  return matrix;
}

export function generateMonthsMatrix(
  viewDate: Date,
  selectedDate?: Date | null,
  minDate?: Date | null,
  maxDate?: Date | null,
): MonthCell[][] {
  const currentYear = viewDate.getFullYear();
  const now = new Date();
  const isThisYear = now.getFullYear() === currentYear;
  const currentMonthIdx = now.getMonth();

  const cells: MonthCell[] = [];
  for (let i = 0; i < 12; i++) {
    const isCurrMonth = isThisYear && currentMonthIdx === i;
    const isSelected = selectedDate
      ? selectedDate.getFullYear() === currentYear && selectedDate.getMonth() === i
      : false;

    let isDisabled = false;
    if (minDate && new Date(currentYear, i + 1, 0) < startOfDay(minDate)) {
      isDisabled = true;
    }
    if (maxDate && new Date(currentYear, i, 1) > endOfDay(maxDate)) {
      isDisabled = true;
    }

    cells.push({
      monthIndex: i,
      // Lưới chọn tháng có 3 cột hẹp — dùng bản NGẮN ('Thg 9') để không tràn.
      monthName: MONTHS_SHORT_VI[i],
      isCurrentMonth: isCurrMonth,
      isSelected,
      isDisabled,
    });
  }

  // 4 rows x 3 columns
  const matrix: MonthCell[][] = [];
  for (let r = 0; r < 4; r++) {
    matrix.push(cells.slice(r * 3, r * 3 + 3));
  }
  return matrix;
}

export function generateYearsMatrix(
  viewDate: Date,
  selectedDate?: Date | null,
  minDate?: Date | null,
  maxDate?: Date | null,
): { startYear: number; endYear: number; matrix: YearCell[][] } {
  const currentYear = viewDate.getFullYear();
  // Decade calculation: e.g. 2020-2031 (12 years in 4x3 grid)
  const decadeStart = Math.floor(currentYear / 10) * 10 - 1; // 1 year before
  const decadeEnd = decadeStart + 11; // 12 years total

  const nowYear = new Date().getFullYear();
  const cells: YearCell[] = [];

  for (let y = decadeStart; y <= decadeEnd; y++) {
    const isCurrentYear = y === nowYear;
    const isSelected = selectedDate ? selectedDate.getFullYear() === y : false;

    let isDisabled = false;
    if (minDate && y < minDate.getFullYear()) {
      isDisabled = true;
    }
    if (maxDate && y > maxDate.getFullYear()) {
      isDisabled = true;
    }

    cells.push({
      year: y,
      isCurrentYear,
      isSelected,
      isDisabled,
    });
  }

  // 4 rows x 3 columns
  const matrix: YearCell[][] = [];
  for (let r = 0; r < 4; r++) {
    matrix.push(cells.slice(r * 3, r * 3 + 3));
  }

  return {
    startYear: decadeStart + 1,
    endYear: decadeEnd - 1,
    matrix,
  };
}
