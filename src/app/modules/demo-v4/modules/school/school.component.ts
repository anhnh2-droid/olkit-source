import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-school',
  standalone: true,
  imports: [],
  templateUrl: './school.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchoolComponent {}
