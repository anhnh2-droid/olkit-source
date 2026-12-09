import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlIcon, OlIconShape, provideOlIcons } from '@edmicro/olkit-icons';
import { OlProgress } from '@edmicro/olkit/progress';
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
  providers: [
    provideOlIcons({
      close:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 6L6 18M6 6l12 12"/></svg>',
      'solar:eye-linear':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 5C7 5 2.73 8.11 1 12.5c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5M12 15c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3"/></svg>',
      'solar:refresh-linear':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 12a8 8 0 0 1 15.5-1m0 10a8 8 0 0 1-15.5 1M9 21h6M9 3h6"/></svg>',
      'solar:trash-linear':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 6h-16m2-2h12a1 1 0 0 1 1 1v14a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2v-14a1 1 0 0 1 1-1M9 11v6M15 11v6"/></svg>',
      'check-circle':
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5"/><path d="M8.5 12.5L10.5 14.5L15.5 9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      'danger-circle':
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5"/><path d="M12 7V13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="16" r="1" fill="currentColor"/></svg>',
    }),
  ],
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
