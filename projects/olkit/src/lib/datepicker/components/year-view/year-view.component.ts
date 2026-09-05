import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DatepickerStateService } from '../../services/datepicker-state.service';
import { YearCell } from '../../datepicker.types';

@Component({
  selector: 'ol-year-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './year-view.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class YearViewComponent {
  readonly state = inject(DatepickerStateService);

  onYearClick(cell: YearCell): void {
    if (cell.isDisabled) return;
    this.state.selectYear(cell.year);
  }

  getCellClasses(cell: YearCell): string[] {
    const classes: string[] = [
      'h-9',
      'flex',
      'items-center',
      'justify-center',
      'text-xs',
      'font-semibold',
      'rounded-xl',
      'transition-all',
      'duration-100',
      'select-none',
      'px-2',
    ];

    if (cell.isDisabled) {
      classes.push('text-gray-300', 'dark:text-gray-600', 'cursor-not-allowed', 'pointer-events-none');
      return classes;
    }

    classes.push('cursor-pointer');

    if (cell.isSelected) {
      classes.push('bg-[#2B4182]', 'text-white', 'shadow-xs');
      return classes;
    }

    if (cell.isCurrentYear) {
      classes.push('border', 'border-[#2B4182]', 'text-[#2B4182]', 'dark:border-brand-400', 'dark:text-brand-400');
    } else {
      classes.push('text-gray-700', 'dark:text-gray-200');
    }

    classes.push('hover:bg-gray-100', 'hover:text-gray-900', 'dark:hover:bg-gray-700', 'dark:hover:text-white');

    return classes;
  }
}
