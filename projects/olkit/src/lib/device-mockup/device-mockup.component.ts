import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type DeviceType = 'browser' | 'iphone' | 'tablet';

@Component({
  selector: 'ol-device-mockup',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './device-mockup.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeviceMockupComponent {
  readonly device = input<DeviceType>('browser');
  readonly url = input<string>('https://app.onluyen.vn');
}
