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

/** Popup Đổi mật khẩu của menu tài khoản — luật kiểm ở `shared/utils/password.spec.ts`. */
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

  it('đối chứng dương: tiêu đề + 3 ô mật khẩu ẩn ký tự, chưa đỏ khi chưa gửi', () => {
    expect(el().querySelector('[role="dialog"]')!.getAttribute('aria-label')).toBe('Đổi mật khẩu');
    expect(inputs()).toHaveLength(3);
    expect(inputs().every((i) => i.type === 'password')).toBe(true);
    expect(modal().errors()).toEqual({});
  });

  it('gửi khi trống: báo lỗi cả ba ô, KHÔNG đóng, không báo thành công', async () => {
    button('Đổi mật khẩu').click();
    await render();
    expect(Object.keys(modal().errors()).sort()).toEqual(['confirm', 'current', 'next']);
    expect(host.open()).toBe(true);
    expect(notify.success).not.toHaveBeenCalled();
  });

  it('hợp lệ: báo thành công và đóng; mở lại thì xoá trắng', async () => {
    modal().current.set('cu123456');
    modal().next.set('moi12345');
    modal().confirm.set('moi12345');
    button('Đổi mật khẩu').click();
    await render();
    expect(notify.success).toHaveBeenCalledTimes(1);
    expect(host.open()).toBe(false);

    host.open.set(true);
    await render();
    expect(modal().next()).toBe('');
    expect(modal().submitted()).toBe(false);
  });

  it('"Hiện mật khẩu" đổi cả ba ô sang chữ thường', async () => {
    modal().showPassword.set(true);
    await render();
    expect(inputs().every((i) => i.type === 'text')).toBe(true);
  });
});
