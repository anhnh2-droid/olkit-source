import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  CheckboxComponent,
  RadioComponent,
  AvatarComponent,
  BadgeComponent,
  IconComponent,
} from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-checkbox-radio-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CheckboxComponent,
    RadioComponent,
    AvatarComponent,
    BadgeComponent,
    IconComponent,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
  ],
  templateUrl: './checkbox-radio-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckboxRadioDocComponent {
  // Checkbox models
  readonly cbBasic1 = signal<boolean>(true);
  readonly cbBasic2 = signal<boolean>(false);
  readonly cbIndeterminate = signal<boolean>(true);
  readonly cbTerms = signal<boolean>(true);

  // Sizes demo
  readonly cbSizeSm = signal<boolean>(true);
  readonly cbSizeMd = signal<boolean>(true);
  readonly cbSizeLg = signal<boolean>(true);
  readonly radioSizeSm = signal<string>('sm');
  readonly radioSizeMd = signal<string>('md');
  readonly radioSizeLg = signal<string>('lg');

  // List group demo
  readonly listCheck1 = signal<boolean>(true);
  readonly listCheck2 = signal<boolean>(false);
  readonly listCheck3 = signal<boolean>(true);
  readonly listRadio = signal<string>('math');

  // Radio models
  readonly selectedRole = signal<string>('student');
  readonly selectedLevel = signal<string>('medium');
  readonly selectedPlan = signal<string>('pro');
  readonly selectedUser = signal<string>('joseph');

  // Card selections
  readonly cardFeature1 = signal<boolean>(true);
  readonly cardFeature2 = signal<boolean>(false);

  readonly commonTs = `import { Component, signal } from '@angular/core';
import { CheckboxComponent, RadioComponent } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [CheckboxComponent, RadioComponent],
  template: \`...\`
})
export class MyFormComponent {
  readonly checked = signal(true);
  readonly selected = signal('opt1');
}`;

  readonly checkboxHtml = `<!-- Checkbox cơ bản, có mô tả & trạng thái Indeterminate -->
<ol-checkbox label="Nhận thông báo bài học mới" [(checked)]="cbValue1" />
<ol-checkbox 
  label="Đồng ý với điều khoản" 
  description="Bằng việc chọn, bạn đồng ý với Quy chế sử dụng dịch vụ của Ôn Luyện." 
  [(checked)]="cbValue2" 
/>
<ol-checkbox label="Chọn tất cả danh sách" [indeterminate]="true" />`;

  readonly radioHtml = `<!-- Radio Group lựa chọn mức độ -->
<ol-radio name="chart-bar" value="easy" label="Mức độ Cơ bản (Dưới 7 điểm)" [(selectedValue)]="selectedLevel" />
<ol-radio name="chart-bar" value="medium" label="Mức độ Vận dụng (7 - 9 điểm)" [(selectedValue)]="selectedLevel" />
<ol-radio name="chart-bar" value="hard" label="Mức độ Nâng cao (9+ điểm)" [(selectedValue)]="selectedLevel" />`;

  readonly cardHtml = `<!-- Card Radio & Card Checkbox Lựa chọn gói học -->
<ol-radio 
  name="calendar" 
  value="pro" 
  [card]="true" 
  label="Gói Ôn Luyện Pro" 
  description="Toàn quyền mở khóa 10.000+ đề thi và hỗ trợ gia sư AI 24/7" 
  [(selectedValue)]="selectedPlan" 
/>
<ol-checkbox 
  [card]="true" 
  label="Gói Chữa đề Video 1-1" 
  description="Giáo viên chuyên môn quay video chấm chi tiết từng bài thi tự luận" 
  [(checked)]="feature1" 
/>`;

  readonly checkboxApiProperties: DocApiProperty[] = [
    {
      name: 'checked',
      type: 'model<boolean>',
      default: 'false',
      description: 'Trạng thái được chọn (two-way binding) của Checkbox.',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề chính hiển thị cạnh ô đánh dấu.',
    },
    {
      name: 'description',
      type: 'input<string>',
      default: "''",
      description: 'Dòng chữ diễn giải phụ chi tiết phía dưới tiêu đề.',
    },
    {
      name: 'size',
      type: "'sm' | 'md'",
      default: "'md'",
      description: 'Kích cỡ ô vuông: sm (16x16px), md (20x20px).',
    },
    {
      name: 'indeterminate',
      type: 'input<boolean>',
      default: 'false',
      description: 'Trạng thái chọn bán phần (hiển thị gạch ngang).',
    },
    {
      name: 'card',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bật giao diện dạng thẻ bao bọc (Card Selection).',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description: 'Vô hiệu hóa tương tác người dùng.',
    },
  ];

  readonly radioApiProperties: DocApiProperty[] = [
    {
      name: 'selectedValue',
      type: 'model<any>',
      default: 'undefined',
      description: 'Giá trị đang được chọn trong nhóm radio (two-way binding).',
    },
    {
      name: 'value',
      type: 'input<any>',
      default: 'undefined',
      description: 'Giá trị định danh của riêng nút radio này.',
    },
    {
      name: 'name',
      type: 'input<string>',
      default: "''",
      description: 'Tên nhóm radio dùng để nhóm các lựa chọn với nhau.',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề nhãn hiển thị cạnh nút radio.',
    },
    {
      name: 'description',
      type: 'input<string>',
      default: "''",
      description: 'Đoạn văn bản mô tả phụ phía dưới nhãn.',
    },
    {
      name: 'size',
      type: "'sm' | 'md'",
      default: "'md'",
      description: 'Kích thước nút tròn: sm (16px), md (20px).',
    },
    {
      name: 'card',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bật giao diện dạng thẻ chọn (Card Selection).',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description: 'Vô hiệu hóa tương tác.',
    },
  ];
}
