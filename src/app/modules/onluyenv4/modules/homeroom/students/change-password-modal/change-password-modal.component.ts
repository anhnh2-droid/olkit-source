import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { OlButton, OlIcon, OlInput, OlModal } from '@edmicro/olkit';

/** Độ dài tối thiểu của mật khẩu mới. */
export const MIN_PASSWORD_LENGTH = 6;

/**
 * Popup Đổi mật khẩu cho một học sinh — Figma `72:8680`.
 *
 * Kiểm hai điều trước khi cho bấm "Cập nhật mật khẩu": đủ độ dài, và ô nhập
 * lại khớp. Lỗi chỉ hiện SAU khi người dùng đã gõ vào ô đó — hiện đỏ ngay lúc
 * mở popup là trách người dùng khi họ chưa làm gì.
 *
 * Mở lại popup thì xoá chữ cũ (`effect` theo `isOpen`): popup nằm sẵn trong
 * màn, đóng bằng Hủy hay bằng nút X đều phải sạch như nhau.
 */
@Component({
  selector: 'app-change-password-modal',
  standalone: true,
  imports: [OlModal, OlInput, OlButton, OlIcon],
  templateUrl: './change-password-modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangePasswordModalComponent {
  readonly isOpen = model(false);
  readonly studentName = input('');
  readonly changed = output<string>();

  readonly password = signal('');
  readonly confirm = signal('');

  readonly passwordError = computed(() => {
    const value = this.password();
    if (!value) return '';
    return value.length < MIN_PASSWORD_LENGTH
      ? `Mật khẩu cần ít nhất ${MIN_PASSWORD_LENGTH} ký tự.`
      : '';
  });

  readonly confirmError = computed(() => {
    const value = this.confirm();
    if (!value) return '';
    return value !== this.password() ? 'Mật khẩu nhập lại chưa khớp.' : '';
  });

  readonly canSubmit = computed(
    () => this.password().length >= MIN_PASSWORD_LENGTH && this.confirm() === this.password(),
  );

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.password.set('');
        this.confirm.set('');
      }
    });
  }

  submit(): void {
    if (!this.canSubmit()) return;
    this.changed.emit(this.password());
    this.isOpen.set(false);
  }

  cancel(): void {
    this.isOpen.set(false);
  }
}
