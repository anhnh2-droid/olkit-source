import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-home-manager',
  standalone: true,
  imports: [],
  templateUrl: './home-manager.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeManagerComponent {}
