import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { ProfileDetailModal } from './profile-detail-modal';
import { ProfileStore } from '../../../../core/services/profile.store';
import { NotifyService } from '../../../../core/services/notify.service';
import { PROFILE_USER } from '../../../../shared/models/profile-data';

describe('ProfileDetailModal', () => {
  let fixture: ComponentFixture<ProfileDetailModal>;
  let modal: ProfileDetailModal;
  const notify = { success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() };

  const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]');
  const inputs = () =>
    [...(dialog()?.querySelectorAll<HTMLInputElement>('input:not([type="file"])') ?? [])];
  const button = (text: string) =>
    [...(dialog()?.querySelectorAll('button') ?? [])].find((b) => b.textContent?.trim() === text) as
      | HTMLButtonElement
      | undefined;
  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    notify.success.mockReset();
    notify.error.mockReset();
    TestBed.configureTestingModule({
      imports: [ProfileDetailModal],
      providers: [
        provideZonelessChangeDetection(),
        { provide: NotifyService, useValue: notify },
      ],
    });
    TestBed.inject(ProfileStore).updateUser({ ...PROFILE_USER, avatarUrl: null });
    fixture = TestBed.createComponent(ProfileDetailModal);
    modal = fixture.componentInstance;
    modal.isOpen.set(true);
    await render();
  });

  afterEach(() => document.querySelector('.ol-overlay-container')?.remove());

  it('đối chứng dương: pop-up mở, form nạp đúng dữ liệu mẫu, nút Lưu đang tắt', () => {
    expect(dialog()?.querySelector('h2')?.textContent?.trim()).toBe('Hồ sơ chi tiết');
    expect(inputs().map((i) => i.value)).toEqual(['Nguyễn Minh Anh', '0912 345 678', '15/03/2008']);
    expect(button('Lưu thay đổi')?.disabled).toBe(true);
  });

  it('sửa tên: nút Lưu bật; bấm Lưu thì store đổi + báo thành công + pop-up đóng', async () => {
    modal.name.set('Nguyễn Minh An');
    await render();
    expect(button('Lưu thay đổi')?.disabled).toBe(false);

    button('Lưu thay đổi')?.click();
    await render();
    expect(TestBed.inject(ProfileStore).user().name).toBe('Nguyễn Minh An');
    expect(notify.success).toHaveBeenCalledTimes(1);
    expect(modal.isOpen()).toBe(false);
  });

  it('xoá trắng tên rồi Lưu: báo lỗi, không lưu, pop-up vẫn mở', async () => {
    modal.name.set('   ');
    await render();
    button('Lưu thay đổi')?.click();
    await render();
    expect(modal.nameError()).toBe('Nhập tên hiển thị.');
    expect(TestBed.inject(ProfileStore).user().name).toBe('Nguyễn Minh Anh');
    expect(notify.success).not.toHaveBeenCalled();
    expect(modal.isOpen()).toBe(true);
  });

  it('đóng khi chưa lưu thì hủy thay đổi: sửa tên, đóng, mở lại thì tên về như cũ', async () => {
    modal.name.set('Nguyễn Minh An');
    await render();
    modal.isOpen.set(false);
    await render();
    modal.isOpen.set(true);
    await render();
    expect(inputs().map((i) => i.value)[0]).toBe('Nguyễn Minh Anh');
    expect(TestBed.inject(ProfileStore).user().name).toBe('Nguyễn Minh Anh');
  });

  it('bấm "Hủy": đóng pop-up, không lưu', async () => {
    modal.name.set('Nguyễn Minh An');
    await render();
    button('Hủy')?.click();
    await render();
    expect(modal.isOpen()).toBe(false);
    expect(TestBed.inject(ProfileStore).user().name).toBe('Nguyễn Minh Anh');
    expect(notify.success).not.toHaveBeenCalled();
  });
});
