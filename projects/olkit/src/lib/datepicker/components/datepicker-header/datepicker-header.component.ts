import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { OlIcon } from '../../../icon/icon.component';
import { CommonModule } from '@angular/common';
import { OlDatepickerStateService } from '../../services/datepicker-state.service';

@Component({
  selector: 'ol-datepicker-header',
  standalone: true,
  imports: [CommonModule, OlIcon],
  templateUrl: './datepicker-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlDatepickerHeader {
  readonly state = inject(OlDatepickerStateService);
}
