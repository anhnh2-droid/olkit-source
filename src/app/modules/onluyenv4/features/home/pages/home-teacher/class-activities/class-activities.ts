import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlCard } from '@edmicro/olkit/card';
import { OlEmpty } from '@edmicro/olkit/empty';
import type { ClassActivity } from '../../../../../shared/models/home-teacher.types';

/** Hoạt động lớp kèm đích điều hướng do trang gắn vào. */
export type ClassActivityView = ClassActivity & { route: string };

@Component({
  selector: 'app-class-activities',
  standalone: true,
  imports: [OlCard, OlButton, OlEmpty],
  templateUrl: './class-activities.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClassActivities {
  /** Các hoạt động — rỗng thì vẽ `ol-empty`. */
  readonly activities = input.required<ClassActivityView[]>();

  /** Bấm “Xem ngay” của hoạt động — trang điều hướng theo `route`. */
  readonly selectActivity = output<ClassActivityView>();
}
