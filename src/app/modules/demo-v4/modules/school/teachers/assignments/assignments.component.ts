import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-assignments',
  standalone: true,
  imports: [],
  templateUrl: './assignments.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssignmentsComponent {}
