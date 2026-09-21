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
});
