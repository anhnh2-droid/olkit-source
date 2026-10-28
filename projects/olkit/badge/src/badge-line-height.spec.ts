import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { OlBadge } from './badge.component';

/**
 * Chữ trong badge BỊ CẮT ĐUÔI — anh gửi ảnh chữ "Badge" mất phần dưới của
 * chữ `g` (2026-09-17).
 *
 * Nguyên nhân: `leading-none` đặt `line-height: 1`, tức bằng đúng `font-size`.
 * Chữ 12px cần ~11.3px cho cả phần trên và phần DƯỚI đường cơ sở, nhưng
 * `line-height: 12px` chỉ vừa khít phần trên — và thẻ chữ mang `truncate`
 * (`overflow: hidden`) nên phần thừa bị CẮT THẬT, không chỉ tràn ra.
 *
 * Figma `ol-badge` quy định line-height RỜI khỏi font-size:
 *
 *   Size=sm   font 12  ->  line-height 16   (ô cao 20, padY 2)
 *   Size=lg   font 14  ->  line-height 20   (ô cao 28, padY 4)
 *
 * Token `text-xs` / `text-sm` đã mang sẵn đúng hai cặp đó
 * (`--text-xs--line-height` = 1/0.75 = 16px), nên chỉ cần BỎ `leading-none`
 * là khớp Figma — không phải khai thêm bậc nào.
 *
 * Đo trên Chrome sau khi sửa: line-height 12px -> **16px**, chữ cần 11.3px
 * nên dư 4.7px. 0/30 badge còn bị cắt.
 *
 * Quét toàn lib: badge là ca DUY NHẤT kết hợp `leading-none` với
 * `truncate`/`overflow-hidden`. Quét DOM `/forms` (68 phần tử) và `/blocks`
 * (106 phần tử) có `overflow: hidden` + chữ: 0 chỗ line-height nhỏ hơn chiều
 * cao chữ thật.
 */
@Component({
  standalone: true,
  imports: [OlBadge],
  template: `
    <ol-badge size="sm">Badge</ol-badge>
    <ol-badge size="lg">Badge</ol-badge>
    <ol-badge size="xs">Badge</ol-badge>
  `,
})
class Host {}

describe('OlBadge — line-height đủ chỗ cho đuôi chữ', () => {
  const render = () => {
    TestBed.configureTestingModule({ imports: [Host] });
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  it('đối chứng dương: dựng đủ 3 badge', () => {
    expect(render().querySelectorAll('ol-badge').length).toBe(3);
  });

  /**
   * `leading-none` là `line-height: 1` — bằng đúng font-size, không chừa chỗ
   * cho phần dưới đường cơ sở. Gặp `truncate` là cắt thật.
   */
  it('KHÔNG dùng leading-none ở khung badge', () => {
    const el = render();
    for (const b of el.querySelectorAll('ol-badge')) {
      const frame = b.firstElementChild as HTMLElement;
      expect([...frame.classList]).not.toContain('leading-none');
    }
  });

  it('KHÔNG dùng leading-none ở thẻ chữ mang truncate', () => {
    const el = render();
    for (const b of el.querySelectorAll('ol-badge')) {
      const textEl = b.querySelector('span.truncate') as HTMLElement;
      expect(textEl).toBeTruthy(); // đối chứng dương
      const cls = [...textEl.classList];
      expect(cls).toContain('truncate'); // vẫn giữ cắt chữ dài
      expect(cls).not.toContain('leading-none');
    }
  });

  /**
   * Khung vẫn phải mang `text-xs`/`text-sm` — đó là nơi token cấp line-height
   * đúng Figma. Gỡ nó đi thì line-height rơi về mặc định của trình duyệt.
   */
  it('giữ token cỡ chữ — nguồn cấp line-height đúng Figma', () => {
    const el = render();
    const bs = [...el.querySelectorAll('ol-badge')];
    expect([...(bs[0].firstElementChild as HTMLElement).classList]).toContain('text-xs');
    expect([...(bs[1].firstElementChild as HTMLElement).classList]).toContain('text-sm');
  });
});
