import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlButton } from './button.component';
import { OlIcon } from '../icon/icon.component';

/**
 * `iconOnly` ẩn slot mặc định bằng `sr-only` để nút chỉ-icon vẫn có tên đọc
 * được. Nhưng phần lớn nơi dùng đặt CHÍNH ICON ở slot đó —
 * `<ol-button [iconOnly]><ol-icon /></ol-button>`, **16/17 chỗ trong repo** —
 * nên icon bị ẩn theo và nút TRỐNG TRƠN.
 *
 * Đo 2026-09-17 trên nhóm chọn khung xem của docs: 3 nút, **0 icon nhìn thấy**.
 * Sau khi sửa, đo lại trên trình duyệt thật (cổng 4290, `/buttons`): **89/89**
 * icon hiện, `position: static`, `clip-path: none`, kích thước thật 16×16.
 *
 * Bản sửa nằm ở CSS của component (`[data-noi-dung].sr-only:has(...)`), không
 * ở TypeScript: `contentChildren(OlIcon)` bắt CẢ icon có `[leftIcon]` (đo được
 * 1 và 1) vì nó không biết icon rơi vào slot nào.
 *
 * JSDOM KHÔNG áp `:has()` nên spec này khoá RÀNG BUỘC ở tầng DOM — icon phải
 * nằm trong `[data-noi-dung]` và luật CSS phải còn trong `styles`. Phép đo
 * hiển thị thật đã làm trên Chrome, ghi lại ở trên.
 */
@Component({
  standalone: true,
  imports: [OlButton, OlIcon],
  template: `
    <ol-button [iconOnly]="true" ariaLabel="Chỉ icon ở slot mặc định">
      <ol-icon name="star" size="sm" />
    </ol-button>
    <ol-button [iconOnly]="true" ariaLabel="Icon qua leftIcon">
      <ol-icon leftIcon name="star" size="sm" />
    </ol-button>
    <ol-button [iconOnly]="true" ariaLabel="Chỉ có chữ">Ẩn chữ này</ol-button>
  `,
})
class Host {}

describe('OlButton — iconOnly không được nuốt icon ở slot mặc định', () => {
  let f: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    el = f.nativeElement as HTMLElement;
    f.detectChanges();
  });

  const buttons = () => [...el.querySelectorAll('ol-button')];
  const contentSlot = (i: number) => buttons()[i].querySelector('[data-noi-dung]') as HTMLElement;

  it('đối chứng dương: dựng đủ 3 nút', () => {
    expect(buttons().length).toBe(3);
  });

  it('icon ở slot mặc định vẫn nằm trong DOM, trong ô nội dung', () => {
    const icon = contentSlot(0).querySelector('ol-icon');
    expect(icon).toBeTruthy();
  });

  it('icon qua [leftIcon] KHÔNG rơi vào ô nội dung', () => {
    expect(contentSlot(1).querySelector('ol-icon')).toBeNull();
    expect(buttons()[1].querySelector('ol-icon')).toBeTruthy();
  });

  it('nút chỉ có chữ thì ô nội dung mang sr-only và KHÔNG có icon', () => {
    expect([...contentSlot(2).classList]).toContain('sr-only');
    expect(contentSlot(2).querySelector('ol-icon')).toBeNull();
    expect(contentSlot(2).textContent?.trim()).toBe('Ẩn chữ này');
  });

  /**
   * Khoá chính LUẬT CSS. JSDOM không áp `:has()` nên không đo được hiển thị ở
   * đây — nhưng nếu ai gỡ luật này thì icon biến mất trên trình duyệt thật mà
   * mọi test DOM vẫn xanh. Đó đúng là cách lỗi cũ lọt qua.
   */
  it('luật CSS trả ô nội dung về luồng khi nó CÓ icon vẫn còn', () => {
    const css = (OlButton as unknown as { ɵcmp: { styles: string[] } }).ɵcmp.styles.join('\n');
    expect(css).toContain(':has(');
    expect(css).toMatch(/position\s*:\s*static/);
    expect(css).toMatch(/clip-path\s*:\s*none/);
  });

  it('ariaLabel vẫn ra thuộc tính — nút chỉ-icon phải có tên đọc được', () => {
    expect(buttons()[0].querySelector('button')?.getAttribute('aria-label')).toBe(
      'Chỉ icon ở slot mặc định',
    );
  });
});
