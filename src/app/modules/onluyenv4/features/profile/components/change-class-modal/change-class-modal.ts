import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  model,
  signal,
} from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlModal } from '@edmicro/olkit/modal';
import { ProfileStore } from '../../../../core/services/profile.store';
import { NotifyService } from '../../../../core/services/notify.service';
import { CLASS_OPTIONS } from '../../../../shared/models/profile.types';
import { profileInitials } from '../../../../shared/utils/profile-format';

/**
 * Pop-up "Đổi lớp học" — mở từ nút "Đổi lớp học" trên banner trang Hồ sơ.
 * Figma node 840-10173 (ảnh `Popup Đổi lớp học.png`).
 *
 * Lưới 3 cột: Lớp 1–12 rồi Mầm non 1–5 tuổi; lớp hiện tại chọn sẵn.
 * Nút "Đổi lớp học" disabled cho tới khi chọn lớp KHÁC lớp hiện tại;
 * xác nhận thì đổi pill lớp trên banner và đóng pop-up.
 */
@Component({
  selector: 'app-change-class-modal',
  standalone: true,
  imports: [OlModal, OlButton],
  templateUrl: './change-class-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangeClassModal {
  private readonly store = inject(ProfileStore);
  private readonly notify = inject(NotifyService);

  readonly isOpen = model(false);

  readonly user = this.store.user;
  readonly initials = computed(() => profileInitials(this.user().name));
  readonly options = CLASS_OPTIONS;
  readonly selected = signal('');

  /** Lớp hiện tại — cũng là lựa chọn mặc định mỗi lần mở pop-up. */
  readonly current = computed(() => this.user().classLabel);

  /** Chỉ cho xác nhận khi đã chọn một lớp KHÁC lớp hiện tại. */
  readonly canConfirm = computed(
    () => this.selected() !== '' && this.selected() !== this.current(),
  );

  constructor() {
    effect(() => {
      if (this.isOpen()) this.selected.set(this.current());
    });
  }

  choose(label: string): void {
    this.selected.set(label);
  }

  confirm(): void {
    if (!this.canConfirm()) return;
    this.store.setClass(this.selected());
    this.notify.success('Đã đổi lớp học.');
    this.isOpen.set(false);
  }

  close(): void {
    this.isOpen.set(false);
  }
}
