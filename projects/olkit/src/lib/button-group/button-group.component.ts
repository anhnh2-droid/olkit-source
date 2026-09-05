import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'ol-button-group',
  standalone: true,
  templateUrl: './button-group.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonGroupComponent {}
