import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlIcon } from '../../icon/icon.component';
import { OlIconShape } from '../../icon-shape/icon-shape.component';
import { OlProgress } from '../../progress/progress.component';
import { FILE_KIND_META, OlUploadFile, detectFileKind, formatFileSize } from './file-kind';

/**
 * Ba dạng của một tệp:
 *
 * - `row`  — dòng trong danh sách: icon loại tệp, tên, dung lượng, thanh tiến
 *   trình khi đang tải, nút thử lại khi lỗi. Figma không vẽ dạng này; dựng theo
 *   token để danh sách tải nhiều tệp có chỗ báo tiến trình từng tệp.
 * - `chip` — Figma "Button header + Dropbox (uploaded no limit)": viên bo góc,
 *   nút xem 👁 + tên + ✕.
 * - `card` — Figma "Button header + Dropbox (uploaded max 1 file)": khung viền,
 *   icon + tên ở giữa, ✕ ở góc.
 */
export type FileItemVariant = 'row' | 'chip' | 'card';

@Component({
  selector: 'ol-file-item',
  standalone: true,
  imports: [OlIcon, OlIconShape, OlProgress],
  templateUrl: './file-item.component.html',
  host: { class: 'block min-w-0' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlFileItem {
  readonly file = input.required<OlUploadFile>();
  readonly variant = input<FileItemVariant>('row');
  readonly removable = input<boolean>(true);
  /** Hiện nút xem 👁 — nơi gọi tự mở tệp khi nhận `(preview)`. */
  readonly previewable = input<boolean>(false);
  readonly disabled = input<boolean>(false);

  readonly remove = output<OlUploadFile>();
  readonly preview = output<OlUploadFile>();
  readonly retry = output<OlUploadFile>();

  protected readonly kind = computed(() =>
    detectFileKind(this.file().name, this.file().file?.type),
  );
  protected readonly meta = computed(() => FILE_KIND_META[this.kind()]);
  protected readonly sizeText = computed(() => formatFileSize(this.file().size));
  protected readonly status = computed(() => this.file().status ?? 'idle');
  protected readonly progress = computed(() =>
    Math.max(0, Math.min(100, this.file().progress ?? 0)),
  );

  /** Dòng phụ dưới tên: dung lượng + trạng thái, đọc được cả khi không nhìn màu. */
  protected readonly metaText = computed(() => {
    const size = this.sizeText();
    switch (this.status()) {
      case 'uploading':
        return `${size} · Đang tải ${this.progress()}%`;
      case 'success':
        return `${size} · Đã tải lên`;
      case 'error':
        return this.file().error || 'Tải lên thất bại';
      case 'idle':
      default:
        return `${size} · ${this.meta().label}`;
    }
  });

  protected readonly metaClass = computed(() =>
    this.status() === 'error' ? 'text-xs text-fg-danger' : 'text-xs text-body-subtle',
  );

  protected readonly rowClass = computed(() =>
    [
      'flex items-center gap-3 rounded-md border bg-neutral-primary p-3',
      this.status() === 'error' ? 'border-danger-subtle' : 'border-default',
      this.disabled() ? 'opacity-60' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** Nút hành động nhỏ — cùng hình với nút đóng của drawer/modal. */
  protected readonly actionClass =
    'inline-flex size-8 shrink-0 items-center justify-center rounded-md text-body-subtle transition-colors hover:bg-neutral-tertiary hover:text-heading focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-subtle disabled:pointer-events-none disabled:opacity-50';
}
