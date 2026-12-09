import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { beforeEach, describe, expect, it } from 'vitest';
import { ProfileStore } from './profile.store';
import { PROFILE_USER, STUDY_PACKAGES } from '../data/profile-data';

describe('ProfileStore', () => {
  let store: ProfileStore;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    store = TestBed.inject(ProfileStore);
  });

  it('khởi đầu bằng dữ liệu mẫu và 4 gói học tập', () => {
    expect(store.user()).toEqual(PROFILE_USER);
    expect(store.packages).toHaveLength(4);
    expect(store.packages).toBe(STUDY_PACKAGES);
  });

  it('updateUser chỉ đổi các trường được truyền', () => {
    store.updateUser({ name: 'Trần Bình', phone: '0987 000 111' });
    expect(store.user()).toEqual({ ...PROFILE_USER, name: 'Trần Bình', phone: '0987 000 111' });
  });

  it('setClass đổi lớp hiện tại', () => {
    store.setClass('Lớp 9');
    expect(store.user().classLabel).toBe('Lớp 9');
  });

  it('setAvatar đặt rồi xoá ảnh đại diện', () => {
    store.setAvatar('data:image/png;base64,AAA');
    expect(store.user().avatarUrl).toBe('data:image/png;base64,AAA');
    store.setAvatar(null);
    expect(store.user().avatarUrl).toBeNull();
  });

  it('sửa trong phiên không làm bẩn hằng dữ liệu mẫu', () => {
    store.updateUser({ name: 'Khác' });
    expect(PROFILE_USER.name).toBe('Nguyễn Minh Anh');
  });
});
