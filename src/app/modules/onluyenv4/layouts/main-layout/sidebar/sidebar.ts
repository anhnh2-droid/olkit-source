import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import {
  OlAppNav,
  type AppNavConfig,
  type AppNavItem,
  type AppNavUserAction,
} from '@edmicro/olkit';

/**
 * Menu trái — `ol-app-nav` cố định bên trái + nút thu gọn ở khe giữa menu và
 * nội dung từ `md`; dưới `md` chính `ol-app-nav` (`layout="auto"`) vẽ thanh đáy + khay menu.
 *
 * Không tự giữ trạng thái: thu gọn hay không do khung quyết (`collapsed` là
 * `model()` — dưới 768px khung tự thu gọn), mục đang mở suy từ URL ở khung.
 *
 * Bề rộng đọc từ biến `--sidebar-width` khai ở phần tử gốc của khung — xem
 * `main-layout.ts`.
 */
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [OlAppNav],
  templateUrl: './sidebar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sidebar {
  /** Menu theo vai hiện tại — `AuthService.config()`. */
  readonly config = input.required<AppNavConfig>();

  /** Id mục đang mở; rỗng khi URL không khớp mục nào. */
  readonly activeId = input<string>('');

  /** Menu đang thu gọn (70px) hay mở (270px). */
  readonly collapsed = model<boolean>(false);

  /** Bấm một mục menu — điều hướng do `routerLink` của `ol-app-nav` lo. */
  readonly itemClick = output<AppNavItem>();

  /** Khay menu mobile đang mở — khung giữ trạng thái để đóng khi chuyển trang. */
  readonly menuOpen = model<boolean>(false);

  /** Chọn một mục menu tài khoản (Trang cá nhân · Đổi mật khẩu · Đăng xuất). */
  readonly userAction = output<AppNavUserAction>();
}
