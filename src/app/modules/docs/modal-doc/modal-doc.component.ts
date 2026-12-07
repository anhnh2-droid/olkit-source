import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlAlertDialog } from '@edmicro/olkit/alert-dialog';
import { OlButton } from '@edmicro/olkit/button';
import { OlDatepicker, OlDateRangePicker, type DateRange } from '@edmicro/olkit/datepicker';
import { OlInput } from '@edmicro/olkit/input';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlTextarea } from '@edmicro/olkit/forms-textarea';
import { OlTimepicker } from '@edmicro/olkit/forms-timepicker';
import { OlToggle } from '@edmicro/olkit/forms-toggle';
import { OlModal, OlModalHeader, type ModalSize, type ModalPlacement } from '@edmicro/olkit/modal';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiEvent,
  DocApiMethod,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-modal-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlModal,
    OlAlertDialog,
    OlButton,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
    OlIcon,
    OlDatepicker,
    OlDateRangePicker,
    OlTimepicker,
    OlToggle,
    OlModalHeader,
    OlInput,
    OlSelect,
    OlTextarea,
  ],
  templateUrl: './modal-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class ModalDocComponent {
  // ── Nút × hỏi trước khi đóng ─────────────────────────────────────
  readonly draftOpen = signal<boolean>(false);
  readonly draftTitle = signal<string>('');
  readonly draftWarning = signal<boolean>(false);

  /**
   * Bấm × lần đầu chỉ CẢNH BÁO, lần hai mới đóng.
   *
   * `ol-modal-header` không tự đóng modal — nó chỉ bắn `(closeClick)`. Nhờ vậy
   * chèn được bước hỏi lại. Nếu chỉ cần đóng thẳng thì dùng `showClose` của
   * `ol-modal`, khỏi tự xử lý.
   */
  tryCloseDraft(): void {
    if (this.draftTitle().trim() && !this.draftWarning()) {
      this.draftWarning.set(true);
      return;
    }
    this.draftOpen.set(false);
    this.draftWarning.set(false);
    this.draftTitle.set('');
  }

  readonly confirmCloseHtml = `<!-- showClose=false để dùng nút × của header, tự xử lý việc đóng -->
<ol-modal [(isOpen)]="mo" [showClose]="false">
  <ol-modal-header heading="Soạn thông báo" (closeClick)="thuDong()" />
  <ol-input label="Tiêu đề" [(value)]="tieuDe" />
</ol-modal>`;

  readonly confirmCloseTs = `// ol-modal-header KHÔNG tự đóng — chỉ bắn (closeClick), nơi dùng quyết định.
// Nhờ vậy chèn được bước hỏi lại khi người dùng đang nhập dở.
thuDong(): void {
  if (this.tieuDe().trim() && !this.canhBao()) {
    this.canhBao.set(true);
    return;
  }
  this.mo.set(false);
}`;

  /**
   * `isOpen` nằm TRONG playground có chủ đích: modal là lớp phủ toàn màn, không
   * có cách nào xem trước nó thu nhỏ trong khung. Bật công tắc là modal hiện ra
   * đè lên trang, tắt hoặc bấm Esc để đóng — đúng hành vi thật.
   */
  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'title', type: 'text', value: 'Xác nhận nộp bài', default: '' },
    {
      name: 'icon',
      type: 'text',
      value: 'danger-triangle',
      default: '',
      hint: 'Icon trước tiêu đề — không cần lắp ol-modal-header nữa',
    },
    {
      name: 'description',
      type: 'text',
      value: 'Bài đã nộp không sửa lại được.',
      default: '',
      hint: 'Dòng mô tả dưới tiêu đề',
    },
    {
      name: 'showClose',
      type: 'boolean',
      value: true,
      default: true,
      hint: 'Tách khỏi dismissible: tắt dismissible vẫn giữ nút X',
    },
    {
      name: 'size',
      type: 'select',
      options: ['sm', 'base', 'lg', 'xl', '2xl'],
      value: 'md',
      default: 'md',
    },
    {
      name: 'placement',
      type: 'select',
      options: [
        'center',
        'top-left',
        'top-center',
        'top-right',
        'bottom-left',
        'bottom-center',
        'bottom-right',
      ],
      value: 'center',
      default: 'center',
    },
    {
      name: 'backdrop',
      type: 'select',
      options: ['dynamic', 'static'],
      value: 'dynamic',
      default: 'dynamic',
      hint: 'static = bấm nền không đóng',
    },
    {
      name: 'role',
      type: 'select',
      options: ['dialog', 'alertdialog'],
      value: 'dialog',
      default: 'dialog',
    },
    { name: 'dismissible', type: 'boolean', value: true, default: true },
    { name: 'isOpen', type: 'boolean', value: false, default: false, hint: 'Bật để mở modal thật' },
    { name: 'headingLevel', type: 'text', value: '', default: '' },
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
  readonly pgOpen = signal<boolean>(false);

  readonly alertDialogOpen = signal<boolean>(false);

  /**
   * Demo `ol-datepicker` TRONG modal — ca mà `appendTo` sinh ra để giải.
   *
   * Modal dựng `position: fixed` + `backdrop-filter: blur(4px)`, tức một
   * stacking context mới. Popup lịch nằm trong đó sẽ bị khung modal cắt khi nó
   * cao hơn phần còn lại của modal, và không thể vẽ đè ra ngoài.
   *
   * Hai datepicker cạnh nhau để so sánh trực tiếp: một mặc định, một
   * `appendTo="body"`.
   */
  readonly datepickerModalOpen = signal<boolean>(false);
  readonly ngayTrongModal = signal<Date | null>(null);
  readonly ngayTrongModalBody = signal<Date | null>(null);
  /**
   * Bàn thử ĐỦ LOẠI datepicker trong modal.
   *
   * Khối `appendTo` ở trên chỉ có `ol-datepicker` đơn. Nhưng mỗi loại lại cao
   * một kiểu, mà cao bao nhiêu mới là thứ quyết định nó có bị khung modal cắt
   * hay không — đo /datepicker: popup đơn 117px, dual month **368px**. Ô đơn
   * vừa khít nên lỗi không lộ; chỉ loại cao mới phơi ra.
   *
   * Một công tắc `appendTo` chung cho cả bốn ô, để bật tắt mà so ngay tại chỗ
   * thay vì phải nhớ trạng thái của hai ô riêng.
   */
  readonly formModalHtml = `<!-- title="" + [dismissible]="false" là BẮT BUỘC khi dùng ol-modal-header:
     để nguyên thì ol-modal tự dựng phần đầu riêng, thành hai tiêu đề
     và hai nút đóng chồng nhau. -->
<ol-modal [(isOpen)]="formModalOpen" title="" [dismissible]="false" size="base">
  <ol-modal-header
    icon="notebook"
    heading="Giao bài tập mới"
    description="Học sinh nhận thông báo ngay khi bạn bấm Giao bài."
    (closeClick)="formModalOpen.set(false)"
  />

  <div class="space-y-4">
    <ol-input
      label="Tên bài tập"
      [(value)]="fmTitle"
      placeholder="Ví dụ: Ôn tập chương 1"
      [required]="true"
      [clearable]="true"
      helperText="Tên hiển thị trong danh sách bài của học sinh."
    />

    <ol-select label="Môn học" [options]="fmSubjectOptions" [(value)]="fmSubject" [required]="true" />

    <!-- appendTo="body": popup lịch cao hơn khung modal thì bị cắt nếu
         treo bên trong. Xem ví dụ "ca appendTo" ở trên. -->
    <ol-datepicker label="Hạn nộp" [(value)]="fmDueDate" appendTo="body" />

    <ol-textarea label="Ghi chú cho học sinh" [(value)]="fmNote" [rows]="3" />
  </div>

  <div footer>
    <ol-button color="tertiary" size="sm" (btnClick)="formModalOpen.set(false)">Huỷ</ol-button>
    <ol-button color="brand" size="sm" (btnClick)="formModalOpen.set(false)">Giao bài</ol-button>
  </div>
</ol-modal>`;

  readonly formModalTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlDatepicker } from '@edmicro/olkit/datepicker'
