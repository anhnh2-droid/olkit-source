import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { CommonModule } from '@angular/common';
import { OlDatepickerStateService } from '../../services/datepicker-state.service';

@Component({
  selector: 'ol-datepicker-header',
  standalone: true,
  imports: [CommonModule, OlIcon],
  templateUrl: './datepicker-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      'chevron-left':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m15 6l-6 6l6 6"/></svg>',
      'chevron-right':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m9 18l6-6l-6-6"/></svg>',
    }),
  ],
})
export class OlDatepickerHeader {
  readonly state = inject(OlDatepickerStateService);
}
