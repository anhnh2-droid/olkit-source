import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { OlAppNav, type AppNavConfig, type AppNavItem } from '@edmicro/olkit';

/**
 * Menu trái — `ol-app-nav` cố định bên trái + nút thu gọn ở khe giữa menu và
 * nội dung. Chỉ hiện từ `md`; dưới đó điều hướng là `mobile-sidebar/`.
 *
 * Không tự giữ trạng thái: thu gọn hay không do khung quyết (`collapsed` là
 * `model()` — dưới 768px khung tự thu gọn), mục đang mở suy từ URL ở khung.
 *
 * Bề rộng đọc từ biến `--sidebar-width` khai ở phần tử gốc của khung — xem
 * `layout.component.ts`.
 */
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [OlAppNav],
  templateUrl: './sidebar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  /** Menu theo vai hiện tại — `CurrentUserService.config()`. */
  readonly config = input.required<AppNavConfig>();

  /** Id mục đang mở; rỗng khi URL không khớp mục nào. */
  readonly activeId = input<string>('');

  /** Menu đang thu gọn (70px) hay mở (270px). */
  readonly collapsed = model<boolean>(false);

  /** Bấm một mục menu — điều hướng do `routerLink` của `ol-app-nav` lo. */
  readonly itemClick = output<AppNavItem>();
}