import { OlInput } from '@edmicro/olkit/input'
import { OlSelect } from '@edmicro/olkit/select'
import { OlTextarea } from '@edmicro/olkit/forms-textarea'
import { OlModal } from '@edmicro/olkit/modal';

@Component({
  selector: 'app-giao-bai-tap',
  standalone: true,
  imports: [OlModal, OlModalHeader, OlInput, OlSelect, OlTextarea, OlDatepicker, OlButton],
  templateUrl: './giao-bai-tap.component.html',
})
export class GiaoBaiTapComponent {
  readonly formModalOpen = signal(false);

  readonly fmTitle = signal('');
  readonly fmSubject = signal<string | null>(null);
  readonly fmDueDate = signal<Date | null>(null);
  readonly fmNote = signal('');

  readonly fmSubjectOptions: SelectOption[] = [
    { label: 'Toán', value: 'toan' },
    { label: 'Ngữ văn', value: 'van' },
    { label: 'Tiếng Anh', value: 'anh' },
    { label: 'Vật lí', value: 'ly' },
  ];
}`;

  /** Mẫu biểu mẫu: modal có icon shape, mô tả phụ và các ô nhập. */
  readonly formModalOpen = signal<boolean>(false);
  readonly fmTitle = signal<string>('');
  readonly fmSubject = signal<string | null>(null);
  readonly fmDueDate = signal<Date | null>(null);
  readonly fmNote = signal<string>('');

  readonly fmSubjectOptions: SelectOption[] = [
    { label: 'Toán', value: 'toan' },
    { label: 'Ngữ văn', value: 'van' },
    { label: 'Tiếng Anh', value: 'anh' },
    { label: 'Vật lí', value: 'ly' },
  ];

  readonly pickerLabModalOpen = signal<boolean>(false);
  readonly pickerLabAppendToBody = signal<boolean>(false);
  readonly pickerLabSize = signal<'sm' | 'base' | 'lg' | 'xl'>('base');
  readonly pickerLabSingle = signal<Date | null>(null);
  readonly pickerLabRangeDual = signal<DateRange | null>(null);
  readonly pickerLabRangeJoined = signal<DateRange | null>(null);
  readonly pickerLabTime = signal<string>('');

  /** `appendTo` nhận `'body' | null`, không nhận boolean. */
  readonly pickerLabAppendTo = computed<'body' | null>(() =>
    this.pickerLabAppendToBody() ? 'body' : null,
  );

  readonly pickerLabSizes: ReadonlyArray<'sm' | 'base' | 'lg' | 'xl'> = ['sm', 'base', 'lg', 'xl'];

  // ── Lưu xong tự đóng: lớp nổi bên trong đóng theo modal ─────────
  readonly scheduleModalOpen = signal<boolean>(false);
  readonly scheduleSaving = signal<boolean>(false);
  readonly scheduleSubject = signal<string | null>(null);
  readonly scheduleReviewRange = signal<DateRange | null>(null);
  readonly scheduleExamDate = signal<Date | null>(null);
  readonly scheduleStartTime = signal<string>('');
  readonly scheduleSavedText = signal<string>('Chưa có lịch kiểm tra nào.');

  readonly scheduleSubjectOptions: SelectOption[] = [
    { label: 'Toán', value: 'toan' },
    { label: 'Ngữ văn', value: 'van' },
    { label: 'Tiếng Anh', value: 'anh' },
    { label: 'Vật lí', value: 'ly' },
    { label: 'Hoá học', value: 'hoa' },
    { label: 'Lịch sử', value: 'su' },
  ];

  private scheduleSaveTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    // Rời trang khi đang lưu dở thì huỷ hẹn giờ — không ghi vào component đã huỷ.
    inject(DestroyRef).onDestroy(() => this.cancelScheduleSave());
  }

  /**
   * Người dùng tự đóng modal (Esc, nền mờ, nút X) khi đang lưu dở → huỷ hẹn
   * giờ. Không huỷ thì mở lại modal ngay sẽ thấy nút còn quay, rồi hẹn giờ cũ
   * đóng luôn modal vừa mở. Gắn vào `(closed)` — chỉ phát khi đóng qua `hide()`,
   * nên đường đóng bằng code của chính `saveSchedule()` không tự huỷ mình.
   */
  cancelScheduleSave(): void {
    if (this.scheduleSaveTimer) clearTimeout(this.scheduleSaveTimer);
    this.scheduleSaveTimer = null;
    this.scheduleSaving.set(false);
  }

  /**
   * Giả lập gọi API ~1,8 giây rồi đóng modal bằng code (`isOpen` về false).
   *
   * Lịch, ô giờ hay danh sách môn đang mở lúc modal đóng sẽ đóng theo — modal
   * dọn các lớp nổi mở sau nó. Chỉ đúng khi modal để `dismissible` mặc định.
   */
  saveSchedule(): void {
    if (this.scheduleSaving()) return;
    this.scheduleSaving.set(true);
    this.scheduleSaveTimer = setTimeout(() => {
      this.scheduleSaveTimer = null;
      this.scheduleSaving.set(false);
      this.scheduleModalOpen.set(false);

      const subject =
        this.scheduleSubjectOptions.find((o) => o.value === this.scheduleSubject())?.label ??
        'chưa chọn môn';
      const date = this.scheduleExamDate()?.toLocaleDateString('vi-VN') ?? 'chưa chọn ngày';
      const time = this.scheduleStartTime() || '--:--';
      this.scheduleSavedText.set(`Đã lưu lịch kiểm tra ${subject} · ${date} lúc ${time}.`);
    }, 1800);
  }

  readonly scheduleModalHtml = `<ol-button color="brand" size="sm" (btnClick)="scheduleModalOpen.set(true)">
  Xếp lịch kiểm tra
