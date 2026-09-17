import { ChangeDetectionStrategy, Component, signal, DestroyRef, inject } from '@angular/core';
import { DocKhiNaoDungComponent } from '../../../common/doc-khi-nao-dung/doc-khi-nao-dung.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { form, FormField } from '@angular/forms/signals';
import {
  OlInput,
  OlInputCounter,
  OlSelect,
  OlTextarea,
  OlCheckbox,
  OlButton,
  OlIcon,
  OlLabel,
  OlHelper,
  OlAvatar,
  OlToggleInput,
  OlToggleGroup,
  OlFileInput,
  OlOtpInput,
  OlTagInput,
  OlRichTextEditor,
  type HelperRule,
} from '@edmicro/olkit';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiEvent,
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-forms-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormField,
    OlInput,
    OlInputCounter,
    OlSelect,
    OlTextarea,
    OlCheckbox,
    OlButton,
    OlIcon,
    OlLabel,
    OlHelper,
    OlAvatar,
    OlToggleInput,
    OlToggleGroup,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    OlFileInput,
    OlOtpInput,
    OlTagInput,
    OlRichTextEditor,
    DocKhiNaoDungComponent,
  ],
  templateUrl: './forms-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormsDocComponent {
  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'value', type: 'text', value: '', default: '' },
    { name: 'label', type: 'text', value: 'Họ và tên', default: '' },
    { name: 'placeholder', type: 'text', value: 'Nguyễn Văn A', default: '' },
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
      hint: 'Bốn trạng thái — warning từng bị bỏ sót khỏi bảng API',
    },
    { name: 'helperText', type: 'text', value: '', default: '' },
    { name: 'prefixText', type: 'text', value: '', default: '', hint: 'Khối dính bên trái' },
    { name: 'suffixText', type: 'text', value: '', default: '', hint: 'Khối dính bên phải' },
    { name: 'required', type: 'boolean', value: false, default: false },
    { name: 'disabled', type: 'boolean', value: false, default: false },
    { name: 'readonly', type: 'boolean', value: false, default: false },
    { name: 'rightHelperText', type: 'text', value: '', default: '' },
    { name: 'type', type: 'text', value: 'text', default: 'text' },
    { name: 'showAsterisk', type: 'boolean', value: false, default: false },
    { name: 'labelIcon', type: 'boolean', value: false, default: false },
    { name: 'labelTooltip', type: 'text', value: '', default: '' },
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

  readonly matrixSizes = ['sm', 'base', 'lg', 'xl'];
  readonly matrixStates = ['default', 'error', 'success'];

  readonly inputStateHints: Record<string, string> = {
    default: 'Chưa xác thực',
    error: 'Sai định dạng hoặc thiếu',
    success: 'Đã xác thực xong',
    warning: 'Hợp lệ nhưng cần chú ý',
  };

  private destroyRef = inject(DestroyRef);
  private timeoutIds: number[] = [];

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.timeoutIds.forEach((id) => clearTimeout(id));
    });
  }

  // 1. Input Sizes
  readonly textValSm = signal<string>('');
  readonly textValMd = signal<string>('Nguyen Van A');
  readonly textValLg = signal<string>('');
  readonly textValXl = signal<string>('');

  // 2. Validation States
  readonly defaultVal = signal<string>('');
  readonly typingVal = signal<string>('Write some text he|');
  readonly filledVal = signal<string>('name@company.com');
  readonly readonlyVal = signal<string>('read.only@company.com');
  readonly disabledVal = signal<string>('EDM-STUDENT-88992');
  readonly successVal = signal<string>('OL-VIP-2026');
  readonly errorVal = signal<string>('invalid-email-address');

  // 3. Icons & Addons
  readonly emailVal = signal<string>('contact@onluyen.vn');
  readonly websiteVal = signal<string>('edmicro');
  readonly priceVal = signal<string>('250.000');
  readonly showPassword = signal<boolean>(false);
  readonly passwordVal = signal<string>('SecretPassword123!');

  // 4. Add-on Icon
  readonly addonSearchVal = signal<string>('');
  readonly addonMailVal = signal<string>('alex@onluyen.vn');

  // 5. Search & Combinations
  readonly searchSimpleVal = signal<string>('');
  readonly searchWithBtnVal = signal<string>('');
  readonly searchCategoryVal = signal<string>('all');

  // Datepicker states
  readonly fromDateVal = signal<Date | null>(new Date(2026, 8, 1));
  readonly toDateVal = signal<Date | null>(new Date(2026, 8, 30));

  // 6. Phone Input
  readonly phoneCountryCode = signal<string>('+84');
  readonly phoneNumberVal = signal<string>('0912345678');

  // 7. Clipboard Copy
  readonly inviteUrl = signal<string>('https://onluyen.vn/join/OL-2026-VIP');
  readonly isCopied = signal<boolean>(false);

  copyInviteLink(): void {
    navigator.clipboard.writeText(this.inviteUrl());
    this.isCopied.set(true);
    const id = window.setTimeout(() => this.isCopied.set(false), 2000);
    this.timeoutIds.push(id);
  }

  // 8. Counter / Stepper
  readonly counterVal1 = signal<number>(5);
  readonly counterVal2 = signal<number>(45);
  readonly counterVal3 = signal<number>(1);
  readonly quantityVal = signal<number>(2);
  readonly bedroomsCount = signal<number>(3);
  readonly nightsCount = signal<number>(5);

  // 9. Files
  readonly uploadedFiles1 = signal<File[]>([]);
  readonly uploadedFiles2 = signal<File[]>([]);

  // 10. OTP & Tags
  readonly otpVal = signal<string>('246810');
  readonly otp4Val = signal<string>('');
  readonly otp6Val = signal<string>('246810');
  readonly otpStatusMsg = signal<string>('');

  /** Ba component dưới đây có thật, được export công khai và có spec, nhưng
   *  TRƯỚC 2026-09-16 không trang docs nào render — người dùng `@edmicro/olkit`
   *  không có cách nào biết chúng tồn tại. Mã mẫu thì đã viết sẵn từ lâu mà
   *  không demo nào nối vào. */
  /** `ol-select` và `ol-textarea` KHÔNG có trang docs riêng và trước
   *  2026-09-16 chỉ xuất hiện lồng trong demo "Form thực tế" — không ai thấy
   *  được các cỡ, trạng thái hay hộp bình luận của chúng. Mã mẫu
   *  `selectDropdownCode` (32 dòng) và `textareaCode` đã viết sẵn từ lâu mà
   *  không demo nào nối vào. */
  /** Ba mã mẫu `inputIconsAddonsCode` · `addOnIconCode` · `phoneInputCode`
   *  đã viết sẵn nhưng không demo nào nối vào, và đo DOM thì nội dung chúng
   *  dạy CHƯA demo nào phủ: demo 3 có prefix mà không có icon trái, demo 4 có
   *  nút tìm mà 0 `ol-input` và 0 `ol-select`. */
  readonly hoSoVal = signal<string>('');
  readonly timKiemVal = signal<string>('');
  readonly phoneVal = signal<string>('');

  readonly soVe = signal<number>(2);
  readonly soPhut = signal<number>(30);
  readonly soLuot = signal<number>(1);

  readonly khoiThi = signal<string>('A01');
  readonly mucTieu = signal<string>('9');
  readonly hinhThuc = signal<string>('online');
  readonly phanHoi = signal<string>('');

  readonly richContent = signal<string>(
    'Kế hoạch ôn tập tuần này: luyện 2 đề Toán, đọc lại chuyên đề dao động.',
  );
  readonly sampleTags = signal<string[]>(['Toán học 12', 'Vật lý nâng cao', 'Luyện thi THPT']);
  readonly selectedSkills = signal<string[]>(['Toán học 12', 'Vật lý nâng cao', 'Luyện thi THPT']);

  onOtpCompleted(code: string): void {
    this.otpStatusMsg.set(`Mã OTP "${code}" đã được xác thực thành công!`);
    const id = window.setTimeout(() => this.otpStatusMsg.set(''), 4000);
    this.timeoutIds.push(id);
  }

  // 11. Textarea & Comment
  readonly feedbackVal = signal<string>('Nội dung bài giảng rất trực quan và dễ hiểu!');
  readonly commentVal = signal<string>('');
  readonly commentList = signal<string[]>([
    'Thầy cô giảng giải rất chi tiết, em đã hiểu bài!',
    'Em mong có thêm nhiều bài tập nâng cao dạng này ạ.',
  ]);

  onPostComment(cmt: string): void {
    if (cmt.trim()) {
      this.commentList.update((list) => [...list, cmt]);
      this.commentVal.set('');
    }
  }

  // 12. Controls & Toggles
  readonly cbValue1 = signal<boolean>(true);
  readonly cbValue2 = signal<boolean>(false);
  readonly selectedRadio = signal<string>('medium');
  readonly toggleVal1 = signal<boolean>(true);
  readonly toggleVal2 = signal<boolean>(false);
  readonly richTextContent = signal<string>(
    '### Kế hoạch ôn tập tuần này\n- **Toán:** Luyện 2 đề thi thử\n- **Tiếng Anh:** Ôn 50 từ vựng Unit 4',
  );
  readonly volumeVal = signal<number>(75);
  readonly agreeTerms = signal<boolean>(true);
  readonly selectedPlan = signal<string>('pro');
  readonly emailNotify = signal<boolean>(true);

  // Timepicker & Autocomplete
  readonly timepickerVal = signal<string>('08:30');
  readonly timepicker12Val = signal<string>('02:45 PM');
  readonly autocompleteSingle = signal<string>('toan');
  readonly autocompleteMultiple = signal<string[]>(['toan', 'ly']);
  readonly subjectOptions = signal([
    { label: 'Toán học 12', value: 'toan', subLabel: '12 chuyên đề nâng cao', badge: 'Môn chính' },
    {
      label: 'Vật lý 12',
      value: 'ly',
      subLabel: 'Cơ học, Sóng & Điện xoay chiều',
      badge: 'Môn chính',
    },
    { label: 'Hóa học 12', value: 'hoa', subLabel: 'Hóa hữu cơ & vô cơ', badge: 'Môn tự nhiên' },
    {
      label: 'Sinh học 12',
      value: 'sinh',
      subLabel: 'Di truyền & Sinh thái',
      badge: 'Môn tự nhiên',
    },
    {
      label: 'Tiếng Anh THPT',
      value: 'anh',
      subLabel: 'Ngữ pháp & Từ vựng 9+',
      badge: 'Ngoại ngữ',
    },
    {
      label: 'Ngữ văn 12',
      value: 'van',
      subLabel: 'Nghị luận văn học & Xã hội',
      badge: 'Môn xã hội',
    },
  ]);

  readonly userList = signal([
    {
      name: 'Bonnie Green',
      email: 'bonnie@onluyen.vn',
      avatar: 'https://flowbite.s3.amazonaws.com/blocks/marketing-ui/avatars/bonnie-green.png',
      role: 'Giáo viên',
      value: 'bonnie',
    },
    {
      name: 'Neil Sims',
      email: 'neil@onluyen.vn',
      avatar: 'https://flowbite.s3.amazonaws.com/blocks/marketing-ui/avatars/neil-sims.png',
      role: 'Cố vấn',
      value: 'neil',
    },
    {
      name: 'Roberta Casas',
      email: 'roberta@onluyen.vn',
      avatar: 'https://flowbite.s3.amazonaws.com/blocks/marketing-ui/avatars/roberta-casas.png',
      role: 'Học sinh',
      value: 'roberta',
    },
    {
      name: 'Michael Gough',
      email: 'michael@onluyen.vn',
      avatar: 'https://flowbite.s3.amazonaws.com/blocks/marketing-ui/avatars/michael-gough.png',
      role: 'Chuyên gia',
      value: 'michael',
    },
  ]);
  readonly selectedUser = signal<string>('bonnie');
  readonly selectedUsers = signal<string[]>(['bonnie', 'roberta']);

  // 13. Real-world Contact Form Model - Signal Forms
  readonly contactFormModel = signal({
    firstName: 'Minh',
    lastName: 'Trần',
    phone: '0912345678',
    email: 'minh.tran@edmicro.vn',
    subject: 'math',
    message: 'Tôi muốn đăng ký tư vấn gói luyện thi VIP 1 năm.',
  });

  readonly contactForm = form(this.contactFormModel);

  // Code snippets for all groups
  readonly inputSizesCode = `<!-- Small (sm - 36px) -->
<ol-input size="sm" label="Tên người dùng (Small)" placeholder="Nhập tên..." />

<!-- Medium (md - 40px - Default) -->
<ol-input size="base" label="Địa chỉ Email (Medium)" placeholder="name@company.com" [required]="true" />

<!-- Large (lg - 48px) -->
<ol-input size="lg" label="Tiêu đề thảo luận (Large)" placeholder="Nhập tiêu đề..." />

<!-- Extra Large (xl - 52px) -->
<ol-input size="xl" label="Tiêu đề nổi bật (Extra Large)" placeholder="Nhập tiêu đề lớn..." />`;

  readonly inputSizesTs = `import { Component, signal } from '@angular/core';
import { OlInput } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlInput],
  templateUrl: './my-component.html'
})
export class MyComponent {
  name = signal('');
  email = signal('name@company.com');
}`;

  readonly inputStatesCode = `<!-- Default -->
<ol-input label="Tên đăng nhập" state="default" placeholder="Nhập tên..." />

<!-- Typing / Focus -->
<ol-input label="Đang nhập (Focus)" [value]="'Write some text he|'" />

<!-- Filled -->
<ol-input label="Đã điền (Filled)" [value]="'name@company.com'" />

<!-- Read-only -->
<ol-input label="Chỉ đọc (Read-only)" [readonly]="true" [value]="'read.only@company.com'" />

<!-- Disabled -->
<ol-input label="Vô hiệu hóa (Disabled)" [disabled]="true" [value]="'EDM-88992'" />

<!-- Success -->
<ol-input label="Mã khuyến mãi (Success)" state="success" [value]="'OL-VIP-2026'" helperText="Mã hợp lệ." />

<!-- Error -->
<ol-input label="Email (Error)" state="error" [value]="'invalid-email'" helperText="Email không đúng định dạng." />`;

  readonly inputStatesTs = `import { Component, signal } from '@angular/core';
import { OlInput } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlInput],
  templateUrl: './my-component.html'
})
export class MyComponent {
  promoCode = signal('OL-VIP-2026');
  emailState = signal<'default' | 'success' | 'error'>('error');
}`;

  readonly inputAddonsCode = `<!-- Left Icon -->
<ol-input label="Địa chỉ hòm thư" placeholder="email@domain.com" [leftIcon]="true" />

<!-- Prefix Addon -->
<ol-input label="Đường dẫn hồ sơ" prefixText="https://" suffixText=".onluyen.vn" placeholder="username" />

<!-- Suffix Addon -->
<ol-input label="Học phí" prefixText="$" suffixText="USD" placeholder="500" />`;

  readonly inputIconsAddonsCode = `<!-- Left Icon -->
<ol-input label="Địa chỉ hòm thư" placeholder="email@domain.com" [leftIcon]="true">
  <ol-icon name="letter" size="base" />
</ol-input>

<!-- Prefix Addon -->
<ol-input label="Đường dẫn hồ sơ" prefixText="https://onluyen.vn/u/" placeholder="username" />

<!-- Suffix Addon -->
<ol-input label="Học phí" suffixText="VNĐ" placeholder="0" />

<!-- Password Toggle -->
<ol-input label="Mật khẩu" [type]="showPassword ? 'text' : 'password'" [rightIcon]="true" rightHelperText="Quên mật khẩu?">
  <button rightIcon type="button" (click)="showPassword = !showPassword">
    <ol-icon name="eye" size="base" />
  </button>
</ol-input>`;

  readonly inputIconsAddonsTs = `import { Component, signal } from '@angular/core';
import { OlInput } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlInput],
  templateUrl: './my-component.html'
})
export class MyComponent {
  showPassword = signal(false);
  togglePassword(): void {
    this.showPassword.update(v => !v);
  }
}`;

  readonly figmaAttachedCombinationsCode = `<!-- 1. Figma: Search with Category Dropdown + Attached Action Button -->
<div class="flex items-center shadow-xs rounded-lg overflow-hidden border border-default">
  <button type="button" class="px-3.5 py-2 text-sm font-medium text-body bg-neutral-secondary border-e border-default hover:bg-neutral-tertiary flex items-center gap-1.5 shrink-0">
    <span>Tất cả danh mục</span>
    <ol-icon name="chevron-down" size="xs" />
  </button>
  <input type="text" placeholder="Tìm kiếm tài liệu, bài giảng..." class="w-full px-3.5 py-2 text-sm bg-neutral-secondary text-body outline-none" />
  <button type="button" class="px-4 py-2 text-sm font-medium text-white bg-brand hover:bg-brand-strong flex items-center gap-1.5 shrink-0">
    <ol-icon name="magnifer" size="sm" />
    <span>Tìm kiếm</span>
  </button>
</div>

<!-- 2. Figma: Currency / Amount Input with Dual Attached Dropdowns -->
<div class="flex items-center shadow-xs rounded-lg overflow-hidden border border-default">
  <button type="button" class="px-3.5 py-2 text-sm font-medium text-body bg-neutral-secondary border-e border-default hover:bg-neutral-tertiary flex items-center gap-1.5 shrink-0">
    <span>Bán ra</span>
    <ol-icon name="chevron-down" size="xs" />
  </button>
  <input type="number" placeholder="500.000" class="w-full px-3.5 py-2 text-sm bg-neutral-secondary text-body outline-none" />
  <button type="button" class="px-3.5 py-2 text-sm font-medium text-body bg-neutral-secondary border-s border-default hover:bg-neutral-tertiary flex items-center gap-1.5 shrink-0">
    <span>VNĐ</span>
    <ol-icon name="chevron-down" size="xs" />
  </button>
</div>

<!-- 3. Figma: Date Pickers (Custom Design System Datepicker) -->
<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
  <ol-datepicker label="Từ ngày (From)" [(value)]="fromDate" format="DD/MM/YYYY" />
  <ol-datepicker label="Đến ngày (To)" [(value)]="toDate" format="DD/MM/YYYY" />
</div>

<!-- 4. Figma: Date Range Picker (Unified Dual Input) -->
<ol-date-range-picker
  fromLabel="Từ ngày"
  toLabel="Đến ngày"
  [(value)]="dateRange"
  format="DD/MM/YYYY"
/>`;

  readonly figmaAttachedCombinationsTs = `import { Component, signal } from '@angular/core';
import { OlDatepicker, OlDateRangePicker, DateRange } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlDatepicker, OlDateRangePicker],
  templateUrl: './my-component.html'
})
export class MyComponent {
  fromDate = signal<Date | null>(new Date(2026, 8, 1));
  toDate = signal<Date | null>(new Date(2026, 8, 30));
  dateRange = signal<DateRange | null>({
    start: new Date(2026, 8, 1),
    end: new Date(2026, 8, 30)
  });
}`;

  readonly phoneInputCode = `<!-- Phone with Country Select -->
<div class="flex items-center gap-2">
  <ol-select
    [options]="[
      { label: '🇻🇳 +84', value: '+84' },
      { label: '🇺🇸 +1', value: '+1' },
      { label: '🇯🇵 +81', value: '+81' }
    ]"
    [value]="phoneCountryCode()"
    class="w-32 shrink-0"
  />
  <ol-input type="tel" placeholder="0912 345 678" [(value)]="phoneNumberVal" class="w-full" />
</div>

<!-- Clipboard Copy Input -->
<div class="flex items-center gap-2">
  <ol-input [readonly]="true" [value]="inviteUrl()" class="w-full" />
  <ol-button [color]="isCopied() ? 'success' : 'secondary'" size="base" (btnClick)="copyInviteLink()">
    <span>{{ isCopied() ? 'Đã chép!' : 'Sao chép' }}</span>
  </ol-button>
</div>`;

  readonly phoneInputTs = `import { Component, signal } from '@angular/core';
import { OlInput, OlSelect, OlButton } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlInput, OlSelect, OlButton],
  templateUrl: './my-component.html'
})
export class MyComponent {
  phoneCountryCode = signal('+84');
  phoneNumberVal = signal('0912 345 678');
  inviteUrl = signal('https://onluyen.vn/join/OL-2026-VIP');
  isCopied = signal(false);

  copyInviteLink(): void {
    navigator.clipboard.writeText(this.inviteUrl());
    this.isCopied.set(true);
    setTimeout(() => this.isCopied.set(false), 2000);
  }
}`;

  readonly selectDropdownCode = `<!-- Small Select -->
<ol-select
  label="Khối thi (Small)"
  size="sm"
  [options]="[
    { label: 'Khối A00 (Toán, Lý, Hóa)', value: 'A00' },
    { label: 'Khối A01 (Toán, Lý, Anh)', value: 'A01' }
  ]"
  value="A01"
/>

<!-- Medium Select (Default) -->
<ol-select
  label="Mục tiêu điểm số (Medium)"
  size="base"
  [options]="[
    { label: 'Mục tiêu 8+ điểm', value: '8' },
    { label: 'Mục tiêu 9+ điểm (VIP)', value: '9' }
  ]"
  value="9"
/>

<!-- Large Select -->
<ol-select
  label="Hình thức học (Large)"
  size="lg"
  [options]="[
    { label: 'Học trực tuyến Video + Đề thi', value: 'online' },
    { label: 'Kèm 1-1 cùng gia sư', value: '1on1' }
  ]"
  value="online"
/>`;

  readonly selectDropdownTs = `import { Component, signal } from '@angular/core';
import { OlSelect } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlSelect],
  templateUrl: './my-component.html'
})
export class MyComponent {
  selectedBlock = signal('A01');
  targetScore = signal('9');
}`;

  readonly textareaCode = `<!-- Standard Textarea -->
<ol-textarea
  label="Ý kiến phản hồi"
  placeholder="Nhập nhận xét hoặc câu hỏi của bạn..."
  [rows]="4"
  helperText="Phản hồi của bạn giúp chúng tôi hoàn thiện hơn."
/>

<!-- Interactive Comment Box with Toolbar -->
<ol-textarea
  [commentBox]="true"
  placeholder="Viết bình luận hoặc trao đổi với giáo viên..."
  [rows]="3"
  (submitComment)="onPostComment($event)"
/>`;

  readonly textareaTs = `import { Component, signal } from '@angular/core';
import { OlTextarea } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlTextarea],
  templateUrl: './my-component.html'
})
export class MyComponent {
  feedback = signal('');
  onPostComment(cmt: string): void {
    console.log('Submitted comment:', cmt);
  }
}`;

  readonly fileInputCode = `<!-- Standard File Input -->
<ol-file-input
  label="Chọn tài liệu đính kèm"
  helperText="Chấp nhận PDF, DOCX, XLSX (Tối đa 10MB)"
  (filesChanged)="uploadedFiles1.set($event)"
/>

<!-- Drag & Drop Dropzone -->
<ol-file-input
  label="Kéo thả bài tập về nhà"
  [dropzone]="true"
  description="SVG, PNG, JPG hoặc PDF (Tối đa 800x400px)"
  helperText="Hệ thống sẽ tự động quét virus trước khi lưu trữ."
  (filesChanged)="uploadedFiles2.set($event)"
/>`;

  readonly fileInputTs = `import { Component, signal } from '@angular/core';
import { OlFileInput } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlFileInput],
  templateUrl: './my-component.html'
})
export class MyComponent {
  uploadedFiles1 = signal<File[]>([]);
  uploadedFiles2 = signal<File[]>([]);
}`;

  readonly labelChoiceCode = `<!-- Type=With number: con số đi qua input \`number\` -->
<ol-label label="Bài đã nộp" [number]="3" />

<!-- Type=With avatar: ảnh đại diện đi qua slot [avatar] -->
<ol-label label="Nguyễn Văn An">
  <ol-avatar avatar size="2xs" initials="NA" />
</ol-label>

<!-- Chữ gợi ý cạnh ô lựa chọn: size="base" là 14px, mặc định nhỏ hơn -->
<ol-helper text="Nhập gợi ý tại đây" size="base" />
<ol-helper text="Nhập gợi ý tại đây" />`;

  readonly labelChoiceTs = `import { Component } from '@angular/core';
import { OlLabel, OlHelper, OlAvatar } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlLabel, OlHelper, OlAvatar],
  templateUrl: './my-component.html',
})
export class MyComponent {}`;

  readonly counterTypeCode = `<!-- Inline: nhãn nằm CẠNH khối, không nằm trên -->
<ol-input-counter label="Số vé" [inline]="true" [(value)]="soVe" [min]="1" [max]="10" />

<!-- Ghost: bỏ nền, viền và đổ bóng — dùng khi đã có khung bao ngoài -->
<ol-input-counter label="Số phút" [ghost]="true" [(value)]="soPhut" [step]="5" />

<!-- One button: chỉ nút tăng, dùng cho "thêm vào giỏ" -->
<ol-input-counter label="Số lượt thi thử" [oneButton]="true" [(value)]="soLuot" [max]="5" />`;

  readonly counterTypeTs = `import { Component, signal } from '@angular/core';
import { OlInputCounter } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlInputCounter],
  templateUrl: './my-component.html',
})
export class MyComponent {
  readonly soVe = signal(2);
  readonly soPhut = signal(30);
  readonly soLuot = signal(1);
}`;

  readonly inputCounterApiProperties: DocApiProperty[] = [
    {
      name: 'value',
      type: 'number',
      default: '0',
      description: 'Giá trị hiện tại, ràng buộc hai chiều.',
    },
    {
      name: 'min',
      type: 'number',
      default: '0',
      description: 'Chặn dưới — nút giảm tự khoá khi chạm.',
    },
    {
      name: 'max',
      type: 'number',
      default: '100',
      description: 'Chặn trên — nút tăng tự khoá khi chạm.',
    },
    { name: 'step', type: 'number', default: '1', description: 'Bước nhảy mỗi lần bấm.' },
    {
      name: 'size',
      type: "'sm' | 'base' | 'lg'",
      default: "'base'",
      description:
        'Cỡ khối. Figma không có trục Size cho component này — đây là mở rộng của thư viện.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Khoá cả hai nút và ô nhập.',
    },
    {
      name: 'label',
      type: 'string',
      default: "''",
      description: 'Nhãn phía trên khối, hoặc bên cạnh khi bật inline.',
    },
    { name: 'helperText', type: 'string', default: "''", description: 'Chữ gợi ý dưới khối.' },
    {
      name: 'inline',
      type: 'boolean',
      default: 'false',
      description: 'Nhãn nằm CẠNH khối thay vì phía trên (Figma Type=Inline).',
    },
    {
      name: 'ghost',
      type: 'boolean',
      default: 'false',
      description: 'Bỏ nền, viền và đổ bóng của khối (Figma Type=Ghost input).',
    },
    {
      name: 'oneButton',
      type: 'boolean',
      default: 'false',
      description: 'Chỉ hiện nút tăng, bỏ nút giảm (Figma Type=One button).',
    },
    {
      name: 'id',
      type: 'string',
      default: "''",
      description: 'Id của ô nhập; bỏ trống thì tự sinh và nối với nhãn.',
    },
  ];

  readonly stepperCounterCode = `<!-- Stepper Quantity Counter -->
<ol-input-counter
  label="Số lượng đề luyện tập"
  [(value)]="counterVal1"
  [min]="1"
  [max]="50"
  helperText="Tối đa 50 đề/ngày"
/>

<!-- Stepper with Step Jump -->
<ol-input-counter
  label="Thời gian làm bài (Phút)"
  [(value)]="counterVal2"
  [step]="5"
  [min]="15"
  [max]="180"
  helperText="Bước nhảy: 5 phút"
/>`;

  readonly stepperCounterTs = `import { Component, signal } from '@angular/core';
import { OlInputCounter } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlInputCounter],
  templateUrl: './my-component.html'
})
export class MyComponent {
  examCount = signal(5);
  durationMinutes = signal(90);
}`;

  readonly otpTagsCode = `<!-- OTP Pin Code (6 digits) -->
<ol-otp-input
  [length]="6"
  [(value)]="otpVal"
  (completed)="onOtpCompleted($event)"
  helperText="Mã xác thực đã gửi tới số điện thoại."
/>

<!-- Tag Chips Input -->
<ol-tag-input
  placeholder="Nhập tên môn và nhấn Enter..."
  [(tags)]="sampleTags"
  helperText="Nhấn Enter hoặc dấu phẩy để thêm thẻ mới."
/>`;

  readonly otpTagsTs = `import { Component, signal } from '@angular/core';
import { OlOtpInput, OlTagInput } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlOtpInput, OlTagInput],
  templateUrl: './my-component.html'
})
export class MyComponent {
  otpVal = signal('');
  sampleTags = signal(['Toán 12', 'Vật lý', 'Luyện thi THPT']);

  onOtpCompleted(code: string): void {
    console.log('OTP Verified:', code);
  }
}`;

  readonly richTextCode = `<!-- Rich Text Editor -->
<ol-rich-text-editor
  label="Nội dung bài viết / Thảo luận"
  [(content)]="richContent"
  helperText="Hỗ trợ in đậm, in nghiêng, trích dẫn, danh sách và liên kết."
/>`;

  readonly richTextTs = `import { Component, signal } from '@angular/core';
import { OlRichTextEditor } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlRichTextEditor],
  templateUrl: './my-component.html'
})
export class MyComponent {
  richContent = signal('### Kế hoạch ôn tập tuần này\\n- **Toán:** Luyện 2 đề');
}`;

  readonly contactFormCode = `<!-- Real-world Form with Signal Forms API -->
<form class="space-y-4">
  <div class="grid grid-cols-2 gap-4">
    <ol-input label="Họ & Tên đệm" [formField]="contactForm.firstName" [required]="true" />
    <ol-input label="Tên" [formField]="contactForm.lastName" [required]="true" />
  </div>
  <div class="grid grid-cols-2 gap-4">
    <ol-input label="Số điện thoại" type="tel" [formField]="contactForm.phone" />
    <ol-input label="Email liên hệ" type="email" [formField]="contactForm.email" [required]="true" />
  </div>
  <ol-select
    label="Chủ đề tư vấn"
    [options]="[
      { label: 'Luyện thi THPT Quốc Gia', value: 'thpt' },
      { label: 'Khóa học Đánh giá năng lực (ĐGNL)', value: 'dgnl' }
    ]"
    [formField]="contactForm.subject"
  />
  <ol-textarea label="Ghi chú thêm" [rows]="3" [formField]="contactForm.message" />

  <!-- ol-button KHÔNG có input fullWidth (host là inline-flex). Muốn tràn hàng
       thì đặt class="w-full". Không viết dấu backtick trong chú thích: khối này
       nằm trong template literal, backtick sẽ cắt đứt chuỗi. -->
  <div class="flex items-center justify-end gap-3">
    <ol-button color="secondary" size="base">Hủy bỏ</ol-button>
    <ol-button color="brand" size="base">Gửi yêu cầu tư vấn</ol-button>
  </div>
</form>`;

  readonly contactFormTs = `import { Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { OlInput, OlSelect, OlTextarea, OlButton } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [FormField, OlInput, OlSelect, OlTextarea, OlButton],
  templateUrl: './my-component.html'
})
export class MyComponent {
  // Signal Forms: Model + Form
  readonly contactFormModel = signal({
    firstName: 'Minh',
    lastName: 'Trần',
    phone: '0912345678',
    email: 'minh.tran@edmicro.vn',
    subject: 'thpt',
    message: 'Tôi muốn tư vấn lộ trình 9+.'
  });

  readonly contactForm = form(this.contactFormModel);

  onSubmit(): void {
    console.log('Submitted form data:', this.contactForm().value());
  }
}`;

  // Đã xoá 8 chuỗi mã mẫu chết (2026-09-16) — không chuỗi nào được demo nào
  // nối vào, và nội dung chúng dạy đều đã có chỗ khác phủ:
  //
  //   addOnIconCode · addOnIconTs
  //     nội dung đã nằm trong demo "Ô nhập kèm biểu tượng"
  //   searchCombinationsCode · searchCombinationsTs
  //     ô tìm kiếm = ol-input + [leftIcon] + ol-icon, demo "Ô nhập kèm biểu tượng" đã dạy đúng cơ chế đó; phần xếp cạnh nút là bố cục Tailwind thường
  //   selectionControlsCode · selectionControlsTs
  //     ol-checkbox/ol-radio/ol-toggle/ol-range đều có trang riêng
  //   floatingLabelsCode · floatingLabelsTs
  //     ol-floating-label có trang riêng /floating-label

  readonly inputApiProperties: DocApiProperty[] = [
    {
      name: 'value',
      type: 'model<string>',
      default: "''",
      description: 'Giá trị ô nhập liệu (two-way binding [(value)]).',
    },
    {
      name: 'type',
      type: 'input<string>',
      default: "'text'",
      description: 'Loại input (text, password, email, number, tel,...).',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề nhãn phía trên ô nhập.',
    },
    {
      name: 'placeholder',
      type: 'input<string>',
      default: "''",
      description: 'Văn bản gợi ý khi chưa có giá trị.',
    },
    {
      name: 'helperText',
      type: 'input<string>',
      default: "''",
      description: 'Dòng mô tả hoặc trợ giúp bên dưới.',
    },
    {
      name: 'size',
      type: "'sm' | 'base' | 'lg' | 'xl'",
      default: "'base'",
      description: 'Kích cỡ ô nhập: sm (32px), base (40px), lg (48px), xl (52px).',
    },
    {
      name: 'state',
      type: "'default' | 'error' | 'success'",
      default: "'default'",
      description: 'Trạng thái viền xác thực dữ liệu.',
    },
    {
      name: 'prefixText / suffixText',
      type: 'input<string>',
      default: "''",
      description: 'Chữ cố định gắn liền ở đầu hoặc cuối ô nhập.',
    },
    {
      name: 'leftIcon / rightIcon',
      type: 'input<boolean>',
      default: 'false',
      description: 'Cho phép nhúng icon tùy biến vào bên trái hoặc phải.',
    },
    {
      name: 'disabled / readonly',
      type: 'input<boolean>',
      default: 'false',
      description: 'Khóa tương tác hoặc đặt chế độ chỉ đọc.',
    },
    {
      name: 'required',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị dấu hoa thị bắt buộc điền.',
    },
    {
      name: 'addOnIcon',
      type: 'boolean',
      default: 'false',
      description: 'Hiện icon trong khối phụ gắn liền mép ô nhập (Figma: add-on).',
    },
    {
      name: 'rightHelperText',
      type: 'string',
      default: "''",
      description: 'Chữ phụ căn phải dưới ô nhập, thường dùng đếm ký tự hoặc ghi chú ngắn.',
    },
    {
      name: 'id',
      type: 'string',
      default: "''",
      description: 'Id của ô nhập. Bỏ trống thì component tự sinh id tăng dần để gắn nhãn.',
    },
  ];

  readonly selectApiProperties: DocApiProperty[] = [
    {
      name: 'value',
      type: 'model<any>',
      default: 'null',
      description: 'Giá trị tùy chọn đang được chọn.',
    },
    {
      name: 'options',
      type: 'input<any[]>',
      default: '[]',
      description: 'Danh sách các tùy chọn { label, value }.',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề nhãn phía trên dropdown.',
    },
    {
      name: 'size',
      type: "'sm' | 'base' | 'lg'",
      default: "'base'",
      description: 'Kích cỡ dropdown.',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description: 'Vô hiệu hóa dropdown.',
    },
    {
      name: 'placeholder',
      type: 'input<string>',
      default: "'Chọn...'",
      description: 'Chữ mờ khi chưa chọn gì.',
    },
    {
      name: 'multiple',
      type: 'input<boolean>',
      default: 'false',
      description: 'Cho chọn nhiều giá trị, hiện dạng thẻ bên trong ô.',
    },
    {
      name: 'searchable',
      type: 'input<boolean>',
      default: 'true',
      description: 'Hiện ô gõ tìm khi danh sách mở. Tắt thì chỉ chọn bằng chuột/bàn phím.',
    },
    {
      name: 'clearable',
      type: 'input<boolean>',
      default: 'true',
      description: 'Hiện nút xoá trắng khi đã có giá trị.',
    },
    {
      name: 'loading',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiện vòng quay thay nút xoá — dùng khi đang chờ API.',
    },
    {
      name: 'readonly',
      type: 'input<boolean>',
      default: 'false',
      description: 'Chỉ đọc: vẫn hiện giá trị nhưng không mở được danh sách.',
    },
    {
      name: 'labelKey',
      type: 'input<string>',
      default: "'label'",
      description: 'Tên trường dùng làm nhãn hiển thị của mỗi mục.',
    },
    {
      name: 'valueKey',
      type: 'input<string>',
      default: "'value'",
      description: 'Tên trường dùng làm giá trị của mỗi mục.',
    },
    {
      name: 'groupBy',
      type: 'input<string>',
      default: "''",
      description: 'Tên trường để gom mục thành nhóm, chèn tiêu đề giữa danh sách.',
    },
    {
      name: 'emptyText',
      type: 'input<string>',
      default: "'Không tìm thấy kết quả phù hợp'",
      description: 'Chữ hiện khi lọc xong không còn mục nào.',
    },
    {
      name: 'searchPlaceholder',
      type: 'input<string>',
      default: "'Tìm kiếm...'",
      description: 'Chữ mờ trong ô gõ tìm.',
    },
    {
      name: 'maxSelectedItems',
      type: 'input<number>',
      default: '0',
      description: 'Tối đa bao nhiêu mục được chọn ở chế độ đa chọn. 0 = không giới hạn.',
    },
    {
      name: 'closeOnSelect',
      type: 'input<boolean | null>',
      default: 'null',
      description:
        'Đóng danh sách ngay sau khi chọn. Để null thì đơn chọn đóng, đa chọn không đóng.',
    },
    {
      name: 'hideSelected',
      type: 'input<boolean>',
      default: 'false',
      description: 'Ẩn mục đã chọn khỏi danh sách. Chỉ có nghĩa ở chế độ đa chọn.',
    },
    {
      name: 'remoteSearch',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Lọc TỪ XA. Bật thì component ngừng tự lọc options — nó chỉ phát (search) và hiển thị đúng những gì bạn truyền lại. Dùng khi danh sách đến từ API.',
    },
    {
      name: 'minTermLength',
      type: 'input<number>',
      default: '0',
      description: 'Số ký tự tối thiểu mới phát (search). Chưa đủ thì hiện typeToSearchText.',
    },
    {
      name: 'debounceMs',
      type: 'input<number>',
      default: '300',
      description: 'Chờ ngừng gõ bao lâu (ms) mới phát (search) — gõ 12 phím chỉ gọi API một lần.',
    },
    {
      name: 'typeToSearchText',
      type: 'input<string>',
      default: "'Gõ để tìm kiếm...'",
      description: 'Chữ hiện khi remoteSearch đang chờ đủ minTermLength.',
    },
    {
      name: 'virtualScroll',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Chỉ vẽ những mục trong tầm nhìn. Bật khi danh sách vài nghìn mục — vẽ hết thì trình duyệt đơ.',
    },
    {
      name: 'itemHeight',
      type: 'input<number>',
      default: '40',
      description:
        'Chiều cao một dòng (px) khi bật virtualScroll. Phải khớp thật, sai là mục nhảy chỗ khi cuộn.',
    },
    {
      name: 'appendTo',
      type: "input<'body' | null>",
      default: 'null',
      description:
        "Đặt 'body' để đẩy danh sách ra ngoài cây DOM của component. Cần khi ô chọn nằm trong modal / drawer / bảng có overflow:hidden — khung modal tạo stacking context nên z-index không thoát ra được, và overflow:hidden cắt luôn phần tràn. Cùng tên và ý nghĩa với appendTo của ng-select và PrimeNG.",
    },
    {
      name: 'bufferAmount',
      type: 'input<number>',
      default: '4',
      description: 'Vẽ dư bao nhiêu dòng trên/dưới tầm nhìn cho đỡ giật khi cuộn.',
    },
  ];

  readonly selectApiEvents: DocApiEvent[] = [
    {
      name: 'search',
      type: 'output<string>',
      description:
        'Từ khoá vừa gõ, đã gỡ nảy theo debounceMs. Bắt sự kiện này để gọi API rồi truyền kết quả lại vào options.',
    },
    { name: 'opened', type: 'output<void>', description: 'Danh sách vừa mở.' },
    { name: 'closed', type: 'output<void>', description: 'Danh sách vừa đóng.' },
    { name: 'cleared', type: 'output<void>', description: 'Vừa bấm nút xoá trắng.' },
    { name: 'added', type: 'output<any>', description: 'Một giá trị vừa được chọn thêm.' },
    {
      name: 'removed',
      type: 'output<any>',
      description: 'Một giá trị vừa bị gỡ — bấm nút xoá trên thẻ, hoặc bấm lại chính mục đã chọn.',
    },
    {
      name: 'selectionChange',
      type: 'output<any>',
      description:
        'Giá trị SAU MỖI thay đổi, dù thêm, gỡ hay xoá trắng. Dùng khi chỉ cần kết quả cuối.',
    },
  ];

  readonly textareaApiProperties: DocApiProperty[] = [
    {
      name: 'value',
      type: 'model<string>',
      default: "''",
      description: 'Nội dung văn bản nhiều dòng.',
    },
    { name: 'label', type: 'input<string>', default: "''", description: 'Tiêu đề ô văn bản.' },
    { name: 'placeholder', type: 'input<string>', default: "''", description: 'Văn bản gợi ý.' },
    { name: 'rows', type: 'input<number>', default: '4', description: 'Số dòng hiển thị ban đầu.' },
    {
      name: 'commentBox',
      type: 'input<boolean>',
      default: 'false',
      description: 'Giao diện khung bình luận kèm thanh công cụ & nút gửi.',
    },
    {
      name: 'maxLength',
      type: 'number | undefined',
      default: 'undefined',
      description: 'Số ký tự tối đa. Đặt cùng showCharCount để hiện bộ đếm còn lại.',
    },
    {
      name: 'showCharCount',
      type: 'boolean',
      default: 'false',
      description: 'Hiện bộ đếm ký tự ở góc dưới ô nhập.',
    },
    {
      name: 'submitComment',
      type: 'output<string>',
      description: 'Phát nội dung khi người dùng bấm nút gửi của biến thể bình luận.',
    },
  ];

  // ——— ol-label & ol-helper (Figma #1149:94727 và #1149:94741) ———

  /** Mật khẩu demo cho variant `strength` của ol-helper. */
  readonly demoPassword = signal<string>('abc');

  readonly passwordRules = (): HelperRule[] => {
    const v = this.demoPassword();
    return [
      { text: 'Ít nhất 10 ký tự', met: v.length >= 10 },
      { text: 'Ít nhất một chữ số', met: /\d/.test(v) },
      { text: 'Ít nhất một chữ thường', met: /[a-z]/.test(v) },
      { text: 'Ít nhất một chữ hoa', met: /[A-Z]/.test(v) },
      { text: 'Ít nhất một ký tự đặc biệt', met: /[^A-Za-z0-9]/.test(v) },
    ];
  };

  readonly passwordProgress = (): number => {
    const rules = this.passwordRules();
    return Math.round((rules.filter((r) => r.met).length / rules.length) * 100);
  };

  readonly labelCode = `<!-- Type=Default -->
<ol-label label="Họ và tên" for="ho-ten" />

<!-- Type=Required & icon -->
<ol-label
  label="Họ và tên"
  for="ho-ten"
  [required]="true"
  [labelIcon]="true"
  labelTooltip="Ghi đúng như trên giấy tờ tuỳ thân"
/>

<!-- Type=Two texts -->
<ol-label label="Họ và tên" [required]="true" [labelIcon]="true" hint="Văn bản gợi ý" />`;

  readonly helperCode = `<!-- Type=Default -->
<ol-helper text="Mật khẩu cần ít nhất 10 ký tự." />
<ol-helper text="Email không hợp lệ." state="error" />
<ol-helper text="Tên đăng nhập dùng được." state="success" />

<!-- Type=Left & Right text -->
<ol-helper
  type="action"
  text="Mã xác thực đã gửi tới số điện thoại của bạn."
  actionText="Làm mới"
  (action)="guiLaiMa()"
/>

<!-- Type=Progress bar -->
<ol-helper
  type="strength"
  heading="Mật khẩu yếu. Cần có:"
  [progress]="passwordProgress()"
  [rules]="passwordRules()"
/>

<!-- Type=Tags — nơi gọi tự đặt ol-badge -->
<ol-helper type="tags">
  <ol-badge tags theme="gray" avatarText="MA" [removable]="true">Minh Anh</ol-badge>
  <ol-badge tags theme="gray" avatarText="GB" [removable]="true">Gia Bảo</ol-badge>
</ol-helper>

<!-- Type=features -->
<ol-helper
  type="features"
  [features]="[
    { icon: 'star', text: '1.456+ đánh giá', strong: true },
    { icon: 'credit-card', text: 'Không cần thẻ tín dụng' }
  ]"
/>`;

  readonly labelApiProperties: DocApiProperty[] = [
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Chữ chính. Rỗng và không có hint thì không render gì.',
    },
    {
      name: 'for',
      type: 'input<string>',
      default: "''",
      description: 'Id ô nhập, đổ vào thuộc tính for để bấm nhãn là focus được ô.',
    },
    {
      name: 'required',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bật dấu sao đỏ. Mang nghĩa ràng buộc dữ liệu.',
    },
    {
      name: 'showAsterisk',
      type: 'input<boolean>',
      default: 'false',
      description: 'Cũng bật dấu sao nhưng chỉ để hiển thị. Giữ cả hai vì mã cũ dùng lẫn lộn.',
    },
    {
      name: 'labelIcon',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiện icon dấu hỏi cuối nhãn (Figma: question-circle 14px).',
    },
    {
      name: 'labelIconName',
      type: 'input<string>',
      default: "'question-circle'",
      description:
        'Tên icon, đổi được. Figma có property Label icon style dạng INSTANCE_SWAP nên icon không cố định.',
    },
    {
      name: 'labelTooltip',
      type: 'input<string>',
      default: "''",
      description: 'Chữ hiện khi rê chuột lên icon.',
    },
    {
      name: 'hint',
      type: 'input<string>',
      default: "''",
      description: 'Chữ gợi ý bên phải, cỡ 12px màu nhạt — Figma variant Two texts.',
    },
    {
      name: 'number',
      type: 'input<string | number | null>',
      default: 'null',
      description:
        'Con số dạt phải — Figma ol-label-choice variant With number. Có số thì nhãn giãn hết bề ngang. Số 0 vẫn hiện.',
    },
    {
      name: 'avatar',
      type: 'slot',
      default: '-',
      description:
        'Ảnh đại diện đặt trước nhãn, cách 10px — Figma variant With avatar. Dùng slot để khỏi nhân bản API của ol-avatar.',
    },
  ];

  readonly helperApiProperties: DocApiProperty[] = [
    {
      name: 'type',
      type: "input<'default' | 'action' | 'strength' | 'tags' | 'features'>",
      default: "'default'",
      description: 'Chọn bố cục, tương ứng trục Type của Figma.',
    },
    {
      name: 'text',
      type: 'input<string>',
      default: "''",
      description: 'Chữ gợi ý chính — dùng ở default và action.',
    },
    {
      name: 'state',
      type: "input<'default' | 'error' | 'success'>",
      default: "'default'",
      description: 'Màu chữ, cùng bảng với ol-input. Lỗi thì gắn thêm role=alert.',
    },
    {
      name: 'size',
      type: "input<'sm' | 'base'>",
      default: "'sm'",
      description:
        'Cỡ chữ. sm là 12px của ol-helper, base là 14px của ol-helper-choice — một trục phủ cả hai component set Figma.',
    },
    {
      name: 'helperId',
      type: 'input<string>',
      default: "''",
      description: 'Id để ô nhập trỏ tới bằng aria-describedby.',
    },
    {
      name: 'actionText',
      type: 'input<string>',
      default: "''",
      description: 'Chữ nút bên phải — variant action. Rỗng thì không render nút.',
    },
    {
      name: 'actionIcon',
      type: 'input<string>',
      default: "'refresh'",
      description: 'Icon của nút bên phải, cỡ 12px.',
    },
    {
      name: 'progress',
      type: 'input<number>',
      default: '0',
      description: 'Phần trăm thanh — variant strength. Màu tự đổi: <50 danger, <100 warning.',
    },
    {
      name: 'heading',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề danh sách điều kiện — variant strength.',
    },
    {
      name: 'rules',
      type: 'input<HelperRule[]>',
      default: '[]',
      description:
        'Danh sách điều kiện { text, met }. Đạt thì dùng icon check và chữ xanh, chưa đạt dùng close-circle và chữ xám.',
    },
    {
      name: 'features',
      type: 'input<HelperFeature[]>',
      default: '[]',
      description: 'Danh sách { icon, text, strong } — variant features, ngăn nhau bằng kẻ dọc.',
    },
    {
      name: 'action',
      type: 'output<MouseEvent>',
      default: '-',
      description: 'Phát khi bấm nút bên phải ở variant action.',
    },
  ];

  readonly demoNewsletter = signal(true);
  readonly demoCommunity = signal(false);
  readonly demoRemember = signal(true);

  readonly toggleInputCode = `<ol-toggle-group label="Thông báo">
  <ol-toggle-input
    label="Bản tin hàng tuần"
    helper="Bật công tắc để nhận thông báo"
    [(checked)]="newsletter"
  />

  <!-- Figma Type=Settings: icon dẫn đầu, công tắc dạt phải, canh giữa -->
  <ol-toggle-input
    icon="document-text"
    label="Ghi nhớ đăng nhập"
    helper="Ghi nhớ đăng nhập cho lần sau."
    togglePosition="end"
    align="center"
    [(checked)]="remember"
  />
</ol-toggle-group>`;

  readonly toggleInputApiProperties: DocApiProperty[] = [
    {
      name: 'checked',
      type: 'model<boolean>',
      default: 'false',
      description: 'Trạng thái bật/tắt, hai chiều.',
    },
    {
      name: 'disabled',
      type: 'model<boolean>',
      default: 'false',
      description: 'Khoá hàng. Truyền thẳng xuống ô đánh dấu bên trong.',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Nhãn hàng — render qua ol-label, 14px Medium.',
    },
    {
      name: 'helper',
      type: 'input<string>',
      default: "''",
      description: 'Chữ mô tả — render qua ol-helper size=base, 14px.',
    },
    {
      name: 'inputId',
      type: 'input<string>',
      default: "''",
      description: 'Id của ô đánh dấu, để nhãn trỏ for tới.',
    },
    {
      name: 'icon',
      type: 'input<string>',
      default: "''",
      description: 'Icon dẫn đầu, bọc trong ol-icon-shape 36px. Rỗng thì không render.',
    },
    {
      name: 'togglePosition',
      type: "input<'start' | 'end'>",
      default: "'start'",
      description:
        'Công tắc đứng bên nào. start cách chữ 10px (Figma Default), end cách 64px (Integration, Settings).',
    },
    {
      name: 'align',
      type: "input<'start' | 'center'>",
      default: "'start'",
      description: 'Canh dọc trong thẻ. Figma variant Settings dùng center.',
    },
    {
      name: 'logo',
      type: 'slot',
      default: '-',
      description: 'Logo đặt trên phần chữ, cách 8px — Figma variant Integration.',
    },
    {
      name: 'color',
      type: "'brand' | 'orange' | 'green' | 'red'",
      default: "'brand'",
      description: 'Màu của công tắc khi bật.',
    },
    {
      name: 'justifyBetween',
      type: 'boolean',
      default: 'false',
      description:
        'Đẩy công tắc sang mép phải, nhãn ở mép trái — dùng cho hàng thiết lập full-width.',
    },
    {
      name: 'description',
      type: 'string',
      default: "''",
      description: 'Dòng mô tả nhỏ dưới nhãn công tắc.',
    },
  ];

  readonly toggleGroupApiProperties: DocApiProperty[] = [
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description:
        'Tiêu đề nhóm, đồng thời đổ vào aria-label. Rỗng thì không render chữ nhưng vẫn giữ role=group.',
    },
  ];
}
