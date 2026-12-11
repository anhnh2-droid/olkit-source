import { computed, Injectable, signal } from '@angular/core';
import { DatepickerSelectionMode, DatepickerViewMode, DateRange } from '../datepicker.types';
import {
  generateMonthMatrix,
  generateMonthsMatrix,
  generateYearsMatrix,
  MONTHS_FULL_VI,
  startOfDay,
} from '../utils/date-utils';

/**
 * `viewDate` chỉ mang tháng/năm đang xem nên luôn ghim về ngày 1: giữ ngày thật
 * (vd 31/08) thì `setMonth(+1)` tràn sang tháng sau nữa (31/09 → 01/10).
 */
const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);

@Injectable()
export class OlDatepickerStateService {
  readonly viewMode = signal<DatepickerViewMode>('day');
  readonly viewDate = signal<Date>(startOfMonth(new Date()));
  readonly selectionMode = signal<DatepickerSelectionMode>('single');

  // Single selection
  readonly selectedDate = signal<Date | null>(null);

  // Range selection
  readonly rangeStart = signal<Date | null>(null);
  readonly rangeEnd = signal<Date | null>(null);
  readonly hoverDate = signal<Date | null>(null);

  // Constraints
  readonly minDate = signal<Date | null | undefined>(undefined);
  readonly maxDate = signal<Date | null | undefined>(undefined);
  readonly daysDisabled = signal<number[] | null | undefined>(undefined);
  readonly datesDisabled = signal<Date[] | null | undefined>(undefined);
  readonly datesEnabled = signal<Date[] | null | undefined>(undefined);

  // Computed matrices
  readonly dayMatrix = computed(() => {
    return generateMonthMatrix(this.viewDate(), {
      selectedDate: this.selectedDate(),
      rangeStart: this.rangeStart(),
      rangeEnd: this.rangeEnd(),
      hoverDate: this.hoverDate(),
      minDate: this.minDate(),
      maxDate: this.maxDate(),
      daysDisabled: this.daysDisabled(),
      datesDisabled: this.datesDisabled(),
      datesEnabled: this.datesEnabled(),
    });
  });

  readonly monthMatrix = computed(() => {
    return generateMonthsMatrix(
      this.viewDate(),
      this.selectedDate() || this.rangeStart(),
      this.minDate(),
      this.maxDate(),
    );
  });

  readonly yearDecadeData = computed(() => {
    return generateYearsMatrix(
      this.viewDate(),
      this.selectedDate() || this.rangeStart(),
      this.minDate(),
      this.maxDate(),
    );
  });

  // Dual month support
  readonly viewDateNextMonth = computed(() => {
    const d = startOfMonth(this.viewDate());
    d.setMonth(d.getMonth() + 1);
    return d;
  });

  readonly dayMatrixNextMonth = computed(() => {
    return generateMonthMatrix(this.viewDateNextMonth(), {
      selectedDate: this.selectedDate(),
      rangeStart: this.rangeStart(),
      rangeEnd: this.rangeEnd(),
      hoverDate: this.hoverDate(),
      minDate: this.minDate(),
      maxDate: this.maxDate(),
      daysDisabled: this.daysDisabled(),
      datesDisabled: this.datesDisabled(),
      datesEnabled: this.datesEnabled(),
    });
  });

  readonly headerTitleNextMonth = computed(() => {
    const vDate = this.viewDateNextMonth();
    return `${MONTHS_FULL_VI[vDate.getMonth()]}/${vDate.getFullYear()}`;
  });

  readonly headerTitle = computed(() => {
    const vDate = this.viewDate();
    const mode = this.viewMode();
    const month = vDate.getMonth();
    const year = vDate.getFullYear();

    if (mode === 'day') {
      return `${MONTHS_FULL_VI[month]}/${year}`;
    } else if (mode === 'month') {
      return `${year}`;
    } else {
      const { startYear, endYear } = this.yearDecadeData();
      return `${startYear}-${endYear}`;
    }
  });

