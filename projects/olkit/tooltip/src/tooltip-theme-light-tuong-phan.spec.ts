import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlTooltip } from './tooltip.component';

/**
 * Tooltip `theme="light"` VÔ HÌNH ở chế độ tối.
 *
 * Bản cũ build chuỗi class:
 *
 *   bg-white dark:bg-neutral-tertiary text-heading dark:text-gray-800 …
 *
 * Ở chế độ tối, `--bg-tertiary` = `var(--color-gray-800)` = `#1e2939`, còn
 * chữ bị ghim `gray-800` = **`#1e2939`**. ĐO TRÊN CHROME ngày 2026-09-18:
 * `backgroundColor` và `color` trả về CÙNG `rgb(30, 41, 57)` — tương phản
 * 1:1, chữ biến mất hoàn toàn.
 *
 * Ở chế độ SÁNG mọi thứ đúng (`#ffffff` trên `#101828`), nên xem sáng không
 * bao giờ thấy. Đây là lý do lỗi sống lâu: không ai mở theme light ở chế độ
 * tối.
 *
 * Cách chữa KHÔNG phải đổi `gray-800` sang bậc số sáng hơn, mà là BỎ HẲN
 * nhánh `dark:` — `bg-neutral-primary` và `text-heading` đã tự đảo theo chế
 * độ tối VÀ theo từng theme (`--text-heading` khai 10 lần trong `tokens.css`).
 *
 * Guard `check:dark-ghim-mau` gác cùng lớp lỗi này trên toàn repo.
 */
describe('OlTooltip — theme light phải đọc được ở chế độ tối', () => {
  // Cấu hình MỘT lần cho mỗi `it`. Gọi `configureTestingModule` lần thứ hai
  // sau khi TestBed đã dựng component thì Angular ném "test module has already
  // been instantiated" — nên `build()` chỉ được dựng, không được cấu hình.
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [OlTooltip] });
  });

  const build = (theme: 'dark' | 'light' | 'brand') => {
    const f = TestBed.createComponent(OlTooltip);
    f.componentRef.setInput('theme', theme);
    f.componentRef.setInput('content', 'Nội dung');
    f.detectChanges();
    return f.componentInstance.tooltipClasses();
  };

  it('đối chứng dương: đọc được chuỗi class của cả ba theme', () => {
    for (const t of ['dark', 'light', 'brand'] as const) {
      const cls = build(t);
      expect(cls, t).toContain('rounded-lg');
      expect(cls.length, t).toBeGreaterThan(30);
    }
  });

  /**
   * Điểm mấu chốt: KHÔNG được có nhánh `dark:` nào trong theme `light`. Nhánh
   * đó ghim một màu cố định, trong khi token đã tự đảo — và như đã đo, nó
   * ghim đúng bằng màu nền.
   */
  it('theme light KHÔNG có nhánh dark: ghim màu', () => {
    const cls = build('light');
    const darkVariants = cls.split(/\s+/).filter((c) => c.startsWith('dark:'));
    expect(darkVariants).toEqual([]);
  });

  /**
   * Nền và chữ phải là token ngữ nghĩa — thứ tự đảo theo chế độ tối. Neo vào
   * TÊN TOKEN chứ không vào màu, vì màu đổi theo theme.
   */
  it('theme light dùng token ngữ nghĩa cho cả nền và chữ', () => {
    const cls = build('light').split(/\s+/);
    expect(cls).toContain('bg-neutral-primary');
    expect(cls).toContain('text-heading');
    // không được quay lại bậc số ghim cứng
    expect(cls.some((c) => /^(?:bg|text)-(?:white|gray-\d+|neutral-\d+)$/.test(c))).toBe(false);
  });

  /**
   * `dark` và `brand` dùng nền ĐẶC nên `text-white` là đúng — chúng không đảo
   * theo chế độ tối. Test này khoá lại để bản sửa trên không bị áp nhầm sang
   * hai theme kia.
   */
  it('theme dark và brand giữ nguyên text-white trên nền đặc', () => {
    expect(build('dark')).toContain('text-white');
    expect(build('brand')).toContain('text-white');
  });
});
