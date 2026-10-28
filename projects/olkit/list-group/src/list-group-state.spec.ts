import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlListGroup } from './list-group.component';
import { OlListGroupItem } from './list-group-item.component';

/**
 * Khoá trục `State` của Figma `ol-list-group-item` (#1149:70209, đọc
 * 2026-09-16) và hai lỗi cấp DOM chỉ lộ khi đo trên trình duyệt thật.
 *
 * Màu chữ theo Figma, cả ba đều ánh xạ sạch sang token có sẵn:
 *
 *   Initial       #4a5565  -> `text-body`
 *   Hover/Active  #101828  -> `text-heading`
 *   Disabled      #99a1af  -> `text-fg-disabled`
 *
 * Đo trước khi sửa (/list-group, cổng 4288, theme sáng): mục thường ra
 * `rgb(16,24,40)` — tức ĐÃ bằng màu Hover/Active, nên hover không đổi gì và
 * mục thường đậm hơn Figma. `Disabled` thì vốn đã khớp.
 */
@Component({
  standalone: true,
  imports: [OlListGroup, OlListGroupItem],
  template: `
    <ol-list-group>
      <ol-list-group-item>Một</ol-list-group-item>
      <ol-list-group-item [active]="true">Hai</ol-list-group-item>
      <ol-list-group-item [disabled]="true">Ba</ol-list-group-item>
    </ol-list-group>
  `,
})
class Host {}

describe('OlListGroupItem — trục State của Figma', () => {
  let fixture: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    fixture = TestBed.createComponent(Host);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const items = () => [...el.querySelectorAll('ol-list-group-item')] as HTMLElement[];
  const li = (i: number) => items()[i].querySelector('li') as HTMLElement;

  it('Initial: `text-body`, KHÔNG phải text-heading', () => {
    const cls = [...li(0).classList];
    expect(cls).toContain('text-body');
    expect(cls).not.toContain('text-heading');
  });

  it('Initial có `hover:text-heading` — Figma đổi màu khi rê chuột', () => {
    expect([...li(0).classList]).toContain('hover:text-heading');
  });

  it('Active: `text-heading` + đậm, và KHÔNG còn hover (đã ở màu đích)', () => {
    const cls = [...li(1).classList];
    expect(cls).toContain('text-heading');
    expect(cls).toContain('font-semibold');
    expect(cls).not.toContain('hover:text-heading');
    expect(cls).not.toContain('text-body');
  });

  it('Disabled: `text-fg-disabled`, thắng cả Initial lẫn Active', () => {
    const cls = [...li(2).classList];
    expect(cls).toContain('text-fg-disabled');
    expect(cls).toContain('cursor-not-allowed');
    expect(cls).not.toContain('text-body');
    expect(cls).not.toContain('text-heading');
  });

  /**
   * BẪY 1 — `<li>` nằm TRONG thẻ `<ol-list-group-item>`, nên nó luôn là con
   * duy nhất của cha. `last:border-b-0` đặt trên `<li>` khớp với MỌI mục và
   * xoá sạch đường kẻ: đo 5 mục đầu đều ra `borderBottomWidth: 0px` trong khi
   * cùng cặp class trên một `<div>` mới ra `1px`. Quy tắc phải nằm ở cấp `<ul>`.
   */
  it('BẪY 1: mục KHÔNG mang `last:border-b-0` — nó khớp mọi mục, xoá sạch kẻ', () => {
    for (const itemEl of items()) {
      const liEl = itemEl.querySelector('li') as HTMLElement;
      expect([...liEl.classList]).not.toContain('last:border-b-0');
      expect([...liEl.classList]).toContain('border-b');
    }
  });

  it('BẪY 1: luật mục cuối nằm ở `<ul>`, viết literal để Tailwind sinh CSS', () => {
    const ul = el.querySelector('ul') as HTMLElement;
    expect([...ul.classList]).toContain('[&>ol-list-group-item:last-child>li]:border-b-0');
  });

  /**
   * BẪY 2 — thẻ tuỳ biến mặc định `display: inline`, bề rộng chạy theo NỘI
   * DUNG chứ không theo `<ul>`. Cùng quy ước với `ol-list-group` và họ form.
   */
  it('BẪY 2: host mang `block w-full` — thiếu là mục co theo chữ', () => {
    for (const itemEl of items()) {
      const cls = [...itemEl.classList];
      expect(cls).toContain('block');
      expect(cls).toContain('w-full');
    }
  });

  it('mục vô hiệu không phát itemClick', () => {
    let emitCount = 0;
    const itemEl = items()[2];
    itemEl.addEventListener('itemClick', () => emitCount++);
    (itemEl.querySelector('li') as HTMLElement).click();
    expect(emitCount).toBe(0);
  });
});
