import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-headerbar',
  standalone: true,
  imports: [],
  templateUrl: './headerbar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderbarComponent {}
