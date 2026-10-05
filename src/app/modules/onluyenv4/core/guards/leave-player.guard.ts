import type { CanDeactivateFn } from '@angular/router';

/** Màn có thể chặn rời trang — `TestPlayer` cài cái này. */
export interface CanLeave {
  canLeave(): boolean | Promise<boolean>;
}

/**
 * Rời màn làm bài khi chưa nộp thì hỏi lại — xem `TestPlayer.canLeave`.
 *
 * Nhận `CanLeave` chứ không import `TestPlayer`: `core/guards/` là tầng dưới,
 * không import từ `features/` (luật phụ thuộc một chiều).
 */
export const leavePlayerGuard: CanDeactivateFn<CanLeave> = (component) => component.canLeave();
