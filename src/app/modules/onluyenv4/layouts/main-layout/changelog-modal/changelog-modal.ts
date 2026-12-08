import { ChangeDetectionStrategy, Component, effect, model, signal } from '@angular/core';
import { OlAccordion, OlAccordionItem } from '@edmicro/olkit/accordion';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlModal, OlModalHeader } from '@edmicro/olkit/modal';
import { loadReleases } from '../../../core/data/changelog-data';
import { APP_VERSION } from '../../../shared/models/app-version';
import {
  CHANGE_TYPE_LABELS,
  type ChangeType,
  type Release,
} from '../../../shared/models/changelog.types';

/**
 * Popup "Có gì mới" — nhật ký thay đổi app (`core/data/changelog.json`), mở
 * từ menu tài khoản. Mỗi phiên bản một mục gập; mỗi thay đổi ghi loại, nội
 * dung, commit và các file đã sửa.
 *
 * JSON nạp LƯỜI lần đầu mở popup (`loadReleases`), giữ lại cho các lần sau.
 */
@Component({
  selector: 'app-changelog-modal',
  standalone: true,
  imports: [OlModal, OlAccordion, OlAccordionItem, OlBadge],
  templateUrl: './changelog-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangelogModal {
  readonly isOpen = model(false);
  readonly version = APP_VERSION;
  readonly typeLabels = CHANGE_TYPE_LABELS;
  readonly releases = signal<Release[] | null>(null);

  readonly typeColors: Record<ChangeType, 'success' | 'brand' | 'warning'> = {
    added: 'success',
    changed: 'brand',
    fixed: 'warning',
  };

  constructor() {
    effect(() => {
      if (this.isOpen() && !this.releases()) {
        void loadReleases().then((r) => this.releases.set(r));
      }
    });
  }

  /** `2026-10-06` → `06/10/2026`. */
  formatDate(iso: string): string {
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }

  /** Tiêu đề mục gập của một phiên bản. */
  releaseTitle(r: Release): string {
    return `v${r.version} · ${this.formatDate(r.date)} · olkit ${r.olkit}`;
  }
}
