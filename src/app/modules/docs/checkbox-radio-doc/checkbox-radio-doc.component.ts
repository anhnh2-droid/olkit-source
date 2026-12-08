import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlCheckbox } from '@edmicro/olkit/checkbox';
import { OlCheckboxRadioForm } from '@edmicro/olkit/forms-checkbox-radio-form';
import { OlCheckboxRadioGroup } from '@edmicro/olkit/forms-checkbox-radio-group';
import { OlRadio } from '@edmicro/olkit/radio';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { mynaui_box, mynaui_store } from '@edmicro/olkit-icons/mynaui';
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
  selector: 'app-checkbox-radio-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    OlCheckbox,
    OlRadio,
    OlAvatar,
    OlBadge,
    OlIcon,
    OlCheckboxRadioForm,
    OlCheckboxRadioGroup,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './checkbox-radio-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ mynaui_box, mynaui_store })],
})
export class CheckboxRadioDocComponent {
  // ── Khe [lead] và cờ standalone ──────────────────────────────────
  readonly teachers = [
    { id: 'gv1', name: 'Nguyễn Thu Hiền', subject: 'Toán · 12 năm', initials: 'TH' },
    { id: 'gv2', name: 'Trần Minh Quân', subject: 'Vật lí · 8 năm', initials: 'MQ' },
  ];
  readonly pickedTeacher = signal<string>('');
  readonly rowChecked = signal<boolean>(false);

  readonly leadHtml = `<!-- Khe [lead] cắm ảnh/avatar/icon vào ĐẦU thẻ chọn -->
<ol-checkbox-radio-form
  control="radio"
  label="Nguyễn Thu Hiền"
  helper="Toán · 12 năm"
  name="teacher"
  value="gv1"
  [checked]="daChon() === 'gv1'"
  (checkedChange)="daChon.set('gv1')"
>
  <ol-avatar lead initials="TH" size="sm" />
</ol-checkbox-radio-form>

<!-- standalone: bỏ nhãn đi kèm, ô tick đứng một mình trong bảng -->
<ol-checkbox [standalone]="true" [(checked)]="chonDong" />`;

  /** Năm trục của `ol-checkbox-radio-form` — Figma gộp thành 18 `Type`, code tách bốn. */
  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'label', type: 'text', value: 'Lớp 12A1', default: '' },
    { name: 'helper', type: 'text', value: 'Ban Khoa học tự nhiên', default: '' },
    {
      name: 'control',
      type: 'select',
      options: ['checkbox', 'radio', 'none'],
      value: 'checkbox',
      default: 'checkbox',
    },
    {
      name: 'controlPosition',
      type: 'select',
      options: ['start', 'end'],
      value: 'start',
      default: 'start',
    },
    {
      name: 'shape',
      type: 'select',
      options: ['card', 'chip', 'bare', 'pill'],
      value: 'card',
      default: 'card',
    },
    {
      name: 'layout',
      type: 'select',
      options: ['horizontal', 'vertical'],
      value: 'horizontal',
      default: 'horizontal',
    },
    {
      name: 'align',
      type: 'select',
      options: ['start', 'center'],
      value: 'start',
      default: 'start',
    },
    { name: 'checked', type: 'boolean', value: false, default: false },
    { name: 'disabled', type: 'boolean', value: false, default: false },
    { name: 'value', type: 'text', value: '', default: '' },
    { name: 'name', type: 'text', value: '', default: '' },
    { name: 'number', type: 'text', value: '', default: '' },
    { name: 'icon', type: 'icon', value: '', default: '' },
    { name: 'iconBoxed', type: 'boolean', value: false, default: false },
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

  readonly matrixShapes = ['card', 'chip', 'bare', 'pill'];
  readonly matrixControls = ['checkbox', 'radio', 'none'];
  readonly matrixPositions = ['start', 'end'];

  readonly shapeHints: Record<string, string> = {
    card: 'Thẻ có viền và đệm — lựa chọn lớn',
    chip: 'Viên nhỏ gọn — bộ lọc',
    bare: 'Không viền không đệm — trong danh sách',
    pill: 'Tròn hoàn toàn — chỉ icon hoặc chữ ngắn',
  };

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
import { OlCheckbox } from '@edmicro/olkit/checkbox'
import { OlRadio } from '@edmicro/olkit/radio';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import { mynaui_box, mynaui_store } from '@edmicro/olkit-icons/mynaui';

