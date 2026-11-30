import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { OlButton } from '@edmicro/olkit/button';
import { OlInput } from '@edmicro/olkit/input';
import { ProfileStore } from '../../../../core/services/profile.store';
import { NotifyService } from '../../../../core/services/notify.service';
import {
  MAX_AVATAR_BYTES,
  profileInitials,
} from '../../../../shared/models/profile-data';

/**
 * Màn "Hồ sơ chi tiết" — `/onluyenv4/profile/detail`. Figma node 840-10173;
 * tài liệu `docs/pages/profile.md`.
 *
 * Form 2 cột: trái là Tên hiển thị / Số điện thoại / Ngày sinh; phải là ảnh
 * đại diện + nút "Thay đổi ảnh đại diện" + nút "Lưu thay đổi". Nút Lưu
 * disabled khi chưa sửa gì (so với dữ liệu trong `ProfileStore`).
 *
 * Upload ảnh dùng input file thật: chỉ nhận ảnh ≤1MB, xem trước ngay bằng
 * data URL. Lưu chỉ đổi state local trong `ProfileStore` — chưa có API.
 */
@Component({
  selector: 'app-profile-detail',
  standalone: true,
  imports: [RouterLink, OlButton, OlInput],
  templateUrl: './profile-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileDetail {
  private readonly store = inject(ProfileStore);
  private readonly notify = inject(NotifyService);

  readonly name = signal('');
  readonly phone = signal('');
  readonly birthdate = signal('');
  readonly avatarPreview = signal<string | null>(null);
  readonly nameError = signal('');

  private readonly avatarFile =
    viewChild<ElementRef<HTMLInputElement>>('avatarFile');

  constructor() {
    const user = this.store.user();
    this.name.set(user.name);
    this.phone.set(user.phone);
    this.birthdate.set(user.birthdate);
    this.avatarPreview.set(user.avatarUrl);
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
  }
}
