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

  describe('vùng cuộn', () => {
    const body = (t: Record<string, unknown> = {}) => [
      ...(
        (build(t).nativeElement as HTMLElement).querySelector('aside > div.flex-1') as HTMLElement
      ).classList,
    ];

    it('mặc định px-3 py-4', () => {
      expect(body()).toContain('px-3');
      expect(body()).toContain('py-4');
      expect(body()).not.toContain('p-2');
    });

    it('bodyPadding="compact" thì p-2, không còn px-3 py-4', () => {
      const cls = body({ bodyPadding: 'compact' });
      expect(cls).toContain('p-2');
      expect(cls).not.toContain('px-3');
      expect(cls).not.toContain('py-4');
    });
  });

  it('host mang class collapsed và data-collapsed theo trạng thái', () => {
    const f = build();
    const host = f.nativeElement as HTMLElement;
    expect(host.classList).not.toContain('collapsed');
    expect(host.hasAttribute('data-collapsed')).toBe(false);

    f.componentInstance.collapsed.set(true);
    f.detectChanges();
    expect(host.classList).toContain('collapsed');
    expect(host.getAttribute('data-collapsed')).toBe('true');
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

    /**
     * Nút nằm NGOÀI sidebar, giữa sidebar và nội dung, hở đều 4px hai bên.
     *
     * Mặc định `railPlacement="outside"`. Ba lớp phải đi CÙNG NHAU, thiếu một
     * là hỏng bố cục mà build vẫn xanh:
     *   `me-4` trên `<aside>`   chừa 16px — không có thì nút đè lên nội dung
     *   `w-2` trên nút          vạch 8px
     *   `end-[-13px]`           đẩy ra: 4 + 8 + 4 = 16
     *
     * Con số 13 chứ không phải 12: `right` đo từ PADDING BOX, mà `bordered`
     * mặc định bật nên viền 1px nằm ngoài mốc đó. Đo /sidebar cổng 4201 với
     * 12px ra 3/5, với 13px ra 4/4.
     */
    it('nút nằm ngoài sidebar, hở đều 4px — ba lớp đi cùng nhau', () => {
      const f = build({ showRail: true });
      const railBtn = rail(f) as HTMLElement;

      expect([...railBtn.classList]).toContain('w-2');
      expect([...railBtn.classList]).toContain('end-[-13px]');

      const aside = (f.nativeElement as HTMLElement).querySelector('aside')!;
      expect([...aside.classList]).toContain('me-4');
    });

    /**
     * 16px chừa ra CHỈ khi nút thật sự hiện. Không có nút mà vẫn chừa thì đó
     * là khoảng trống không ai giải thích được — và người dùng sẽ bù trừ nó
     * bằng một margin âm ở chỗ khác.
     */
    it('KHÔNG chừa 16px khi nút không hiện', () => {
      const aside = (t: Record<string, unknown>) =>
        (build(t).nativeElement as HTMLElement).querySelector('aside')!;

      expect([...aside({ showRail: false }).classList]).not.toContain('me-4');
      expect([...aside({ showRail: true, collapsible: false }).classList]).not.toContain('me-4');
      expect([...aside({ showRail: true, railPlacement: 'inside' }).classList]).not.toContain(
        'me-4',
      );
      // ĐỐI CHỨNG DƯƠNG: bật cả hai, nút nằm ngoài thì có
      expect([...aside({ showRail: true }).classList]).toContain('me-4');
    });

    /**
     * `inside`: nút đứng trọn TRONG mép, rộng 28px, sidebar không chừa 16px.
     * Thiếu một trong ba thì hoặc vẫn dư cột trống, hoặc nút văng ra ngoài.
     */
    it('railPlacement="inside" — không me-4, nút end-0 w-7', () => {
      const f = build({ showRail: true, railPlacement: 'inside' });
      const cls = [...(rail(f) as HTMLElement).classList];

      expect(cls).toContain('end-0');
      expect(cls).toContain('w-7');
      expect(cls).not.toContain('end-[-13px]');
      expect(cls).not.toContain('w-2');

      const aside = (f.nativeElement as HTMLElement).querySelector('aside')!;
      expect([...aside.classList]).not.toContain('me-4');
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
