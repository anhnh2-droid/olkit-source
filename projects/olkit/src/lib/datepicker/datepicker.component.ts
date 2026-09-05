import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

@Component({
  selector: 'fb-datepicker',
  standalone: true,
  templateUrl: './datepicker.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatepickerComponent {
  readonly value = model<Date | null>(null);
  readonly placeholder = input<string>('Select date');
  readonly title = input<string>('');

  selectDate(date: Date): void {
    // Logic to be implemented
  }
}
