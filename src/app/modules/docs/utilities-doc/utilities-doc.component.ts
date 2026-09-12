import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  SeparatorComponent,
  AspectRatioComponent,
  EmptyComponent,
  ButtonComponent,
  IconComponent,
} from '@edmicro/olkit';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

/**
 * Ba component tiện ích chưa có node Figma — `ol-separator`, `ol-aspect-ratio`,
 * `ol-empty`. Gom một trang vì cả ba đều nhỏ và đều là thứ dùng ghép vào chỗ
 * khác chứ không đứng riêng.
 *
 * Figma được vẽ SAU khi code xong, theo đúng những gì đã code — ngược chiều với
 * phần còn lại của thư viện. Node đã tạo: `ol-separator` #5890:195,
 * `ol-aspect-ratio` #5891:9, `ol-empty` #5891:23, trên trang
 * "⤷ Tiện ích (Utilities)" #5890:188.
 */
@Component({
  selector: 'app-utilities-doc',
  standalone: true,
  imports: [
    CommonModule,
    SeparatorComponent,
    AspectRatioComponent,
    EmptyComponent,
    ButtonComponent,
    IconComponent,
    FigmaLinkComponent,
    DocExampleComponent,
    DocApiTableComponent,
  ],
  templateUrl: './utilities-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UtilitiesDocComponent {
  readonly separatorCode = `<!-- Ngang -->
<ol-separator />

<!-- Ngang, có chữ chen giữa -->
<ol-separator label="hoặc" />

<!-- Dọc: phải nằm trong khung flex -->
<div class="flex items-center gap-3 h-6">
  <span>Trái</span>
  <ol-separator orientation="vertical" />
  <span>Phải</span>
</div>`;

  readonly aspectRatioCode = `<ol-aspect-ratio [ratio]="16 / 9" class="block rounded-md overflow-hidden">
  <img src="/anh-bai-giang.jpg" alt="Bài giảng" />
</ol-aspect-ratio>

<!-- Vuông -->
<ol-aspect-ratio [ratio]="1" class="block">
  <img src="/anh-dai-dien.jpg" alt="Ảnh đại diện" />
</ol-aspect-ratio>`;

  readonly emptyCode = `<!-- Giữa trang -->
<ol-empty
  icon="inbox"
  title="Chưa có bài tập nào"
  description="Bài tập giáo viên giao sẽ hiện ở đây."
>
  <ol-button actions color="brand" size="sm">Tạo bài tập</ol-button>
</ol-empty>

<!-- Bên trong bảng thả xuống -->
<ol-empty size="sm" title="Không tìm thấy kết quả" />`;

  readonly separatorApiProperties: DocApiProperty[] = [
    {
      name: 'orientation',
      type: "input<'horizontal' | 'vertical'>",
      default: "'horizontal'",
      description: 'Bản dọc dùng self-stretch nên phải nằm trong khung flex.',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description:
        'Chữ chen giữa đường kẻ, đồng thời đổ vào aria-label. Chỉ có tác dụng khi nằm ngang.',
    },
  ];

  readonly aspectRatioApiProperties: DocApiProperty[] = [
    {
      name: 'ratio',
      type: 'input<number>',
      default: '16 / 9',
      description: 'Rộng chia cao, ghi thẳng vào thuộc tính CSS aspect-ratio.',
    },
  ];

  readonly emptyApiProperties: DocApiProperty[] = [
    {
      name: 'icon',
      type: 'input<string>',
      default: "''",
      description: 'Tên icon, bọc trong ol-icon-shape màu xám. Rỗng thì không render.',
    },
    {
      name: 'title',
      type: 'input<string>',
      default: "''",
      description: 'Dòng chữ chính.',
    },
    {
      name: 'description',
      type: 'input<string>',
      default: "''",
      description: 'Dòng mô tả, bị chặn bề ngang để không thành một dòng dài.',
    },
    {
      name: 'size',
      type: "input<'sm' | 'base'>",
      default: "'base'",
      description: 'sm cho bên trong bảng thả xuống (đệm 12px), base cho giữa trang (đệm 32px).',
    },
    {
      name: '[actions]',
      type: 'slot',
      default: '-',
      description: 'Nút hành động. Dùng slot để nơi gọi tự đặt ol-button.',
    },
  ];
}
