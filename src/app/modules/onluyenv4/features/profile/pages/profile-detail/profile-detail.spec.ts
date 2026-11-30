import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { ProfileDetail } from './profile-detail';
import { ProfileStore } from '../../../../core/services/profile.store';
import { NotifyService } from '../../../../core/services/notify.service';
import { PROFILE_USER } from '../../../../shared/models/profile-data';

describe('ProfileDetail', () => {
  let fixture: ComponentFixture<ProfileDetail>;
  let detail: ProfileDetail;
  const notify = { success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() };

  const el = () => fixture.nativeElement as HTMLElement;
  const inputs = () => [...el().querySelectorAll<HTMLInputElement>('input:not([type="file"])')];
  const button = (text: string) =>
    [...el().querySelectorAll('button')].find((b) => b.textContent?.trim() === text) as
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
      imports: [ProfileDetail],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: NotifyService, useValue: notify },
      ],
    });
    TestBed.inject(ProfileStore).updateUser({ ...PROFILE_USER, avatarUrl: null });
    fixture = TestBed.createComponent(ProfileDetail);
    detail = fixture.componentInstance;
    await render();
  });

  it('đối chứng dương: form nạp đúng dữ liệu mẫu, nút Lưu đang tắt', () => {
    expect(el().querySelector('h1')?.textContent?.trim()).toBe('Hồ sơ chi tiết');
    expect(inputs().map((i) => i.value)).toEqual(['Nguyễn Minh Anh', '0912 345 678', '15/03/2008']);
    expect(button('Lưu thay đổi')?.disabled).toBe(true);
  });

  it('sửa tên: nút Lưu bật; bấm Lưu thì store đổi + báo thành công + nút Lưu tắt lại', async () => {
    detail.name.set('Nguyễn Minh An');
    await render();
    expect(button('Lưu thay đổi')?.disabled).toBe(false);

    button('Lưu thay đổi')?.click();
    await render();
    expect(TestBed.inject(ProfileStore).user().name).toBe('Nguyễn Minh An');
    expect(notify.success).toHaveBeenCalledTimes(1);
    expect(button('Lưu thay đổi')?.disabled).toBe(true);
  });

  it('xoá trắng tên rồi Lưu: báo lỗi, không lưu', async () => {
    detail.name.set('   ');
    await render();
    button('Lưu thay đổi')?.click();
    await render();
    expect(detail.nameError()).toBe('Nhập tên hiển thị.');
    expect(TestBed.inject(ProfileStore).user().name).toBe('Nguyễn Minh Anh');
    expect(notify.success).not.toHaveBeenCalled();
  });
});
