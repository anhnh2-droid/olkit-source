import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { OlIcon } from '../../icon/icon.component';
import { filesFromClipboard, pasteShortcutLabel } from './file-kind';

/**
 * Vùng kéo–thả, theo Figma `ol-file-input-form` Type=Advanced (1149:48977):
 * icon tải lên · "Nhấn để tải lên hoặc kéo thả" · "Dung lượng tối đa: …" ·
 * (tuỳ chọn) nút "Chọn tệp".
 *
 * ## Cả vùng là MỘT `<button>`
 *
 * Bản cũ trong `ol-file-input` đặt `<input type="file" class="hidden">` —
 * `display: none` nên Tab không tới được, bàn phím không mở được hộp chọn tệp.
 * Ở đây vùng là nút thật: Tab tới, Enter/Space mở hộp chọn (qua `(pick)`, nơi
 * gọi gọi `input.click()`), và trình đọc màn hình đọc nhãn của nút.
 *
 * Nút "Chọn tệp" bên trong chỉ là HÌNH (`<span>`), không lồng `<button>` trong
 * `<button>` — HTML cấm, và hai nút lồng nhau làm một lần bấm bắn hai sự kiện.
 */
@Component({
  selector: 'ol-file-dropzone',
  standalone: true,
  imports: [OlIcon],
  template: `
    <button
      type="button"
      [class]="zoneClass()"
      [disabled]="disabled()"
      [attr.aria-describedby]="describedBy() || null"
      (click)="pick.emit()"
      (dragenter)="onDragOver($event)"
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave($event)"
      (drop)="onDrop($event)"
      (paste)="onPaste($event)"
    >
      <ol-icon [name]="icon()" [size]="24" class="text-fg-brand-strong" />
      <span class="text-sm text-body">{{ title() }}</span>
      @if (hint()) {
        <span class="text-xs font-medium text-heading">{{ hint() }}</span>
      }
      @if (pasteHint()) {
        <span class="text-xs text-body-subtle">
          hoặc dán
          <kbd
            class="rounded-xs border border-default bg-neutral-secondary px-1 font-sans text-2xs text-heading"
            >{{ shortcut }}</kbd
          >
        </span>
      }
      @if (ctaLabel()) {
        <span
          class="mt-1.5 inline-flex h-8 items-center gap-1.5 rounded-full bg-brand px-3.5 text-sm font-medium text-fg-white"
          aria-hidden="true"
        >
          <ol-icon name="solar:upload-minimalistic-linear" [size]="16" />
          {{ ctaLabel() }}
        </span>
      }
    </button>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlFileDropzone {
  readonly title = input<string>('Nhấn để tải lên hoặc kéo thả');
  /** Dòng phụ, ví dụ "Dung lượng tối đa: 30MB". Rỗng → không vẽ. */
  readonly hint = input<string>('');
  /** Nhãn nút "Chọn tệp" trong vùng (Figma Advanced). Rỗng → không vẽ nút. */
  readonly ctaLabel = input<string>('');
  readonly icon = input<string>('solar:upload-minimalistic-linear');
  readonly disabled = input<boolean>(false);
  /** Trạng thái viền: lỗi / thành công (Figma State=Danger / Success). */
  readonly state = input<'default' | 'error' | 'success'>('default');
  /** Chiều cao tối thiểu — vùng trong khung có tiêu đề thấp hơn vùng đứng riêng. */
  readonly compact = input<boolean>(false);
  readonly describedBy = input<string>('');
  /** Dòng "hoặc dán ⌘V / Ctrl+V". Tắt khi nơi gọi không nhận tệp dán. */
  readonly pasteHint = input<boolean>(true);

  protected readonly shortcut = pasteShortcutLabel();

  /** Bấm vào vùng (chuột hoặc bàn phím) — nơi gọi mở hộp chọn tệp. */
  readonly pick = output<void>();
  /** Tệp thả hoặc DÁN vào vùng. CHƯA kiểm định dạng — việc của nơi gọi. */
  readonly filesDropped = output<File[]>();

  protected readonly dragging = signal(false);

  protected readonly zoneClass = computed(() => {
    const border = this.dragging()
      ? 'border-brand bg-brand-softer'
      : this.state() === 'error'
        ? 'border-danger bg-neutral-primary'
        : this.state() === 'success'
          ? 'border-success bg-neutral-primary'
          : 'border-default-strong bg-neutral-primary hover:bg-neutral-secondary';
    return [
      'flex w-full flex-col items-center justify-center gap-1.5 rounded-md border border-dashed px-4 text-center transition-colors cursor-pointer',
      'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-subtle',
      'disabled:cursor-not-allowed disabled:opacity-60',
      this.compact() ? 'min-h-28 py-4' : 'min-h-44 py-6',
      border,
    ].join(' ');
  });

  protected onDragOver(event: DragEvent): void {
    if (this.disabled()) return;
    // Không preventDefault thì trình duyệt không cho thả và MỞ tệp ra tab mới.
    event.preventDefault();
    this.dragging.set(true);
  }

  protected onDragLeave(event: DragEvent): void {
    // Rời vào phần tử CON (icon, chữ) cũng bắn dragleave — chỉ tắt khi thật sự
    // ra ngoài vùng, không thì viền nhấp nháy khi rê qua chữ.
    const to = event.relatedTarget as Node | null;
    if (to && (event.currentTarget as HTMLElement).contains(to)) return;
    this.dragging.set(false);
  }

  /**
   * Dán khi tiêu điểm đang ở vùng. Có tệp thì nhận và `stopPropagation` — khung
   * cha (`ol-file-upload`) cũng nghe `paste`, không chặn là nhận hai lần. Không
   * có tệp (dán chữ) thì để yên cho trình duyệt.
   */
  protected onPaste(event: ClipboardEvent): void {
    if (this.disabled()) return;
    const files = filesFromClipboard(event.clipboardData);
    if (!files.length) return;
    event.preventDefault();
    event.stopPropagation();
    this.filesDropped.emit(files);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    if (this.disabled()) return;
    const files = Array.from(event.dataTransfer?.files ?? []);
    if (files.length) this.filesDropped.emit(files);
  }
}
