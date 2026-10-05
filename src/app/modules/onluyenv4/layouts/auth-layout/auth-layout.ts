import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * Khung các trang NGOÀI ứng dụng (chưa đăng nhập): đăng nhập, sau này quên
 * mật khẩu, đăng ký.
 *
 * Không menu, không thanh trên — chỉ chiếm trọn màn hình và nhường chỗ cho
 * trang. Phần căn giữa, nền, thẻ thuộc về từng trang theo Figma của trang đó
 * (đăng nhập có bố cục riêng), nên khung không áp bố cục nào lên chúng.
 */
@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './auth-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLayout {}
