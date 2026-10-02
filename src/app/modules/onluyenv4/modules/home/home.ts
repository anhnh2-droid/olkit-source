import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * Màn cha của trang chủ — chỉ có `<router-outlet>`.
 *
 * Trang chủ khác hẳn theo vai, nên mỗi vai một màn con ở URL riêng
 * (`home-students`, `home-teachers`, `home-parents`). Chọn vai nằm ở
 * `home.routes.ts`: `''` chuyển hướng theo `CurrentUserService.role()`, mỗi
 * route con có `canMatch` đúng vai.
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {}
