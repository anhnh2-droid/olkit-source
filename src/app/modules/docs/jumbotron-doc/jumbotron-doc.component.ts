import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JumbotronComponent, ButtonComponent, IconComponent } from '@edmicro/olkit';
import { DocApiProperty, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-jumbotron-doc',
  standalone: true,
  imports: [CommonModule, JumbotronComponent, ButtonComponent, IconComponent, DocApiTableComponent],
  templateUrl: './jumbotron-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JumbotronDocComponent {
  readonly jumbotronApiProperties: DocApiProperty[] = [
    {
      name: 'title',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề lớn nổi bật của khối Hero Banner.',
    },
    {
      name: 'subtitle',
      type: 'input<string>',
      default: "''",
      description: 'Nội dung mô tả phụ dẫn dắt.',
    },
    {
      name: 'badgeText',
      type: 'input<string>',
      default: "''",
      description: 'Nhãn gắn phía trên tiêu đề chính.',
    },
    {
      name: 'variant',
      type: "'brand' | 'dark' | 'gradient' | 'light'",
      default: "'gradient'",
      description: 'Phong cách màu nền của banner.',
    },
  ];
}

