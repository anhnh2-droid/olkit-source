import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlDatepickerStateService } from '../../services/datepicker-state.service';
import { MonthCell } from '../../datepicker.types';

@Component({
  selector: 'ol-month-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './month-view.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlMonthView {
  readonly state = inject(OlDatepickerStateService);

  onMonthClick(cell: MonthCell): void {
    if (cell.isDisabled) return;
    this.state.selectMonth(cell.monthIndex);
  }

  getCellClasses(cell: MonthCell): string[] {
    const classes: string[] = [
      'h-9',
      'pointer-coarse:h-11',
      'flex',
      'items-center',
      'justify-center',
      'text-xs',
      'font-semibold',
      'rounded-md',
      'select-none',
      'px-2',
    ];

    if (cell.isDisabled) {
      classes.push('text-fg-disabled', 'cursor-not-allowed', 'pointer-events-none');
      return classes;
    }

    classes.push('cursor-pointer');

    if (cell.isSelected) {
      classes.push('bg-brand', 'text-white', 'shadow-xs');
      return classes;
    }

    if (cell.isCurrentMonth) {
      classes.push('border', 'border-brand', 'text-heading');
    } else {
      classes.push('text-body');
    }

    classes.push('hover:bg-neutral-tertiary-medium', 'hover:text-heading');

    return classes;
  }
}
