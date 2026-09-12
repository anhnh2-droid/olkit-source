import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RichTextEditorComponent } from './rich-text-editor.component';

/**
 * Spec khoá `ol-rich-text-editor` (Figma `ol-rich-text-editor` #1149:49749,
 * trang Forms — bind nút công cụ ở #F9FAFB).
 *
 * Thanh công cụ, hover nút và vạch ngăn đã chuyển sang thang neutral ở vòng
 * dọn token; trước đó dùng bg-gray-50/200/300 kèm bốn cặp `dark:` viết tay.
 */
describe('RichTextEditorComponent', () => {
  let fixture: ComponentFixture<RichTextEditorComponent>;
  let el: HTMLElement;

  const toolbar = () => el.querySelector('div[class*="flex-wrap"]') as HTMLElement;
  const toolbarButtons = () => [...el.querySelectorAll('button')] as HTMLButtonElement[];

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RichTextEditorComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(RichTextEditorComponent);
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

  it('disabled khoá mọi nút công cụ', () => {
    setInputs({ disabled: true });
    for (const n of toolbarButtons()) expect(n.disabled).toBe(true);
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
});
