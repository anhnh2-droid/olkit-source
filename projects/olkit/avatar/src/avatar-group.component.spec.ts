import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { OlAvatarGroup } from './avatar-group.component';

/**
 * `ol-avatar-group` khai 3 API mà trước đây KHÔNG spec nào chạm — thư mục
 * `avatar/` có spec nhưng chỉ phủ `ol-avatar`.
 *
 * `counterAriaLabel` là thứ chỉ trình đọc màn hình thấy: sai thì không ai
 * phát hiện bằng mắt, nên phải khoá bằng spec.
 */
describe('OlAvatarGroup', () => {
  const render = (inputs: Record<string, unknown> = {}) => {
    const f = TestBed.createComponent(OlAvatarGroup);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  it('counter hiện ra khi có, không sinh ô rỗng khi không', () => {
    expect(render({ counter: '+5' }).textContent).toContain('+5');
    expect(render({}).textContent?.trim()).toBe('');
  });

  it('counter nhận cả số lẫn chuỗi', () => {
    expect(render({ counter: 12 }).textContent).toContain('12');
  });

  it('ô đếm có tên đọc được cho trình đọc màn hình', () => {
    const el = render({ counter: '+5', counterAriaLabel: '5 người khác' });
    expect(el.querySelector('[aria-label="5 người khác"]')).not.toBeNull();
  });

  it('nội dung lồng KHÔNG mất — nhóm chỉ là vỏ xếp avatar', () => {
    @Component({
      standalone: true,
      imports: [OlAvatarGroup],
      template: `<ol-avatar-group><i class="ruot">A</i></ol-avatar-group>`,
    })
    class Host {}
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    expect((f.nativeElement as HTMLElement).querySelector('.ruot')?.textContent).toBe('A');
  });
});
