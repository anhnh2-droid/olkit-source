import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OlDropdownItem } from './dropdown-item.component';

/**
 * Spec khoá class trạng thái của `ol-dropdown-item`.
 *
 * `itemClasses()` chia ba nhánh LOẠI TRỪ bằng ba-ngôi lồng nhau:
 *
 *   danger            text-fg-danger        · hover:bg-danger-soft
 *   selected/active   bg-brand-softer       · text-fg-brand-strong · font-semibold
 *   thường            text-body             · hover:bg-neutral-tertiary-medium
 *
 * rồi cộng thêm `opacity-40 pointer-events-none cursor-not-allowed` khi
 * `disabled()`. Ba nhánh màu chữ không được phép cùng xuất hiện.
 *
 * `font-medium` gắn vô điều kiện còn `font-semibold` chỉ ở nhánh đang chọn —
 * đo trên DOM thật thì `font-semibold` (600) thắng `font-medium` (500), đúng ý
 * người viết, nhưng nhờ thứ tự luật CSS chứ không nhờ loại trừ tường minh.
 */
describe('OlDropdownItem — class trạng thái', () => {
  let fixture: ComponentFixture<OlDropdownItem>;
  let el: HTMLElement;

  /** Ba class màu chữ của ba nhánh — chỉ được có đúng một. */
  const TEXT_COLORS = ['text-fg-danger', 'text-fg-brand-strong', 'text-body'] as const;

  const link = () => el.querySelector('a') as HTMLAnchorElement;
  const classes = () => [...link().classList];

  const currentTextColors = () =>
    classes().filter((c) => (TEXT_COLORS as readonly string[]).includes(c));

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlDropdownItem],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(OlDropdownItem);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('thường — chữ text-body', () => {
    expect(currentTextColors()).toEqual(['text-body']);
    expect(classes()).toContain('hover:bg-neutral-tertiary-medium');
  });

  it('selected — nền brand nhạt, chữ brand đậm', () => {
    setInputs({ selected: true });

    expect(currentTextColors()).toEqual(['text-fg-brand-strong']);
    expect(classes()).toContain('bg-brand-softer');
    expect(classes()).toContain('font-semibold');
  });

  it('active cho kết quả giống selected', () => {
    setInputs({ active: true });

    expect(currentTextColors()).toEqual(['text-fg-brand-strong']);
    expect(classes()).toContain('bg-brand-softer');
  });

  it('danger — chữ đỏ, thắng cả trạng thái đang chọn', () => {
    setInputs({ danger: true, selected: true });

    expect(currentTextColors()).toEqual(['text-fg-danger']);
    expect(classes()).toContain('hover:bg-danger-soft');
    expect(classes()).not.toContain('bg-brand-softer');
  });

  it('disabled — mờ đi, chặn tương tác, bỏ khỏi thứ tự tab', () => {
    setInputs({ disabled: true });

    expect(classes()).toContain('opacity-40');
    expect(classes()).toContain('pointer-events-none');
    expect(classes()).toContain('cursor-not-allowed');
    expect(link().getAttribute('aria-disabled')).toBe('true');
    expect(link().getAttribute('tabindex')).toBe('-1');
  });

  it('không bao giờ có hai class màu chữ cùng lúc ở mọi tổ hợp', () => {
    for (const danger of [false, true]) {
      for (const selected of [false, true]) {
        for (const disabled of [false, true]) {
          setInputs({ danger, selected, disabled });
          expect({ danger, selected, disabled, colorCount: currentTextColors().length }).toEqual({
            danger,
            selected,
            disabled,
            colorCount: 1,
          });
        }
      }
    }
  });

  it('không còn tên màu thô ở mọi tổ hợp', () => {
    for (const danger of [false, true]) {
      for (const selected of [false, true]) {
        setInputs({ danger, selected });
        const rawColors = classes().filter((c) =>
          /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
            c,
          ),
        );
        expect({ danger, selected, rawColorNames: rawColors }).toEqual({
          danger,
          selected,
          rawColorNames: [],
        });
      }
    }
  });
});
