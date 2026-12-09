import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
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
import { OlButton } from '@edmicro/olkit/button';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { OlImagePreview, OlPreviewImage } from '@edmicro/olkit/image-preview';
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
 * - `image`    — một ảnh bìa phủ kín khung; bấm ảnh để xem phóng to
 * - `images`   — nhiều ảnh dạng lưới ô vuông; bấm ô để xem, lướt ‹ › qua các ảnh
 * - `list`     — nhiều tệp dạng DÒNG có thanh tiến trình — Figma không có,
 *   dùng khi tải tệp lớn cần báo tiến trình từng tệp
 */
export type FileUploadMode = 'single' | 'multiple' | 'image' | 'images' | 'list';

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
  imports: [OlButton, OlIcon, OlFileDropzone, OlFileItem, OlImagePreview],
  templateUrl: './file-upload.component.html',
  host: { class: 'block w-full', '(paste)': 'onPaste($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      'solar:upload-minimalistic-linear':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 13V3m0 0L7 8m5-5l5 5M3 13v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/></svg>',
      'solar:gallery-add-linear':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect fill="none" stroke="currentColor" stroke-width="1.5" x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 15l-5.197-5.197a2 2 0 0 0-2.828 0l-5.422 5.422a2 2 0 0 1-2.828 0L3 12"/></svg>',
      'lucide:zoom-in':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" d="m21 21l-4.35-4.35M11 8v6m3 0h-6"/></svg>',
    }),
  ],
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
    () => this.mode() === 'multiple' || this.mode() === 'list' || this.mode() === 'images',
  );
  protected readonly isImageMode = computed(
    () => this.mode() === 'image' || this.mode() === 'images',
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
   * Ảnh xem trước cho chế độ `image`/`images`, theo id tệp: `url` có sẵn (ảnh
   * đã trên máy chủ) hoặc object URL tạo từ `File`.
   *
   * Object URL phải THU HỒI khi tệp bị xoá / component huỷ, không thì mỗi ảnh
   * rò một khối bộ nhớ bằng cả ảnh. Giữ theo id để thêm một ảnh không tạo lại
   * URL của các ảnh cũ (ảnh cũ sẽ nháy vì `src` đổi).
   */
  protected readonly imageUrls = signal<Record<string, string>>({});
  private readonly objectUrls = new Map<string, string>();

  /** Ảnh cho trình xem — chỉ tệp đã có URL. */
  protected readonly previewImages = computed<OlPreviewImage[]>(() =>
    this.files()
      .filter((f) => this.imageUrls()[f.id])
      .map((f) => ({ src: this.imageUrls()[f.id], alt: f.name })),
  );
  protected readonly previewOpen = signal(false);
  protected readonly previewIndex = signal(0);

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

    effect(() => this.syncImageUrls());
    inject(DestroyRef).onDestroy(() => {
      this.objectUrls.forEach((url) => URL.revokeObjectURL(url));
      this.objectUrls.clear();
    });
  }

  /** Tạo URL cho ảnh mới, thu hồi URL của ảnh đã bị xoá. */
  private syncImageUrls(): void {
    const files = this.isImageMode() ? this.files() : [];
    const alive = new Set(files.map((f) => f.id));
    for (const [id, url] of this.objectUrls) {
      if (!alive.has(id)) {
        URL.revokeObjectURL(url);
        this.objectUrls.delete(id);
      }
    }
    const urls: Record<string, string> = {};
    for (const f of files) {
      if (f.url) urls[f.id] = f.url;
      else if (f.file && typeof URL.createObjectURL === 'function') {
        if (!this.objectUrls.has(f.id)) this.objectUrls.set(f.id, URL.createObjectURL(f.file));
        urls[f.id] = this.objectUrls.get(f.id)!;
      }
    }
    this.imageUrls.set(urls);
  }

  /** Mở trình xem tại ảnh của tệp này, và phát `(filePreview)`. */
  openPreview(file: OlUploadFile): void {
    const index = this.previewImages().findIndex((img) => img.src === this.imageUrls()[file.id]);
    if (index < 0) return;
    this.previewIndex.set(index);
    this.previewOpen.set(true);
    this.filePreview.emit(file);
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
