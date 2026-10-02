import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OlIcon, type AppNavItem } from '@edmicro/olkit';
import { CurrentUserService } from '../../common/services/current-user.service';
import { DialogService } from '../../common/services/dialog.service';
import { NotifyService } from '../../common/services/notify.service';

/**
 * Điều hướng dưới `md` — navbar đáy (4 chức năng + nút Menu) và tấm menu
 * trượt lên chứa phần còn lại, tài khoản, cài đặt, đăng xuất.
 *
 * `menuOpen` là `model()`: khung cũng phải đóng tấm khi chuyển trang và khi
 * vượt ngưỡng sang desktop, nên trạng thái nằm ở khung, tấm chỉ đọc/ghi qua
 * liên kết hai chiều.
 */
@Component({
  selector: 'app-mobile-sidebar',
  standalone: true,
  imports: [RouterLink, OlIcon],
  templateUrl: './mobile-sidebar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileSidebarComponent {
  private readonly currentUser = inject(CurrentUserService);
  private readonly dialog = inject(DialogService);
  private readonly notify = inject(NotifyService);

  /** Id mục đang mở; rỗng khi URL không khớp mục nào. */
  readonly activeId = input<string>('');

  /** Tấm menu mobile đang mở hay không. */
  readonly menuOpen = model<boolean>(false);

  readonly config = this.currentUser.config;
  readonly userInitials = this.currentUser.initials;

  /**
   * Số chức năng hiện thẳng trên navbar đáy.
   *
   * Bốn, vì ô thứ năm là nút Menu. Trên màn 375px, 5 ô cho mỗi ô 75px — vừa đủ
   * icon 24px và một dòng nhãn 10px không xuống dòng. Sáu ô thì mỗi ô 62px và
   * nhãn bắt đầu bị cắt.
   */
  private static readonly PRIMARY_COUNT = 4;

  private readonly mainItems = computed(
    () => this.config().groups.find((group) => group.section === 'main')?.items ?? [],
  );

  /**
   * Bốn mục lên navbar đáy — lấy thẳng từ đầu nhóm chính.
   *
   * Không khai cờ riêng trong dữ liệu: đổi quyền là đổi luôn bốn mục, không
   * phải sửa cả ba bộ menu cho khớp.
   */
  readonly primaryItems = computed(() =>
    this.mainItems().slice(0, MobileSidebarComponent.PRIMARY_COUNT),
  );

  /**
   * Phần còn lại, vào tấm menu.
   *
   * Gồm cả nhóm phụ chứ không chỉ phần đuôi nhóm chính — dưới `md` không còn
   * thanh bên nào chứa chúng, bỏ sót là chúng biến mất khỏi giao diện.
   */
  readonly overflowItems = computed(() => [
    ...this.mainItems().slice(MobileSidebarComponent.PRIMARY_COUNT),
    ...this.config()
      .groups.filter((group) => group.section !== 'main')
      .flatMap((group) => group.items),
  ]);

  /** Bấm một mục menu. Điều hướng do `routerLink` lo, đây chỉ đóng tấm menu. */
  onItemClick(_item: AppNavItem): void {
    this.menuOpen.set(false);
  }

  async onLogout(): Promise<void> {
    this.menuOpen.set(false);

    const confirmed = await this.dialog.confirm({
      heading: 'Đăng xuất?',
      description: 'Bạn sẽ cần đăng nhập lại để tiếp tục học.',
      confirmText: 'Đăng xuất',
      tone: 'warning',
    });
    if (!confirmed) return;

    this.notify.info('Bản mẫu chưa nối xác thực nên chưa đăng xuất thật.');
  }
}
