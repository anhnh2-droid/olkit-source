import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlDatepickerStateService } from '../../services/datepicker-state.service';
import { YearCell } from '../../datepicker.types';

@Component({
  selector: 'ol-year-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './year-view.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlYearView {
  readonly state = inject(OlDatepickerStateService);

  onYearClick(cell: YearCell): void {
    if (cell.isDisabled) return;
    this.state.selectYear(cell.year);
  }

  getCellClasses(cell: YearCell): string[] {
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

    if (cell.isCurrentYear) {
      classes.push('border', 'border-brand', 'text-heading');
    } else {
      classes.push('text-body');
    }

    classes.push('hover:bg-neutral-tertiary-medium', 'hover:text-heading');

    return classes;
  }
}
