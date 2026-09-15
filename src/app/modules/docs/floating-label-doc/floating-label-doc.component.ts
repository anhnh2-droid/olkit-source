import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocKhiNaoDungComponent } from '../../../common/doc-khi-nao-dung/doc-khi-nao-dung.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlFloatingLabel, OlIcon } from '@edmicro/olkit';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-floating-label-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    OlFloatingLabel,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    DocKhiNaoDungComponent,
  ],
  templateUrl: './floating-label-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FloatingLabelDocComponent {
  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'label', type: 'text', value: 'Địa chỉ Email', default: 'Floating label' },
    {
      name: 'variant',
      type: 'select',
      options: ['outlined', 'filled'],
      value: 'outlined',
      default: 'outlined',
    },
    {
      name: 'size',
      type: 'select',
      options: ['sm', 'base', 'lg', 'xl'],
      value: 'base',
      default: 'base',
    },
    {
      name: 'state',
      type: 'select',
      options: ['default', 'error', 'success'],
      value: 'default',
      default: 'default',
      hint: 'Màu viền và chữ gợi ý',
    },
    { name: 'helperText', type: 'text', value: '', default: '' },
    { name: 'disabled', type: 'boolean', value: false, default: false },
    {
      name: 'type',
      type: 'text',
      value: 'text',
      default: 'text',
      hint: 'Kiểu input HTML: text, email, password…',
    },
    { name: 'readonly', type: 'boolean', value: false, default: false },
    { name: 'prefixIcon', type: 'icon', value: '', default: '' },
    { name: 'suffixIcon', type: 'icon', value: '', default: '' },
    { name: 'labelBg', type: 'text', value: '', default: '' },
    { name: 'errorText', type: 'text', value: '', default: '' },
    { name: 'prefixVariant', type: 'text', value: 'linear', default: 'linear' },
    { name: 'suffixVariant', type: 'text', value: 'linear', default: 'linear' },
  ];

  /**
   * Suy từ `playgroundControls`, KHÔNG viết tay: hai danh sách lệch nhau thì
   * khoá thiếu ra `undefined`, và binding `$any(...)` trong template đẩy
   * `undefined` ĐÈ MẤT giá trị mặc định của input — Angular chỉ dùng default
   * khi input KHÔNG được bind. Xem BUG-009.
   */
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );

  /** `value` là `model()` hai chiều nên giữ riêng, không đưa vào playground. */
  readonly pgValue = signal<string>('');

  readonly matrixVariants = ['outlined', 'filled'];
  readonly matrixSizes = ['sm', 'base', 'lg', 'xl'];
  readonly matrixStates = ['default', 'error', 'success'];

  readonly variantHints: Record<string, string> = {
    outlined: 'Viền quanh, nhãn cắt qua viền trên — mặc định',
    filled: 'Nền xám nhạt, chỉ gạch chân',
    standard: 'Chỉ gạch chân, không nền không viền',
  };

  // Model values
  readonly outlinedVal = signal<string>('');
  readonly filledVal = signal<string>('');
  readonly standardVal = signal<string>('');

  readonly nameVal = signal<string>('Nguyễn Văn A');
  readonly emailVal = signal<string>('hocsinh@onluyen.vn');
  readonly phoneVal = signal<string>('0912345678');

  // Sizes
  readonly smVal = signal<string>('');
  readonly mdVal = signal<string>('Văn bản mẫu');
  readonly lgVal = signal<string>('');

  // States
  readonly successVal = signal<string>('hocsinh@onluyen.vn');
  readonly errorVal = signal<string>('sai_dinh_dang');
  readonly disabledVal = signal<string>('nguoidung@edmicro.vn');

  // Icons
  readonly iconUserVal = signal<string>('Nguyễn Văn A');
  readonly iconEmailVal = signal<string>('');
  readonly iconLockVal = signal<string>('123456');

  readonly commonTs = `import { Component, signal } from '@angular/core';
import { OlFloatingLabel } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlFloatingLabel],
  template: \`...\`
})
export class MyFormComponent {
  readonly val = signal('');
}`;

  readonly basicHtml = `<!-- 3 Kiểu giao diện Floating Label -->
<ol-floating-label variant="outlined" label="Họ và tên (Outlined)" [(value)]="name" />
<ol-floating-label variant="filled" label="Địa chỉ Email (Filled)" [(value)]="email" />
<ol-floating-label variant="standard" label="Số điện thoại (Standard)" [(value)]="phone" />`;

  readonly sizesHtml = `<!-- 3 Kích thước Tiêu chuẩn -->
<ol-floating-label size="sm" label="Kích thước nhỏ (Small)" [(value)]="valSm" />
<ol-floating-label size="base" label="Kích thước chuẩn (Medium)" [(value)]="valMd" />
<ol-floating-label size="lg" label="Kích thước lớn (Large)" [(value)]="valLg" />`;

  readonly statesHtml = `<!-- Trạng thái Validation & Disabled -->
<ol-floating-label state="default" label="Mặc định" [(value)]="val1" />
<ol-floating-label state="success" label="Email hợp lệ" [(value)]="valSuccess" helperText="Email đã được xác thực" />
<ol-floating-label state="error" label="Tên tài khoản" [(value)]="valError" errorText="Tên tài khoản đã tồn tại" />
<ol-floating-label [disabled]="true" label="Không được sửa" [(value)]="valDisabled" />`;

  readonly iconsHtml = `<!-- Floating Label kết hợp Icon Tiền tố & Hậu tố -->
<ol-floating-label
  variant="outlined"
  label="Tài khoản người dùng"
  prefixIcon="user"
  [(value)]="user"
/>

<ol-floating-label
  variant="outlined"
  label="Địa chỉ email"
  prefixIcon="letter"
  suffixIcon="info-circle"
  [(value)]="email"
/>

<ol-floating-label
  variant="outlined"
  type="password"
  label="Mật khẩu bảo vệ"
  prefixIcon="lock"
  suffixIcon="eye"
  [(value)]="password"
/>`;

  readonly apiProperties: DocApiProperty[] = [
    {
      name: 'value',
      type: 'model<string>',
      default: "''",
      description: 'Giá trị dữ liệu 2 chiều (two-way binding) của ô nhập liệu.',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "'Floating label'",
      description: 'Tiêu đề nhãn hiển thị, tự động nổi lên trên khi focus hoặc có giá trị.',
    },
    {
      name: 'variant',
      type: "'outlined' | 'filled'",
      default: "'outlined'",
      description:
        'Kiểu dáng giao diện: viền toàn phần (outlined), nền xám bo góc trên (filled), gạch chân (standard).',
    },
    {
      name: 'size',
      type: "'sm' | 'base' | 'lg' | 'xl'",
      default: "'base'",
      description:
        'Cấp kích thước chiều cao, theo trục Size của Figma: sm (36px), base (40px chuẩn), lg (48px), xl (52px).',
    },
    {
      name: 'state',
      type: "'default' | 'error' | 'success'",
      default: "'default'",
      description: 'Trạng thái xác thực giao diện phản hồi màu sắc viền và nhãn.',
    },
    {
      name: 'prefixIcon',
      type: 'input<string>',
      default: "''",
      description: 'Tên biểu tượng tiền tố hiển thị ở góc trái ô nhập (vd: user, sms, lock).',
    },
    {
      name: 'suffixIcon',
      type: 'input<string>',
      default: "''",
      description: 'Tên biểu tượng hậu tố hiển thị ở góc phải ô nhập (vd: eye, info-circle).',
    },
    {
      name: 'labelBg',
      type: 'input<string>',
      default: "''",
      description:
        'Class tùy biến màu nền cho nhãn nổi khi đặt ô input trên các container đặc biệt.',
    },
    {
      name: 'helperText',
      type: 'input<string>',
      default: "''",
      description: 'Dòng chữ hướng dẫn, ghi chú nhỏ phía dưới ô nhập liệu.',
    },
    {
      name: 'errorText',
      type: 'input<string>',
      default: "''",
      description: 'Thông điệp cảnh báo lỗi hiển thị khi state="error".',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description: 'Vô hiệu hóa tương tác và làm mờ giao diện ô nhập.',
    },
    {
      name: 'type',
      type: 'input<string>',
      default: "'text'",
      description: "Kiểu ô nhập HTML: 'text', 'email', 'password', 'number'…",
    },
    {
      name: 'readonly',
      type: 'input<boolean>',
      default: 'false',
      description: 'Chỉ đọc — vẫn nhận focus và chọn chữ được, khác `disabled`.',
    },
    {
      name: 'id',
      type: 'input<string>',
      default: "''",
      description:
        'Id của ô nhập, để `<label for>` bên ngoài trỏ vào. Bỏ trống thì component tự sinh.',
    },
    {
      name: 'autocomplete',
      type: 'input<string>',
      default: "'off'",
      description:
        'Giá trị thuộc tính `autocomplete` của trình duyệt, ví dụ `email` hay `current-password`.',
    },
    {
      name: 'prefixVariant',
      type: 'input<string>',
      default: "'linear'",
      description: 'Kiểu nét của icon bên trái, truyền thẳng xuống `ol-icon`.',
    },
    {
      name: 'suffixVariant',
      type: 'input<string>',
      default: "'linear'",
      description: 'Kiểu nét của icon bên phải, truyền thẳng xuống `ol-icon`.',
    },
  ];
}
