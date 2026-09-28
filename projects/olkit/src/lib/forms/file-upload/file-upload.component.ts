import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { OlButton } from '../../button/button.component';
import { OlIcon } from '../../icon/icon.component';
import { OlFileDropzone } from './file-dropzone.component';
import { OlFileItem } from './file-item.component';
import {
  FileRejection,
  OlUploadFile,
  formatFileSize,
  filesFromClipboard,
  isEditableTarget,
  toUploadFile,
  validateFiles,
} from './file-kind';

/**
 * - `single`   — một tệp; đã có thì thẻ tệp + nút "Thay đổi"
 * - `multiple` — nhiều tệp dạng chip (👁 + tên + ✕), cuộn khi dài
 * - `image`    — ảnh bìa xem trước phủ kín khung
 * - `list`     — nhiều tệp dạng DÒNG có thanh tiến trình — Figma không có,
 *   dùng khi tải tệp lớn cần báo tiến trình từng tệp
 */
export type FileUploadMode = 'single' | 'multiple' | 'image' | 'list';

let nextId = 0;

/**
 * Khung tải tệp có tiêu đề — Figma `ol-file-input-form` "Button header + …"
 * (3587:6834 · 3592:6990 · 3603:2606 · 3611:3494).
 *
 * ## Component KHÔNG tự tải lên máy chủ
 *
 * Nó nhận tệp, kiểm định dạng/dung lượng/số lượng, thêm vào `files` với
 * `status: 'idle'` rồi phát `(filesAdded)`. Nơi gọi gửi HTTP và cập nhật
 * `status`/`progress` của từng tệp qua `[(files)]`. Để component tự gọi HTTP
 * thì nó phải biết URL, header xác thực, dạng phản hồi — ba thứ khác nhau ở
 * mỗi màn.
 */
