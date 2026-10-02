import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ChangePasswordModalComponent } from './change-password-modal.component';

/**
 * `isOpen` là `model()` — bọc trong host giữ signal hai chiều, đúng cách màn
 * Danh sách học sinh dùng (`[(isOpen)]="modalOpen"`).
 */
@Component({
  standalone: true,
  imports: [ChangePasswordModalComponent],
  template: `<app-change-password-modal
    [(isOpen)]="open"
    [studentName]="name()"
    (changed)="changes.push($event)"
  />`,
})
class Host {
  readonly open = signal(false);
  readonly name = signal('Nguyễn Văn An');
  readonly changes: string[] = [];
}

/**
 * Popup Đổi mật khẩu — khoá nút "Cập nhật mật khẩu" tới khi đủ 6 ký tự và hai
 * ô khớp; lỗi chỉ hiện sau khi đã gõ; mở lại thì sạch chữ cũ.
 */
describe('ChangePasswordModalComponent', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let el: HTMLElement;

  const modal = () =>
    fixture.debugElement.query(By.directive(ChangePasswordModalComponent))
      .componentInstance as ChangePasswordModalComponent;

  async function open() {
    host.open.set(true);
    fixture.detectChanges();
    // `ngModel` của hai ô ghi giá trị đầu bằng microtask — chờ xong rồi mới gõ.
    await fixture.whenStable();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideZonelessChangeDetection()],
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

  const inputs = () => [...el.querySelectorAll<HTMLInputElement>('input[type="password"]')];
  const button = (label: string) =>
    [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes(label),
    ) as HTMLButtonElement;
  const submitButton = () => button('Cập nhật mật khẩu');

  function type(index: 0 | 1, text: string) {
    const input = inputs()[index];
    input.value = text;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  it('đối chứng dương: mở ra có tiêu đề, tên học sinh, hai ô mật khẩu; nút cập nhật khoá, chưa báo lỗi', () => {
    const dialog = el.querySelector('[role="dialog"]')!;
    expect(dialog.getAttribute('aria-label')).toBe('Đổi mật khẩu');
    expect(dialog.textContent).toContain('Học sinh Nguyễn Văn An');
    expect(inputs()).toHaveLength(2);
    expect(submitButton().disabled).toBe(true);
    expect(el.textContent).not.toContain('Mật khẩu cần ít nhất');
    expect(el.textContent).not.toContain('chưa khớp');
  });

  it('lỗi chỉ hiện sau khi gõ: ngắn hơn 6 ký tự, rồi nhập lại lệch', () => {
    type(0, 'abc12');
    expect(el.textContent).toContain('Mật khẩu cần ít nhất 6 ký tự.');
    expect(el.textContent).not.toContain('chưa khớp');
    expect(submitButton().disabled).toBe(true);

    type(0, 'abc123');
    expect(el.textContent).not.toContain('Mật khẩu cần ít nhất');

    type(1, 'abc124');
    expect(el.textContent).toContain('Mật khẩu nhập lại chưa khớp.');
    expect(submitButton().disabled).toBe(true);
  });

  it('đủ 6 ký tự và khớp thì mở khoá; bấm cập nhật phát mật khẩu và đóng popup', () => {
    type(0, 'newpass1');
    type(1, 'newpass1');
    expect(submitButton().disabled).toBe(false);

    submitButton().click();
    fixture.detectChanges();

    expect(host.changes).toEqual(['newpass1']);
    expect(host.open()).toBe(false);
    expect(el.querySelector('[role="dialog"]')).toBeNull();
  });

  it('bấm Hủy thì đóng qua hai chiều, không phát gì', () => {
    type(0, 'newpass1');
    type(1, 'newpass1');

    button('Hủy').click();
    fixture.detectChanges();

    expect(host.open()).toBe(false);
    expect(el.querySelector('[role="dialog"]')).toBeNull();
    expect(host.changes).toEqual([]);
  });

  it('mở lại sau khi đóng thì xoá chữ cũ — ô trống, nút khoá, không lỗi', async () => {
    type(0, 'abc');
    type(1, 'abd');
    expect(el.textContent).toContain('Mật khẩu cần ít nhất');

    (el.querySelector('[aria-label="Đóng hộp thoại"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(host.open()).toBe(false);

    await open();

    expect(modal().password()).toBe('');
    expect(modal().confirm()).toBe('');
    expect(inputs().map((i) => i.value)).toEqual(['', '']);
    expect(submitButton().disabled).toBe(true);
    expect(el.textContent).not.toContain('Mật khẩu cần ít nhất');
    expect(host.changes).toEqual([]);
  });
});
