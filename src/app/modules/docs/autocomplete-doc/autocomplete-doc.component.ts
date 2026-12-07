import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlButton } from '@edmicro/olkit/button';
import { OlAutocomplete } from '@edmicro/olkit/forms-autocomplete';
import { OlModal } from '@edmicro/olkit/modal';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiEvent,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-autocomplete-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    OlAutocomplete,
    OlIcon,
    OlModal,
    OlButton,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './autocomplete-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class AutocompleteDocComponent {
  readonly modalOpen = signal<boolean>(false);
  readonly modalValue = signal<string>('');

  // ── 3. Tám sự kiện ───────────────────────────────────────────────
  readonly subjectOptions = [
    { label: 'Toán', value: 'toan' },
    { label: 'Ngữ văn', value: 'van' },
    { label: 'Tiếng Anh', value: 'anh' },
    { label: 'Vật lí', value: 'ly' },
    { label: 'Hoá học', value: 'hoa' },
  ];
  readonly trackedSubjects = signal<string[]>([]);
  readonly eventLog = signal<string[]>([]);

  /**
   * Ghi sự kiện kèm giờ, mới nhất lên đầu, giữ tối đa 6 dòng.
   *
   * Cắt còn 6 chứ không để dồn vô hạn: gõ vài chữ là `(search)` bắn liên tục,
   * danh sách dài ra sẽ đẩy chính ô nhập ra khỏi tầm nhìn và người đọc không
   * còn thấy thao tác nào sinh ra dòng nào.
   */
  logEvent(name: string, data?: unknown): void {
    const time = new Date().toLocaleTimeString('vi-VN');
    const detail = data === undefined ? '' : ` → ${JSON.stringify(data)}`;
    this.eventLog.update((list) => [`${time}  (${name})${detail}`, ...list].slice(0, 6));
  }

  readonly eventsHtml = `<ol-autocomplete
  [(value)]="subjects"
  [options]="subjectList"
  [multiple]="true"
  label="Môn học phụ trách"
  (search)="logEvent('search', $event)"
  (opened)="logEvent('opened')"
  (closed)="logEvent('closed')"
  (added)="logEvent('added', $event)"
  (removed)="logEvent('removed', $event)"
  (cleared)="logEvent('cleared')"
  (selectionChange)="logEvent('selectionChange', $event)"
/>`;

  readonly eventsTs = `readonly subjects = signal<string[]>([]);
readonly eventLog = signal<string[]>([]);

logEvent(name: string, data?: unknown): void {
  const time = new Date().toLocaleTimeString('vi-VN');
  const detail = data === undefined ? '' : \` → \${JSON.stringify(data)}\`;
  // giữ 6 dòng gần nhất, mới nhất lên đầu
  this.eventLog.update((list) => [\`\${time}  (\${name})\${detail}\`, ...list].slice(0, 6));
}`;

  readonly remoteHtml = `<!-- Tìm từ xa: KHÔNG lọc tại chỗ, chờ (search) trả về -->
<ol-autocomplete
  [(value)]="school"
  [options]="results()"
  [remoteSearch]="true"
  [loading]="loading()"
  [minTermLength]="2"
  label="Trường học"
  (search)="searchRemote($event)"
/>

<!-- Tạo mục mới: gõ tên chưa có, khối rỗng hiện nút "Thêm mới: …" -->
<ol-autocomplete
  [(value)]="tag"
  [options]="tagList()"
  [allowCreate]="true"
  label="Nhãn"
  (createOption)="createTag($event)"
/>`;

  readonly remoteTs = `private timer?: ReturnType<typeof setTimeout>;

searchRemote(term: string): void {
  // Huỷ lần gọi trước: gõ nhanh thì kết quả của lần gõ CŨ có thể về sau và
  // ghi đè lên kết quả đúng.
  clearTimeout(this.timer);
  if (term.length < 2) { this.results.set([]); return; }

  this.dangTai.set(true);
  this.timer = setTimeout(async () => {
    this.results.set(await this.api.searchSchools(term));
    this.dangTai.set(false);
  }, 600);
}

createTag(name: string): void {
  // (createOption) chỉ BÁO tên người dùng gõ — component không tự thêm.
  const value = name.trim().toLowerCase().replace(/\\s+/g, '-');
  this.tagList.update((list) => [...list, { label: name, value }]);
  this.tag.set(value);
}`;

  // ── 4. Tìm từ xa + tạo mục mới ───────────────────────────────────
  readonly remoteSchool = signal<string>('');
  readonly remoteOptions = signal<{ label: string; value: string }[]>([]);
  readonly remoteLoading = signal<boolean>(false);
  private remoteTimer?: ReturnType<typeof setTimeout>;

  /** Nguồn giả lập — API thật sẽ trả về từ máy chủ. */
  private readonly ALL_SCHOOLS = [
    'THPT Chu Văn An',
    'THPT Kim Liên',
    'THPT Lê Quý Đôn',
    'THPT Nguyễn Huệ',
    'THPT Phan Đình Phùng',
    'THPT Việt Đức',
  ];

  /**
   * Giả lập gọi mạng: chờ 600ms rồi mới trả kết quả.
   *
   * Huỷ lần gọi trước bằng `clearTimeout` — gõ nhanh thì mỗi ký tự là một lần
   * `(search)`, không huỷ thì kết quả của lần gõ CŨ về sau và ghi đè lên kết
   * quả đúng. Đây là lỗi kinh điển của tìm-kiếm-từ-xa, nên mẫu phải làm đúng.
   */
  searchRemote(term: string): void {
    clearTimeout(this.remoteTimer);
    if (term.length < 2) {
      this.remoteOptions.set([]);
      this.remoteLoading.set(false);
      return;
    }
    this.remoteLoading.set(true);
    this.remoteTimer = setTimeout(() => {
      const tu = term.toLowerCase();
      this.remoteOptions.set(
        this.ALL_SCHOOLS.filter((s) => s.toLowerCase().includes(tu)).map((s) => ({
          label: s,
          value: s,
        })),
      );
      this.remoteLoading.set(false);
    }, 600);
  }

  readonly createdTag = signal<string>('');
  readonly tagOptions = signal<{ label: string; value: string }[]>([
    { label: 'Ôn thi HK1', value: 'hk1' },
    { label: 'Bài tập về nhà', value: 'btvn' },
  ]);

  /**
   * `(createOption)` chỉ BÁO tên người dùng gõ — component không tự thêm.
   *
   * Nơi dùng quyết định: ở đây thêm thẳng vào danh sách và chọn luôn, nhưng
   * ứng dụng thật thường gọi API tạo rồi mới thêm khi máy chủ trả về id.
   */
  createTag(name: string): void {
    const value = name.trim().toLowerCase().replace(/\s+/g, '-');
    if (!value) return;
    this.tagOptions.update((list) => [...list, { label: name, value }]);
    this.createdTag.set(value);
  }

  readonly modalHtml = `<!-- appendTo mặc định LÀ 'body' — không phải truyền gì thêm.
     Modal tạo stacking context (z-index + backdrop-filter) nên z-index của
     danh sách gợi ý không thoát ra được, và overflow:hidden cắt luôn phần
     tràn. Hai lỗi chồng nhau, z-index một mình không chữa nổi cái thứ hai. -->
<ol-modal [(isOpen)]="modalOpen" title="Tìm trường học" size="sm">
  <ol-autocomplete label="Trường" [options]="pgOptions" [(value)]="modalValue" />
</ol-modal>

<!-- Đặt null để quay về hành vi cũ: danh sách nằm trong cây DOM component. -->
<ol-autocomplete label="Trường" [options]="pgOptions" [appendTo]="null" />`;

  readonly modalTs = `readonly modalOpen = signal(false);
readonly modalValue = signal('');`;

  readonly floatingAutocompleteHtml = `<ol-autocomplete label="Học sinh" [options]="options" [floatingLabel]="true" />
<ol-autocomplete label="Học sinh" [options]="options" [floatingLabel]="true" floatingVariant="filled" />
<ol-autocomplete label="Học sinh" [options]="options" [floatingLabel]="true" floatingVariant="standard" />`;
  readonly floatOptions = [
    { value: 'an', label: 'Nguyễn Văn An' },
    { value: 'binh', label: 'Trần Thị Bình' },
    { value: 'chi', label: 'Lê Minh Chi' },
  ];

  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'matchTriggerWidth', type: 'boolean', value: true, default: true },
    { name: 'menuClass', type: 'text', value: '', default: '' },
    { name: 'label', type: 'text', value: 'Chọn môn học', default: '' },
    { name: 'placeholder', type: 'text', value: 'Gõ để tìm…', default: '' },
    { name: 'size', type: 'select', options: ['sm', 'base', 'lg'], value: 'base', default: 'base' },
    {
      name: 'state',
      type: 'select',
      options: ['default', 'error', 'success'],
      value: 'default',
      default: 'default',
    },
    { name: 'multiple', type: 'boolean', value: false, default: false, hint: 'Chọn nhiều giá trị' },
    { name: 'loading', type: 'boolean', value: false, default: false },
    {
      name: 'allowCreate',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Cho tạo giá trị mới',
    },
    { name: 'disabled', type: 'boolean', value: false, default: false },
    { name: 'helperText', type: 'text', value: '', default: '' },
    { name: 'errorText', type: 'text', value: '', default: '' },
    {
      name: 'emptyText',
      type: 'text',
      value: 'Không tìm thấy kết quả',
      default: 'Không tìm thấy kết quả',
    },
    { name: 'required', type: 'boolean', value: false, default: false },
    { name: 'showAsterisk', type: 'boolean', value: false, default: false },
    { name: 'readonly', type: 'boolean', value: false, default: false },
    { name: 'labelKey', type: 'text', value: 'label', default: 'label' },
    { name: 'valueKey', type: 'text', value: 'value', default: 'value' },
    { name: 'groupBy', type: 'text', value: '', default: '' },
    {
      name: 'remoteSearch',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Ngừng tự lọc, chỉ phát (search) để nơi gọi tự tìm qua API',
    },
    {
      name: 'minTermLength',
      type: 'number',
      value: 0,
      default: 0,
      hint: 'Số ký tự tối thiểu mới phát (search)',
    },
    {
      name: 'debounceMs',
      type: 'number',
      value: 300,
      default: 300,
      hint: 'Chờ ngừng gõ bao lâu mới phát (search)',
    },
    {
      name: 'typeToSearchText',
      type: 'text',
      value: 'Gõ để tìm kiếm...',
      default: 'Gõ để tìm kiếm...',
    },
    { name: 'floatingLabel', type: 'boolean', value: false, default: false },
    {
      name: 'floatingVariant',
      type: 'select',
      options: ['outlined', 'filled', 'standard'],
      value: 'outlined',
      default: 'outlined',
    },
    {
      name: 'labelPosition',
      type: 'select',
      options: ['top', 'left'],
      value: 'top',
      default: 'top',
    },
    { name: 'labelWidth', type: 'text', value: '', default: '' },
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
  readonly pgValue = signal<unknown>(null);

  readonly pgOptions = [
    { label: 'Toán', value: 'toan' },
    { label: 'Ngữ văn', value: 'van' },
    { label: 'Tiếng Anh', value: 'anh' },
    { label: 'Vật lí', value: 'li' },
  ];

  readonly matrixSizes = ['sm', 'base', 'lg'];
  readonly matrixStates = ['default', 'error', 'success'];

  readonly acStateHints: Record<string, string> = {
    default: 'Chưa xác thực',
    error: 'Chưa chọn hoặc chọn sai',
    success: 'Đã chọn hợp lệ',
  };

  // Single select
  readonly selectedSubject = signal<string>('toan');

  // Multi select
  readonly selectedSubjects = signal<string[]>(['toan', 'ly']);

  // Template custom users
  readonly selectedUsers = signal<string[]>(['bonnie', 'neil']);

  readonly subjectList = signal([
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
    {
      label: 'Lịch sử 12',
      value: 'su',
      subLabel: 'Lịch sử Việt Nam & Thế giới',
      badge: 'Môn xã hội',
    },
    {
      label: 'Địa lý 12',
      value: 'dia',
      subLabel: 'Địa lý tự nhiên & Kinh tế',
      badge: 'Môn xã hội',
    },
  ]);

  readonly userList = signal([
    {
      name: 'Bonnie Green',
      email: 'bonnie@onluyen.vn',
      avatar: 'https://flowbite.s3.amazonaws.com/blocks/marketing-ui/avatars/bonnie-green.png',
      role: 'Giáo viên Toán',
      value: 'bonnie',
    },
    {
      name: 'Neil Sims',
      email: 'neil@onluyen.vn',
      avatar: 'https://flowbite.s3.amazonaws.com/blocks/marketing-ui/avatars/neil-sims.png',
      role: 'Giáo viên Lý',
      value: 'neil',
    },
    {
      name: 'Roberta Casas',
      email: 'roberta@onluyen.vn',
      avatar: 'https://flowbite.s3.amazonaws.com/blocks/marketing-ui/avatars/roberta-casas.png',
      role: 'Học sinh 9+',
      value: 'roberta',
    },
    {
      name: 'Michael Gough',
      email: 'michael@onluyen.vn',
      avatar: 'https://flowbite.s3.amazonaws.com/blocks/marketing-ui/avatars/michael-gough.png',
      role: 'Cố vấn học tập',
      value: 'michael',
    },
  ]);

  readonly commonTs = `import { Component, signal } from '@angular/core';
import { OlAutocomplete } from '@edmicro/olkit/forms-autocomplete';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  standalone: true,
  imports: [OlAutocomplete],
  template: \`...\`
})
export class MyAutocompleteComponent {
  readonly selectedSubject = signal('toan');
  readonly selectedUsers = signal<string[]>(['user1']);
}`;

  readonly singleHtml = `<!-- Autocomplete Đơn chọn (Single Select) -->
<ol-autocomplete
  label="Tìm kiếm môn học"
  [options]="subjectList"
  [(value)]="selectedSubject"
  placeholder="Nhập tên môn học..."
/>

<!-- Autocomplete Đa chọn (Multi-select dạng Tag Chips) -->
<ol-autocomplete
  label="Chọn danh sách môn học"
  [options]="subjectList"
  [(value)]="selectedSubjects"
  [multiple]="true"
  placeholder="Chọn thêm môn..."
/>`;

  // `multiHtml` đã GỘP vào `singleHtml`: demo 1 tên "Đơn Chọn & Đa Chọn"
  // dựng CẢ HAI, nhưng `doc-example` nhận đúng MỘT `htmlCode` nên nửa đa
  // chọn không bao giờ hiện cho người đọc copy.

  readonly customHtml = `<!-- Autocomplete Template Giàu Thông Tin (Avatar + Email + Role) -->
<ol-autocomplete
  label="Tìm kiếm thành viên nhóm học"
  [options]="userList"
  [(value)]="selectedUsers"
  [multiple]="true"
  placeholder="Nhập tên thành viên..."
>
  <ng-template #optionTemplate let-user let-selected="selected">
    <div class="flex items-center gap-3 w-full py-1">
      <img [src]="user.avatar" class="w-8 h-8 rounded-full object-cover shrink-0" />
      <div class="flex-1 min-w-0">
        <span class="text-sm font-semibold text-heading block truncate">{{ user.name }}</span>
        <span class="text-xs text-body-subtle block truncate">{{ user.email }}</span>
      </div>
      <span class="px-2 py-0.5 text-2xs font-medium rounded-full bg-brand-softer text-fg-brand">
        {{ user.role }}
      </span>
    </div>
  </ng-template>
</ol-autocomplete>`;

  readonly autocompleteApiProperties: DocApiProperty[] = [
    {
      name: 'floatingLabel',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Nhãn nổi: label nằm TRONG khung, nổi lên khi focus, có giá trị, mở bảng chọn hoặc trình duyệt tự điền. Xem trang /floating-label.',
    },
    {
      name: 'floatingVariant',
      type: "'outlined' | 'filled' | 'standard'",
      default: "'outlined'",
      description:
        'Kiểu nhãn nổi theo Figma: outlined = Bordered (nhãn đè viền) · filled = With background · standard = Default (chỉ gạch chân).',
    },
    {
      name: 'labelPosition',
      type: "'top' | 'left'",
      default: "'top'",
      description:
        'Vị trí nhãn: top = trên ô · left = cùng hàng, bên trái (form dạng bảng). Nhãn nổi (floatingLabel) thắng.',
    },
    {
      name: 'labelWidth',
      type: 'input<string>',
      default: "''",
      description:
        'Độ rộng cột nhãn khi labelPosition="left" — độ dài CSS bất kỳ: 140px, 10rem, 30%. Bỏ trống = 8rem. Các ô cùng một số thì mép ô thẳng hàng.',
    },
    {
      name: 'value',
      type: 'model<any>',
      default: 'null',
      description: 'Giá trị đang chọn (string/number cho đơn chọn, mảng any[] cho đa chọn).',
    },
    {
      name: 'options',
      type: 'input<any[]>',
      default: '[]',
      description: 'Danh sách các mục dữ liệu gợi ý (hỗ trợ mảng object hoặc mảng chuỗi).',
    },
    {
      name: 'multiple',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bật chế độ chọn nhiều mục với giao diện thẻ tag chip.',
    },
    {
      name: 'labelKey',
      type: 'input<string>',
      default: "'label'",
      description: 'Trường dữ liệu dùng làm nhãn hiển thị trong danh sách.',
    },
    {
      name: 'valueKey',
      type: 'input<string>',
      default: "'value'",
      description: 'Trường dữ liệu dùng làm giá trị định danh khi chọn.',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề hiển thị phía trên ô nhập.',
    },
    {
      name: 'placeholder',
      type: 'input<string>',
      default: "'Tìm kiếm hoặc chọn...'",
      description: 'Văn bản gợi ý khi chưa có giá trị nhập.',
    },
    {
      name: 'size',
      type: "'sm' | 'base' | 'lg' | 'xl'",
      default: "'base'",
      description: 'Cỡ ô nhập theo bảng chuẩn họ form: 36 / 40 / 48 / 52px.',
    },
    {
      name: 'state',
      type: "'default' | 'error' | 'success'",
      default: "'default'",
      description: 'Trạng thái viền và màu xác thực của ô nhập liệu.',
    },
    {
      name: 'loading',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị spinner xoay tròn khi đang gọi API tải dữ liệu tìm kiếm.',
    },
    {
      name: 'allowCreate',
      type: 'input<boolean>',
      default: 'false',
      description: 'Cho phép hiển thị nút thêm mục mới khi từ khóa không có trong danh sách.',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description: 'Vô hiệu hóa tương tác người dùng.',
    },
    {
      name: 'readonly',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Chỉ đọc — vẫn chọn được bằng bàn phím nhưng không gõ sửa được, khác `disabled`.',
    },
    {
      name: 'required',
      type: 'input<boolean>',
      default: 'false',
      description: 'Đánh dấu trường bắt buộc cho form và trình đọc màn hình.',
    },
    {
      name: 'showAsterisk',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiện dấu sao đỏ cạnh nhãn. Tách khỏi `required` để dùng được riêng.',
    },
    {
      name: 'helperText',
      type: 'input<string>',
      default: "''",
      description: 'Dòng gợi ý dưới ô nhập. Bị `errorText` che khi có lỗi.',
    },
    {
      name: 'errorText',
      type: 'input<string>',
      default: "''",
      description: 'Dòng báo lỗi dưới ô nhập, ưu tiên hơn `helperText`.',
    },
    {
      name: 'id',
      type: 'input<string>',
      default: "''",
      description:
        'Id của ô nhập, để `<label for>` bên ngoài trỏ vào. Bỏ trống thì component tự sinh.',
    },
    {
      name: 'emptyText',
      type: 'input<string>',
      default: "'Không tìm thấy kết quả phù hợp'",
      description: 'Chữ hiện trong danh sách khi không còn gợi ý nào khớp.',
    },
    {
      name: 'groupBy',
      type: 'input<string>',
      default: "''",
      description:
        'Tên khoá để gom gợi ý thành nhóm, chèn tiêu đề giữa danh sách. Bỏ trống thì không gom.',
    },
    {
      name: 'remoteSearch',
      type: 'boolean',
      default: 'false',
      description:
        'Lọc TỪ XA. Bật lên thì component ngừng tự lọc options — nó chỉ phát (search) và hiển thị đúng những gì bạn truyền lại vào options. Dùng khi danh sách đến từ API.',
    },
    {
      name: 'minTermLength',
      type: 'number',
      default: '0',
      description:
        'Số ký tự tối thiểu mới phát (search). Chưa đủ thì danh sách để trống và hiện typeToSearchText.',
    },
    {
      name: 'debounceMs',
      type: 'number',
      default: '300',
      description:
        'Chờ ngừng gõ bao lâu (ms) mới phát (search) — gõ 12 phím chỉ gọi API một lần. Đặt 0 để phát ngay mỗi phím.',
    },
    {
      name: 'typeToSearchText',
      type: 'string',
      default: "'Gõ để tìm kiếm...'",
      description:
        'Chữ hiện khi remoteSearch đang chờ đủ minTermLength. Khác emptyText: chưa tìm gì thì không thể nói "không tìm thấy".',
    },
    {
      name: 'appendTo',
      type: "input<'body' | null>",
      default: '"body"',
      description:
        "Đặt 'body' để đẩy danh sách gợi ý ra ngoài cây DOM của component. Cần khi component nằm trong modal / drawer / bảng có overflow:hidden — khung modal tạo stacking context nên z-index không thoát ra được, và overflow:hidden cắt luôn phần tràn. Cùng tên và ý nghĩa với appendTo của ng-select và PrimeNG.",
    },
    {
      name: 'menuClass',
      type: 'input<string>',
      default: "''",
      description:
        'Lớp Tailwind cho panel thả xuống. Chỉ có tác dụng khi matchTriggerWidth tắt — bề rộng đặt bằng style inline nên thắng mọi lớp.',
    },
    {
      name: 'matchTriggerWidth',
      type: 'input<boolean>',
      default: 'true',
      description:
        'Panel rộng đúng bằng ô neo. Tắt khi nội dung cần rộng hơn ô: nhãn dài, hai cột, hoặc nội dung tuỳ biến.',
    },
  ];

  readonly autocompleteEvents: DocApiEvent[] = [
    {
      name: 'createOption',
      type: 'output<string>',
      description: 'Phát ra khi người dùng ấn nút tạo mục mới với từ khóa vừa gõ.',
    },
    {
      name: 'search',
      type: 'output<string>',
      description:
        'Từ khoá người dùng vừa gõ, đã gỡ nảy theo debounceMs. Bắt sự kiện này để gọi API rồi truyền kết quả lại vào options.',
    },
    {
      name: 'opened',
      type: 'output<void>',
      description: 'Danh sách gợi ý vừa mở.',
    },
    {
      name: 'closed',
      type: 'output<void>',
      description: 'Danh sách gợi ý vừa đóng.',
    },
    {
      name: 'cleared',
      type: 'output<void>',
      description: 'Người dùng vừa bấm nút xoá trắng toàn bộ lựa chọn.',
    },
    {
      name: 'added',
      type: 'output<any>',
      description: 'Một giá trị vừa được chọn thêm.',
    },
    {
      name: 'removed',
      type: 'output<any>',
      description:
        'Một giá trị vừa bị gỡ — do bấm nút xoá trên thẻ, hoặc bấm lại chính mục đã chọn.',
    },
    {
      name: 'selectionChange',
      type: 'output<any>',
      description:
        'Giá trị SAU MỖI thay đổi, dù thêm, gỡ hay xoá trắng. Dùng khi chỉ cần kết quả cuối, không quan tâm thao tác nào gây ra.',
    },
  ];
}
