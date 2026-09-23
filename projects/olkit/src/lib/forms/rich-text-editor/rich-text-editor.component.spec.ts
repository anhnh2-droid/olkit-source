import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlRichTextEditor } from './rich-text-editor.component';

/**
 * Spec khoá `ol-rich-text-editor` (Figma `ol-rich-text-editor` #1149:49749).
 *
 * Kiểm tra toàn diện:
 *   - Thanh công cụ và token màu nền/hover
 *   - Trạng thái vô hiệu hóa (disabled) khoá toàn bộ nút
 *   - Triển khai ControlValueAccessor (writeValue, setDisabledState, registerOnChange, registerOnTouched)
 *   - Các hàm định dạng văn bản: formatText, insertList (thứ tự / không thứ tự), insertLink, insertCodeBlock
 *   - Đồng bộ hai chiều qua onModelChange()
 *   - Các thuộc tính nhãn (label), gợi ý (placeholder), helperText và id
 */
describe('OlRichTextEditor', () => {
  let fixture: ComponentFixture<OlRichTextEditor>;
  let component: OlRichTextEditor;
  let el: HTMLElement;

  const toolbar = () => el.querySelector('div[class*="flex-wrap"]') as HTMLElement;
  const toolbarButtons = () => [...el.querySelectorAll('button')] as HTMLButtonElement[];
  const textarea = () => el.querySelector('textarea') as HTMLTextAreaElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlRichTextEditor],
    }).compileComponents();
    fixture = TestBed.createComponent(OlRichTextEditor);
    component = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('thanh công cụ dùng token nền, không dùng bậc số', () => {
    expect([...toolbar().classList]).toContain('bg-neutral-secondary-medium/70');
  });

  it('nút công cụ đổi nền theo token khi rê chuột', () => {
    for (const n of toolbarButtons()) {
      if (!n.classList.contains('rounded-lg')) continue;
      expect([...n.classList]).toContain('hover:bg-neutral-tertiary-medium');
    }
  });

  it('disabled khoá mọi nút công cụ và ô textarea', () => {
    setInputs({ disabled: true });
    for (const n of toolbarButtons()) expect(n.disabled).toBe(true);
    expect(textarea().disabled).toBe(true);
  });

  it('không còn tên màu thô và chỉ còn đúng một cặp dark: ở vòng focus', () => {
    const classes = [...el.querySelectorAll('*')].flatMap((n) => [...n.classList]);
    const rawColors = classes.filter((c) =>
      /^(?:(?:dark|hover|focus):)*(?:bg|text|border|placeholder)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
        c,
      ),
    );
    expect([...new Set(rawColors)]).toEqual([]);

    const dark = [...new Set(classes.filter((c) => c.startsWith('dark:')))];
    expect(dark).toEqual(['dark:focus-within:ring-brand-950']);
  });

  describe('triển khai ControlValueAccessor & Binding', () => {
    it('writeValue() cập nhật giá trị value và textarea', () => {
      component.writeValue('Nội dung soạn thảo ban đầu');
      fixture.detectChanges();

      expect(component.value()).toBe('Nội dung soạn thảo ban đầu');
      expect(component.currentValue).toBe('Nội dung soạn thảo ban đầu');
    });

    it('setDisabledState() cập nhật trạng thái disabled', () => {
      component.setDisabledState(true);
      fixture.detectChanges();
      expect(component.disabled()).toBe(true);

      component.setDisabledState(false);
      fixture.detectChanges();
      expect(component.disabled()).toBe(false);
    });

    it('onModelChange() cập nhật đồng thời cả content và value', () => {
      component.onModelChange('Đoạn văn mới cập nhật');
      expect(component.value()).toBe('Đoạn văn mới cập nhật');
      expect(component.content()).toBe('Đoạn văn mới cập nhật');
    });

    it('registerOnChange() nhận hàm callback khi thay đổi', () => {
      let registered = false;
      component.registerOnChange(() => (registered = true));
      expect(registered).toBe(false);
    });

    it('registerOnTouched() đăng ký hàm callback onTouched', () => {
      let touched = false;
      component.registerOnTouched(() => (touched = true));
      expect(touched).toBe(false);
    });
  });

  describe('các tiện ích định dạng văn bản', () => {
    beforeEach(() => {
      component.writeValue('');
      fixture.detectChanges();
    });

    it('formatText() chèn tiền tố và hậu tố bao bọc văn bản', () => {
      component.formatText('**', '**', 'chữ đậm');
      expect(component.currentValue).toContain('**chữ đậm**');
    });

    it('insertList(false) chèn danh sách gạch đầu dòng', () => {
      component.insertList(false);
      expect(component.currentValue).toContain('- Mục danh sách');
    });

    it('insertList(true) chèn danh sách có thứ tự số', () => {
      component.insertList(true);
      expect(component.currentValue).toContain('1. Mục danh sách');
    });

    it('insertLink() chèn cú pháp liên kết markdown', () => {
      component.insertLink();
      expect(component.currentValue).toContain('[Tiêu đề liên kết](https://example.com)');
    });

    it('insertCodeBlock() chèn khối mã code block', () => {
      component.insertCodeBlock();
      expect(component.currentValue).toContain('```typescript\n// Viết code ở đây\n```');
    });
  });

  describe('nhãn, gợi ý và trợ năng', () => {
    it('hiển thị nhãn label khi được truyền vào', () => {
      setInputs({ label: 'Nội dung bài viết' });
      const label = el.querySelector('label');
      expect(label).toBeTruthy();
      expect(label?.textContent).toContain('Nội dung bài viết');
    });

    it('placeholder hiển thị trên textarea', () => {
      setInputs({ placeholder: 'Mời bạn soạn thảo...' });
      expect(textarea().placeholder).toBe('Mời bạn soạn thảo...');
    });

    it('helperText hiển thị và liên kết aria-describedby', () => {
      setInputs({ helperText: 'Tối đa 5.000 ký tự' });
      const helper = el.querySelector(`#${component.helperId()}`);
      expect(helper).toBeTruthy();
      expect(helper?.textContent).toContain('Tối đa 5.000 ký tự');
      expect(textarea().getAttribute('aria-describedby')).toBe(component.helperId());
    });
  });
});
