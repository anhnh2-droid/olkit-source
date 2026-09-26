import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { OlMenubar, type OlMenubarMenu } from './menubar.component';

/**
 * `ol-menubar` khoá phần **bàn phím và trạng thái mở/đóng** ở đây.
 *
 * Hành vi **rê chuột** (mở một menu rồi rê sang menu kế là mở luôn) cần bố cục
 * thật để tính vùng chuột, jsdom không có — nghiệm thu trên trình duyệt. Nhưng
 * `onMenuHover` là phương thức thuần nên phần ĐIỀU KIỆN của nó (chỉ mở khi đã
 * có menu mở) vẫn kiểm được ở đây, và đó mới là chỗ dễ sai.
 */
describe('OlMenubar', () => {
  const MENUS: OlMenubarMenu[] = [
    {
      id: 'tep',
      label: 'Tệp',
      items: [
        { id: 'moi', label: 'Đề mới', shortcut: '⌘N' },
        { id: 'luu', label: 'Lưu', shortcut: '⌘S' },
        { id: 'xoa', label: 'Xoá', separatorBefore: true, disabled: true },
      ],
    },
    { id: 'sua', label: 'Sửa', items: [{ id: 'hoan-tac', label: 'Hoàn tác' }] },
    { id: 'xem', label: 'Xem', items: [{ id: 'toan-man', label: 'Toàn màn hình' }] },
    { id: 'tro-giup', label: 'Trợ giúp', items: [{ id: 've', label: 'Về olkit' }], disabled: true },
  ];

  const build = (menus: OlMenubarMenu[] = MENUS) => {
    const f = TestBed.createComponent(OlMenubar);
    f.componentRef.setInput('menus', menus);
    f.detectChanges();
    return f;
  };

  const el = (f: ReturnType<typeof build>) => f.nativeElement as HTMLElement;
  const triggers = (f: ReturnType<typeof build>) =>
    Array.from(el(f).querySelectorAll<HTMLButtonElement>('[role="menuitem"][aria-haspopup]'));

  /** Đối chứng dương: không có menu nào thì component KHÔNG vẽ thanh rỗng. */
  it('menus rỗng thì không vẽ gì; có menus thì vẽ role="menubar"', () => {
    expect(el(build([])).querySelector('[role="menubar"]')).toBeNull();

    const f = build();
    expect(f.nativeElement.querySelector('[role="menubar"]')).not.toBeNull();
    expect(triggers(f).length).toBe(4);
  });

  it('bấm nhãn mở panel, bấm lại đóng', () => {
    const f = build();
    expect(el(f).querySelector('[role="menu"]')).toBeNull();

    triggers(f)[0].click();
    f.detectChanges();
    expect(f.componentInstance.openMenuId()).toBe('tep');
    expect(el(f).querySelector('[role="menu"]')?.textContent).toContain('Đề mới');

    triggers(f)[0].click();
    f.detectChanges();
    expect(f.componentInstance.openMenuId()).toBe('');
  });

  /**
   * Chỉ MỘT panel mở cùng lúc. Nếu hai panel cùng hiện thì chúng chồng lên
   * nhau và người dùng bấm vào mục của panel họ tưởng đã đóng.
   */
  it('mở menu khác thì menu trước đóng', () => {
    const f = build();
    triggers(f)[0].click();
    f.detectChanges();
    triggers(f)[1].click();
    f.detectChanges();

    expect(f.componentInstance.openMenuId()).toBe('sua');
    expect(el(f).querySelectorAll('[role="menu"]').length).toBe(1);
  });

  it('menu disabled không mở được', () => {
    const f = build();
    triggers(f)[3].click();
    f.detectChanges();
    expect(f.componentInstance.openMenuId()).toBe('');
  });

  describe('bàn phím', () => {
    const press = (target: HTMLElement, key: string) =>
      target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

    it('mũi tên phải/trái chuyển tiêu điểm giữa các menu', () => {
      const f = build();
      const t = triggers(f);
      t[0].focus();

      press(t[0], 'ArrowRight');
      f.detectChanges();
      expect(document.activeElement).toBe(t[1]);

      press(t[1], 'ArrowLeft');
      f.detectChanges();
      expect(document.activeElement).toBe(t[0]);
    });

    /**
     * Vòng kín VÀ bỏ qua menu vô hiệu. `t[3]` ("Trợ giúp") là `disabled` nên nút
     * gốc không nhận được `.focus()` — nhấn phải ở `t[2]` phải nhảy thẳng về
     * `t[0]`. Không bỏ qua thì tiêu điểm rơi về `<body>` và bàn phím như hỏng.
     */
    it('mũi tên vòng lại và bỏ qua menu vô hiệu', () => {
      const f = build();
      const t = triggers(f);

      press(t[2], 'ArrowRight');
      expect(document.activeElement).toBe(t[0]);

      press(t[0], 'ArrowLeft');
      expect(document.activeElement).toBe(t[2]);
    });

    it('Home về menu đầu, End tới menu CUỐI CÒN DÙNG ĐƯỢC', () => {
      const f = build();
      const t = triggers(f);

      press(t[1], 'End');
      expect(document.activeElement).toBe(t[2]);

      press(t[2], 'Home');
      expect(document.activeElement).toBe(t[0]);
    });

    /**
     * Mọi menu vô hiệu thì không có đích nào — KHÔNG được `preventDefault`, để
     * phím trả về hành vi mặc định thay vì chặn suông.
     */
    it('mọi menu vô hiệu thì mũi tên không chặn phím', () => {
      const f = build([
        { id: 'a', label: 'A', items: [{ id: 'a1', label: 'A1' }], disabled: true },
        { id: 'b', label: 'B', items: [{ id: 'b1', label: 'B1' }], disabled: true },
      ]);
      const e = new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        bubbles: true,
        cancelable: true,
      });
      triggers(f)[0].dispatchEvent(e);
      expect(e.defaultPrevented).toBe(false);
    });

    it('ArrowDown và Enter mở menu đang có tiêu điểm', () => {
      const f = build();
      press(triggers(f)[1], 'ArrowDown');
      f.detectChanges();
      expect(f.componentInstance.openMenuId()).toBe('sua');

      f.componentInstance.openMenuId(); // giữ tham chiếu, tránh tối ưu bỏ dòng trên
      const g = build();
      press(triggers(g)[2], 'Enter');
      g.detectChanges();
      expect(g.componentInstance.openMenuId()).toBe('xem');
    });

    /**
     * Phím lạ KHÔNG được `preventDefault` — chặn bừa là người dùng không gõ
     * được gì khi tiêu điểm đang ở thanh menu.
     */
    it('phím không thuộc thanh menu thì bỏ qua — đối chứng âm', () => {
      const f = build();
      const t = triggers(f);
      t[0].focus();

      const e = new KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true });
      t[0].dispatchEvent(e);

      expect(e.defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(t[0]);
      expect(f.componentInstance.openMenuId()).toBe('');
    });

    /**
     * Đang mở menu thì mũi tên ngang **đổi luôn menu đang mở**, không chỉ đổi
     * tiêu điểm — giống rê chuột. Đây là điểm khác `ol-dropdown` đặt cạnh nhau.
     */
    it('đang mở thì mũi tên ngang đổi luôn panel', () => {
      const f = build();
      const t = triggers(f);
      t[0].click();
      f.detectChanges();

      press(t[0], 'ArrowRight');
      f.detectChanges();
      expect(f.componentInstance.openMenuId()).toBe('sua');
    });

    it('Escape đóng menu đang mở', () => {
      const f = build();
      triggers(f)[0].click();
      f.detectChanges();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      f.detectChanges();
      expect(f.componentInstance.openMenuId()).toBe('');
    });
  });

  describe('rê chuột', () => {
    it('CHƯA mở menu nào thì rê không mở — đối chứng âm', () => {
      const f = build();
      triggers(f)[1].dispatchEvent(new MouseEvent('mouseenter'));
      f.detectChanges();
      expect(f.componentInstance.openMenuId()).toBe('');
    });

    it('ĐANG mở thì rê sang menu kế mở luôn menu đó', () => {
      const f = build();
      triggers(f)[0].click();
      f.detectChanges();

      triggers(f)[1].dispatchEvent(new MouseEvent('mouseenter'));
      f.detectChanges();
      expect(f.componentInstance.openMenuId()).toBe('sua');
    });

    it('rê sang menu disabled thì giữ nguyên menu đang mở', () => {
      const f = build();
      triggers(f)[0].click();
      f.detectChanges();

      triggers(f)[3].dispatchEvent(new MouseEvent('mouseenter'));
      f.detectChanges();
      expect(f.componentInstance.openMenuId()).toBe('tep');
    });
  });

  describe('chọn mục', () => {
    const openFirst = () => {
      const f = build();
      triggers(f)[0].click();
      f.detectChanges();
      return f;
    };
    const items = (f: ReturnType<typeof build>) =>
      Array.from(el(f).querySelectorAll<HTMLButtonElement>('[role="menu"] [role="menuitem"]'));

    it('bấm mục phát itemSelect kèm cả menu và item, rồi đóng', () => {
      const f = openFirst();
      const seen: unknown[] = [];
      f.componentInstance.itemSelect.subscribe((v) => seen.push(v));

      items(f)[1].click();
      f.detectChanges();

      expect(seen).toHaveLength(1);
      expect(seen[0]).toMatchObject({ menu: { id: 'tep' }, item: { id: 'luu' } });
      expect(f.componentInstance.openMenuId()).toBe('');
    });

    it('mục disabled không phát và không đóng', () => {
      const f = openFirst();
      const spy = vi.fn();
      f.componentInstance.itemSelect.subscribe(spy);

      // `[disabled]` chặn `click()` thật, nên gọi thẳng để kiểm nhánh phòng hộ
      // trong `onItemClick` — đó mới là thứ giữ hợp đồng nếu ai bỏ `[disabled]`.
      const disabledItem = MENUS[0].items[2];
      (
        f.componentInstance as unknown as { onItemClick: (m: unknown, i: unknown) => void }
      ).onItemClick(MENUS[0], disabledItem);
      f.detectChanges();

      expect(spy).not.toHaveBeenCalled();
      expect(f.componentInstance.openMenuId()).toBe('tep');
    });

    it('phím tắt hiện bên phải nhãn', () => {
      const f = openFirst();
      expect(items(f)[0].textContent).toContain('⌘N');
    });

    /** Kẻ ngăn là phần tử riêng, đúng một cái cho `separatorBefore` duy nhất. */
    it('separatorBefore vẽ đúng một role="separator"', () => {
      const f = openFirst();
      expect(el(f).querySelectorAll('[role="menu"] [role="separator"]').length).toBe(1);
    });
  });

  it('ariaLabel đặt được', () => {
    const f = build();
    f.componentRef.setInput('ariaLabel', 'Thanh công cụ đề thi');
    f.detectChanges();
    expect(el(f).querySelector('[role="menubar"]')?.getAttribute('aria-label')).toBe(
      'Thanh công cụ đề thi',
    );
  });
});
