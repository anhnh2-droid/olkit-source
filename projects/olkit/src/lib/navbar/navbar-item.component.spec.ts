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

  const link = () => el.querySelector('a') as HTMLAnchorElement;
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
   * Đổi 2026-09-21: active nay là NỀN ĐẶC brand + chữ trắng + gạch mép trái.
   * Bản cũ dùng `bg-neutral-secondary-medium` (#F9FAFB) — xám trung tính, nổi
   * bật so với nền trang chỉ 1.06 lần nên mục đang mở không rõ.
   *
   * LỆCH FIGMA có chủ ý (Figma ghi #F5F8FF) — người dùng chốt đậm hơn.
   */
  it('active — nền đặc brand, chữ trắng, gạch mép trái', () => {
    setInputs({ active: true });

    expect(classes()).toContain('text-white');
    expect(classes()).toContain('bg-brand');
    expect(classes()).toContain('border-l-4');
    expect(classes()).toContain('border-white');
    // ĐỐI CHỨNG: màu xám cũ phải biến mất
    expect(classes()).not.toContain('bg-neutral-secondary-medium');
    expect(classes()).toContain('font-semibold');
  });

  it('disabled — mờ đi và chặn tương tác, không còn cursor-pointer', () => {
    setInputs({ disabled: true });

    expect(classes()).toContain('opacity-50');
    expect(classes()).toContain('pointer-events-none');
    expect(classes()).not.toContain('cursor-pointer');
    expect(link().getAttribute('aria-disabled')).toBe('true');
  });

  it('giữ luật [&.active] cho routerLinkActive', () => {
    // Tailwind sinh luật từ chính chuỗi này; mất nó thì điều hướng router
    // không còn tô sáng mục đang mở.
    expect(classes()).toContain('[&.active]:text-white');
    expect(classes()).toContain('[&.active]:bg-brand');
    expect(classes()).toContain('[&.active]:border-l-4');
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
   * `hover:bg-neutral-secondary-medium` (0,2,0) thắng `bg-brand` (0,1,0), di
   * chuột vào mục đang mở là nền đặc brand bị thay bằng xám nhạt. Xem chú
   * thích đầy đủ trong `sidebar-item.component.spec.ts`.
   */
  describe('hover không nuốt trạng thái active', () => {
    it('hover nền xám bị chặn bởi not-[.active]', () => {
      // đối chứng dương: phải tìm được class hover, nếu không là chọn nhầm thẻ
      expect(classes().filter((c) => c.includes('hover:bg-')).length).toBeGreaterThan(0);
      expect(classes()).toContain('not-[.active]:hover:bg-neutral-secondary-medium');
      expect(classes()).not.toContain('hover:bg-neutral-secondary-medium');
    });

    it('mục active có hover riêng, đậm hơn; active() gắn class .active', () => {
      expect(classes()).toContain('[&.active]:hover:bg-brand-strong');
      setInputs({ active: true });
      expect(classes()).toContain('active');
      setInputs({ active: false });
      expect(classes()).not.toContain('active');
    });
  });
});
