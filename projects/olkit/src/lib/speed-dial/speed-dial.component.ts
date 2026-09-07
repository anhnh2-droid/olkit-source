import { ChangeDetectionStrategy, Component, model } from '@angular/core';

@Component({
  selector: 'ol-speed-dial',
  standalone: true,
  templateUrl: './speed-dial.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpeedDialComponent {
  readonly isOpen = model<boolean>(false);

  toggle(): void {
    // Logic to be implemented
  }
}
