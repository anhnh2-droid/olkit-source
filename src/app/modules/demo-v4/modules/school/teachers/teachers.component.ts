import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-teachers',
  standalone: true,
  imports: [],
  templateUrl: './teachers.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeachersComponent {}
