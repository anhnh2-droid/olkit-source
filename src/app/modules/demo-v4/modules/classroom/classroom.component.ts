import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-classroom',
  standalone: true,
  imports: [],
  templateUrl: './classroom.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClassroomComponent {}
