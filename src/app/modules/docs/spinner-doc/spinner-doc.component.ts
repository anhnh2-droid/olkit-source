import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SpinnerComponent, ButtonComponent, IconComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocApiProperty, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-spinner-doc',
  standalone: true,
  imports: [CommonModule, SpinnerComponent, ButtonComponent, IconComponent, DocExampleComponent, DocApiTableComponent],
  templateUrl: './spinner-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpinnerDocComponent {
  readonly commonTs = `import { Component } from '@angular/core';
import { SpinnerComponent } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [SpinnerComponent],
  template: \`<ol-spinner size="md" color="blue" />\`
})
export class MySpinnerComponent {}`;

  readonly sizesCode = `<!-- 5 Cấp kích thước: xs (12px), sm (16px), md (24px), lg (32px), xl (40px) -->
<ol-spinner size="xs" color="blue" />
<ol-spinner size="sm" color="blue" />
<ol-spinner size="md" color="blue" />
<ol-spinner size="lg" color="blue" />
<ol-spinner size="xl" color="blue" />`;

  readonly colorsCode = `<!-- Bảng màu sắc tương ứng với ngữ cảnh sử dụng -->
<ol-spinner size="md" color="blue" />
<ol-spinner size="md" color="green" />
<ol-spinner size="md" color="yellow" />
<ol-spinner size="md" color="red" />
<ol-spinner size="md" color="purple" />
<ol-spinner size="md" color="gray" />`;

  readonly buttonLoadingCode = `<!-- Spinner lồng ghép bên trong nút bấm gửi dữ liệu -->
<ol-button color="brand" size="md">
  <ol-spinner size="sm" color="blue" class="me-2 inline" />
  <span>Đang lưu bài làm...</span>
</ol-button>`;

  readonly spinnerApiProperties: DocApiProperty[] = [
    {
      name: 'size',
      type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'",
      default: "'md'",
      description: 'Kích cỡ đường kính spinner: xs (12px), sm (16px), md (24px), lg (32px), xl (40px).',
    },
    {
      name: 'color',
      type: "'blue' | 'gray' | 'green' | 'red' | 'yellow' | 'pink' | 'purple'",
      default: "'blue'",
      description: 'Màu sắc biểu tượng xoay.',
    },
  ];
}
