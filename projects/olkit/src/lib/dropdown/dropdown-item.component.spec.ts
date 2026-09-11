import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DropdownItemComponent } from './dropdown-item.component';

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
describe('DropdownItemComponent — class trạng thái', () => {
  let fixture: ComponentFixture<DropdownItemComponent>;
  let el: HTMLElement;

  /** Ba class màu chữ của ba nhánh — chỉ được có đúng một. */
  const MAU_CHU = ['text-fg-danger', 'text-fg-brand-strong', 'text-body'] as const;

  const the = () => el.querySelector('a') as HTMLAnchorElement;
  const cls = () => [...the().classList];

  const mauChuDangCo = () => cls().filter((c) => (MAU_CHU as readonly string[]).includes(c));

  const dat = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DropdownItemComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(DropdownItemComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('thường — chữ text-body', () => {
    expect(mauChuDangCo()).toEqual(['text-body']);
    expect(cls()).toContain('hover:bg-neutral-tertiary-medium');
  });

  it('selected — nền brand nhạt, chữ brand đậm', () => {
    dat({ selected: true });

    expect(mauChuDangCo()).toEqual(['text-fg-brand-strong']);
    expect(cls()).toContain('bg-brand-softer');
    expect(cls()).toContain('font-semibold');
  });

  it('active cho kết quả giống selected', () => {
    dat({ active: true });

    expect(mauChuDangCo()).toEqual(['text-fg-brand-strong']);
    expect(cls()).toContain('bg-brand-softer');
  });

  it('danger — chữ đỏ, thắng cả trạng thái đang chọn', () => {
    dat({ danger: true, selected: true });

    expect(mauChuDangCo()).toEqual(['text-fg-danger']);
    expect(cls()).toContain('hover:bg-danger-soft');
    expect(cls()).not.toContain('bg-brand-softer');
  });

  it('disabled — mờ đi, chặn tương tác, bỏ khỏi thứ tự tab', () => {
    dat({ disabled: true });

    expect(cls()).toContain('opacity-40');
    expect(cls()).toContain('pointer-events-none');
    expect(cls()).toContain('cursor-not-allowed');
    expect(the().getAttribute('aria-disabled')).toBe('true');
    expect(the().getAttribute('tabindex')).toBe('-1');
  });

  it('không bao giờ có hai class màu chữ cùng lúc ở mọi tổ hợp', () => {
    for (const danger of [false, true]) {
      for (const selected of [false, true]) {
        for (const disabled of [false, true]) {
          dat({ danger, selected, disabled });
          expect({ danger, selected, disabled, soMau: mauChuDangCo().length }).toEqual({
            danger,
            selected,
            disabled,
            soMau: 1,
          });
        }
      }
    }
  });

  it('không còn tên màu thô ở mọi tổ hợp', () => {
    for (const danger of [false, true]) {
      for (const selected of [false, true]) {
        dat({ danger, selected });
        const tho = cls().filter((c) =>
          /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
            c,
          ),
        );
        expect({ danger, selected, mauTho: tho }).toEqual({ danger, selected, mauTho: [] });
      }
    }
  });
});