</ol-button>
<span class="text-xs text-body">{{ scheduleSavedText() }}</span>

<!-- Giữ dismissible mặc định (true): modal [dismissible]="false" đóng bằng code
     thì lịch / danh sách đang mở bên trong KHÔNG đóng theo. -->
<!-- (closed): đóng tay (Esc, nền mờ, X) khi đang lưu dở thì huỷ lần lưu đó. -->
<ol-modal
  [(isOpen)]="scheduleModalOpen"
  (closed)="cancelScheduleSave()"
  title="Xếp lịch kiểm tra giữa kỳ"
  icon="calendar"
  description="Học sinh lớp 12A1 nhận lịch ngay khi bạn bấm Lưu lịch."
  size="base"
>
  <div class="space-y-4">
    <ol-select
      label="Môn kiểm tra"
      [options]="scheduleSubjectOptions"
      [(value)]="scheduleSubject"
      placeholder="Chọn môn"
    />

    <ol-date-range-picker
      label="Thời gian ôn tập"
      [(value)]="scheduleReviewRange"
      helperText="Đề ôn tập mở cho học sinh trong khoảng này."
    />

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <ol-datepicker label="Ngày kiểm tra" [(value)]="scheduleExamDate" placeholder="Chọn ngày" />
      <ol-timepicker label="Giờ bắt đầu" [(value)]="scheduleStartTime" />
    </div>
  </div>

  <div footer>
    <ol-button
      color="tertiary"
      size="sm"
      [disabled]="scheduleSaving()"
      (btnClick)="scheduleModalOpen.set(false)"
    >
      Huỷ
    </ol-button>
    <ol-button color="brand" size="sm" [loading]="scheduleSaving()" (btnClick)="saveSchedule()">
      {{ scheduleSaving() ? 'Đang lưu…' : 'Lưu lịch' }}
    </ol-button>
  </div>
