import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { OlIcon } from '../../icon/icon.component';

/**
 * Thang cỡ theo Figma: `sm | base | lg`. `'md'` là BÍ DANH của `'base'`,
 * giữ cho mã cũ chạy tiếp và sẽ bỏ ở bản sau — dùng `'base'` cho mã mới.
 */
export type FileInputSize = 'sm' | 'base' | 'lg' | 'md';

let nextFileInputId = 0;

@Component({
  selector: 'ol-file-input',
  standalone: true,
  imports: [OlIcon],
  templateUrl: './file-input.component.html',
  host: {
    // Họ form dùng chung một quy ước: host `block w-full`. Không khai thì thẻ
    // tuỳ biến mặc định `display: inline` và bề rộng chạy theo NỘI DUNG —
    // `ol-autocomplete` phình 240 -> 268px khi gõ chữ vì cụm icon phải chèn
    // thêm nút xoá. Sửa từng cái là vá lẻ, nên chốt cho cả họ.
    class: 'block w-full',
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

  readonly selectedFiles = signal<File[]>([]);
  readonly isDragging = signal<boolean>(false);

  readonly filesChanged = output<File[]>();

  onFileSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    if (inputEl.files && inputEl.files.length > 0) {
      const filesArray = Array.from(inputEl.files);
      this.selectedFiles.set(filesArray);
      this.filesChanged.emit(filesArray);
    }
  }

  onDragOver(event: DragEvent): void {
    if (this.disabled()) return;
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    if (this.disabled()) return;
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent): void {
    if (this.disabled()) return;
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);

    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      const filesArray = Array.from(event.dataTransfer.files);
      this.selectedFiles.set(filesArray);
      this.filesChanged.emit(filesArray);
    }
  }
}
