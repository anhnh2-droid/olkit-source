export type DatepickerViewMode = 'day' | 'month' | 'year';

export type DatepickerSelectionMode = 'single' | 'range';

export type DatepickerSize = 'sm' | 'base' | 'lg';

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