</ol-modal>`;

  readonly scheduleModalTs = `import { Component, DestroyRef, inject, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlDatepicker, OlDateRangePicker, type DateRange } from '@edmicro/olkit/datepicker';
import { OlTimepicker } from '@edmicro/olkit/forms-timepicker';
import { OlModal } from '@edmicro/olkit/modal';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';

@Component({
  selector: 'app-xep-lich-kiem-tra',
  standalone: true,
  imports: [OlModal, OlButton, OlSelect, OlDateRangePicker, OlDatepicker, OlTimepicker],
  templateUrl: './xep-lich-kiem-tra.component.html',
})
export class XepLichKiemTraComponent {
  readonly scheduleModalOpen = signal(false);
  readonly scheduleSaving = signal(false);
  readonly scheduleSubject = signal<string | null>(null);
  readonly scheduleReviewRange = signal<DateRange | null>(null);
  readonly scheduleExamDate = signal<Date | null>(null);
  readonly scheduleStartTime = signal('');
  readonly scheduleSavedText = signal('Chưa có lịch kiểm tra nào.');

  readonly scheduleSubjectOptions: SelectOption[] = [
    { label: 'Toán', value: 'toan' },
    { label: 'Ngữ văn', value: 'van' },
    { label: 'Tiếng Anh', value: 'anh' },
    { label: 'Vật lí', value: 'ly' },
    { label: 'Hoá học', value: 'hoa' },
    { label: 'Lịch sử', value: 'su' },
  ];

