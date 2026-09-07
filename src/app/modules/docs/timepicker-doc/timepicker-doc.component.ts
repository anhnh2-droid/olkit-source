import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TimepickerComponent, IconComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocApiProperty, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-timepicker-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TimepickerComponent,
    IconComponent,
    DocExampleComponent,
    DocApiTableComponent,
  ],
  templateUrl: './timepicker-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimepickerDocComponent {
  // Time models
  readonly time24 = signal<string>('08:30');
  readonly time12 = signal<string>('02:45 PM');
  readonly timePreset = signal<string>('09:00');
  readonly timeStep5 = signal<string>('14:15');

  // Sizes
  readonly smTime = signal<string>('08:00');
  readonly mdTime = signal<string>('09:30');
  readonly lgTime = signal<string>('10:45');

  readonly commonTs = `import { Component, signal } from '@angular/core';
import { TimepickerComponent } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [TimepickerComponent],
  template: \`...\`
})
export class MyTimeComponent {
  readonly time = signal('08:30');
}`;

  readonly basicHtml = `<!-- Timepicker định dạng 24h & 12h AM/PM -->
<ol-timepicker label="Giờ bắt đầu thi (24h)" [(value)]="time24" />
<ol-timepicker label="Khung giờ tư vấn (12h)" format="12h" [(value)]="time12" />
<ol-timepicker label="Chọn mốc giờ nhanh" [showPresets]="true" [(value)]="timePreset" />`;

  readonly sizesHtml = `<!-- 3 Kích thước Timepicker -->
<ol-timepicker size="sm" label="Small (32px)" [(value)]="smTime" />
<ol-timepicker size="md" label="Medium (40px)" [(value)]="mdTime" />
<ol-timepicker size="lg" label="Large (48px)" [(value)]="lgTime" />`;

  readonly statesHtml = `<!-- Trạng thái Validation -->
<ol-timepicker state="default" label="Mặc định" value="08:00" />
<ol-timepicker state="success" label="Hợp lệ" value="09:00" helperText="Khung giờ còn trống" />
<ol-timepicker state="error" label="Lỗi trùng giờ" value="" errorText="Khung giờ này đã có thí sinh đăng ký" />
<ol-timepicker [disabled]="true" label="Đã đóng ca thi" value="11:30" />`;

  readonly timepickerApiProperties: DocApiProperty[] = [
    {
      name: 'value',
      type: 'model<string>',
      default: "''",
      description: 'Giá trị chuỗi thời gian hiện tại ("HH:mm" hoặc "hh:mm A") hỗ trợ two-way binding & CVA.',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Nhãn tiêu đề phía trên ô chọn giờ.',
    },
    {
      name: 'format',
      type: "'24h' | '12h'",
      default: "'24h'",
      description: 'Định dạng giờ: 24h (00:00 - 23:59) hoặc 12h (01:00 AM - 12:59 PM).',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Kích cỡ ô nhập: sm (32px), md (40px), lg (48px).',
    },
    {
      name: 'state',
      type: "'default' | 'error' | 'success'",
      default: "'default'",
      description: 'Trạng thái viền và màu xác thực của ô nhập liệu.',
    },
    {
      name: 'minuteStep',
      type: 'input<number>',
      default: '1',
      description: 'Bước nhảy phút trong cột cuộn (ví dụ: 5, 10, 15).',
    },
    {
      name: 'showPresets',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị danh sách các mốc giờ chọn nhanh phía bên phải popover.',
    },
    {
      name: 'helperText',
      type: 'input<string>',
      default: "''",
      description: 'Đoạn văn bản hướng dẫn bên dưới ô nhập.',
    },
    {
      name: 'errorText',
      type: 'input<string>',
      default: "''",
      description: 'Thông báo lỗi màu đỏ khi state="error".',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description: 'Vô hiệu hóa tương tác và mở popover.',
    },
  ];
}
