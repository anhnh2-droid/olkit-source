import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  DocApiTableComponent,
  type DocApiEvent,
  type DocApiMethod,
  type DocApiProperty,
} from './doc-api-table.component';

/**
 * Spec đầu tiên của docs app. Trước đó `src/` KHÔNG có file spec nào — target
 * test chỉ nhắm `projects/olkit`, nên mọi lỗi trong component dùng chung của
 * docs đều không ai chặn.
 */
describe('DocApiTableComponent', () => {
  let fixture: ComponentFixture<DocApiTableComponent>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  const props: DocApiProperty[] = [
    { name: 'size', type: "'sm' | 'lg'", default: "'sm'", description: 'Kích thước.' },
    { name: 'label', type: 'string', description: 'Nhãn hiển thị.' },
  ];
  const events: DocApiEvent[] = [
    { name: 'changed', type: 'output<boolean>', description: 'Bắn khi đổi.' },
  ];
  const methods: DocApiMethod[] = [{ name: 'reset', description: 'Đặt lại.' }];

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DocApiTableComponent] }).compileComponents();
    fixture = TestBed.createComponent(DocApiTableComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('không có dữ liệu thì không dựng bảng rỗng', () => {
    expect(el.querySelectorAll('table').length).toBe(0);
  });

  it('chỉ dựng bảng cho mảng có dữ liệu', () => {
    setInputs({ properties: props });
    expect(el.querySelectorAll('table').length).toBe(1);

    setInputs({ events, methods });
    expect(el.querySelectorAll('table').length).toBe(3);
  });

  it('bảng Properties đúng 4 cột theo thứ tự đã chốt', () => {
    setInputs({ properties: props });
    const headers = [...el.querySelectorAll('table thead th')].map((th) => th.textContent?.trim());
    expect(headers).toEqual(['Property', 'Type', 'Default', 'Description']);
  });

  it('thiếu default thì hiện dấu gạch, không để trống', () => {
    setInputs({ properties: props });
    const rows = [...el.querySelectorAll('table tbody tr')];
    expect(rows.length).toBe(2);
    // hàng thứ hai (label) không khai default
    expect(rows[1].textContent).toContain('-');
  });

  it('componentName hiện trong thẻ code, không truyền thì không dựng khối đầu', () => {
    expect(el.querySelector('code')).toBeNull();

    setInputs({ componentName: 'ol-button' });
    expect(el.querySelector('code')?.textContent?.trim()).toBe('<ol-button>');
  });

  /**
   * `title` khai là `input()` nhưng template HARDCODE chuỗi 'API Reference' —
   * truyền giá trị khác không có tác dụng. Cùng họ lỗi `ol-footer.container`:
   * Angular không kiểm input có được đọc hay không nên build vẫn xanh.
   */
  it('title đổi được tiêu đề khối', () => {
    setInputs({ componentName: 'ol-button', title: 'Tham chiếu thuộc tính' });
    const titles = [...el.querySelectorAll('span')].map((s) => s.textContent?.trim());
    expect(titles).toContain('Tham chiếu thuộc tính');
  });

  it('không truyền title thì giữ mặc định API Reference', () => {
    setInputs({ componentName: 'ol-button' });
    const titles = [...el.querySelectorAll('span')].map((s) => s.textContent?.trim());
    expect(titles).toContain('API Reference');
  });

  /**
   * Ba tiêu đề bảng phải là `h3`. Trang docs đi h1 → h2 (tên mục) → h3; dùng
   * `h4` như bản cũ thì nhảy bậc h2→h4 — đo 61 trang thấy **17 lượt** đến từ
   * component này, nhiều nhất trong docs app.
   */
  it('ba tiêu đề bảng dùng h3, không nhảy bậc', () => {
    setInputs({
      properties: [{ name: 'color', type: 'string', default: "''", description: 'Màu' }],
      events: [{ name: 'click', type: 'MouseEvent', description: 'Bấm' }],
      methods: [{ name: 'focus()', params: '—', returns: 'void', description: 'Tiêu điểm' }],
    });
    const levels = [...el.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => h.tagName);
    expect(levels).toEqual(['H3', 'H3', 'H3']);
  });
});
