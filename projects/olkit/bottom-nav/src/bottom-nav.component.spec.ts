import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { OlBottomNav } from './bottom-nav.component';

/**
 * `ol-bottom-nav` khai 4 API mà trước đây KHÔNG spec nào chạm — thư mục
 * `bottom-nav/` có spec nhưng chỉ phủ `ol-bottom-nav-item`.
 *
 * Bốn cờ đều là **bật/tắt một nhóm class**, nên phải kiểm cả hai chiều: bật
 * thì có, tắt thì KHÔNG — chỉ kiểm chiều bật thì một cờ chết vẫn báo đạt.
 */
describe('OlBottomNav', () => {
  const cls = (dat: Record<string, unknown> = {}) => {
    const f = TestBed.createComponent(OlBottomNav);
    for (const [k, v] of Object.entries(dat)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.componentInstance.navClasses();
  };

  it('position=fixed neo đáy màn hình, relative thì không', () => {
    expect(cls({ position: 'fixed' })).toContain('fixed');
    const rel = cls({ position: 'relative' });
    expect(rel).toContain('relative');
    expect(rel).not.toContain('bottom-0');
  });

  it('bordered bật/tắt viền trên', () => {
    expect(cls({ bordered: true })).toContain('border-t');
    expect(cls({ bordered: false })).not.toContain('border-t');
  });

  it('shadow bật/tắt bóng đổ', () => {
    expect(cls({ shadow: true })).toMatch(/shadow/);
    expect(cls({ shadow: false })).not.toMatch(/shadow-/);
  });

  it('safeArea chừa lề an toàn cho máy có notch', () => {
    expect(cls({ safeArea: true })).toMatch(/safe/);
    expect(cls({ safeArea: false })).not.toMatch(/safe/);
  });

  it('ĐỐI CHỨNG: mặc định bật cả ba cờ hình thức', () => {
    const m = cls();
    expect(m).toContain('border-t');
    expect(m).toMatch(/shadow/);
    expect(m).toMatch(/safe/);
  });
});
