import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OlSidebarItem } from './sidebar-item.component';

/**
 * Spec khoá class trạng thái của `ol-sidebar-item`.
 *
 * Cùng khuôn với `navbar-item`: `text-body` + `font-medium` gắn vô điều kiện,
 * `text-fg-brand` + `font-semibold` gắn thêm khi `active()`. Đo trên DOM thật
 * cho thấy class trạng thái thắng class mặc định (#2B4182 thắng #4A5565,
 * 600 thắng 500) nhờ thứ tự luật CSS.
 *
 * Template có BA nhánh (`routerLink` · `href` · không có cả hai) nhưng cả ba
 * đều dùng chung `itemClasses()`, nên chỉ cần kiểm một nhánh là đủ cho class.
 * Spec đặt sẵn `routerLink` để luôn render nhánh `<a>` — nhánh mặc định dựng
 * ra một `<div>`, chọn nhầm thẻ thì phép đo vô nghĩa.
 */
describe('OlSidebarItem — class trạng thái', () => {
  let fixture: ComponentFixture<OlSidebarItem>;
  let el: HTMLElement;

  const link = () => el.querySelector('a') as HTMLAnchorElement;
  const classes = () => [...link().classList];

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlSidebarItem],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(OlSidebarItem);
    el = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('routerLink', '/trang-chu');
    fixture.detectChanges();
  });

  it('mặc định — chữ text-body, chưa có class của trạng thái active', () => {
    expect(classes()).toContain('text-body');
    expect(classes()).not.toContain('font-semibold');
    expect(classes()).toContain('cursor-pointer');
  });

  /**
   * Ba đời màu active, ghi lại để không quay vòng:
   *
   *   1. `bg-neutral-secondary-medium` (#F9FAFB) — xám trung tính, nổi bật so
   *      với nền trang chỉ 1.06 lần nên mục đang mở không rõ
   *   2. `bg-brand` (#2B4182) + chữ trắng — rõ nhưng nặng
   *   3. **hiện tại** `bg-brand-soft` (#E3EAFF = brand-100) + `text-fg-brand`
   *
   * Chữ phải đổi theo nền: `text-white` trên nền nhạt tương phản 1.9, không
   * đọc nổi.
   */
  it('active — nền nhạt brand, chữ brand, KHÔNG gạch mép trái', () => {
    setInputs({ active: true });

    expect(classes()).toContain('bg-brand-soft');
    expect(classes()).toContain('text-fg-brand');
    expect(classes()).toContain('font-semibold');

    // Gạch 4px đã gỡ: nền đã đánh dấu đủ, và gạch ăn 4px làm chữ lệch hàng
    expect(classes()).not.toContain('border-l-4');
    expect(classes()).not.toContain('border-brand');

    // ĐỐI CHỨNG: cả hai màu đời trước phải biến mất
    expect(classes()).not.toContain('bg-neutral-secondary-medium');
    expect(classes()).not.toContain('text-white');
  });

  it('badge sidebar: không viền, cao 20px, tối thiểu 20px, đệm ngang 4px', () => {
    setInputs({ badge: 12, badgeColor: 'danger' });
    const badge = el.querySelector('ol-badge') as HTMLElement;

    for (const c of [
      '[&>span]:h-5',
      '[&>span]:min-w-5',
      '[&>span]:px-1',
      '[&>span]:justify-center',
    ]) {
      expect([...badge.classList]).toContain(c);
    }
    expect([...badge.classList]).toContain('inline-flex');
    expect([...badge.querySelector('span')!.classList]).toContain('border-transparent');
    // Đứng ngoài ol-sidebar thì không thu gọn: badge nằm trong luồng
    expect([...badge.classList]).not.toContain('absolute');
  });

  it('disabled — mờ đi và chặn tương tác, không còn cursor-pointer', () => {
    setInputs({ disabled: true });

    expect(classes()).toContain('opacity-50');
    expect(classes()).toContain('pointer-events-none');
    expect(classes()).not.toContain('cursor-pointer');
  });

  it('giữ luật [&.active] cho routerLinkActive, và không kèm gạch', () => {
    expect(classes()).toContain('[&.active]:text-fg-brand');
    expect(classes()).toContain('[&.active]:bg-brand-soft');
    expect(classes()).toContain('[&.active]:font-semibold');
    expect(classes()).not.toContain('[&.active]:border-l-4');
    expect(classes()).not.toContain('[&.active]:border-brand');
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
        expect({ active, disabled, rawColorNames: rawColors }).toEqual({
          active,
          disabled,
          rawColorNames: [],
        });
      }
    }
  });

  /**
   * Figma `ol-sidebar-item` (#1149:82699) để `cornerRadius: 12` ở 7/8 variant
   * (riêng `Collapsed` là 0 vì đó là khung gộp, không phải một mục). Thang bo
   * góc: `--radius-md` là 12px, `--radius-xl` là **24px** — `rounded-xl` gấp
   * đôi thiết kế.
   */
  it('bo 12px — rounded-md, KHÔNG phải rounded-xl (24px)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const itemEl = el.querySelector('a, button, div') as HTMLElement;
    expect([...itemEl.classList]).toContain('rounded-md');
    expect([...itemEl.classList]).not.toContain('rounded-xl');
  });

  /**
   * Hover KHÔNG được xoá trạng thái active.
   *
   * `:hover` tính như một class, nên `hover:bg-neutral-secondary-medium` đạt
   * độ đặc hiệu (0,2,0) và thắng `bg-brand` (0,1,0) của mục active — thắng
   * bất kể thứ tự luật, nên đảo vị trí trong chuỗi class KHÔNG sửa được. Hậu
   * quả: di chuột vào mục đang mở thì nền đặc brand bị thay bằng xám nhạt.
   *
   * Cách chặn: `not-[.active]:hover:` cho nhánh thường và
   * `[&.active]:hover:bg-brand-strong` cho nhánh active.
   *
   * ## Vì sao kiểm CLASS chứ không kiểm màu
   *
   * jsdom không tính CSS của Tailwind nên `getComputedStyle` ở đây luôn trả
   * màu rỗng. Màu thật đã đo trên Chrome bằng hover thật:
   *
   *   sáng — active thường #2B4182, active hover **#203165** (đậm hơn)
   *   tối  — active thường #5168AC, active hover **#2B4182**, tương phản 9,63
   *   mục thường hover vẫn #F9FAFB như cũ, không đổi hành vi
   */
  describe('hover không nuốt trạng thái active', () => {
    it('hover nền nhạt bị chặn bởi not-[.active]', () => {
      const cls = classes();
      // đối chứng dương: phải tìm được class hover, nếu không là chọn nhầm thẻ
      const hoverBg = cls.filter((c) => c.includes('hover:bg-'));
      expect(hoverBg.length).toBeGreaterThan(0);

      // Nền hover CHỈ được gắn kèm `not-[.active]`. Dạng trần sẽ thắng nền
      // active vì `:hover` đạt độ đặc hiệu (0,2,0) so với (0,1,0).
      expect(cls).toContain('not-[.active]:hover:bg-brand-softer');
      expect(cls).not.toContain('hover:bg-brand-softer');
    });

    it('mục active có hover riêng, đậm hơn một bậc', () => {
      // brand-200 so với nền active brand-100 — vẫn đọc được chữ brand, và
      // vẫn phân biệt được với hover của mục thường (brand-50).
      expect(classes()).toContain('[&.active]:hover:bg-brand-medium');
    });

    /**
     * `active()` phải gắn luôn class `.active` — nếu không, hai selector trên
     * chỉ bắt được nhánh `routerLinkActive` (class do router gắn lúc chạy),
     * còn nhánh truyền input sẽ rơi về hover xám.
     */
    it('active() gắn class .active để hai selector trên bắt được', () => {
      setInputs({ active: true });
      expect(classes()).toContain('active');

      setInputs({ active: false });
      expect(classes()).not.toContain('active');
    });
  });
});
