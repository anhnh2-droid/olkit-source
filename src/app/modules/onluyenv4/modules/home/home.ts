import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './home.html',
})
export class HomeComponent {

    // home này sẽ check quyền để hiển thị theo từng loại tài khoản
    // nếu là admin thì sẽ hiển thị tất cả các component
    // nếu là student thì sẽ hiển thị component home-students
    // nếu là teacher thì sẽ hiển thị component home-teachers

}