@Component({
  selector: 'ol-file-upload',
  standalone: true,
  imports: [OlButton, OlIcon, OlFileDropzone, OlFileItem],
  templateUrl: './file-upload.component.html',
  host: { class: 'block w-full', '(paste)': 'onPaste($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlFileUpload {
  readonly title = input<string>('');
  readonly required = input<boolean>(false);
  readonly mode = input<FileUploadMode>('single');
  /** Chuỗi `accept` của `<input type="file">` — cũng dùng để KIỂM tệp kéo thả. */
  readonly accept = input<string>('*');
  /** Byte. 0 → không giới hạn. */
  readonly maxSize = input<number>(0);
  /** Chỉ cho `multiple`/`list`. 0 → không giới hạn. */
  readonly maxFiles = input<number>(0);
  /** Nhãn nút ở đầu khung. Rỗng → tự chọn theo chế độ và trạng thái. */
  readonly buttonLabel = input<string>('');
  /** Hiện nút 👁 trên từng tệp. */
  readonly previewable = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  /**
   * Nhận tệp dán (Ctrl+V / ⌘V) ở BẤT KỲ ĐÂU trên trang, không chỉ khi tiêu
   * điểm ở trong khung. Chỉ bật khi màn có MỘT khung tải — hai khung cùng bật
   * thì một lần dán vào cả hai. Đang gõ trong ô nhập chữ thì bỏ qua.
   */
  readonly pasteFromPage = input<boolean>(false);
  /** Dòng gợi ý dưới khung, ví dụ định dạng cho phép. */
  readonly helperText = input<string>('');

  readonly files = model<OlUploadFile[]>([]);

  /** Tệp VỪA nhận, đã qua kiểm — nơi gọi bắt đầu tải lên từ đây. */
  readonly filesAdded = output<File[]>();
  readonly fileRemove = output<OlUploadFile>();
  readonly filePreview = output<OlUploadFile>();
  readonly fileRetry = output<OlUploadFile>();
  /** Tệp bị loại kèm lý do — component đã tự hiện câu lỗi dưới khung. */
  readonly rejected = output<FileRejection[]>();

  private readonly fileInput = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly uid = `ol-file-upload-${nextId++}`;
  protected readonly errors = signal<string[]>([]);

  protected readonly isMultiple = computed(
    () => this.mode() === 'multiple' || this.mode() === 'list',
  );
  protected readonly hasFiles = computed(() => this.files().length > 0);
  protected readonly limitReached = computed(
    () => this.isMultiple() && this.maxFiles() > 0 && this.files().length >= this.maxFiles(),
  );

  protected readonly resolvedButtonLabel = computed(() => {
    if (this.buttonLabel()) return this.buttonLabel();
    if (this.isMultiple()) return 'Tải lên';
    return this.hasFiles() ? 'Thay đổi' : 'Chọn tệp';
  });

  protected readonly hintText = computed(() =>
    this.maxSize() > 0 ? `Dung lượng tối đa: ${formatFileSize(this.maxSize())}` : '',
  );

  protected readonly describedBy = computed(() =>
    [this.helperText() ? `${this.uid}-help` : '', this.errors().length ? `${this.uid}-err` : '']
      .filter(Boolean)
      .join(' '),
  );

  /**
   * Ảnh xem trước cho chế độ `image`: `url` có sẵn (ảnh đã trên máy chủ) hoặc
   * object URL tạo từ `File`. Object URL phải THU HỒI khi đổi ảnh / huỷ
   * component, không thì mỗi lần chọn lại ảnh rò một khối bộ nhớ bằng cả ảnh.
   */
  protected readonly imageUrl = signal<string>('');

  constructor() {
    effect((onCleanup) => {
      if (!this.pasteFromPage() || typeof document === 'undefined') return;
      const handler = (e: ClipboardEvent) => {
        // Dán TRONG khung thì host đã xử lý (sự kiện nổi lên document sau).
        if (this.host.nativeElement.contains(e.target as Node)) return;
        // Một khung/ô tải KHÁC trên trang đã nhận tệp này — không nhận lần hai.
        if (e.defaultPrevented) return;
        if (isEditableTarget(e.target)) return;
        this.onPaste(e);
      };
      document.addEventListener('paste', handler);
      onCleanup(() => document.removeEventListener('paste', handler));
    });

    effect((onCleanup) => {
      const first = this.mode() === 'image' ? this.files()[0] : undefined;
      if (!first) return this.imageUrl.set('');
      if (first.url) return this.imageUrl.set(first.url);
      if (!first.file || typeof URL.createObjectURL !== 'function') return this.imageUrl.set('');
      const url = URL.createObjectURL(first.file);
      this.imageUrl.set(url);
      onCleanup(() => URL.revokeObjectURL(url));
    });
  }

  openPicker(): void {
    if (this.disabled()) return;
    this.fileInput().nativeElement.click();
  }

  protected onInputChange(event: Event): void {
    const el = event.target as HTMLInputElement;
    this.addFiles(Array.from(el.files ?? []));
    // Xoá giá trị để chọn LẠI đúng tệp vừa xoá vẫn bắn `change`.
    el.value = '';
  }

  /** Nhận tệp từ hộp chọn hoặc kéo thả: kiểm, thêm vào `files`, phát sự kiện. */
  addFiles(incoming: File[]): void {
    if (this.disabled() || !incoming.length) return;
    const single = !this.isMultiple();
    const { accepted, rejected } = validateFiles(single ? incoming.slice(0, 1) : incoming, {
      accept: this.accept(),
      maxSize: this.maxSize(),
      maxFiles: single ? 0 : this.maxFiles(),
      existingCount: single ? 0 : this.files().length,
    });

    this.errors.set(rejected.map((r) => r.message));
    if (rejected.length) this.rejected.emit(rejected);
    if (!accepted.length) return;

    const added = accepted.map(toUploadFile);
    // Một tệp: tệp mới THAY tệp cũ — đúng nghĩa nút "Thay đổi".
    this.files.set(single ? added : [...this.files(), ...added]);
    this.filesAdded.emit(accepted);
  }

  /** Dán tệp khi tiêu điểm trong khung (nút, chip, dòng tệp). */
  protected onPaste(event: ClipboardEvent): void {
    if (this.disabled()) return;
    const files = filesFromClipboard(event.clipboardData);
    if (!files.length) return;
    event.preventDefault();
    this.addFiles(files);
  }

  /** Thả thêm tệp vào vùng chip đã có tệp. */
  protected onListDrop(event: DragEvent): void {
    event.preventDefault();
    this.addFiles(Array.from(event.dataTransfer?.files ?? []));
  }

  protected removeFile(file: OlUploadFile): void {
    this.files.set(this.files().filter((f) => f.id !== file.id));
    this.errors.set([]);
    this.fileRemove.emit(file);
  }
}
