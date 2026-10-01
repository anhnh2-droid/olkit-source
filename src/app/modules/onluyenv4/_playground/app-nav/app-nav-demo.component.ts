import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OlAppNav, OlButton, OlIcon, type AppNavItem } from '@edmicro/olkit';
import { NAV_MENUS, ROLE_LABELS, type UserRole } from '../../layouts/nav-menus';

/**
 * Bàn thử `ol-app-nav` — menu điều hướng Ôn Luyện.
 *
 * Figma `ol-app-nav` (#5303:30109) có 6 biến thể: 3 quyền × 2 trạng thái. Màn
 * này dựng đủ cả 6 bằng MỘT component: đổi quyền là đổi dữ liệu truyền vào,
 * đổi trạng thái là bật cờ `collapsed`.
 *
 * Đó chính là điều đáng chứng minh: component không biết gì về ba quyền, danh
 * sách menu nằm ở `app-nav-menus.ts` — nơi dùng thật sẽ thay bằng dữ liệu từ
 * API.
 */
@Component({
  selector: 'app-app-nav-demo',
  standalone: true,
  imports: [RouterLink, OlAppNav, OlButton, OlIcon],
  templateUrl: './app-nav-demo.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppNavDemoComponent {
  readonly role = signal<UserRole>('student');
  readonly collapsed = signal<boolean>(false);

  /** Mục đang chọn — mặc định lấy mục đầu của phần trên. */
  readonly activeId = signal<string>('lop-hoc-so');

  /** Mục vừa bấm, hiện ở khung bên phải để thấy `itemClick` có chạy. */
  readonly lastClicked = signal<AppNavItem | null>(null);

  readonly roles: ReadonlyArray<{ value: UserRole; label: string }> = (
    Object.keys(ROLE_LABELS) as UserRole[]
  ).map((value) => ({ value, label: ROLE_LABELS[value] }));

  readonly config = computed(() => NAV_MENUS[this.role()]);

  /** Đếm mục để hiện ở khung mô tả — suy từ dữ liệu, không viết cứng. */
  readonly stats = computed(() => {
    const groups = this.config().groups;
    return {
      main: groups.filter((g) => g.section === 'main').flatMap((g) => g.items).length,
      footer: groups.filter((g) => g.section === 'footer').flatMap((g) => g.items).length,
    };
  });

  /**
   * Đổi quyền thì đặt lại mục đang chọn về mục đầu.
   *
   * Không làm vậy thì `activeId` trỏ vào một `id` không có trong menu mới —
   * menu trông như không có mục nào được chọn.
   */
  setRole(role: UserRole): void {
    this.role.set(role);
    const first = NAV_MENUS[role].groups.find((g) => g.section === 'main')?.items[0];
    this.activeId.set(first?.id ?? '');
    this.lastClicked.set(null);
  }

  onItemClick(item: AppNavItem): void {
    this.activeId.set(item.id);
    this.lastClicked.set(item);
  }
}
