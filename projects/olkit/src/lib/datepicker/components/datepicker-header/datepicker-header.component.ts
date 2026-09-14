import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IconComponent } from '../../../icon/icon.component';
import { CommonModule } from '@angular/common';
import { DatepickerStateService } from '../../services/datepicker-state.service';

@Component({
  selector: 'ol-datepicker-header',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './datepicker-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatepickerHeaderComponent {
  readonly state = inject(DatepickerStateService);
}
