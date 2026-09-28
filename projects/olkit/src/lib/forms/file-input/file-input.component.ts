import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { OlFileDropzone } from '../file-upload/file-dropzone.component';
import { OlFileItem } from '../file-upload/file-item.component';
import {
  FileRejection,
  OlUploadFile,
  filesFromClipboard,
  formatFileSize,
  toUploadFile,
  validateFiles,
} from '../file-upload/file-kind';

/**
 * Thang cỡ theo Figma: `sm | base | lg`. `'md'` là BÍ DANH của `'base'`,
 * giữ cho mã cũ chạy tiếp và sẽ bỏ ở bản sau — dùng `'base'` cho mã mới.
 */
export type FileInputSize = 'sm' | 'base' | 'lg' | 'md';

let nextFileInputId = 0;

@Component({
  selector: 'ol-file-input',
  standalone: true,
  imports: [OlFileDropzone, OlFileItem],
  templateUrl: './file-input.component.html',
  host: {
    // Họ form dùng chung một quy ước: host `block w-full`. Không khai thì thẻ
    // tuỳ biến mặc định `display: inline` và bề rộng chạy theo NỘI DUNG —
    // `ol-autocomplete` phình 240 -> 268px khi gõ chữ vì cụm icon phải chèn
    // thêm nút xoá. Sửa từng cái là vá lẻ, nên chốt cho cả họ.
    class: 'block w-full',
    '(paste)': 'onPaste($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlFileInput {
  /** Id tự sinh khi nơi gọi không truyền id — để <label for> và
   *  aria-describedby luôn nối được với ô nhập. */
  private readonly uid = `ol-file-input-${nextFileInputId++}`;

  readonly inputId = computed(() => this.id() || this.uid);
  readonly helperId = computed(() => `${this.inputId()}-helper`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => null);

  readonly label = input<string>('Tải lên tệp');
  readonly helperText = input<string>('');
  readonly disabled = input<boolean>(false);
  readonly dropzone = input<boolean>(false);
  readonly title = input<string>('Nhấp để tải lên hoặc kéo và thả vào đây');
  readonly description = input<string>('Hỗ trợ SVG, PNG, JPG hoặc GIF (Tối đa 800x400px)');
  readonly size = input<FileInputSize>('base');

  /** Cỡ đã quy bí danh: `'md'` -> `'base'`. Template so với cái này. */

  protected readonly resolvedSize = computed(() => (this.size() === 'md' ? 'base' : this.size()));

  /**
   * Padding theo size. Không dùng [class.p-1.5] trên template vì Angular
   * cắt phần sau dấu chấm — nó render ra "p-1" (4px thay vì 6px).
   */
  readonly paddingClass = computed(() => {
    switch (this.resolvedSize()) {
      case 'sm':
        return 'p-1';
      case 'lg':
        return 'p-2';
      default:
        return 'p-1.5';
    }
  });
  readonly accept = input<string>('*');
  readonly multiple = input<boolean>(false);
  readonly id = input<string>('');
  /** Byte. 0 → không giới hạn. Có giá trị thì vùng kéo thả ghi "Dung lượng tối đa". */
  readonly maxSize = input<number>(0);
  /** Nhãn nút trong vùng kéo thả (Figma Advanced). Rỗng → không vẽ nút. */
  readonly ctaLabel = input<string>('Chọn tệp');
  /** Figma State: Danger / Success. Tệp bị loại tự chuyển sang `error`. */
  readonly state = input<'default' | 'error' | 'success'>('default');

  /** Tệp đã nhận (sau khi kiểm). */
  readonly selectedFiles = signal<File[]>([]);
  protected readonly items = signal<OlUploadFile[]>([]);
  protected readonly errors = signal<string[]>([]);

  readonly filesChanged = output<File[]>();
  /** Tệp bị loại kèm lý do — component đã tự hiện câu lỗi. */
  readonly rejected = output<FileRejection[]>();

  private readonly dropInput = viewChild<ElementRef<HTMLInputElement>>('dropInput');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly zoneState = computed(() => (this.errors().length ? 'error' : this.state()));

  /**
   * Dòng phụ trong vùng: "Dung lượng tối đa" nếu có `maxSize`, không thì
   * `description` — giữ nguyên chữ của mã cũ đang truyền `description`.
   */
  protected readonly zoneHint = computed(() =>
    this.maxSize() > 0
      ? `Dung lượng tối đa: ${formatFileSize(this.maxSize())}`
      : this.description(),
  );

  onFileSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    this.receive(Array.from(inputEl.files ?? []));
    // Cho chọn LẠI đúng tệp vừa xoá mà vẫn bắn `change`.
    if (this.dropzone()) inputEl.value = '';
  }

  protected openPicker(): void {
    if (!this.disabled()) this.dropInput()?.nativeElement.click();
  }

  /** Nhận tệp từ hộp chọn hoặc kéo thả: kiểm định dạng + dung lượng rồi phát. */
  protected receive(incoming: File[]): void {
    if (this.disabled() || !incoming.length) return;
    const list = this.multiple() ? incoming : incoming.slice(0, 1);
    const { accepted, rejected } = validateFiles(list, {
      accept: this.accept(),
      maxSize: this.maxSize(),
    });
    this.errors.set(rejected.map((r) => r.message));
    if (rejected.length) this.rejected.emit(rejected);
    if (!accepted.length) return;

    const next = this.multiple() ? [...this.selectedFiles(), ...accepted] : accepted;
    this.selectedFiles.set(next);
    this.items.set(
      this.multiple()
        ? [...this.items(), ...accepted.map(toUploadFile)]
        : accepted.map(toUploadFile),
    );
    this.filesChanged.emit(next);
  }

  /** Dán tệp (Ctrl+V / ⌘V) khi tiêu điểm ở ô hoặc vùng kéo thả. */
  protected onPaste(event: ClipboardEvent): void {
    if (this.disabled()) return;
    const files = filesFromClipboard(event.clipboardData);
    if (!files.length) return;
    event.preventDefault();
    this.receive(files);
    this.syncNativeInput();
  }

  /**
   * Ô thường (không dropzone) hiện tên tệp bằng CHÍNH `<input type="file">` —
   * nhận tệp dán mà không gán vào nó thì ô vẫn ghi "Chưa chọn tệp" dù đã nhận.
   * `DataTransfer` là cách duy nhất gán `files` cho ô tệp.
   */
  private syncNativeInput(): void {
    if (this.dropzone() || typeof DataTransfer === 'undefined') return;
    const el = this.host.nativeElement.querySelector<HTMLInputElement>('input[type=file]');
    if (!el) return;
    const dt = new DataTransfer();
    for (const f of this.selectedFiles()) dt.items.add(f);
    el.files = dt.files;
  }

  protected removeItem(item: OlUploadFile): void {
    this.items.set(this.items().filter((i) => i.id !== item.id));
    const next = this.selectedFiles().filter((f) => f !== item.file);
    this.selectedFiles.set(next);
    this.errors.set([]);
    this.filesChanged.emit(next);
  }
}
