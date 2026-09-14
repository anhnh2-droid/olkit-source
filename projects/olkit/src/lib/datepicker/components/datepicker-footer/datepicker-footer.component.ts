import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { IconComponent } from '../../../icon/icon.component';
import { CommonModule } from '@angular/common';
import { DatepickerStateService } from '../../services/datepicker-state.service';
import { formatDate } from '../../utils/date-utils';

@Component({
  selector: 'ol-datepicker-footer',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './datepicker-footer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatepickerFooterComponent {
  readonly state = inject(DatepickerStateService);
  readonly clearClick = output<void>();
  readonly todayClick = output<void>();
  readonly applyClick = output<void>();
  readonly cancelClick = output<void>();

  readonly isRangeMode = computed(() => this.state.selectionMode() === 'range');

  readonly rangeSummaryText = computed(() => {
    const start = this.state.rangeStart();
    const end = this.state.rangeEnd();

    if (start && end) {
      const startStr = formatDate(start, 'DD/MM/YYYY');
      const endStr = formatDate(end, 'DD/MM/YYYY');
      const diffDays =
        Math.round(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      return `${startStr} - ${endStr} (${diffDays} ngày)`;
    } else if (start) {
      const startStr = formatDate(start, 'DD/MM/YYYY');
      return `${startStr} → Chọn ngày kết thúc`;
    }
    return 'Chưa chọn dải ngày';
  });

  readonly canApply = computed(() => {
    if (this.isRangeMode()) {
      return !!(this.state.rangeStart() && this.state.rangeEnd());
    }
    return !!this.state.selectedDate();
  });

  onClear(): void {
    this.state.clear();
    this.clearClick.emit();
  }

  onToday(): void {
    this.state.selectToday();
    this.todayClick.emit();
  }

  onApply(): void {
    this.applyClick.emit();
  }

  onCancel(): void {
    this.cancelClick.emit();
  }
}
