import { ChangeDetectionStrategy, Component, model } from '@angular/core';

@Component({
  selector: 'ol-collapse',
  standalone: true,
  templateUrl: './collapse.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollapseComponent {
  readonly collapsed = model<boolean>(true);

  toggle(): void {
    // Logic to be implemented
  }
}
