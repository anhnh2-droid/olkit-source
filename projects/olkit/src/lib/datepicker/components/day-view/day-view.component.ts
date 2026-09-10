import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DatepickerStateService } from '../../services/datepicker-state.service';
import { DayCell } from '../../datepicker.types';
import { WEEKDAYS_SHORT_EN } from '../../utils/date-utils';

@Component({
  selector: 'ol-day-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './day-view.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DayViewComponent {
  readonly state = inject(DatepickerStateService);
  readonly customMatrix = input<DayCell[][] | null>(null);
  readonly daySelect = output<Date>();
  readonly weekdays = WEEKDAYS_SHORT_EN;

  onCellClick(cell: DayCell): void {
    if (cell.isDisabled) return;
    this.state.selectDay(cell.date);
    this.daySelect.emit(cell.date);
  }

  onCellMouseEnter(cell: DayCell): void {
    if (cell.isDisabled) return;
    this.state.setHover(cell.date);
  }

  onMouseLeave(): void {
    this.state.setHover(null);
  }

  getCellClasses(cell: DayCell): string[] {
    const classes: string[] = [
      'w-9',
      'h-9',
      'flex',
      'items-center',
      'justify-center',
      'text-xs',
      'font-semibold',
      'select-none',
    ];

    if (cell.isDisabled) {
      classes.push('text-gray-300', 'dark:text-gray-600', 'cursor-not-allowed', 'pointer-events-none');
      return classes;
    }

    classes.push('cursor-pointer');

    // Range selection active states
    const isSingleSelected =
      cell.isSelected && !cell.isRangeStart && !cell.isRangeEnd && !cell.isInRange;
    const isBothEnds = cell.isRangeStart && cell.isRangeEnd;
    const isOnlyStart =
      cell.isRangeStart && !this.state.rangeEnd() && !this.state.hoverDate();

    if (isSingleSelected || isBothEnds || isOnlyStart) {
      classes.push('bg-[#2B4182]', 'text-white', 'rounded-lg', 'shadow-xs');
      return classes;
    }

    if (cell.isRangeStart) {
      classes.push('bg-[#2B4182]', 'text-white', 'rounded-l-lg', 'rounded-r-none', 'shadow-xs');
      return classes;
    }

    if (cell.isRangeEnd) {
      classes.push('bg-[#2B4182]', 'text-white', 'rounded-r-lg', 'rounded-l-none', 'shadow-xs');
      return classes;
    }

    if (cell.isInRange || cell.isRangeHover) {
      classes.push('bg-gray-100', 'text-gray-900', 'rounded-none', 'dark:bg-gray-700', 'dark:text-white');
      return classes;
    }

    // Default cell styling
    if (!cell.isCurrentMonth) {
      classes.push('text-gray-400', 'dark:text-gray-500', 'opacity-70');
    } else {
      classes.push('text-gray-700', 'dark:text-gray-200');
    }

    if (cell.isToday) {
      classes.push('border', 'border-[#2B4182]', 'text-[#2B4182]', 'dark:border-brand-400', 'dark:text-brand-400', 'rounded-lg');
    } else {
      classes.push('rounded-lg');
    }

    classes.push('hover:bg-gray-100', 'hover:text-gray-900', 'dark:hover:bg-gray-700', 'dark:hover:text-white');

    return classes;
  }
}
