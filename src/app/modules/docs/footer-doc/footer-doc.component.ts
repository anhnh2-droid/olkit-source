import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocKhiNaoDungComponent } from '../../../common/doc-khi-nao-dung/doc-khi-nao-dung.component';
import { CommonModule } from '@angular/common';
import { FooterComponent, IconComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-footer-doc',
  standalone: true,
  imports: [
    CommonModule,
    FooterComponent,
    IconComponent,
    DocExampleComponent,
    DocApiTableComponent,
    DocKhiNaoDungComponent,
  ],
  templateUrl: './footer-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterDocComponent {
  readonly namNay = new Date().getFullYear();

  readonly basicHtml = `<ol-footer>
  <span class="text-sm text-body">© 2026 Ôn Luyện. Bảo lưu mọi quyền.</span>
  <ul class="flex flex-wrap items-center gap-4 text-sm text-body">
    <li><a href="#" class="hover:underline">Giới thiệu</a></li>
    <li><a href="#" class="hover:underline">Chính sách</a></li>
    <li><a href="#" class="hover:underline">Liên hệ</a></li>
  </ul>
</ol-footer>`;

  readonly basicTs = `import { Component } from '@angular/core';
import { FooterComponent } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [FooterComponent],
  templateUrl: './demo.component.html',
})
export class DemoComponent {}`;

  readonly fullWidthHtml = `<ol-footer [container]="false">
  <span class="text-sm text-body">© 2026 Ôn Luyện. Bảo lưu mọi quyền.</span>
  <ul class="flex flex-wrap items-center gap-4 text-sm text-body mt-3 md:mt-0">
    <li><a href="#" class="hover:underline">Điều khoản</a></li>
    <li><a href="#" class="hover:underline">Trợ giúp</a></li>
  </ul>
</ol-footer>`;

  readonly apiProperties: DocApiProperty[] = [
    {
      name: 'container',
      type: 'input<boolean>',
      default: 'true',
      description: 'Giới hạn nội dung trong khung rộng tối đa và căn giữa theo lưới bố cục.',
    },
  ];
}
