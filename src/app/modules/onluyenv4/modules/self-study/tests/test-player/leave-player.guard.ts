import type { CanDeactivateFn } from '@angular/router';
import type { TestPlayerComponent } from './test-player.component';

/** Rời màn làm bài khi chưa nộp thì hỏi lại — xem `TestPlayerComponent.canLeave`. */
export const leavePlayerGuard: CanDeactivateFn<TestPlayerComponent> = (component) =>
  component.canLeave();
