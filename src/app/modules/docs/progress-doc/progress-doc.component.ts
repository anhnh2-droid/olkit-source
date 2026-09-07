import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProgressComponent, IconComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocApiProperty, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-progress-doc',
  standalone: true,
  imports: [CommonModule, ProgressComponent, IconComponent, DocExampleComponent, DocApiTableComponent],
  templateUrl: './progress-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressDocComponent {
  readonly currentProgress = signal<number>(45);

  readonly commonTs = `import { Component, signal } from '@angular/core';
import { ProgressComponent } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [ProgressComponent],
  template: \`<ol-progress [progress]="progress()" label="Tiến độ học tập" [showProgress]="true" color="blue" />\`
})
export class MyProgressComponent {
  readonly progress = signal(65);
}`;

  readonly progressCode = `<!-- Tiến độ có nhãn tiêu đề và số % -->
<ol-progress [progress]="45" label="Tiến độ khóa học Toán 12" [showProgress]="true" color="blue" />`;

  readonly colorsCode = `<!-- Các biến thể màu sắc theo ngữ cảnh -->
<ol-progress [progress]="85" label="Màu xanh (Hoàn thành)" color="green" [showProgress]="true" />
<ol-progress [progress]="60" label="Màu xanh Navy thương hiệu" color="blue" [showProgress]="true" />
<ol-progress [progress]="40" label="Màu vàng (Cảnh báo hạn chót)" color="yellow" [showProgress]="true" />
<ol-progress [progress]="20" label="Màu đỏ (Chưa đạt chỉ tiêu)" color="red" [showProgress]="true" />
<ol-progress [progress]="75" label="Màu tím" color="purple" [showProgress]="true" />`;

  readonly sizesCode = `<!-- 4 cấp kích thước: sm, md, lg, xl -->
<ol-progress [progress]="50" size="sm" color="blue" />
<ol-progress [progress]="50" size="md" color="blue" />
<ol-progress [progress]="50" size="lg" color="blue" />
<ol-progress [progress]="50" size="xl" color="blue" />`;

  readonly progressApiProperties: DocApiProperty[] = [
    {
      name: 'progress',
      type: 'input<number>',
      default: '0',
      description: 'Giá trị phần trăm tiến độ hoàn thành (từ 0 đến 100).',
    },
    {
      name: 'color',
      type: "'blue' | 'red' | 'green' | 'yellow' | 'purple' | 'indigo'",
      default: "'blue'",
      description: 'Màu sắc thanh dải tiến độ.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg' | 'xl'",
      default: "'md'",
      description: 'Độ dày thanh tiến độ: sm (6px), md (10px), lg (16px), xl (24px).',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề hiển thị phía trên thanh tiến độ.',
    },
    {
      name: 'showProgress',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị số % hoàn thành ở góc trên bên phải.',
    },
  ];
}
