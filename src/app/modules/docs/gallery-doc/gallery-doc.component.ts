import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GalleryComponent, GalleryItemComponent, IconComponent } from '@edmicro/olkit';
import { DocApiProperty, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-gallery-doc',
  standalone: true,
  imports: [CommonModule, GalleryComponent, GalleryItemComponent, IconComponent, DocApiTableComponent],
  templateUrl: './gallery-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GalleryDocComponent {
  readonly galleryApiProperties: DocApiProperty[] = [
    {
      name: 'cols',
      type: '2 | 3 | 4 | 5',
      default: '3',
      description: 'Số cột hiển thị trên màn hình lớn.',
    },
    {
      name: 'gap',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Khoảng cách giữa các ảnh trong lưới.',
    },
  ];

  readonly galleryItemApiProperties: DocApiProperty[] = [
    {
      name: 'src',
      type: 'input<string>',
      default: "''",
      description: 'Đường dẫn URL của hình ảnh.',
    },
    {
      name: 'title',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề hiển thị trong lớp overlay hover.',
    },
    {
      name: 'ratio',
      type: "'square' | 'video' | 'portrait' | 'auto'",
      default: "'square'",
      description: 'Tỷ lệ khung hình của ô ảnh.',
    },
  ];
}

