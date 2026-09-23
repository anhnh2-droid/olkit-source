import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { OlNavDropdown } from './nav-dropdown.component';

/**
 * `ol-nav-dropdown` khai 3 API mà trước đây KHÔNG spec nào chạm — thư mục
 * `navbar/` có spec nhưng chỉ phủ `ol-navbar` và `ol-navbar-item`.
 *
 * Hai lối đóng (Escape và bấm ra ngoài) là thứ **chỉ lộ khi đo trên trình
 * duyệt thật**: build xanh, menu vẫn vẽ, chỉ là bấm ra ngoài không đóng. Đã
 * mắc đúng kiểu này ở `ol-alert-dialog` (Esc không đóng được).
 */
describe('OlNavDropdown', () => {
  const build = (inputs: Record<string, unknown> = {}) => {
    const f = TestBed.createComponent(OlNavDropdown);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f;
  };

  it('toggle() mở rồi đóng', () => {
    const f = build();
    expect(f.componentInstance.isOpen()).toBe(false);
    f.componentInstance.toggle();
    expect(f.componentInstance.isOpen()).toBe(true);
    f.componentInstance.toggle();
    expect(f.componentInstance.isOpen()).toBe(false);
  });

  /**
   * Bắn phím THẬT vào `document` chứ không gọi thẳng phương thức: từ
   * 2026-09-23 component đăng ký vào ngăn xếp Escape dùng chung
   * (`OlOverlayContainer`) thay vì tự nghe bằng `@HostListener`, nên không còn
   * phương thức nào để gọi. Gọi thẳng cũng bỏ lọt đúng thứ cần kiểm — rằng
   * đăng ký có thật sự xảy ra.
   */
  it('Escape đóng menu đang mở', () => {
    const f = build();
    f.componentInstance.toggle();
    f.detectChanges();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    f.detectChanges();

    expect(f.componentInstance.isOpen()).toBe(false);
  });

  it('menu ĐÓNG thì Escape không làm gì — đối chứng âm', () => {
    const f = build();
    f.detectChanges();

    expect(() =>
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })),
    ).not.toThrow();
    expect(f.componentInstance.isOpen()).toBe(false);
  });

  it('bấm RA NGOÀI thì đóng, bấm BÊN TRONG thì không', () => {
    const f = build();
    f.componentInstance.toggle();
    // bên trong: phần tử gốc của chính component
    f.componentInstance.handleClickOutside({ target: f.nativeElement } as unknown as MouseEvent);
    expect(f.componentInstance.isOpen()).toBe(true);
    // bên ngoài: một phần tử rời
    f.componentInstance.handleClickOutside({
      target: document.createElement('div'),
    } as unknown as MouseEvent);
    expect(f.componentInstance.isOpen()).toBe(false);
  });

  it('label và icon render khi có', () => {
    const el = build({ label: 'Tài khoản', icon: 'user' }).nativeElement as HTMLElement;
    expect(el.textContent).toContain('Tài khoản');
    expect(el.querySelectorAll('ol-icon').length).toBeGreaterThan(0);
  });

  it('alignRight đổi phía neo của menu', () => {
    const html = (p: boolean) => {
      const f = build({ alignRight: p });
      f.componentInstance.toggle();
      f.detectChanges();
      return (f.nativeElement as HTMLElement).innerHTML;
    };
    expect(html(true)).not.toBe(html(false));
  });
});
