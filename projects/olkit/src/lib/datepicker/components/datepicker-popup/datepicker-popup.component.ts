import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { IconComponent } from '../../../icon/icon.component';
import { CommonModule } from '@angular/common';
import { DatepickerStateService } from '../../services/datepicker-state.service';
import { DatepickerHeaderComponent } from '../datepicker-header/datepicker-header.component';
import { DayViewComponent } from '../day-view/day-view.component';
import { MonthViewComponent } from '../month-view/month-view.component';
import { YearViewComponent } from '../year-view/year-view.component';
import { DatepickerFooterComponent } from '../datepicker-footer/datepicker-footer.component';
import { DatepickerPreset } from '../../datepicker.types';

@Component({
  selector: 'ol-datepicker-popup',
  standalone: true,
  imports: [
    CommonModule,
    DatepickerHeaderComponent,
    DayViewComponent,
    MonthViewComponent,
    YearViewComponent,
    DatepickerFooterComponent,
    IconComponent,
  ],
  templateUrl: './datepicker-popup.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatepickerPopupComponent {
  readonly state = inject(DatepickerStateService);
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
