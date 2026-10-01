import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-games',
  standalone: true,
  imports: [],
  templateUrl: './games.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GamesComponent {}
