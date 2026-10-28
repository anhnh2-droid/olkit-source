import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { OlListGroupItem } from './list-group-item.component';

/**
 * `href` là input KHAI RA MÀ TEMPLATE KHÔNG ĐỌC — cùng họ với `itemClick`
 * từng có thân hàm rỗng ở chính file này, và với `ol-footer.container`,
 * `ol-table.striped`, `ol-badge.href`.
 *
 * Gốc thẻ là `<li>` nên `<a>` phải nằm BÊN TRONG, không thay thế nó: `<a>`
 * trực tiếp trong `<ul>` là HTML hỏng.
 */
describe('OlListGroupItem — href biến mục thành liên kết', () => {
  const build = (inputs: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlListGroupItem);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  it('không có href thì không sinh thẻ a', () => {
    const el = build({});
    expect(el.querySelector('a')).toBeNull();
    // ĐỐI CHỨNG DƯƠNG: mục vẫn dựng ra <li>
    expect(el.querySelector('li')).not.toBeNull();
  });

  it('có href thì <a> nằm BÊN TRONG <li>, không thay thế nó', () => {
    const el = build({ href: '/bai-hoc/3' });
    const li = el.querySelector('li');
    expect(li).not.toBeNull();
    const a = li!.querySelector('a');
    expect(a).not.toBeNull();
    expect(a!.getAttribute('href')).toBe('/bai-hoc/3');
  });

  it('mục bị khoá KHÔNG sinh thẻ a, dù có href', () => {
    // Để nguyên <a> rồi chỉ tô mờ thì người dùng bàn phím vẫn tab vào và
    // Enter vẫn điều hướng — khoá phải chặn ở tầng cấu trúc.
    const el = build({ href: '/x', disabled: true });
    expect(el.querySelector('a')).toBeNull();
    expect(el.querySelector('[aria-disabled="true"]')).not.toBeNull();
    // ĐỐI CHỨNG DƯƠNG: cùng href mà KHÔNG khoá thì phải có <a>
    expect(build({ href: '/x' }).querySelector('a')).not.toBeNull();
  });
});
