import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DatepickerStateService } from '../../services/datepicker-state.service';

@Component({
  selector: 'ol-datepicker-footer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './datepicker-footer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatepickerFooterComponent {
  readonly state = inject(DatepickerStateService);
  readonly clearClick = output<void>();
  readonly todayClick = output<void>();

  onClear(): void {
    this.state.clear();
    this.clearClick.emit();
  }

  onToday(): void {
    this.state.selectToday();
    this.todayClick.emit();
  }
}
