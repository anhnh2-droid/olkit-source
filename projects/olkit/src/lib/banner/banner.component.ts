import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'fb-banner',
  standalone: true,
  templateUrl: './banner.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BannerComponent {
  readonly position = input<'top' | 'bottom'>('top');
  readonly dismissed = output<void>();

  dismiss(): void {
    // Logic to be implemented
  }
}
