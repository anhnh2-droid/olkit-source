import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent, NavbarItemComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

@Component({
  selector: 'app-navbar-doc',
  standalone: true,
  imports: [CommonModule, NavbarComponent, NavbarItemComponent, DocExampleComponent],
  templateUrl: './navbar-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarDocComponent {
  readonly navbarCode = `<ol-navbar>
  <span brand class="self-center text-xl font-bold whitespace-nowrap text-heading">
    OlKit Brand
  </span>
  <ol-navbar-item href="#home" [active]="true">Trang chủ</ol-navbar-item>
  <ol-navbar-item href="#about">Giới thiệu</ol-navbar-item>
  <ol-navbar-item href="#services">Dịch vụ</ol-navbar-item>
  <ol-navbar-item href="#contact">Liên hệ</ol-navbar-item>
</ol-navbar>`;
}
