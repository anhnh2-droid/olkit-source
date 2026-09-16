import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlTable } from './table.component';
import { OlTableRow } from './table-row.component';

/**
 * Khoá 5 trạng thái Figma `ol-table-row` và — quan trọng hơn — khoá RÀNG BUỘC
 * `display: table-row`.
 *
 * Ràng buộc đó vô hình: thiếu nó thì build vẫn xanh, test đếm phần tử vẫn
 * xanh, chỉ đo DOM mới thấy ô co sập. Đo bảng 300px, 3 ô (2026-09-16):
 *
 *   display mặc định (inline)  ->  ô rộng 12 · 11 · 13px, hàng cao 20
 *   display: table-row         ->  ô rộng 99 · 95 · 105px, hàng cao 25
 *   display: contents          ->  ô đúng, nhưng HÀNG cao 0 — không có hộp để
 *                                  tô nền, mà 4/5 trạng thái đều cần tô nền
 */
@Component({
  standalone: true,
  imports: [OlTable, OlTableRow],
  template: `
    <ol-table>
      <tbody>
        <ol-table-row
          ><td>A</td>
          <td>B</td>
          <td>C</td></ol-table-row
        >
        <ol-table-row [striped]="true"
          ><td>A</td>
          <td>B</td>
          <td>C</td></ol-table-row
        >
        <ol-table-row [selected]="true"
          ><td>A</td>
          <td>B</td>
          <td>C</td></ol-table-row
        >
        <ol-table-row [disabled]="true"
          ><td>A</td>
          <td>B</td>
          <td>C</td></ol-table-row
        >
      </tbody>
    </ol-table>
  `,
})
class Host {}

describe('OlTableRow', () => {
  let fixture: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    fixture = TestBed.createComponent(Host);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const rows = () => [...el.querySelectorAll('ol-table-row')] as HTMLElement[];

  it('BẪY 1: hàng nằm ĐÚNG trong tbody, không bị đá ra ngoài', () => {
    expect(rows().length).toBe(4);
    for (const r of rows()) {
      expect(r.parentElement?.tagName.toLowerCase()).toBe('tbody');
    }
  });

  it('BẪY 2: host mang class `table-row` — thiếu là ô co sập', () => {
    for (const r of rows()) {
      expect([...r.classList]).toContain('table-row');
    }
  });

  /**
   * Nền phải là token ĐỔI THEO CHẾ ĐỘ. `bg-white-surface` ánh xạ `--bg-white`
   * = `var(--color-white)` ở cả hai chế độ, nên hàng vẫn trắng khi bật chế độ
   * tối còn chữ đã sáng — đo /table ra tương phản 2,6 (ngưỡng WCAG 4,5).
   */
  it('mặc định: nền theo token đổi được chế độ, có viền dưới', () => {
    const cls = [...rows()[0].classList];
    expect(cls).toContain('bg-neutral-primary');
    expect(cls).not.toContain('bg-white-surface');
    expect(cls).toContain('border-b');
    expect(cls).toContain('border-default-subtle');
  });

  it('sọc: nền bg-neutral-secondary-medium (#f9fafb theo Figma)', () => {
    expect([...rows()[1].classList]).toContain('bg-neutral-secondary-medium');
  });

  it('đã chọn: nền bg-brand-softer (#f5f8ff), THẮNG sọc', () => {
    const cls = [...rows()[2].classList];
    expect(cls).toContain('bg-brand-softer');
    expect(cls).not.toContain('bg-neutral-secondary-medium');
    expect(rows()[2].getAttribute('aria-selected')).toBe('true');
  });

  it('vô hiệu: mờ đi và chặn tương tác', () => {
    const cls = [...rows()[3].classList];
    expect(cls).toContain('opacity-50');
    expect(cls).toContain('pointer-events-none');
    expect(rows()[3].getAttribute('aria-disabled')).toBe('true');
  });

  it('hàng đã chọn KHÔNG bật nền di chuột — nếu không nền chọn bị đè', () => {
    expect([...rows()[2].classList]).not.toContain('hover:bg-neutral-tertiary');
    // hàng thường thì có
    expect([...rows()[0].classList]).toContain('hover:bg-neutral-tertiary');
  });

  it('hàng vô hiệu KHÔNG bật nền di chuột', () => {
    expect([...rows()[3].classList]).not.toContain('hover:bg-neutral-tertiary');
  });

  it('chỉ hàng được chọn mang aria-selected, hàng thường để trống', () => {
    expect(rows()[0].hasAttribute('aria-selected')).toBe(false);
    expect(rows()[1].hasAttribute('aria-selected')).toBe(false);
  });
});
