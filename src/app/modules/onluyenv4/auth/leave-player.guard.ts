import type { CanDeactivateFn } from '@angular/router';

/** Màn có thể chặn rời trang — `TestPlayerComponent` cài cái này. */
export interface CanLeave {
  canLeave(): boolean | Promise<boolean>;
}

/**
 * Rời màn làm bài khi chưa nộp thì hỏi lại — xem `TestPlayerComponent.canLeave`.
 *
 * Nhận `CanLeave` chứ không import `TestPlayerComponent`: `auth/` là tầng dưới,
 * không import từ `modules/` (luật phụ thuộc một chiều).
 */
export const leavePlayerGuard: CanDeactivateFn<CanLeave> = (component) => component.canLeave();
