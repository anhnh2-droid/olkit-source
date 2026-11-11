import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';

/**
 * Số tuần ISO 8601 của ngày cho trước (tuần bắt đầu thứ Hai,
 * tuần 1 là tuần chứa thứ Năm đầu tiên của năm).
 *
 * Dùng cho pill ngày/tuần ở lời chào — tính từ ngày hiện tại,
 * không ghim tuần/học kì vì onluyenv4 chưa có nguồn niên khoá
 * (ghi nợ ở spec mục 6).
 */
export function teacherIsoWeek(date: Date): number {
  const day = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const weekday = day.getUTCDay() || 7;
  day.setUTCDate(day.getUTCDate() + 4 - weekday);
  const yearStart = new Date(Date.UTC(day.getUTCFullYear(), 0, 1));
  return Math.ceil(((day.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

@Component({
  selector: 'app-teacher-greeting',
  standalone: true,
  imports: [OlBadge],
  templateUrl: './teacher-greeting.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeacherGreeting {
  /** Tên hiển thị, lấy từ `AuthService.displayName()` ở trang. */
  readonly displayName = input.required<string>();

  /** Ngày tính pill — trang truyền `new Date()`; test truyền ngày cố định. */
  readonly today = input<Date>();

  private readonly now = computed(() => this.today() ?? new Date());

  /** Dòng thứ + ngày/tháng/năm hiện tại, ví dụ “Thứ Ba, 03/11/2026”. */
  protected readonly dateLine = computed(() =>
    new Intl.DateTimeFormat('vi-VN', {
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(this.now()),
  );

  /** Dòng số tuần ISO + năm hiện tại. */
  protected readonly weekLine = computed(
    () => `Tuần ${teacherIsoWeek(this.now())} · Năm ${this.now().getFullYear()}`,
  );
}
