import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlInput } from '@edmicro/olkit/input';
import { OlModal } from '@edmicro/olkit/modal';
import { ProfileStore } from '../../../../core/services/profile.store';
import { NotifyService } from '../../../../core/services/notify.service';
import { MAX_AVATAR_BYTES } from '../../../../shared/models/profile.types';
import { profileInitials } from '../../../../shared/utils/profile-format';

/**
 * Pop-up "Hồ sơ chi tiết" — mở khi bấm avatar trên trang Hồ sơ.
 * Figma node 840-10173; tài liệu `docs/pages/profile.md`.
 *
 * Trước đây là trang riêng `/onluyenv4/profile/detail` — chuyển thành
 * `ol-modal size="base"` 2026-11-30 (user: "màn chỉnh sửa chi tiết,
 * chuyển thành pop-up"), route con đã xóa.
 *
 * Form 2 cột từ `sm` (640px), 1 cột ở màn hẹp: trái là Tên hiển thị /
 * Số điện thoại / Ngày sinh; phải là ảnh đại diện + nút "Thay đổi ảnh
 * đại diện". Nút "Lưu thay đổi" nằm ở footer slot (không đặt trong body —
 * `ol-modal` không có nội dung footer sẽ tự thêm một nút "Đóng" mặc định),
 * disabled khi chưa sửa gì (so với dữ liệu trong `ProfileStore`).
 *
 * Mở pop-up thì nạp lại form từ store; đóng khi chưa lưu thì hủy thay đổi
 * (lần mở sau nạp lại từ đầu). Lưu xong thì đóng pop-up (theo mẫu modal
 * đổi mật khẩu) + toast.
 *
 * Upload ảnh dùng input file thật: chỉ nhận ảnh ≤1MB, xem trước ngay bằng
 * data URL. Lưu chỉ đổi state local trong `ProfileStore` — chưa có API.
 */
@Component({
  selector: 'app-profile-detail-modal',
  standalone: true,
  imports: [OlModal, OlButton, OlInput],
  templateUrl: './profile-detail-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileDetailModal {
  private readonly store = inject(ProfileStore);
  private readonly notify = inject(NotifyService);

  readonly isOpen = model(false);

  readonly name = signal('');
  readonly phone = signal('');
  readonly birthdate = signal('');
  readonly avatarPreview = signal<string | null>(null);
  readonly nameError = signal('');

  private readonly avatarFile = viewChild<ElementRef<HTMLInputElement>>('avatarFile');

  constructor() {
    this.reset();
    // Nạp lại form mỗi lần MỞ pop-up (đóng khi chưa lưu = hủy thay đổi).
    // Đọc store qua `untracked` để effect chỉ chạy theo `isOpen()` — nếu
    // không, lần Lưu (đổi store) cũng kích hoạt effect và nạp lại form
    // giữa chừng.
    effect(() => {
      if (this.isOpen()) untracked(() => this.reset());
    });
  }

  readonly initials = computed(() => profileInitials(this.name() || this.store.user().name));

  /** Có thay đổi so với dữ liệu đã lưu thì mới cho bấm "Lưu thay đổi". */
  readonly dirty = computed(() => {
    const saved = this.store.user();
    return (
      this.name() !== saved.name ||
      this.phone() !== saved.phone ||
      this.birthdate() !== saved.birthdate ||
      this.avatarPreview() !== saved.avatarUrl
    );
  });

  close(): void {
    this.isOpen.set(false);
  }

  cancel(): void {
    this.isOpen.set(false);
  }

  pickAvatar(): void {
    this.avatarFile()?.nativeElement.click();
  }

  onAvatarFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.notify.error('Chỉ nhận file ảnh.');
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      this.notify.error('Ảnh tối đa 1MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => this.avatarPreview.set(String(reader.result));
    reader.readAsDataURL(file);
  }

  save(): void {
    if (!this.name().trim()) {
      this.nameError.set('Nhập tên hiển thị.');
      return;
    }
    this.nameError.set('');
    this.store.updateUser({
      name: this.name().trim(),
      phone: this.phone().trim(),
      birthdate: this.birthdate().trim(),
      avatarUrl: this.avatarPreview(),
    });
    this.notify.success('Đã lưu thay đổi (bản mẫu — chưa nối API).');
    this.isOpen.set(false);
  }

  private reset(): void {
    const user = this.store.user();
    this.name.set(user.name);
    this.phone.set(user.phone);
    this.birthdate.set(user.birthdate);
    this.avatarPreview.set(user.avatarUrl);
    this.nameError.set('');
  }
}
