import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { OlSidebar } from './sidebar.component';

/**
 * `ol-sidebar` khai 5 API mà trước đây KHÔNG spec nào chạm — thư mục
 * `sidebar/` có spec nhưng chỉ phủ `ol-sidebar-item`.
 *
 * Luật đáng khoá nhất: **`collapsible=false` thì `toggle()` phải nuốt**. Nếu
 * không, nơi gọi tắt khả năng thu gọn mà thanh bên vẫn co lại khi có ai gọi
 * `toggle()` — và `collapsed` là `model()` hai chiều nên trạng thái sai sẽ
 * chảy ngược ra ngoài.
 */
describe('OlSidebar', () => {
  const build = (inputs: Record<string, unknown> = {}) => {
    const f = TestBed.createComponent(OlSidebar);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f;
  };

  it('toggle() lật trạng thái thu gọn', () => {
    const f = build();
    expect(f.componentInstance.collapsed()).toBe(false);
    f.componentInstance.toggle();
    expect(f.componentInstance.collapsed()).toBe(true);
    f.componentInstance.toggle();
    expect(f.componentInstance.collapsed()).toBe(false);
  });

  it('collapsible=false thì toggle() NUỐT, không đổi trạng thái', () => {
    const f = build({ collapsible: false });
    f.componentInstance.toggle();
    expect(f.componentInstance.collapsed()).toBe(false);
    // ĐỐI CHỨNG DƯƠNG: bật lại thì toggle chạy bình thường
    f.componentRef.setInput('collapsible', true);
    f.componentInstance.toggle();
    expect(f.componentInstance.collapsed()).toBe(true);
  });

  it('width và collapsedWidth đổi bề rộng thật theo trạng thái', () => {
    const f = build({ width: '300px', collapsedWidth: '60px' });
    const el = (f.nativeElement as HTMLElement).firstElementChild as HTMLElement;
    expect(el.style.width).toBe('300px');
    f.componentInstance.collapsed.set(true);
    f.detectChanges();
    expect(el.style.width).toBe('60px');
  });

  it('bordered=false thì bỏ đường viền phải', () => {
    expect(build({ bordered: true }).componentInstance.sidebarClasses()).toContain('border-r');
    expect(build({ bordered: false }).componentInstance.sidebarClasses()).not.toContain('border-r');
  });

  describe('thanh kéo thu gọn / mở rộng', () => {
    const rail = (f: ReturnType<typeof build>) =>
      (f.nativeElement as HTMLElement).querySelector('button.group\\/rail');

    it('mặc định TẮT — bật sẵn là thêm nút vào mọi sidebar đang chạy', () => {
      expect(build().componentInstance.showRail()).toBe(false);
      expect(rail(build())).toBeNull();
    });

    it('bật showRail thì có nút', () => {
      expect(rail(build({ showRail: true }))).toBeTruthy();
    });

    /**
     * `collapsible=false` nghĩa là nơi dùng tắt hẳn khả năng thu gọn. Vẽ một
     * nút bấm vào không làm gì là mời người dùng bấm vào chỗ chết.
     */
    it('collapsible=false thì KHÔNG vẽ nút dù showRail bật', () => {
      expect(rail(build({ showRail: true, collapsible: false }))).toBeNull();
    });

    it('bấm nút lật trạng thái', () => {
      const f = build({ showRail: true });
      expect(f.componentInstance.collapsed()).toBe(false);

      (rail(f) as HTMLButtonElement).click();
      f.detectChanges();

      expect(f.componentInstance.collapsed()).toBe(true);
    });

    /**
     * Nhãn theo trạng thái SẼ TỚI, không phải trạng thái đang đứng.
     *
     * Đang mở mà tooltip ghi "Mở rộng" thì người dùng đọc xong vẫn không biết
     * bấm vào được gì.
     */
    it('nhãn nói hành động sắp làm, không nói trạng thái hiện tại', () => {
      const f = build({ showRail: true });
      expect(f.componentInstance.railLabel()).toBe('Thu gọn');

      f.componentInstance.collapsed.set(true);
      f.detectChanges();
      expect(f.componentInstance.railLabel()).toBe('Mở rộng');
    });

    it('có tên trợ năng và trạng thái đóng/mở cho trình đọc màn hình', () => {
      const f = build({ showRail: true });
      const el = rail(f)!;

      expect(el.getAttribute('aria-label')).toContain('Thu gọn');
      expect(el.getAttribute('aria-expanded')).toBe('true');

      f.componentInstance.collapsed.set(true);
      f.detectChanges();
      expect(el.getAttribute('aria-expanded')).toBe('false');
    });

    /**
     * `absolute end-0` của nút chỉ bám đúng khi `<aside>` có `relative`.
     * Thiếu nó thì nút neo theo tổ tiên định vị gần nhất — thường là `body` —
     * và văng ra mép màn hình.
     */
    it('aside có relative để nút bám đúng mép', () => {
      expect(build().componentInstance.sidebarClasses()).toContain('relative');
    });

    /**
     * Hai vạch phải xoay NGƯỢC CHIỀU nhau, và đảo chiều theo trạng thái để
     * mũi tên chỉ hướng sẽ đi. Cùng chiều thì ra hình chữ V nằm ngang.
     */
    it('hai vạch xoay ngược chiều và đảo theo trạng thái', () => {
      const f = build({ showRail: true });
      const bars = () =>
        [...rail(f)!.querySelectorAll('span[aria-hidden]')].map((b) => b.className);

      const [top, bottom] = bars();
      expect(top).toContain('group-hover/rail:rotate-[40deg]');
      expect(bottom).toContain('group-hover/rail:-rotate-[40deg]');

      f.componentInstance.collapsed.set(true);
      f.detectChanges();

      const [topAfter, bottomAfter] = bars();
      expect(topAfter).toContain('group-hover/rail:-rotate-[40deg]');
      expect(bottomAfter).toContain('group-hover/rail:rotate-[40deg]');
    });
  });
});
