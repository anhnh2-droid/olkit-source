import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OlNavbarItem } from './navbar-item.component';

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
describe('OlNavbarItem — class trạng thái', () => {
  let fixture: ComponentFixture<OlNavbarItem>;
  let el: HTMLElement;

  const link = () => el.querySelector('a, button') as HTMLElement;
  const classes = () => [...link().classList];

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlNavbarItem],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(OlNavbarItem);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('mặc định — chữ text-body, không có class của trạng thái active', () => {
    expect(classes()).toContain('text-body');
    expect(classes()).not.toContain('font-semibold');
    expect(classes()).toContain('cursor-pointer');
  });

  /**
   * Đồng bộ 2026-09-24: active BÁM THEO `ol-sidebar-item` — nền nhạt
   * `bg-brand-soft` + chữ `text-fg-brand`, KHÔNG gạch mép trái.
   *
   * Ba đời màu (chi tiết trong `sidebar-item.component.ts`):
   *   1. `bg-neutral-secondary-medium` — xám, nổi bật chỉ 1.06 lần
   *   2. `bg-brand` đặc + chữ trắng — rõ nhưng nặng
   *   3. **nay** `bg-brand-soft` + `text-fg-brand`
   *
   * Navbar kẹt ở đời 2 từ 21/09 đến 24/09 vì sidebar đổi sang đời 3 mà navbar
   * không được đổi theo. Spec này khoá cả hai chiều: phải CÓ class đời 3, và
   * phải KHÔNG CÒN class của đời 1 lẫn đời 2 — thiếu chiều thứ hai thì lần
   * sau ai thêm lại nền đặc vẫn xanh.
   */
  it('active — nền brand nhạt, chữ brand, không gạch mép', () => {
    setInputs({ active: true });

    expect(classes()).toContain('text-fg-brand');
    expect(classes()).toContain('bg-brand-soft');
    expect(classes()).toContain('font-semibold');

    // ĐỐI CHỨNG: đời 1 (xám) và đời 2 (nền đặc + gạch) phải biến mất
    expect(classes()).not.toContain('bg-neutral-secondary-medium');
    expect(classes()).not.toContain('bg-brand');
    expect(classes()).not.toContain('text-white');
    expect(classes()).not.toContain('border-l-4');
    expect(classes()).not.toContain('border-white');
  });

  it('disabled — mờ đi và chặn tương tác, không còn cursor-pointer', () => {
    setInputs({ disabled: true });

    expect(classes()).toContain('opacity-50');
    expect(classes()).toContain('pointer-events-none');
    expect(classes()).not.toContain('cursor-pointer');
    // Nhánh trần là <button>: dùng `disabled` gốc — nó còn đưa nút ra khỏi thứ
    // tự Tab, `aria-disabled` thì không. Nhánh <a> không có `disabled` nên giữ
    // `aria-disabled`.
    const el = link();
    if (el instanceof HTMLButtonElement) expect(el.disabled).toBe(true);
    else expect(el.getAttribute('aria-disabled')).toBe('true');
  });

  it('giữ luật [&.active] cho routerLinkActive', () => {
    // Tailwind sinh luật từ chính chuỗi này; mất nó thì điều hướng router
    // không còn tô sáng mục đang mở.
    expect(classes()).toContain('[&.active]:text-fg-brand');
    expect(classes()).toContain('[&.active]:bg-brand-soft');
    expect(classes()).toContain('[&.active]:font-semibold');
  });

  it('không còn tên màu thô ở mọi tổ hợp', () => {
    for (const active of [false, true]) {
      for (const disabled of [false, true]) {
        setInputs({ active, disabled });
        const rawColors = classes().filter((c) =>
          /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
            c,
          ),
        );
        expect({ active, disabled, mauTho: rawColors }).toEqual({ active, disabled, mauTho: [] });
      }
    }
  });

  /**
   * Cùng lỗi với `ol-sidebar-item`: `:hover` tính như một class nên
   * `hover:bg-brand-softer` (0,2,0) thắng `bg-brand-soft` (0,1,0), di chuột
   * vào mục đang mở là nền active bị thay bằng nền hover nhạt hơn — mục trông
   * như mất trạng thái. Xem chú thích đầy đủ trong
   * `sidebar-item.component.spec.ts`.
   */
  describe('hover không nuốt trạng thái active', () => {
    it('hover nền brand nhạt bị chặn bởi not-[.active]', () => {
      // đối chứng dương: phải tìm được class hover, nếu không là chọn nhầm thẻ
      expect(classes().filter((c) => c.includes('hover:bg-')).length).toBeGreaterThan(0);
      expect(classes()).toContain('not-[.active]:hover:bg-brand-softer');
      expect(classes()).not.toContain('hover:bg-brand-softer');
    });

    it('mục active có hover riêng, đậm hơn; active() gắn class .active', () => {
      expect(classes()).toContain('[&.active]:hover:bg-brand-medium');
      setInputs({ active: true });
      expect(classes()).toContain('active');
      setInputs({ active: false });
      expect(classes()).not.toContain('active');
    });
  });
});
