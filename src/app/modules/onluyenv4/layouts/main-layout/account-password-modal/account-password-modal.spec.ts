import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NotifyService } from '../../../core/services/notify.service';
import { AccountPasswordModal } from './account-password-modal';

@Component({
  standalone: true,
  imports: [AccountPasswordModal],
  template: `<app-account-password-modal [(isOpen)]="open" />`,
})
class Host {
  readonly open = signal(false);
}

/**
 * Popup Đổi mật khẩu của menu tài khoản — luật kiểm ở `shared/utils/password.spec.ts`.
 * Giao diện theo Figma node 840-10173: icon khoá, placeholder, hint "lớn hơn
 * 6 ký tự", nút mắt riêng từng ô, nút "Hủy" + "Lưu thay đổi".
 */
describe('AccountPasswordModal', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const notify = { success: vi.fn(), error: vi.fn(), info: vi.fn() };

  const el = () => fixture.nativeElement as HTMLElement;
  const modal = () => fixture.debugElement.children[0].componentInstance as AccountPasswordModal;
  const inputs = () => [
    ...el().querySelectorAll<HTMLInputElement>('[role="dialog"] input:not([type="checkbox"])'),
  ];
  const button = (text: string) =>
    [...el().querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === text,
    ) as HTMLButtonElement;
  const eyeButton = (label: string) =>
    [...el().querySelectorAll('button')].find(
      (b) => b.getAttribute('aria-label') === label,
    ) as HTMLButtonElement;
  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    notify.success.mockReset();
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideZonelessChangeDetection(), { provide: NotifyService, useValue: notify }],
    });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    host.open.set(true);
    await render();
  });

  afterEach(() => document.querySelector('.ol-overlay-container')?.remove());

  it('đối chứng dương: 3 ô mật khẩu ẩn ký tự + placeholder + hint, nút Lưu đang tắt', () => {
    expect(inputs()).toHaveLength(3);
    expect(inputs().every((i) => i.type === 'password')).toBe(true);
    expect(inputs().map((i) => i.placeholder)).toEqual([
      'Nhập mật khẩu hiện tại',
      'Nhập mật khẩu mới',
      'Nhập lại mật khẩu mới',
    ]);
    expect(el().textContent).toContain('Mật khẩu mới phải lớn hơn 6 ký tự');
    expect(button('Lưu thay đổi').disabled).toBe(true);
    expect(modal().errors()).toEqual({});
  });

  it('chưa nhập gì: nút Lưu tắt nên không gửi được', async () => {
    expect(button('Lưu thay đổi').disabled).toBe(true);
    expect(notify.success).not.toHaveBeenCalled();
    expect(host.open()).toBe(true);
  });

  it('nhập đủ 3 ô nhưng mật khẩu mới quá ngắn: báo lỗi, KHÔNG đóng, không báo thành công', async () => {
    modal().current.set('cu123456');
    modal().next.set('moi');
    modal().confirm.set('moi');
    await render();
    button('Lưu thay đổi').click();
    await render();
    expect(modal().errors().next).toBeTruthy();
    expect(host.open()).toBe(true);
    expect(notify.success).not.toHaveBeenCalled();
  });

  it('hợp lệ: báo thành công và đóng; mở lại thì xoá trắng', async () => {
    modal().current.set('cu123456');
    modal().next.set('moi12345');
    modal().confirm.set('moi12345');
    await render();
    button('Lưu thay đổi').click();
    await render();
    expect(notify.success).toHaveBeenCalledTimes(1);
    expect(host.open()).toBe(false);

    host.open.set(true);
    await render();
    expect(modal().next()).toBe('');
    expect(modal().submitted()).toBe(false);
  });

  it('nút mắt đổi riêng từng ô sang chữ thường', async () => {
    eyeButton('Hiện mật khẩu mới').click();
    await render();
    expect(inputs()[1].type).toBe('text');
    expect(inputs()[0].type).toBe('password');
    expect(inputs()[2].type).toBe('password');
  });
});
