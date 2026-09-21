import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OlTabs } from './tabs.component';
import { OlTabItem } from './tab-item.component';

/**
 * `role="tabpanel"` chỉ tồn tại khi HÀNG TAB thật sự tồn tại (BUG-026).
 *
 * `ol-tabs` ở chế độ `mobile` với variant `default`/`pills`/`border-bottom`/
 * `underline` render một `<select>` thay cho hàng tab — KHÔNG sinh
 * `role="tab"` nào. Nhưng `tab-item` vẫn khai `role="tabpanel"` +
 * `aria-labelledby="<tabId>"` vô điều kiện, nên panel thành **mồ côi**: vai
 * trò đòi phải có một `tab` điều khiển nó, mà `aria-labelledby` trỏ vào một
 * id KHÔNG TỒN TẠI trong DOM.
 *
 * ARIA hỏng tệ hơn không có ARIA: bộ đọc màn hình thông báo một cấu trúc tab
 * không hề tồn tại. `<select>` đã tự có tên ("Chọn tab") nên bỏ vai trò là
 * đúng, không phải mất mát.
 *
 * Lỗi này KHÔNG nhìn thấy được: giao diện mobile vẫn đẹp, `<select>` vẫn đổi
 * tab bình thường.
 */
describe('ol-tabs mobile — panel không mồ côi', () => {
  afterEach(() => TestBed.resetTestingModule());

  const render = async (comp: unknown) => {
    await TestBed.configureTestingModule({ imports: [comp as never] }).compileComponents();
    const f = TestBed.createComponent(comp as never);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  describe('mobile + variant dùng <select>', () => {
    @Component({
      standalone: true,
      imports: [OlTabs, OlTabItem],
      template: `
        <ol-tabs [mobile]="true" variant="default">
          <ol-tab-item label="Một">Nội dung một</ol-tab-item>
          <ol-tab-item label="Hai">Nội dung hai</ol-tab-item>
        </ol-tabs>
      `,
    })
    class Host {}

    it('dựng <select>, KHÔNG dựng role=tab', async () => {
      const el = await render(Host);
      // ĐỐI CHỨNG DƯƠNG: phải thật sự ở chế độ select, không thì mọi kết luận
      // dưới đây vô nghĩa.
      expect(el.querySelector('select')).toBeTruthy();
      expect(el.querySelectorAll('[role="tab"]').length).toBe(0);
      expect(el.querySelectorAll('[role="tablist"]').length).toBe(0);
    });

    it('panel KHÔNG mang role=tabpanel và KHÔNG mang aria-labelledby', async () => {
      const el = await render(Host);
      expect(el.querySelectorAll('[role="tabpanel"]').length).toBe(0);
      expect(el.querySelectorAll('[aria-labelledby]').length).toBe(0);
    });

    /** Nội dung vẫn phải hiện — bỏ vai trò, không bỏ nội dung. */
    it('nội dung tab đang chọn vẫn render', async () => {
      const el = await render(Host);
      expect(el.textContent).toContain('Nội dung một');
    });
  });

  /**
   * ĐỐI CHỨNG: chế độ thường phải GIỮ NGUYÊN vai trò. Bỏ luôn ở đây là phá
   * cấu trúc tab đang đúng — lỗi nặng hơn lỗi gốc.
   */
  describe('chế độ thường (có hàng tab thật)', () => {
    @Component({
      standalone: true,
      imports: [OlTabs, OlTabItem],
      template: `
        <ol-tabs variant="default">
          <ol-tab-item label="Một">Nội dung một</ol-tab-item>
          <ol-tab-item label="Hai">Nội dung hai</ol-tab-item>
        </ol-tabs>
      `,
    })
    class Host {}

    it('GIỮ role=tabpanel và aria-labelledby', async () => {
      const el = await render(Host);
      const panel = el.querySelector('[role="tabpanel"]');
      expect(panel).toBeTruthy();
      expect(panel!.getAttribute('aria-labelledby')).toBeTruthy();
    });

    /**
     * Đây mới là phép kiểm thật: `aria-labelledby` phải trỏ tới một phần tử
     * CÓ THẬT, và phần tử đó phải là `role="tab"`. Chỉ kiểm thuộc tính có mặt
     * thì trỏ vào id không tồn tại vẫn "đạt" — đúng trạng thái trước khi sửa.
     */
    it('aria-labelledby trỏ đúng vào phần tử role=tab có thật', async () => {
      const el = await render(Host);
      const panel = el.querySelector('[role="tabpanel"]')!;
      const id = panel.getAttribute('aria-labelledby')!;
      const tab = el.querySelector(`[id="${id}"]`);
      expect(tab).toBeTruthy();
      expect(tab!.getAttribute('role')).toBe('tab');
    });

    it('có role=tablist bao quanh', async () => {
      const el = await render(Host);
      expect(el.querySelector('[role="tablist"]')).toBeTruthy();
      expect(el.querySelectorAll('[role="tab"]').length).toBe(2);
    });
  });

  /**
   * `mobile` với variant DỌC không dùng `<select>` — nó vẫn dựng hàng tab
   * thật, chỉ xếp dọc. Vai trò phải giữ.
   *
   * Ca này phân biệt "mobile" với "dùng select": sửa theo cờ `mobile()` thay
   * vì theo `isMobileDropdown()` sẽ bỏ nhầm vai trò ở đây.
   */
  it('mobile + variant dọc: VẪN giữ role vì có hàng tab thật', async () => {
    @Component({
      standalone: true,
      imports: [OlTabs, OlTabItem],
      template: `
        <ol-tabs [mobile]="true" variant="vertical">
          <ol-tab-item label="Một">Nội dung một</ol-tab-item>
          <ol-tab-item label="Hai">Nội dung hai</ol-tab-item>
        </ol-tabs>
      `,
    })
    class Host {}

    const el = await render(Host);
    expect(el.querySelector('select')).toBeFalsy();
    expect(el.querySelectorAll('[role="tab"]').length).toBe(2);
    expect(el.querySelector('[role="tabpanel"]')).toBeTruthy();
  });
});