  private scheduleSaveTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    // Rời trang khi đang lưu dở thì huỷ hẹn giờ.
    inject(DestroyRef).onDestroy(() => this.cancelScheduleSave());
  }

  // Gắn vào (closed) của ol-modal: đóng tay khi đang lưu dở thì huỷ lần lưu.
  // (closed) chỉ phát khi đóng qua hide(), không phát khi saveSchedule() tự
  // đặt isOpen về false.
  cancelScheduleSave(): void {
    if (this.scheduleSaveTimer) clearTimeout(this.scheduleSaveTimer);
    this.scheduleSaveTimer = null;
    this.scheduleSaving.set(false);
  }

  // Thật thì thay setTimeout bằng lời gọi API. Đặt isOpen về false (hoặc gọi
  // hide() qua template ref) là đủ: lớp nổi còn mở bên trong đóng theo modal,
  // focus quay về nút "Xếp lịch kiểm tra".
  saveSchedule(): void {
    if (this.scheduleSaving()) return;
    this.scheduleSaving.set(true);
    this.scheduleSaveTimer = setTimeout(() => {
      this.scheduleSaveTimer = null;
      this.scheduleSaving.set(false);
      this.scheduleModalOpen.set(false);

      const subject =
        this.scheduleSubjectOptions.find((o) => o.value === this.scheduleSubject())?.label ??
        'chưa chọn môn';
      const date = this.scheduleExamDate()?.toLocaleDateString('vi-VN') ?? 'chưa chọn ngày';
      const time = this.scheduleStartTime() || '--:--';
      this.scheduleSavedText.set(\`Đã lưu lịch kiểm tra \${subject} · \${date} lúc \${time}.\`);
    }, 1800);
  }
}`;

  /**
   * Modal HẸP để dựng đúng ca gây lỗi.
   *
   * Bốn ô cùng hiện thì modal tự cao 567px, chỗ trống dưới ô nhập là 304px —
   * popup dual month 292px vừa lọt, lỗi KHÔNG lộ. Bàn thử mà không phơi được
   * lỗi thì vô dụng.
   *
   * Bật cờ này thì chỉ còn MỘT ô dual month, modal co lại nên ô nhập nằm sát
   * đáy — đúng thế người dùng gặp trong form ngắn.
   */
  readonly pickerLabCompact = signal<boolean>(false);

  readonly alertDialogTone = signal<'danger' | 'warning' | 'brand'>('danger');
  readonly alertDialogResult = signal<string>('');

  readonly datepickerModalHtml = `<ol-modal [(isOpen)]="datepickerModalOpen" title="Đăng ký lịch thi" size="base">
  <div class="space-y-4">
    <!-- [appendTo]="null": popup nằm TRONG modal, bị khung modal cắt khi thiếu chỗ -->
    <ol-datepicker label="Ngày thi" [(value)]="ngayTrongModal" [appendTo]="null" />

    <!-- appendTo="body" (mặc định, ghi rõ để so sánh): popup treo thẳng vào
         <body>, thoát khỏi stacking context của modal nên không bị cắt -->
    <ol-datepicker label="Ngày thi (appendTo)" [(value)]="ngayTrongModalBody" appendTo="body" />
  </div>
</ol-modal>`;

  readonly datepickerModalTs = `import { Component, signal } from '@angular/core';
import { OlDatepicker } from '@edmicro/olkit/datepicker'
import { OlModal } from '@edmicro/olkit/modal';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlModal, OlDatepicker],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly datepickerModalOpen = signal(false);
  readonly ngayTrongModal = signal<Date | null>(null);
  readonly ngayTrongModalBody = signal<Date | null>(null);
}`;

  readonly pickerLabHtml = `<ol-modal [(isOpen)]="pickerLabModalOpen" title="Bàn thử datepicker" size="lg">
  <!-- Một công tắc chung cho cả bốn ô, để so ngay tại chỗ -->
  <ol-toggle [(checked)]="pickerLabAppendToBody" label="appendTo=&quot;body&quot;" />
  <ol-toggle [(checked)]="pickerLabCompact" label="Modal ngắn (ca gây lỗi)" />

  <ol-datepicker
    label="Ngày đơn"
    [(value)]="pickerLabSingle"
    [size]="pickerLabSize"
    [appendTo]="pickerLabAppendToBody ? 'body' : null"
  />

  <ol-date-range-picker
    variant="dual-inputs"
    [dualMonth]="true"
    [(value)]="pickerLabRangeDual"
    [size]="pickerLabSize"
    [appendTo]="pickerLabAppendToBody ? 'body' : null"
  />

  <ol-date-range-picker
    variant="joined"
    label="Khoảng ngày (joined)"
    [(value)]="pickerLabRangeJoined"
    [size]="pickerLabSize"
    [appendTo]="pickerLabAppendToBody ? 'body' : null"
  />

  <ol-timepicker
    label="Giờ thi"
    [(value)]="pickerLabTime"
    [size]="pickerLabSize"
    [appendTo]="pickerLabAppendToBody ? 'body' : null"
  />
</ol-modal>`;

  readonly pickerLabTs = `import { Component, signal } from '@angular/core';
import { OlDatepicker } from '@edmicro/olkit/datepicker'
import { OlTimepicker } from '@edmicro/olkit/forms-timepicker'
import { OlToggle } from '@edmicro/olkit/forms-toggle'
import { OlModal } from '@edmicro/olkit/modal';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlModal, OlDatepicker, OlDateRangePicker, OlTimepicker, OlToggle],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly pickerLabModalOpen = signal(false);
  // Bật lên khi popup bị khung modal cắt.
  readonly pickerLabAppendToBody = signal(false);
  readonly pickerLabCompact = signal(false);
  readonly pickerLabSize = signal<'sm' | 'base' | 'lg' | 'xl'>('base');

  readonly pickerLabSingle = signal<Date | null>(null);
  readonly pickerLabRangeDual = signal<DateRange | null>(null);
  readonly pickerLabRangeJoined = signal<DateRange | null>(null);
  readonly pickerLabTime = signal('');
}`;

  readonly alertDialogCode = `<ol-alert-dialog
  [(isOpen)]="open"
  tone="danger"
  icon="trash"
  heading="Xoá bài tập?"
  description="Thao tác này không hoàn tác được."
  confirmText="Xoá"
  (confirm)="xoaThat()"
/>`;

  openAlertDialog(tone: 'danger' | 'warning' | 'brand'): void {
    this.alertDialogTone.set(tone);
    this.alertDialogResult.set('');
    this.alertDialogOpen.set(true);
  }

  readonly alertDialogTs = `import { Component, signal } from '@angular/core';
import { OlAlertDialog } from '@edmicro/olkit/alert-dialog'
import { OlButton } from '@edmicro/olkit/button';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlAlertDialog, OlButton],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly mo = signal(false);
  readonly sacThai = signal<'danger' | 'warning' | 'brand'>('danger');
  readonly ketQua = signal<string>('');

  moHopThoai(sacThai: 'danger' | 'warning' | 'brand'): void {
    this.sacThai.set(sacThai);
    this.ketQua.set('');
    this.mo.set(true);
  }
}`;

  readonly modalHeaderProperties: DocApiProperty[] = [
    {
      name: 'heading',
      type: 'string',
      default: "''",
      description: 'Tiêu đề hộp thoại.',
    },
    {
      name: 'icon',
      type: 'input<string>',
      default: "''",
      description:
        'Icon đầu tiêu đề, dựng bằng ol-icon-shape 48px theo Figma Type=Icon + Heading & helper text. Để rỗng thì không dựng khung.',
    },
    {
      name: 'description',
      type: 'input<string>',
      default: "''",
      description: 'Dòng mô tả phụ ngay dưới tiêu đề. Cùng tên với ol-drawer-header.',
    },
    {
      name: 'supportingText',
      type: 'string',
      default: "''",
      description: 'Bí danh cũ của description. Truyền cả hai thì description thắng.',
    },
    {
      name: 'helperText',
      type: 'input<string>',
      default: "''",
      description: 'Bí danh cũ theo tên của ol-drawer-header. Dùng description thay thế.',
    },
    {
      name: 'headingLevel',
      type: '1 | 2 | 3 | 4 | 5 | 6',
      default: '3',
      description:
        'Bậc thẻ tiêu đề HTML, đặt theo vị trí hộp thoại trong cây tài liệu để không phá thứ bậc h1–h6.',
    },
    {
      name: 'showClose',
      type: 'boolean',
      default: 'true',
      description: 'Hiện nút đóng ở góc phải tiêu đề.',
    },
    {
      name: 'closeClick',
      type: 'output<void>',
      description: 'Phát khi người dùng bấm nút đóng.',
    },
  ];

  readonly modalFooterProperties: DocApiProperty[] = [
    {
      name: 'layout',
      type: "'buttons' | 'three-buttons' | 'buttons-links' | 'pagination'",
      default: "'buttons'",
      description: 'Bố cục hàng chân hộp thoại theo trục Type của Figma.',
    },
  ];

  readonly alertDialogProperties: DocApiProperty[] = [
    {
      name: 'isOpen',
      type: 'model<boolean>',
      default: 'false',
      description: 'Đóng mở, hai chiều.',
    },
    {
      name: 'heading',
      type: 'input<string>',
      default: "''",
      description:
        'Câu hỏi chính. Đặt tên heading chứ không phải title vì title là thuộc tính HTML có sẵn, trùng tên thì trình duyệt hiện thêm tooltip.',
    },
    {
      name: 'description',
      type: 'input<string>',
      default: "''",
      description: 'Giải thích hậu quả. role=alertdialog khiến bộ đọc màn hình đọc luôn phần này.',
    },
    {
      name: 'tone',
      type: "input<'danger' | 'warning' | 'brand'>",
      default: "'danger'",
      description: 'Đổi cùng lúc màu icon và màu nút xác nhận.',
    },
    {
      name: 'icon',
      type: 'input<string>',
      default: "'danger-triangle'",
      description: 'Icon trong ol-icon-shape. Để rỗng thì không render.',
    },
    {
      name: 'confirmText / cancelText',
      type: 'input<string>',
      default: "'Xác nhận' / 'Huỷ'",
      description: 'Chữ hai nút. Nút huỷ đứng trước để thao tác an toàn nằm gần tay hơn.',
    },
    {
      name: 'confirm / cancel',
      type: 'output<void>',
      default: '-',
      description: 'Phát khi bấm nút tương ứng; hộp thoại tự đóng sau đó.',
    },
  ];

  readonly defaultModalOpen = signal<boolean>(false);
  readonly staticModalOpen = signal<boolean>(false);
  readonly sizeModalOpen = signal<boolean>(false);
  readonly currentSize = signal<ModalSize>('base');

  readonly placementModalOpen = signal<boolean>(false);
  readonly currentPlacement = signal<ModalPlacement>('center');

  readonly actionModalRef = viewChild<OlModal>('actionModal');
  readonly modalEventsLog = signal<string[]>([]);

  openWithSize(size: ModalSize): void {
    this.currentSize.set(size);
    this.sizeModalOpen.set(true);
  }

  openWithPlacement(placement: ModalPlacement): void {
    this.currentPlacement.set(placement);
    this.placementModalOpen.set(true);
  }

  logEvent(msg: string): void {
    const time = new Date().toLocaleTimeString();
    this.modalEventsLog.update((logs) => [`[${time}] ${msg}`, ...logs.slice(0, 4)]);
  }

  readonly defaultModalCode = `<!-- Kích hoạt mở Modal -->
<ol-button color="brand" (click)="modalOpen.set(true)">Mở Modal Điều khoản</ol-button>

<!-- Component Modal -->
<ol-modal
  title="Điều khoản dịch vụ Ôn Luyện"
  [(isOpen)]="modalOpen"
  (opened)="onOpened()"
  (closed)="onClosed()"
>
  <p class="text-body leading-relaxed">
    Với hơn 100,000 câu hỏi và hệ thống đánh giá năng lực thích ứng, Ôn Luyện cam kết cung cấp trải nghiệm học tập chuẩn xác và bảo mật thông tin tối đa cho học viên.
  </p>

  <!-- Footer Actions Slot -->
  <div footer class="flex items-center gap-2">
    <ol-button color="brand" (click)="modalOpen.set(false)">Tôi đồng ý</ol-button>
    <ol-button color="secondary" [outline]="true" (click)="modalOpen.set(false)">Từ chối</ol-button>
  </div>
</ol-modal>`;

  readonly defaultModalTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlModal } from '@edmicro/olkit/modal';

@Component({
  selector: 'app-terms-demo',
  standalone: true,
  imports: [OlModal, OlButton],
  template: \`
    <ol-button color="brand" (click)="modalOpen.set(true)">Mở Modal Điều khoản</ol-button>

    <ol-modal
      title="Điều khoản dịch vụ Ôn Luyện"
      [(isOpen)]="modalOpen"
      (opened)="onOpened()"
      (closed)="onClosed()"
    >
      <p class="text-body leading-relaxed">
        Với hơn 100,000 câu hỏi và hệ thống đánh giá năng lực thích ứng, Ôn Luyện cam kết cung cấp trải nghiệm học tập chuẩn xác và bảo mật thông tin tối đa cho học viên.
      </p>
      <div footer class="flex items-center gap-2">
        <ol-button color="brand" (click)="modalOpen.set(false)">Tôi đồng ý</ol-button>
        <ol-button color="secondary" [outline]="true" (click)="modalOpen.set(false)">Từ chối</ol-button>
      </div>
    </ol-modal>
  \`,
})
export class TermsDemoComponent {
  readonly modalOpen = signal<boolean>(false);

  onOpened(): void {
    console.log('Modal opened');
  }

  onClosed(): void {
    console.log('Modal closed');
  }
}`;

  readonly actionsCode = `<!-- Điều khiển bằng Methods: show(), hide(), toggle() -->
<div class="flex flex-wrap gap-2 mb-4">
  <ol-button color="brand" (click)="progModal.show()">Gọi method show()</ol-button>
  <ol-button color="secondary" (click)="progModal.toggle()">Gọi method toggle()</ol-button>
</div>

<ol-modal #progModal title="Điều khiển Programmatic Actions">
  <p class="text-body">
    Modal này được kích hoạt thông qua việc gọi trực tiếp method <code class="font-mono text-xs">progModal.show()</code> mà không cần quản lý biến boolean thủ công.
  </p>
  <div footer>
    <ol-button color="danger" (click)="progModal.hide()">Đóng lại (hide)</ol-button>
  </div>
</ol-modal>`;

  readonly actionsTs = `import { Component, viewChild } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlModal } from '@edmicro/olkit/modal';

@Component({
  selector: 'app-modal-actions-demo',
  standalone: true,
  imports: [OlModal, OlButton],
  template: \`
    <div class="flex flex-wrap gap-2 mb-4">
      <ol-button color="brand" (click)="modalRef()?.show()">Gọi method show()</ol-button>
      <ol-button color="secondary" (click)="modalRef()?.toggle()">Gọi method toggle()</ol-button>
    </div>

    <ol-modal #progModal title="Điều khiển Programmatic Actions">
      <p class="text-body">Modal điều khiển trực tiếp bằng code qua template ref hoặc viewChild.</p>
      <div footer>
        <ol-button color="danger" (click)="modalRef()?.hide()">Đóng lại</ol-button>
      </div>
    </ol-modal>
  \`,
})
export class ModalActionsDemoComponent {
  readonly modalRef = viewChild<OlModal>('progModal');
}`;

  readonly sizesCode = `<div class="flex flex-wrap gap-2">
  <ol-button size="sm" color="brand" (click)="openWithSize('sm')">Small (sm)</ol-button>
  <ol-button size="sm" color="brand" (click)="openWithSize('base')">Vừa (base)</ol-button>
  <ol-button size="sm" color="brand" (click)="openWithSize('lg')">Large (lg)</ol-button>
  <ol-button size="sm" color="brand" (click)="openWithSize('xl')">Extra Large (xl)</ol-button>
</div>

<ol-modal [size]="currentSize()" [title]="'Kích thước: ' + currentSize()" [(isOpen)]="sizeModalOpen">
  <p class="text-body">Modal linh hoạt co giãn theo kích thước chỉ định.</p>
  <div footer>
    <ol-button color="brand" (click)="sizeModalOpen.set(false)">Đã hiểu</ol-button>
  </div>
</ol-modal>`;

  readonly sizesTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlModal } from '@edmicro/olkit/modal';

@Component({
  selector: 'app-modal-sizes-demo',
  standalone: true,
  imports: [OlModal, OlButton],
  template: \`
    <div class="flex flex-wrap gap-2">
      <ol-button size="sm" color="brand" (click)="openWithSize('sm')">Small (sm)</ol-button>
      <ol-button size="sm" color="brand" (click)="openWithSize('base')">Vừa (base)</ol-button>
      <ol-button size="sm" color="brand" (click)="openWithSize('lg')">Large (lg)</ol-button>
      <ol-button size="sm" color="brand" (click)="openWithSize('xl')">Extra Large (xl)</ol-button>
    </div>

    <ol-modal [size]="currentSize()" [title]="'Kích thước: ' + currentSize()" [(isOpen)]="isOpen">
      <p class="text-body">Modal co giãn theo kích thước: {{ currentSize() }}.</p>
      <div footer>
        <ol-button color="brand" (click)="isOpen.set(false)">Đã hiểu</ol-button>
      </div>
    </ol-modal>
  \`,
})
export class ModalSizesDemoComponent {
  readonly isOpen = signal(false);
  readonly currentSize = signal<ModalSize>('base');

  openWithSize(size: ModalSize): void {
    this.currentSize.set(size);
    this.isOpen.set(true);
  }
}`;

  readonly placementCode = `<div class="grid grid-cols-3 gap-2 max-w-md">
  <ol-button size="xs" color="secondary" (click)="openWithPlacement('top-left')">Top Left</ol-button>
  <ol-button size="xs" color="secondary" (click)="openWithPlacement('top-center')">Top Center</ol-button>
  <ol-button size="xs" color="secondary" (click)="openWithPlacement('top-right')">Top Right</ol-button>
  <ol-button size="xs" color="secondary" (click)="openWithPlacement('bottom-left')">Bottom Left</ol-button>
  <ol-button size="xs" color="secondary" (click)="openWithPlacement('bottom-center')">Bottom Center</ol-button>
  <ol-button size="xs" color="secondary" (click)="openWithPlacement('bottom-right')">Bottom Right</ol-button>
</div>

<ol-modal [placement]="currentPlacement()" [title]="'Vị trí: ' + currentPlacement()" [(isOpen)]="placementModalOpen">
  <p class="text-body">Hộp thoại hiển thị chuẩn xác tại vị trí {{ currentPlacement() }}.</p>
  <div footer>
    <ol-button color="brand" (click)="placementModalOpen.set(false)">Đóng</ol-button>
  </div>
</ol-modal>`;

  readonly placementTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlModal } from '@edmicro/olkit/modal';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-modal-placement-demo',
  standalone: true,
  imports: [OlModal, OlButton],
  template: \`
    <div class="grid grid-cols-3 gap-2 max-w-md">
      <ol-button size="xs" color="secondary" (click)="open('top-left')">Top Left</ol-button>
      <ol-button size="xs" color="secondary" (click)="open('top-center')">Top Center</ol-button>
      <ol-button size="xs" color="secondary" (click)="open('top-right')">Top Right</ol-button>
      <ol-button size="xs" color="secondary" (click)="open('bottom-left')">Bottom Left</ol-button>
      <ol-button size="xs" color="secondary" (click)="open('bottom-center')">Bottom Center</ol-button>
      <ol-button size="xs" color="secondary" (click)="open('bottom-right')">Bottom Right</ol-button>
    </div>

    <ol-modal [placement]="placement()" [title]="'Vị trí: ' + placement()" [(isOpen)]="isOpen">
      <p class="text-body">Hộp thoại hiển thị tại: {{ placement() }}.</p>
      <div footer>
        <ol-button color="brand" (click)="isOpen.set(false)">Đóng</ol-button>
      </div>
    </ol-modal>
  \`,
})
export class ModalPlacementDemoComponent {
  readonly isOpen = signal(false);
  readonly placement = signal<ModalPlacement>('center');

  open(p: ModalPlacement): void {
    this.placement.set(p);
    this.isOpen.set(true);
  }
}`;

  // API Reference Metadata
  readonly modalProperties: DocApiProperty[] = [
    {
      name: 'isOpen',
      type: 'boolean (model signal)',
      default: 'false',
      description: 'Trạng thái mở/đóng của modal (hỗ trợ two-way binding).',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description: 'Tiêu đề hiển thị ở thanh header trên cùng của modal.',
    },
    {
      name: 'size',
      type: "'sm' | 'base' | 'lg' | 'xl' | '2xl'",
      default: "'base'",
      description: 'Kích thước chiều rộng tối đa của modal.',
    },
    {
      name: 'backdrop',
      type: "'static' | 'dynamic'",
      default: "'dynamic'",
      description:
        "'dynamic': click ra ngoài sẽ đóng modal. 'static': bắt buộc phải nhấn nút Đóng hoặc Escape.",
    },
    {
      name: 'placement',
      type: "'center' | 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'",
      default: "'center'",
      description: 'Vị trí hiển thị của modal trên màn hình.',
    },
    {
      name: 'dismissible',
      type: 'boolean',
      default: 'true',
      description: 'Cho phép đóng modal bằng nút X ở header và phím Escape.',
    },
    {
      name: 'role',
      type: "'dialog' | 'alertdialog'",
      default: "'dialog'",
      description: "Vai trò ARIA. Dùng 'alertdialog' cho hộp thoại buộc người dùng trả lời ngay.",
    },
  ];

  readonly modalEvents: DocApiEvent[] = [
    {
      name: 'opened',
      type: 'void',
      description: 'Sự kiện kích hoạt ngay sau khi modal được mở ra.',
    },
    {
      name: 'closed',
      type: 'void',
      description: 'Sự kiện kích hoạt khi modal hoàn tất việc đóng lại.',
    },
  ];

  readonly modalMethods: DocApiMethod[] = [
    {
      name: 'show()',
      parameters: '()',
      returnType: 'void',
      description: 'Mở hiển thị modal và phát ra sự kiện (opened).',
    },
    {
      name: 'hide()',
      parameters: '()',
      returnType: 'void',
      description: 'Đóng modal và phát ra sự kiện (closed).',
    },
    {
      name: 'toggle()',
      parameters: '()',
      returnType: 'void',
      description: 'Chuyển đổi qua lại giữa hiển thị và ẩn.',
    },
    {
      name: 'isVisible()',
      parameters: '()',
      returnType: 'boolean',
      description: 'Trả về trạng thái hiện tại (true nếu đang mở).',
    },
  ];
}
