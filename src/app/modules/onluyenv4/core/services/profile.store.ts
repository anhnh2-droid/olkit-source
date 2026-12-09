import { Injectable, signal } from '@angular/core';
import { PROFILE_USER, STUDY_PACKAGES } from '../data/profile-data';
import type { ProfileUser, StudyPackage } from '../../shared/models/profile.types';

/**
 * Trạng thái trang Hồ sơ cá nhân — CHỈ GIỮ TRONG BỘ NHỚ (chưa có API).
 *
 * Màn chính và màn chi tiết cùng đọc/ghi qua store này nên đổi tên, đổi lớp
 * hay đổi ảnh ở màn chi tiết thì banner màn chính cập nhật ngay. Tải lại
 * trang thì về lại dữ liệu mẫu Figma (`PROFILE_USER`).
 */
@Injectable({ providedIn: 'root' })
export class ProfileStore {
  readonly user = signal<ProfileUser>({ ...PROFILE_USER });

  /** Các gói học tập — tĩnh, theo đúng Figma. */
  readonly packages: readonly StudyPackage[] = STUDY_PACKAGES;

  /** Lưu các trường đã sửa ở màn chi tiết (tên, SĐT, ngày sinh, ảnh). */
  updateUser(patch: Partial<ProfileUser>): void {
    this.user.update((current) => ({ ...current, ...patch }));
  }

  /** Đổi lớp hiện tại (từ pop-up "Đổi lớp học"). */
  setClass(classLabel: string): void {
    this.user.update((current) => ({ ...current, classLabel }));
  }

  /** Đổi ảnh đại diện (data URL) — `null` = về ô chữ cái. */
  setAvatar(avatarUrl: string | null): void {
    this.user.update((current) => ({ ...current, avatarUrl }));
  }
}
