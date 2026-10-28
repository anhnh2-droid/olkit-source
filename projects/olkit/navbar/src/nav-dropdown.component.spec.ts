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

  // So theo TỪNG class (classList), không chuỗi thô: `hover:bg-brand-softer`
  // chứa chuỗi con `bg-brand-soft` — bản đầu của ca dưới báo sai vì thế.
  describe('active — đang ở trang con của menu', () => {
    const trigger = (f: ReturnType<typeof build>) =>
      (f.nativeElement as HTMLElement).querySelector('button[aria-haspopup]') as HTMLButtonElement;

    it('mặc định: không sáng, không aria-current', () => {
      const t = trigger(build({ label: 'Lớp học' }));
      expect([...t.classList]).toContain('text-body');
      expect([...t.classList]).not.toContain('bg-brand-soft');
      expect(t.getAttribute('aria-current')).toBeNull();
    });

    /** Cùng hình với ol-navbar-item active để thanh luôn chỉ ra phân hệ đang ở. */
    it('active: nền brand nhạt, chữ brand đậm, aria-current=page', () => {
      const t = trigger(build({ label: 'Lớp học', active: true }));
      expect([...t.classList]).toContain('bg-brand-soft');
      expect([...t.classList]).toContain('text-fg-brand');
      expect([...t.classList]).toContain('font-semibold');
      expect([...t.classList]).not.toContain('font-medium');
      expect(t.getAttribute('aria-current')).toBe('page');
    });

    /** Bản cũ: focus:outline-none mà KHÔNG vòng thay thế — bàn phím không thấy mình ở đâu. */
    it('có vòng tiêu điểm khi tới bằng bàn phím', () => {
      expect([...trigger(build({ label: 'Lớp học' })).classList]).toContain('focus-visible:ring-2');
    });
  });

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

  describe('mega-menu — nhiều cột', () => {
    // Nhận `nativeElement` thay vì cả fixture: `ReturnType<typeof build>` tham
    // chiếu một `const` khai ở scope ngoài, và thứ tự khởi tạo làm TS báo lỗi
    // ở dòng chẳng liên quan (dòng trống cuối file).
    const panel = (root: unknown) =>
      (root as HTMLElement).querySelector('[role="menu"]') as HTMLElement;

    /** Đối chứng dương: một cột phải giữ nguyên hành vi cũ. */
    it('mặc định một cột, không phải lưới', () => {
      const c = panel(build().nativeElement).className;
      expect(c).toContain('min-w-64');
      expect(c).not.toContain('grid-cols');
    });

    it('columns từ 2 trở lên thì panel thành lưới', () => {
      const c = panel(build({ columns: 3 }).nativeElement).className;
      expect(c).toContain('grid');
      expect(c).toContain('md:grid-cols-3');
    });

    /**
     * Dưới `md` LUÔN một cột: hai cột trên màn 390px là mỗi cột 150px, chữ vỡ
     * dòng giữa từ. Khoá `grid-cols-1` trần để không ai bỏ nó đi.
     */
    it('màn hẹp về một cột bất kể columns', () => {
      const c = panel(build({ columns: 4 }).nativeElement).className;
      expect(c).toContain('grid-cols-1');
      expect(c).toContain('md:grid-cols-4');
    });

    it('bề ngang panel tăng theo số cột', () => {
      expect(panel(build({ columns: 2 }).nativeElement).className).toContain('md:w-[32rem]');

      const c4 = panel(build({ columns: 4 }).nativeElement).className;
      expect(c4).toContain('md:w-[56rem]');
      expect(c4).not.toContain('md:w-[32rem]');
    });

    /**
     * `fullWidth` trải hết chiều ngang và BỎ bề ngang cố định — giữ cả hai thì
     * `w-[44rem]` chọi với `inset-x-0` và kết quả đổi theo thứ tự luật CSS.
     */
    it('fullWidth dùng inset-x-0, bỏ bề ngang cố định', () => {
      const c = panel(build({ columns: 3, fullWidth: true }).nativeElement).className;
      expect(c).toContain('inset-x-0');
      expect(c).not.toContain('md:w-[44rem]');
      expect(c).not.toContain('left-0');
    });

    it('alignRight vẫn có tác dụng với mega-menu', () => {
      const c = panel(build({ columns: 2, alignRight: true }).nativeElement).className;
      expect(c).toContain('right-0');
      expect(c).not.toContain('left-0');
    });
  });
});
