import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';

export type DeviceType = 'browser' | 'iphone' | 'tablet';

@Component({
  selector: 'ol-device-mockup',
  standalone: true,
  imports: [CommonModule, NgTemplateOutlet],
  templateUrl: './device-mockup.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeviceMockupComponent {
  readonly device = input<DeviceType>('browser');
  readonly url = input<string>('https://app.onluyen.vn');
}
