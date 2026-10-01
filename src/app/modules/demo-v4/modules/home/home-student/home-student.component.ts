import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-home-student',
  standalone: true,
  imports: [],
  templateUrl: './home-student.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeStudentComponent {}
