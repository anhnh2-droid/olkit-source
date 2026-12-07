import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlModal } from '@edmicro/olkit/modal';
import type { StudyPackage } from '../../../../shared/models/profile.types';

/**
 * Modal "Thông tin chi tiết gói" — mở khi bấm một thẻ gói trên trang Hồ sơ.
 * Figma node 840-10173 (ảnh `Lớp phần nền.png`).
 *
 * Bảng 2 cột: Tên gói / Mô tả / Dạng gói. "Dạng gói" Figma để trống nên
 * hiển thị "—" khi chưa có dữ liệu.
 */
@Component({
  selector: 'app-package-detail-modal',
  standalone: true,
  imports: [OlModal, OlButton],
  templateUrl: './package-detail-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PackageDetailModal {
  readonly isOpen = model(false);

  /** Gói đang xem — `null` thì modal không vẽ nội dung. */
  readonly pkg = input<StudyPackage | null>(null);

  close(): void {
    this.isOpen.set(false);
  }
}
