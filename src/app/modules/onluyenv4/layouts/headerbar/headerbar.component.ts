import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { OlDropdown, OlIcon, OlInput } from '@edmicro/olkit';
import { CurrentUserService } from '../../common/services/current-user.service';
import { StreakService } from '../../common/services/streak.service';
import { NOTIFICATIONS } from '../../common/models/layout-data';
import type { NotificationItem } from '../../common/models/layout.types';
import { StreakMenuComponent } from './streak-menu/streak-menu.component';

/**
 * Thanh trên — tiêu đề trang · ô truy cập theo ID · chuỗi ngày học · thông
 * báo · nút sáng/tối.
 *
 * Tiêu đề (`activeLabel`) do khung suy từ URL rồi truyền vào; phần còn lại
 * thanh trên tự lo, không trạng thái nào của nó cần chia với menu.
 */
@Component({
  selector: 'app-headerbar',
  standalone: true,
  imports: [DatePipe, OlIcon, OlInput, OlDropdown, StreakMenuComponent],
  templateUrl: './headerbar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderbarComponent {
  private readonly router = inject(Router);
  private readonly currentUser = inject(CurrentUserService);

  /**
   * Chuỗi ngày học — service ở `common/` chứ không trong `modules/`.
   *
   * Nó hiện ở HEADER nên đi theo người dùng suốt phiên, mọi màn đều thấy.
   * Khung gọi vào `modules/` là ngược tầng.
   */
  private readonly streakService = inject(StreakService);

  protected readonly streakCount = this.streakService.streakCount;
  protected readonly streakDays = this.streakService.days;

  /** Nhãn mục menu đang mở, làm tiêu đề trang. */
  readonly activeLabel = input<string>('Trang chủ');

  readonly roleLabel = this.currentUser.roleLabel;

  // ── Thông báo ──────────────────────────────────────────────────────

  /**
   * Thông báo trong thanh trên.
   *
   * Dữ liệu mẫu từ `common/data/layout.json` (qua `common/models/layout-data.ts`).
   * Đánh dấu đã đọc chỉ đổi trong bộ nhớ — tải lại trang là về như cũ.
   */
  readonly notifications = signal<ReadonlyArray<NotificationItem>>(NOTIFICATIONS);

  readonly unreadCount = computed(() => this.notifications().filter((n) => !n.isRead).length);

  readonly darkMode = signal<boolean>(
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark'),
  );

  /**
   * ID nội dung người dùng gõ ở thanh trên.
   *
   * `signal` chứ không `FormControl`: ô này chỉ có một giá trị, không cần
   * validator, không nằm trong biểu mẫu nào lớn hơn.
   */
  readonly contentId = signal<string>('');

  /**
   * Mở bài học theo ID.
   *
   * Chặn `submit` mặc định để trình duyệt không tải lại trang. ID rỗng thì
   * không làm gì — bấm Enter trên ô trống mà nhảy trang là hành vi lạ.
   *
   * CÒN NỢ: backend chưa có endpoint tra ID ra bài học. Tạm điều hướng sang
   * màn học liệu; khi có API thì tra trước rồi mới đi.
   */
  openContentById(event: Event): void {
    event.preventDefault();
    const id = this.contentId().trim();
    if (!id) return;
    void this.router.navigateByUrl(`/onluyenv4/materials`);
  }

  markRead(id: string): void {
    this.notifications.update((list) =>
      list.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
    );
  }

  markAllRead(): void {
    this.notifications.update((list) => list.map((item) => ({ ...item, isRead: true })));
  }

  toggleDark(): void {
    const next = !this.darkMode();
    this.darkMode.set(next);
    document.documentElement.classList.toggle('dark', next);
  }
}
