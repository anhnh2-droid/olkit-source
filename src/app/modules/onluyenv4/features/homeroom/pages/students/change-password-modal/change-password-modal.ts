import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlInput } from '@edmicro/olkit/input';
import { OlModal, OlModalHeader } from '@edmicro/olkit/modal';
import { OlIcon } from '@edmicro/olkit-icons';
import { NotifyService } from '../../../../../core/services/notify.service';
import type { HomeroomStudent } from '../../../../../shared/models/homeroom.types';
import { generatePassword, passwordMessage } from '../../../../../shared/utils/password';

/**
 * Popup Đổi mật khẩu cho một học sinh — Figma `72:8680`, sửa theo người dùng
 * 2026-10-05.
 *
 * ## Mật khẩu ĐỀ XUẤT, không nhập tay
 *
 * Mở popup là có sẵn một mật khẩu sinh tự động (`generatePassword`: 8 ký tự,
 * đủ hoa/thường/số, bỏ ký tự dễ nhầm). Không có ô nhập + ô nhập lại: giáo viên
 * không phải nghĩ mật khẩu, cũng không gõ sai hai lần. Không ưng thì bấm "Tạo
 * mật khẩu khác".
 *
 * ## Gửi qua Zalo
 *
 * "Sao chép gửi Zalo" chép một tin nhắn đủ tên, tài khoản, mật khẩu — giáo
 * viên dán vào Zalo của học sinh / nhóm phụ huynh. Zalo không có đường dẫn
 * chia sẻ CHỮ cho web, nên chép vào bộ nhớ tạm là cách chắc chắn chạy.
 *
 * Mở lại popup thì sinh mật khẩu mới (`effect` theo `isOpen`).
 */
@Component({
  selector: 'app-change-password-modal',
  standalone: true,
  imports: [OlModal, OlInput, OlButton, OlIcon],
  templateUrl: './change-password-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangePasswordModal {
  private readonly notify = inject(NotifyService);

  readonly isOpen = model(false);
  readonly student = input<HomeroomStudent | null>(null);
  /** Phát mật khẩu mới khi bấm "Cập nhật mật khẩu". */
  readonly changed = output<string>();

  readonly password = signal(generatePassword());

  readonly description = computed(() => {
    const s = this.student();
    return s ? `Học sinh ${s.name} · ${s.account}` : '';
  });

  constructor() {
    effect(() => {
      if (this.isOpen()) this.password.set(generatePassword());
    });
  }

  regenerate(): void {
    this.password.set(generatePassword());
  }

  copyPassword(): Promise<void> {
    return this.copy(this.password(), 'Đã sao chép mật khẩu mới.');
  }

  copyZaloMessage(): Promise<void> {
    const s = this.student();
    if (!s) return Promise.resolve();
    return this.copy(
      passwordMessage(s, this.password()),
      'Đã sao chép tin nhắn — mở Zalo và dán để gửi học sinh / phụ huynh.',
    );
  }

  submit(): void {
    this.changed.emit(this.password());
    this.isOpen.set(false);
  }

  cancel(): void {
    this.isOpen.set(false);
  }

  private async copy(text: string, done: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.notify.success(done);
    } catch {
      this.notify.error('Không sao chép được. Hãy chọn và sao chép bằng tay.');
    }
  }
}
