export type DatepickerViewMode = 'day' | 'month' | 'year';

export type DatepickerSelectionMode = 'single' | 'range';

/**
 * Thang cỡ khớp `ol-input` (`sm | base | lg | xl`) để đặt cạnh nhau không so
 * le. Đo được trước khi thêm `xl`: `ol-input size="xl"` cao 52px mà datepicker
 * không có cỡ tương ứng.
 */
export type DatepickerSize = 'sm' | 'base' | 'lg' | 'xl';

export type DateRange = [Date | null, Date | null];

export interface DateCustomClass {
  date: Date;
  classes: string[];
  tooltip?: string;
}

export interface DayCell {
  date: Date;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  isRangeStart: boolean;
  isRangeEnd: boolean;
  isInRange: boolean;
  isRangeHover: boolean;
  isDisabled: boolean;
  customClasses?: string[];
}

export interface MonthCell {
  monthIndex: number;
  monthName: string;
  isCurrentMonth: boolean;
  isSelected: boolean;
  isDisabled: boolean;
}

export interface YearCell {
  year: number;
  isCurrentYear: boolean;
  isSelected: boolean;
  isDisabled: boolean;
}

export interface DatepickerPreset {
  label: string;
  range: () => [Date, Date];
}