  initSingle(value: Date | null): void {
    this.selectionMode.set('single');
    this.selectedDate.set(value ? startOfDay(value) : null);
    if (value) {
      this.viewDate.set(startOfMonth(value));
    }
  }

  initRange(value: DateRange | null): void {
    this.selectionMode.set('range');
    const start = value && value[0] ? startOfDay(value[0]) : null;
    const end = value && value[1] ? startOfDay(value[1]) : null;
    this.rangeStart.set(start);
    this.rangeEnd.set(end);
    if (start) {
      this.viewDate.set(startOfMonth(start));
    }
  }

  navigatePrevious(): void {
    const d = startOfMonth(this.viewDate());
    const mode = this.viewMode();
    if (mode === 'day') {
      d.setMonth(d.getMonth() - 1);
    } else if (mode === 'month') {
      d.setFullYear(d.getFullYear() - 1);
    } else {
      d.setFullYear(d.getFullYear() - 10);
    }
    this.viewDate.set(d);
  }

  navigateNext(): void {
    const d = startOfMonth(this.viewDate());
    const mode = this.viewMode();
    if (mode === 'day') {
      d.setMonth(d.getMonth() + 1);
    } else if (mode === 'month') {
      d.setFullYear(d.getFullYear() + 1);
    } else {
      d.setFullYear(d.getFullYear() + 10);
    }
    this.viewDate.set(d);
  }

  toggleViewMode(): void {
    const current = this.viewMode();
    if (current === 'day') {
      this.viewMode.set('month');
    } else if (current === 'month') {
      this.viewMode.set('year');
    } else {
      this.viewMode.set('day');
    }
  }

  setViewMode(mode: DatepickerViewMode): void {
    this.viewMode.set(mode);
  }

  selectMonth(monthIndex: number): void {
    const d = startOfMonth(this.viewDate());
    d.setMonth(monthIndex);
    this.viewDate.set(d);
    this.viewMode.set('day');
  }

  selectYear(year: number): void {
    const d = startOfMonth(this.viewDate());
    d.setFullYear(year);
    this.viewDate.set(d);
    this.viewMode.set('month');
  }

  selectDay(date: Date): { completed: boolean; value: Date | DateRange } {
    const d = startOfDay(date);

    if (this.selectionMode() === 'single') {
      this.viewDate.set(startOfMonth(d));
      this.selectedDate.set(d);
      return { completed: true, value: d };
    }

    // Range Selection Logic
    const start = this.rangeStart();
    const end = this.rangeEnd();

    if (!start || (start && end)) {
      // Start new range selection
      this.rangeStart.set(d);
      this.rangeEnd.set(null);
      this.hoverDate.set(null);
      return { completed: false, value: [d, null] };
    } else {
      // Complete range selection
      let finalStart = start;
      let finalEnd = d;
      if (d.getTime() < start.getTime()) {
        finalStart = d;
        finalEnd = start;
      }
      this.rangeStart.set(finalStart);
      this.rangeEnd.set(finalEnd);
      this.hoverDate.set(null);
      return { completed: true, value: [finalStart, finalEnd] };
    }
  }

  setHover(date: Date | null): void {
    if (this.selectionMode() === 'range' && this.rangeStart() && !this.rangeEnd()) {
      this.hoverDate.set(date ? startOfDay(date) : null);
    }
  }

  selectToday(): { completed: boolean; value: Date | DateRange } {
    const today = startOfDay(new Date());
    this.viewDate.set(startOfMonth(today));
    this.viewMode.set('day');

    if (this.selectionMode() === 'single') {
      this.selectedDate.set(today);
      return { completed: true, value: today };
    } else {
      this.rangeStart.set(today);
      this.rangeEnd.set(today);
      return { completed: true, value: [today, today] };
    }
  }

  clear(): void {
    this.selectedDate.set(null);
    this.rangeStart.set(null);
    this.rangeEnd.set(null);
    this.hoverDate.set(null);
  }
}
