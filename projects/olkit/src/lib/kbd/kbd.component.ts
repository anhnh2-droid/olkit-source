import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'ol-kbd',
  standalone: true,
  templateUrl: './kbd.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KbdComponent {}
