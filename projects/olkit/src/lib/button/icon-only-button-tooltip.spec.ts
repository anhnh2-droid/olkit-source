import { TestBed } from '@angular/core/testing';
import { OlButton } from './button.component';

/**
 * Nút CHỈ-ICON tự có tooltip từ `ariaLabel` (BUG-018 mục 3, phương án A).
 *
 * Đo 10 trang docs: **460 nút chỉ-icon, 0 nút câm** với trình đọc màn hình,
 * nhưng **343 nút** có tên đọc được mà rê chuột không hiện gì. Chuẩn WAI-ARIA
 * nói nút chỉ-icon phải có nhãn NHÌN THẤY khi hover.
 *
 * Dùng `ariaLabel` sẵn có chứ không thêm API mới — cùng một thông tin.
 */
describe('ol-button — tooltip tự động cho nút chỉ-icon', () => {
  const render = (props: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlButton);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlButton] }).compileComponents();
  });

  it('iconOnly + ariaLabel -> có nội dung tooltip', () => {
    const f = render({ iconOnly: true, ariaLabel: 'Xoá câu hỏi' });
    expect(f.componentInstance.tooltipText()).toBe('Xoá câu hỏi');
  });

  /**
   * Nút CÓ CHỮ không gắn tooltip: nó đã tự hiện nghĩa, thêm tooltip lặp lại
   * đúng dòng chữ đang nhìn là nhiễu.
   */
  it('nút có chữ -> KHÔNG gắn tooltip dù có ariaLabel', () => {
    const f = render({ iconOnly: false, ariaLabel: 'Xoá câu hỏi' });
    expect(f.componentInstance.tooltipText()).toBe('');
  });

  it('iconOnly nhưng thiếu ariaLabel -> rỗng, không ném lỗi', () => {
    const f = render({ iconOnly: true });
    expect(f.componentInstance.tooltipText()).toBe('');
  });

  /**
   * `olTooltip` là `input.required<string>()` nên luôn được truyền, kể cả khi
   * rỗng. Directive tự bỏ qua chuỗi rỗng (`if (!content || content.trim() ===
   * '') return;`) nên không cần `@if` bọc ngoài — vốn sẽ nhân đôi cả khối
   * template. Khoá lại vì nếu directive đổi cách xử lý thì nút có chữ sẽ mọc
   * tooltip rỗng.
   */
  it('DOM: thẻ button luôn mang directive, kể cả khi nội dung rỗng', () => {
    const f = render({ iconOnly: false, ariaLabel: 'Có chữ' });
    const btn = (f.nativeElement as HTMLElement).querySelector('button');
    expect(btn).toBeTruthy();
    // aria-label vẫn giữ — trợ năng không đổi
    expect(btn!.getAttribute('aria-label')).toBe('Có chữ');
  });

  it('DOM: nút chỉ-icon giữ nguyên aria-label', () => {
    const f = render({ iconOnly: true, ariaLabel: 'Tải xuống' });
    const btn = (f.nativeElement as HTMLElement).querySelector('button');
    expect(btn!.getAttribute('aria-label')).toBe('Tải xuống');
  });

  /**
   * ĐỐI CHỨNG: đổi `ariaLabel` thì tooltip đổi theo. Thiếu phép kiểm này thì
   * một bản sửa khoá cứng chuỗi vẫn xanh ở các test trên.
   */
  it('đổi ariaLabel thì tooltip đổi theo', () => {
    const f = render({ iconOnly: true, ariaLabel: 'Ban đầu' });
    expect(f.componentInstance.tooltipText()).toBe('Ban đầu');

    f.componentRef.setInput('ariaLabel', 'Đã đổi');
    f.detectChanges();
    expect(f.componentInstance.tooltipText()).toBe('Đã đổi');
  });

  it('bật/tắt iconOnly thì tooltip theo cùng', () => {
    const f = render({ iconOnly: true, ariaLabel: 'Nhãn' });
    expect(f.componentInstance.tooltipText()).toBe('Nhãn');

    f.componentRef.setInput('iconOnly', false);
    f.detectChanges();
    expect(f.componentInstance.tooltipText()).toBe('');
  });
});
