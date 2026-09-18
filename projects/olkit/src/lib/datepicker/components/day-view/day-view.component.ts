import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlDatepickerStateService } from '../../services/datepicker-state.service';
import { DayCell } from '../../datepicker.types';
import { WEEKDAYS_SHORT_VI } from '../../utils/date-utils';

@Component({
  selector: 'ol-day-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './day-view.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlDayView {
  readonly state = inject(OlDatepickerStateService);
  readonly customMatrix = input<DayCell[][] | null>(null);

  /**
   * Ghim chiều cao vùng lưới theo 6 hàng.
   *
   * Dùng khi popup hiện HAI tháng cạnh nhau: số hàng mỗi tháng khác nhau (4, 5
   * hoặc 6) nên hai lịch cao lệch, lịch bên phải thò xuống dưới. Đo cặp
   * 7+8/2025: tháng 7 cao 224px (5 hàng), tháng 8 cao 264px (6 hàng) — **lệch
   * 40px**.
   *
   * Ghim chiều cao chứ KHÔNG đệm thêm hàng rỗng: hàng rỗng lại tái diễn đúng
   * lỗi vừa sửa (dòng số mờ vô nghĩa dưới đáy lịch).
   */
  readonly fixedRows = input<boolean>(false);
  readonly daySelect = output<Date>();
  /** Nhãn thứ tiếng Việt theo Figma #1149:51169: CN · T2…T7. */
  readonly weekdays = WEEKDAYS_SHORT_VI;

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
      classes.push('text-fg-disabled', 'cursor-not-allowed', 'pointer-events-none');
      return classes;
    }

    classes.push('cursor-pointer');

    // Range selection active states
    const isSingleSelected =
      cell.isSelected && !cell.isRangeStart && !cell.isRangeEnd && !cell.isInRange;
    const isBothEnds = cell.isRangeStart && cell.isRangeEnd;
    const isOnlyStart = cell.isRangeStart && !this.state.rangeEnd() && !this.state.hoverDate();

    if (isSingleSelected || isBothEnds || isOnlyStart) {
      classes.push('bg-brand', 'text-white', 'rounded', 'shadow-xs');
      return classes;
    }

    if (cell.isRangeStart) {
      classes.push('bg-brand', 'text-white', 'rounded-l', 'rounded-r-none', 'shadow-xs');
      return classes;
    }

    if (cell.isRangeEnd) {
      classes.push('bg-brand', 'text-white', 'rounded-r', 'rounded-l-none', 'shadow-xs');
      return classes;
    }

    if (cell.isInRange || cell.isRangeHover) {
      classes.push('bg-neutral-tertiary-medium', 'text-heading', 'rounded-none');
      return classes;
    }

    // Default cell styling
    if (!cell.isCurrentMonth) {
      classes.push('text-fg-disabled', 'opacity-70');
    } else {
      classes.push('text-body');
    }

    if (cell.isToday) {
      classes.push('border', 'border-brand', 'text-heading', 'rounded');
    } else {
      classes.push('rounded');
    }

    classes.push('hover:bg-neutral-tertiary-medium', 'hover:text-heading');

    return classes;
  }
}
