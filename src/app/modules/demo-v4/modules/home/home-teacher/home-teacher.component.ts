import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-home-teacher',
  standalone: true,
  imports: [],
  templateUrl: './home-teacher.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeTeacherComponent {}
