import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  model,
  signal,
} from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlCheckbox } from '@edmicro/olkit/checkbox'
import { OlInput } from '@edmicro/olkit/input'
import { OlModal, OlModalHeader } from '@edmicro/olkit/modal';
import { NotifyService } from '../../../core/services/notify.service';
import type { PasswordChangeInput } from '../../../shared/models/account.types';
import { MIN_PASSWORD_LENGTH, checkPasswordChange } from '../../../shared/utils/password';

/**
 * Popup "Đổi mật khẩu" của menu tài khoản — người dùng TỰ đổi mật khẩu của
 * mình (khác popup giáo viên đặt lại mật khẩu cho học sinh ở Lớp chủ nhiệm).
 *
 * Ba ô: hiện tại · mới · nhập lại. Lỗi chỉ hiện SAU lần bấm "Đổi mật khẩu"
 * đầu tiên — không đỏ cả form khi người dùng chưa kịp gõ. Mở lại popup thì
 * xoá trắng.
 *
 * Chưa có API: hợp lệ thì báo thành công (bản mẫu) và đóng.
 */
@Component({
  selector: 'app-account-password-modal',
  standalone: true,
  imports: [OlModal, OlInput, OlButton, OlCheckbox],
  templateUrl: './account-password-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountPasswordModal {
  private readonly notify = inject(NotifyService);

  readonly isOpen = model(false);

  readonly current = signal('');
  readonly next = signal('');
  readonly confirm = signal('');
  readonly showPassword = signal(false);
  /** Đã bấm gửi ít nhất một lần — từ đó mới hiện lỗi. */
  readonly submitted = signal(false);

  readonly inputType = computed(() => (this.showPassword() ? 'text' : 'password'));
  readonly hint = `Ít nhất ${MIN_PASSWORD_LENGTH} ký tự, có cả chữ và số.`;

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
    this.showPassword.set(false);
    this.submitted.set(false);
  }
}
