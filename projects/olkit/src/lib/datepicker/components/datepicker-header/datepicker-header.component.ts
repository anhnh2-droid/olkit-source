import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DatepickerStateService } from '../../services/datepicker-state.service';

@Component({
  selector: 'ol-datepicker-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './datepicker-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatepickerHeaderComponent {
  readonly state = inject(DatepickerStateService);
}
