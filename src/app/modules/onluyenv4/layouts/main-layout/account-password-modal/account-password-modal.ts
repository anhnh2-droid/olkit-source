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
import { OlInput } from '@edmicro/olkit/input';
import { OlModal, OlModalHeader } from '@edmicro/olkit/modal';
import { OlIcon } from '@edmicro/olkit-icons';
import { NotifyService } from '../../../core/services/notify.service';
import type { PasswordChangeInput } from '../../../shared/models/account.types';
import { MIN_PASSWORD_LENGTH, checkPasswordChange } from '../../../shared/utils/password';

/**
 * Popup "Đổi mật khẩu" của menu tài khoản — người dùng TỰ đổi mật khẩu của
 * mình (khác popup giáo viên đặt lại mật khẩu cho học sinh ở Lớp chủ nhiệm).
 * Mở từ menu tài khoản và từ hàng "Đổi mật khẩu" trên trang Hồ sơ cá nhân.
 *
 * Giao diện theo Figma node 840-10173 (ảnh `Lớp phần nền-1.png`): icon khoá
 * trên cùng, 3 ô có placeholder + nút mắt hiện/ẩn riêng từng ô, hint
 * "Mật khẩu mới phải lớn hơn 6 ký tự", nút "Hủy" + "Lưu thay đổi".
 *
 * Ba ô: hiện tại · mới · nhập lại. Lỗi chỉ hiện SAU lần bấm "Lưu thay đổi"
 * đầu tiên — không đỏ cả form khi người dùng chưa kịp gõ. Mở lại popup thì
 * xoá trắng. Nút Lưu tắt khi cả ba ô còn trống.
 *
 * Chưa có API: hợp lệ thì báo thành công (bản mẫu) và đóng.
 */
@Component({
  selector: 'app-account-password-modal',
  standalone: true,
  imports: [OlModal, OlInput, OlButton, OlIcon],
  templateUrl: './account-password-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountPasswordModal {
  private readonly notify = inject(NotifyService);

  readonly isOpen = model(false);

  readonly current = signal('');
  readonly next = signal('');
  readonly confirm = signal('');
  /** Hiện/ẩn mật khẩu riêng từng ô (nút mắt trong ô). */
  readonly showCurrent = signal(false);
  readonly showNext = signal(false);
  readonly showConfirm = signal(false);
  /** Đã bấm gửi ít nhất một lần — từ đó mới hiện lỗi. */
  readonly submitted = signal(false);

  readonly currentType = computed(() => (this.showCurrent() ? 'text' : 'password'));
  readonly nextType = computed(() => (this.showNext() ? 'text' : 'password'));
  readonly confirmType = computed(() => (this.showConfirm() ? 'text' : 'password'));
  /** Hint dưới ô mật khẩu mới — câu chữ theo Figma. */
  readonly hint = `Mật khẩu mới phải lớn hơn ${MIN_PASSWORD_LENGTH} ký tự`;

  /** Nút "Lưu thay đổi" chỉ bật khi đã nhập đủ cả ba ô. */
  readonly canSubmit = computed(
    () => this.current() !== '' && this.next() !== '' && this.confirm() !== '',
  );

  private readonly value = computed<PasswordChangeInput>(() => ({
    current: this.current(),
    next: this.next(),
    confirm: this.confirm(),
  }));
  readonly errors = computed(() => (this.submitted() ? checkPasswordChange(this.value()) : {}));

  constructor() {
    effect(() => {
      if (this.isOpen()) this.reset();
    });
  }

  submit(): void {
    if (!this.canSubmit()) return;
    this.submitted.set(true);
    if (Object.keys(checkPasswordChange(this.value())).length > 0) return;
    this.notify.success('Đã đổi mật khẩu (bản mẫu — chưa nối API).');
    this.isOpen.set(false);
  }

  cancel(): void {
    this.isOpen.set(false);
  }

  private reset(): void {
    this.current.set('');
    this.next.set('');
    this.confirm.set('');
    this.showCurrent.set(false);
    this.showNext.set(false);
    this.showConfirm.set(false);
    this.submitted.set(false);
  }
}
