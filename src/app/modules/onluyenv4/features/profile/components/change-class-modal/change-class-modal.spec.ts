import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { ChangeClassModal } from './change-class-modal';
import { ProfileStore } from '../../../../core/services/profile.store';
import { NotifyService } from '../../../../core/services/notify.service';
import { PROFILE_USER } from '../../../../shared/models/profile-data';

describe('ChangeClassModal', () => {
  let fixture: ComponentFixture<ChangeClassModal>;
  let modal: ChangeClassModal;
  const notify = { success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() };

  const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]');
  const dialogButton = (text: string) =>
    [...(dialog()?.querySelectorAll('button') ?? [])].find(
      (b) => b.textContent?.trim() === text,
    ) as HTMLButtonElement | undefined;
  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    notify.success.mockReset();
    TestBed.configureTestingModule({
      imports: [ChangeClassModal],
      providers: [
        provideZonelessChangeDetection(),
        { provide: NotifyService, useValue: notify },
      ],
    });
    TestBed.inject(ProfileStore).updateUser({ ...PROFILE_USER, avatarUrl: null });
    fixture = TestBed.createComponent(ChangeClassModal);
    modal = fixture.componentInstance;
    modal.isOpen.set(true);
    await render();
  });

  afterEach(() => document.querySelector('.ol-overlay-container')?.remove());

  it('đối chứng dương: đủ 17 lựa chọn, Lớp 12 đang chọn, nút xác nhận đang tắt', () => {
    expect(dialog()?.textContent).toContain('Học Lớp');
    expect(dialog()?.textContent).toContain('Lớp 1');
    expect(dialog()?.textContent).toContain('Mầm non 5 tuổi');
    expect(modal.selected()).toBe('Lớp 12');
    expect(dialogButton('Lớp 12')?.getAttribute('aria-pressed')).toBe('true');
    expect(dialogButton('Đổi lớp học')?.disabled).toBe(true);
  });

  it('chọn lớp khác: nút xác nhận bật; xác nhận thì đổi pill lớp + đóng', async () => {
    dialogButton('Lớp 11')?.click();
    await render();
    expect(dialogButton('Đổi lớp học')?.disabled).toBe(false);

    dialogButton('Đổi lớp học')?.click();
    await render();
    expect(TestBed.inject(ProfileStore).user().classLabel).toBe('Lớp 11');
    expect(notify.success).toHaveBeenCalledWith('Đã đổi lớp học.');
    expect(modal.isOpen()).toBe(false);
  });

  it('chọn lại đúng lớp hiện tại: nút xác nhận tắt lại', async () => {
    dialogButton('Lớp 11')?.click();
    await render();
    dialogButton('Lớp 12')?.click();
    await render();
    expect(dialogButton('Đổi lớp học')?.disabled).toBe(true);
  });
});
