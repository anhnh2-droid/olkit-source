import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { OlIcon } from '../../../icon/icon.component';
import { CommonModule } from '@angular/common';
import { OlDatepickerStateService } from '../../services/datepicker-state.service';
import { OlDatepickerHeader } from '../datepicker-header/datepicker-header.component';
import { OlDayView } from '../day-view/day-view.component';
import { OlMonthView } from '../month-view/month-view.component';
import { OlYearView } from '../year-view/year-view.component';
import { OlDatepickerFooter } from '../datepicker-footer/datepicker-footer.component';
import { DatepickerPreset } from '../../datepicker.types';

@Component({
  selector: 'ol-datepicker-popup',
  standalone: true,
  imports: [
    CommonModule,
    OlDatepickerHeader,
    OlDayView,
    OlMonthView,
    OlYearView,
    OlDatepickerFooter,
    OlIcon,
  ],
  templateUrl: './datepicker-popup.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlDatepickerPopup {
  readonly state = inject(OlDatepickerStateService);
  readonly showFooter = input<boolean>(true);
  readonly dualMonth = input<boolean>(false);
  readonly presets = input<DatepickerPreset[]>([]);

  readonly valueChange = output<Date | [Date | null, Date | null]>();
  readonly clearClick = output<void>();
  readonly applyClick = output<void>();
  readonly cancelClick = output<void>();

  onDaySelected(date: Date): void {
    if (this.state.selectionMode() === 'single') {
      this.valueChange.emit(date);
    } else {
      const start = this.state.rangeStart();
      const end = this.state.rangeEnd();
      this.valueChange.emit([start, end]);
    }
  }

  onFooterToday(): void {
    if (this.state.selectionMode() === 'single') {
      this.valueChange.emit(this.state.selectedDate()!);
    } else {
      this.valueChange.emit([this.state.rangeStart(), this.state.rangeEnd()]);
    }
  }

  onFooterClear(): void {
    this.clearClick.emit();
  }

  onFooterApply(): void {
    this.applyClick.emit();
  }

  onFooterCancel(): void {
    this.cancelClick.emit();
  }

  applyPreset(preset: DatepickerPreset): void {
    const [start, end] = preset.range();
    this.state.initRange([start, end]);
    this.valueChange.emit([start, end]);
  }
}
