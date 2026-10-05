import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NotifyService } from '../../../../../core/services/notify.service';
import type { HomeroomStudent } from '../../../../../shared/models/homeroom.types';
import { ChangePasswordModal } from './change-password-modal';

const AN: HomeroomStudent = {
  id: '6A1-01',
  classId: '6A1',
  name: 'Nguyễn Văn An',
  initials: 'VA',
  account: 'nguyenvanan.6a1@onluyen.vn',
  lastLoginMinutesAgo: 5,
  parentCode: 'HVANB',
  birthday: null,
};

/**
 * `isOpen` là `model()` — bọc trong host giữ signal hai chiều, đúng cách màn
 * Danh sách học sinh dùng (`[(isOpen)]="modalOpen"`).
 */
@Component({
  standalone: true,
  imports: [ChangePasswordModal],
  template: `<app-change-password-modal
    [(isOpen)]="open"
    [student]="student()"
    (changed)="changes.push($event)"
  />`,
})
class Host {
  readonly open = signal(false);
  readonly student = signal<HomeroomStudent | null>(AN);
  readonly changes: string[] = [];
}

/**
 * Popup Đổi mật khẩu — mật khẩu ĐỀ XUẤT sẵn (không nhập tay), tạo lại được,
 * sao chép mật khẩu hoặc cả tin nhắn gửi Zalo; cập nhật phát đúng mật khẩu
 * đang hiện; mở lại thì đề xuất mật khẩu mới.
 */
describe('ChangePasswordModal', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let el: HTMLElement;
  let writeText: ReturnType<typeof vi.fn>;
  const notify = { success: vi.fn(), error: vi.fn() };

  const modal = () =>
    fixture.debugElement.query(By.directive(ChangePasswordModal))
      .componentInstance as ChangePasswordModal;
  const button = (label: string) =>
    [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes(label),
    ) as HTMLButtonElement;
  const shownPassword = () =>
    (el.querySelector('input[aria-label="Mật khẩu mới đề xuất"]') as HTMLInputElement).value;

  async function open() {
    host.open.set(true);
    fixture.detectChanges();
    // `ngModel` của ô ghi giá trị bằng microtask — chờ xong rồi mới đọc.
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    notify.success.mockReset();
    notify.error.mockReset();
    writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideZonelessChangeDetection(), { provide: NotifyService, useValue: notify }],
    });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
    await open();
  });

  afterEach(() => {
    document.querySelector('.ol-overlay-container')?.remove();
  });

  it('đối chứng dương: mở ra có tiêu đề, tên + tài khoản, mật khẩu đề xuất sẵn và chỉ đọc', () => {
    const dialog = el.querySelector('[role="dialog"]')!;
    expect(dialog.getAttribute('aria-label')).toBe('Đổi mật khẩu');
    expect(dialog.textContent).toContain('Học sinh Nguyễn Văn An · nguyenvanan.6a1@onluyen.vn');

    const input = el.querySelector('input[aria-label="Mật khẩu mới đề xuất"]') as HTMLInputElement;
    expect(input.readOnly).toBe(true);
    expect(shownPassword()).toBe(modal().password());
    expect(shownPassword()).toMatch(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8}$/);
    expect(button('Cập nhật mật khẩu').disabled).toBe(false);
  });

  it('không còn ô nhập tay và ô nhập lại', () => {
    expect(el.querySelectorAll('input[type="password"]')).toHaveLength(0);
    expect(el.textContent).not.toContain('Nhập lại mật khẩu');
  });

  it('"Tạo mật khẩu khác" đổi sang mật khẩu mới', async () => {
    const before = modal().password();

    button('Tạo mật khẩu khác').click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(modal().password()).not.toBe(before);
    expect(shownPassword()).toBe(modal().password());
  });

  it('"Sao chép" chép đúng mật khẩu đang hiện', async () => {
    button('Sao chép').click();

    expect(writeText).toHaveBeenCalledWith(modal().password());
    await vi.waitFor(() =>
      expect(notify.success).toHaveBeenCalledWith('Đã sao chép mật khẩu mới.'),
    );
  });

  it('"Sao chép gửi Zalo" chép tin nhắn có tên, tài khoản và mật khẩu', async () => {
    button('Sao chép gửi Zalo').click();

    const text = writeText.mock.calls[0][0] as string;
    expect(text).toContain('Nguyễn Văn An');
    expect(text).toContain('Tài khoản: nguyenvanan.6a1@onluyen.vn');
    expect(text).toContain(`Mật khẩu: ${modal().password()}`);
    await vi.waitFor(() => expect(notify.success).toHaveBeenCalled());
  });

  it('clipboard lỗi thì báo lỗi, không báo thành công', async () => {
    writeText.mockRejectedValue(new Error('denied'));

    button('Sao chép gửi Zalo').click();

    await vi.waitFor(() => expect(notify.error).toHaveBeenCalled());
    expect(notify.success).not.toHaveBeenCalled();
  });

  it('bấm "Cập nhật mật khẩu" phát mật khẩu đang hiện và đóng popup', () => {
    const pw = modal().password();

    button('Cập nhật mật khẩu').click();
    fixture.detectChanges();

    expect(host.changes).toEqual([pw]);
    expect(host.open()).toBe(false);
    expect(el.querySelector('[role="dialog"]')).toBeNull();
  });

  it('bấm Hủy thì đóng qua hai chiều, không phát gì', () => {
    button('Hủy').click();
    fixture.detectChanges();

    expect(host.open()).toBe(false);
    expect(host.changes).toEqual([]);
  });

  it('mở lại sau khi đóng thì đề xuất mật khẩu mới', async () => {
    const first = modal().password();
    (el.querySelector('[aria-label="Đóng hộp thoại"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(host.open()).toBe(false);

    await open();

    expect(modal().password()).not.toBe(first);
    expect(host.changes).toEqual([]);
  });
});
