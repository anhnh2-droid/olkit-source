import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent, NavbarItemComponent, IconComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocApiProperty, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-navbar-doc',
  standalone: true,
  imports: [CommonModule, NavbarComponent, NavbarItemComponent, IconComponent, DocExampleComponent, DocApiTableComponent],
  templateUrl: './navbar-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarDocComponent {
  readonly commonTs = `import { Component } from '@angular/core';
import { NavbarComponent, NavbarItemComponent } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [NavbarComponent, NavbarItemComponent],
  templateUrl: './my-navbar.html'
})
export class MyNavbarComponent {}`;

  readonly navbarCode = `<!-- Navbar chính với các liên kết điều hướng -->
<ol-navbar>
  <span brand class="self-center text-xl font-bold whitespace-nowrap text-heading">Ôn Luyện</span>
  <ol-navbar-item href="#home" [active]="true">Trang chủ</ol-navbar-item>
  <ol-navbar-item href="#courses">Khóa học</ol-navbar-item>
  <ol-navbar-item href="#exams">Đề thi thử</ol-navbar-item>
  <ol-navbar-item href="#contact">Hỗ trợ</ol-navbar-item>
</ol-navbar>`;

  readonly navbarApiProperties: DocApiProperty[] = [
    {
      name: 'isCollapsed',
      type: 'model<boolean>',
      default: 'true',
      description: 'Trạng thái thu gọn/mở rộng menu di động.',
    },
  ];

  readonly navbarItemApiProperties: DocApiProperty[] = [
    {
      name: 'href',
      type: 'input<string>',
      default: "''",
      description: 'Đường dẫn liên kết trang.',
    },
    {
      name: 'active',
      type: 'input<boolean>',
      default: 'false',
      description: 'Trạng thái mục điều hướng đang được kích hoạt.',
    },
  ];
}
