import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavbarItemComponent } from './navbar-item.component';

/**
 * Spec khoá class trạng thái của `ol-navbar-item`.
 *
 * Khối `itemClasses()` gắn `text-body` + `font-medium` VÔ ĐIỀU KIỆN rồi gắn
 * thêm `text-fg-brand` + `font-semibold` khi `active()`. Hai cặp này cùng
 * thuộc tính nên cùng nằm trên thẻ, và trình duyệt chọn theo THỨ TỰ LUẬT
 * trong file CSS. Đo trên DOM thật: `text-fg-brand` (#2B4182) thắng
 * `text-body` (#4A5565), `font-semibold` (600) thắng `font-medium` (500) —
 * tức đúng ý người viết, nhưng nhờ thứ tự sinh luật của Tailwind chứ không
 * nhờ loại trừ tường minh. Spec này khoá lại hành vi đó.
 *
 * `[&.active]:*` cũng đã kiểm là SINH CSS thật (thêm class `active` vào thẻ
 * làm màu đổi #4A5565 -> #2B4182), nên `routerLinkActive` có tác dụng.
 */
describe('NavbarItemComponent — class trạng thái', () => {
  let fixture: ComponentFixture<NavbarItemComponent>;
  let el: HTMLElement;

  const the = () => el.querySelector('a') as HTMLAnchorElement;
  const cls = () => [...the().classList];

  const dat = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarItemComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(NavbarItemComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('mặc định — chữ text-body, không có class của trạng thái active', () => {
    expect(cls()).toContain('text-body');
    expect(cls()).not.toContain('font-semibold');
    expect(cls()).toContain('cursor-pointer');
  });

  it('active — thêm text-fg-brand, nền và chữ đậm theo Figma', () => {
    dat({ active: true });

    expect(cls()).toContain('text-fg-brand');
    expect(cls()).toContain('bg-neutral-secondary-medium');
    expect(cls()).toContain('font-semibold');
  });

  it('disabled — mờ đi và chặn tương tác, không còn cursor-pointer', () => {
    dat({ disabled: true });

    expect(cls()).toContain('opacity-50');
    expect(cls()).toContain('pointer-events-none');
    expect(cls()).not.toContain('cursor-pointer');
    expect(the().getAttribute('aria-disabled')).toBe('true');
  });

  it('giữ luật [&.active] cho routerLinkActive', () => {
    // Tailwind sinh luật từ chính chuỗi này; mất nó thì điều hướng router
    // không còn tô sáng mục đang mở.
    expect(cls()).toContain('[&.active]:text-fg-brand');
    expect(cls()).toContain('[&.active]:bg-neutral-secondary-medium');
    expect(cls()).toContain('[&.active]:font-semibold');
  });

  it('không còn tên màu thô ở mọi tổ hợp', () => {
    for (const active of [false, true]) {
      for (const disabled of [false, true]) {
        dat({ active, disabled });
        const tho = cls().filter((c) =>
          /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
            c,
          ),
        );
        expect({ active, disabled, mauTho: tho }).toEqual({ active, disabled, mauTho: [] });
      }
    }
  });
});