@Component({
  standalone: true,
  imports: [OlCheckbox, OlRadio],
  template: \`...\`
})
export class MyFormComponent {
  readonly checked = signal(true);
  readonly selected = signal('opt1');
}`;

  /**
   * Mã mẫu RIÊNG cho ví dụ 2 và 4.
   *
   * Cả ba ví dụ (1 · 2 · 4) trước đây dùng chung `checkboxHtml` — mã mẫu của
   * ví dụ 1. Mở mục "Kích Thước" ra thì đoạn mã hiện lên KHÔNG có một chữ
   * `size` nào (đếm: 0 lượt), còn mục "Khung Danh Sách" không có khung nào
   * (BUG-023 §1).
   */
  readonly sizesHtml = `<ol-checkbox size="sm" label="Kích thước Nhỏ (Small - 16px)" [(checked)]="cbSm" />
<ol-checkbox size="base" label="Kích thước Chuẩn (Medium - 16px)" [(checked)]="cbMd" />
<ol-checkbox size="lg" label="Kích thước Lớn (Large - 20px)" [(checked)]="cbLg" />`;

  readonly listGroupHtml = `<!-- Khung viền, mỗi dòng cách nhau bằng divide-y -->
<div class="rounded-md border border-default divide-y divide-default bg-neutral-primary overflow-hidden">
  <div class="p-3.5 hover:bg-neutral-secondary/60 transition-colors">
    <ol-checkbox
      label="Toán học 12 (Nâng cao)"
      description="45 bài giảng, 120 đề luyện thi"
      [(checked)]="monToan"
    />
  </div>
  <div class="p-3.5 hover:bg-neutral-secondary/60 transition-colors">
    <ol-checkbox
      label="Vật lý 12 (Chuyên đề Điện xoay chiều)"
      description="30 bài giảng, 80 đề luyện thi"
      [(checked)]="monLy"
    />
  </div>
</div>`;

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
      type: "'sm' | 'base' | 'lg'",
      default: "'base'",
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
    {
      name: 'id',
      type: 'string',
      default: "''",
      description: 'Id của ô nhập. Bỏ trống thì component tự sinh id tăng dần để gắn nhãn.',
    },
    {
      name: 'standalone',
      type: 'boolean',
      default: 'false',
      description: 'Dùng ô đánh dấu một mình, không kèm nhãn và mô tả bên cạnh.',
    },
    {
      name: 'ariaLabel',
      type: 'input<string>',
      default: "''",
      description: 'Tên trợ năng khi ô không có nhãn nhìn thấy được. Có `label` thì không cần.',
    },
  ];

  readonly radioApiProperties: DocApiProperty[] = [
    {
      name: 'selectedValue',
      type: 'model<any>',
      default: 'null',
      description: 'Giá trị đang được chọn trong nhóm radio (two-way binding).',
    },
    {
      name: 'value',
      type: 'input<any>',
      default: 'null',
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
      type: "'sm' | 'base' | 'lg'",
      default: "'base'",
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
    {
      name: 'modelValue',
      type: 'model<any>',
      default: 'null',
      description:
        'Giá trị đang chọn của cả nhóm, hai chiều. Nút nào có value trùng thì nút đó sáng.',
    },
  ];

  // ── 7. ol-checkbox-radio-form ─────────────────────────────────────────────
  readonly choiceNews = signal<boolean>(true);
  readonly choiceProduct = signal<boolean>(false);
  readonly choiceShipping = signal<string>('home');
  readonly choiceSubject = signal<string>('math');

  readonly choiceHtml = `<!-- Thẻ chữ, ô đánh dấu đứng trước -->
<ol-checkbox-radio-form
  label="Bản tin hằng tuần"
  helper="Gửi vào hộp thư mỗi sáng thứ Hai."
  [(checked)]="choiceNews"
/>

<!-- Thẻ có icon bọc, ô đứng sau -->
<ol-checkbox-radio-form
  control="radio"
  controlPosition="end"
  name="shipping"
  value="home"
  icon="mynaui:box"
  [iconBoxed]="true"
  label="Giao tận nhà"
  helper="Giao hàng tận cửa nhà bạn."
  [checked]="choiceShipping() === 'home'"
  (changed)="choiceShipping.set('home')"
/>

<!-- Chip không ô, dùng làm bộ lọc -->
<ol-checkbox-radio-form
  control="none"
  shape="card"
  label="Ngữ văn"
  [checked]="choiceSubject() === 'literature'"
  (changed)="choiceSubject.set('literature')"
/>`;

  readonly groupHtml = `<ol-checkbox-radio-group label="Chọn môn học" layout="grid" [columns]="2">
  <ol-checkbox-radio-form control="radio" name="mon" value="math" label="Toán 12" />
  <ol-checkbox-radio-form control="radio" name="mon" value="lit" label="Ngữ văn 12" />
</ol-checkbox-radio-group>`;

  readonly choiceApiProperties: DocApiProperty[] = [
    {
      name: 'checked',
      type: 'model<boolean>',
      default: 'false',
      description: 'Trạng thái đã chọn. Hai chiều, dùng được [(checked)].',
    },
    {
      name: 'control',
      type: "'checkbox' | 'radio' | 'none'",
      default: "'checkbox'",
      description: 'Ô vuông, ô tròn, hay không vẽ ô nào (thẻ vẫn bấm chọn được).',
    },
    {
      name: 'controlPosition',
      type: "'start' | 'end'",
      default: "'start'",
      description: 'Ô đứng trước hay sau phần nội dung.',
    },
    {
      name: 'layout',
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
      description: 'Phần dẫn đầu nằm bên chữ hay trên chữ.',
    },
    {
      name: 'shape',
      type: "'card' | 'chip' | 'bare' | 'pill'",
      default: "'card'",
      description:
        'Thẻ viền đệm 16px, thẻ nhỏ đệm 8/12px (Figma Type=Simple), không khung, hay ô tròn 36px.',
    },
    {
      name: 'align',
      type: "'start' | 'center'",
      default: "'start'",
      description: 'Canh nội dung theo chiều dọc trong thẻ.',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Nhãn chính, đổ xuống ol-label.',
    },
    {
      name: 'helper',
      type: 'input<string>',
      default: "''",
      description: 'Chữ gợi ý dưới nhãn, đổ xuống ol-helper.',
    },
    {
      name: 'number',
      type: 'input<string | number | null>',
      default: 'null',
      description: 'Con số đếm cuối nhãn (Figma ol-label-choice variant With number).',
    },
    {
      name: 'icon',
      type: 'input<string>',
      default: "''",
      description: 'Tên icon dẫn đầu. Rỗng thì không render phần dẫn đầu.',
    },
    {
      name: 'iconBoxed',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bọc icon trong ol-icon-shape 36px thay vì icon trần.',
    },
    {
      name: 'name',
      type: 'input<string>',
      default: "''",
      description: 'Tên nhóm cho ô tròn — cùng name thì chỉ chọn được một.',
    },
    {
      name: 'value',
      type: 'input<string>',
      default: "''",
      description: 'Giá trị gửi kèm khi nằm trong biểu mẫu.',
    },
    {
      name: 'inputId',
      type: 'input<string>',
      default: "''",
      description: 'Id của ô nhập, cũng là đích của thuộc tính for trên nhãn.',
    },
    {
      name: 'disabled',
      type: 'model<boolean>',
      default: 'false',
      description: 'Khoá thẻ: bấm không ăn, bỏ luôn hiệu ứng di chuột.',
    },
    {
      name: 'changed',
      type: 'output<boolean>',
      default: '—',
      description: 'Bắn trạng thái mới mỗi lần đổi.',
    },
    {
      name: 'ariaLabel',
      type: 'input<string>',
      default: "''",
      description:
        'Tên trợ năng khi thẻ KHÔNG có nhãn chữ — ca `control="none"` kèm `icon` chỉ là ô vuông có icon.',
    },
  ];

  readonly choiceGroupApiProperties: DocApiProperty[] = [
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề nhóm. Rỗng thì không render, nhóm vẫn giữ vai trò.',
    },
    {
      name: 'layout',
      type: "'stack' | 'row' | 'grid'",
      default: "'stack'",
      description: 'Xếp dọc, xếp ngang xuống dòng được, hay lưới nhiều cột.',
    },
    {
      name: 'columns',
      type: 'input<number>',
      default: '2',
      description: 'Số cột khi layout là grid. Nhận 1–6, ngoài khoảng thì lùi về 2.',
    },
    {
      name: 'role',
      type: "'group' | 'radiogroup'",
      default: "'group'",
      description: 'Đặt radiogroup khi các thẻ bên trong chỉ chọn được một.',
    },
  ];
}
