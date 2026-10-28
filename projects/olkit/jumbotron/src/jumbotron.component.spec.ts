import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlJumbotron, type JumbotronVariant } from './jumbotron.component';

/**
 * Spec khoá `ol-jumbotron` (Figma trang ⤷ Jumbotron).
 *
 * Kiểm tra toàn diện:
 *   - Các biến thể: brand, dark, gradient, light
 *   - Tiêu đề, phụ đề và nội dung hiển thị
 *   - Bậc thẻ tiêu đề headingLevel (h1–h6)
 *   - Huy hiệu badgeText và lớp màu badgeClasses đạt chuẩn WCAG AA
 */
describe('OlJumbotron', () => {
  let fixture: ComponentFixture<OlJumbotron>;
  let component: OlJumbotron;
  let el: HTMLElement;

  const wrapper = () => el.firstElementChild as HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlJumbotron] }).compileComponents();
    fixture = TestBed.createComponent(OlJumbotron);
    component = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('mỗi biến thể dựng đúng một vỏ', () => {
    for (const variant of ['brand', 'dark', 'gradient', 'light'] as JumbotronVariant[]) {
      setInputs({ variant });
      expect({ variant, co: !!wrapper() }).toEqual({ variant, co: true });
    }
  });

  it('biến thể brand đi qua token, không dùng bậc số', () => {
    setInputs({ variant: 'brand' });
    const rawColors = [...wrapper().classList].filter((c) =>
      /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
        c,
      ),
    );
    expect(rawColors).toEqual([]);
  });

  it('tiêu đề và phụ đề hiện đúng nội dung', () => {
    setInputs({
      title: 'Ôn Luyện',
      subtitle: 'Học mọi lúc',
    });

    const text = el.textContent ?? '';
    expect(text).toContain('Ôn Luyện');
    expect(text).toContain('Học mọi lúc');
  });

  describe('bậc tiêu đề headingLevel', () => {
    it('mặc định render thẻ h1', () => {
      setInputs({ title: 'Khởi đầu môn Toán' });
      const h1 = el.querySelector('h1');
      expect(h1).toBeTruthy();
      expect(h1?.textContent).toContain('Khởi đầu môn Toán');
    });

    it('headingLevel=2 render thẻ h2', () => {
      setInputs({ title: 'Chuyên đề Vật lí', headingLevel: 2 });
      expect(el.querySelector('h2')).toBeTruthy();
      expect(el.querySelector('h1')).toBeNull();
    });

    it('headingLevel 1..6 render đúng thẻ tương ứng', () => {
      for (const level of [1, 2, 3, 4, 5, 6] as const) {
        setInputs({ title: `Bậc H${level}`, headingLevel: level });
        expect(el.querySelector(`h${level}`)).toBeTruthy();
      }
    });
  });

  describe('huy hiệu badgeText & độ tương phản', () => {
    it('có badgeText thì render khối huy hiệu', () => {
      setInputs({ badgeText: 'Mới ra mắt' });
      const badge = el.querySelector('span');
      expect(badge?.textContent).toContain('Mới ra mắt');
    });

    it('variant="light" dùng màu cảnh báo nhẹ để đạt chuẩn WCAG AA', () => {
      setInputs({ variant: 'light', badgeText: 'Thông báo' });
      const classes = component.badgeClasses();
      expect(classes).toContain('bg-warning-soft');
      expect(classes).toContain('text-fg-warning');
    });

    it('các variant nền tối dùng chữ vàng trên nền mờ', () => {
      for (const v of ['brand', 'dark', 'gradient'] as JumbotronVariant[]) {
        setInputs({ variant: v, badgeText: 'Nổi bật' });
        const classes = component.badgeClasses();
        expect(classes).toContain('text-fg-yellow');
        expect(classes).toContain('bg-white/5');
      }
    });
  });
});

/**
 * BUG-035 — dòng mô tả trên nền brand phải là chữ TRẮNG.
 *
 * Bản cũ dùng `text-fg-brand-soft`, mà `--text-brand-soft` lật theo nền TRANG
 * (brand-100 ở sáng, brand-900 ở tối). Jumbotron tự tô gradient brand đậm ở
 * CẢ HAI chế độ nên lật xong thành xanh đậm trên xanh đậm — đo /jumbotron:
 * sáng 1,20 · tối 1,29, ảnh chụp cho thấy chữ chìm hẳn.
 *
 * Cùng loại lỗi với BUG-032 (`ol-banner` nút vàng trên nền vàng): token lật
 * đúng, nhưng lật theo nền trang trong khi component có nền riêng.
 */
describe('OlJumbotron — màu chữ mô tả trên nền brand', () => {
  let fixture: ComponentFixture<OlJumbotron>;

  const subtitle = () =>
    (fixture.nativeElement as HTMLElement).querySelector('p.max-w-2xl') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlJumbotron] }).compileComponents();
    fixture = TestBed.createComponent(OlJumbotron);
    fixture.componentRef.setInput('subtitle', 'Mô tả');
    fixture.detectChanges();
  });

  it('nền brand: chữ TRẮNG, không dùng token lật theo nền trang', () => {
    const cls = [...subtitle().classList];

    expect(cls).toContain('text-fg-white');
    expect(cls).not.toContain('text-fg-brand-soft');
  });

  /**
   * Tách `opacity-90` khỏi màu chứ KHÔNG viết `text-fg-white/90`: cú pháp
   * opacity kép không sinh CSS ở dự án này — class vẫn nằm trong `classList`
   * mà phần tử mất màu, build vẫn xanh.
   */
  it('mờ bằng opacity-90 riêng, không dùng cú pháp opacity kép', () => {
    const cls = [...subtitle().classList];

    expect(cls).toContain('opacity-90');
    expect(cls.some((c) => c.includes('/90'))).toBe(false);
  });

  /**
   * Biến thể `light` đi theo nền TRANG — chữ phải là `text-body`, KHÔNG phải
   * chữ trắng của các biến thể nền đặc.
   *
   * Bỏ `dark:text-gray-300` (2026-09-24): `--text-body` tự đổi #4a5565 ->
   * #d1d5db theo `.dark`, mà #d1d5db chính là gray-300 — nhánh `dark:` chỉ
   * ĐÈ LÊN token đã đúng. Nhìn không khác gì, nhưng token đổi là hỏng ngay.
   * Spec nay khẳng định KHÔNG còn nhánh ghim màu nào, để lần sau không ai
   * thêm lại.
   */
  it('biến thể light dùng token, không ghim bậc số trong nhánh dark', () => {
    fixture.componentRef.setInput('variant', 'light');
    fixture.detectChanges();

    const cls = [...subtitle().classList];
    expect(cls).toContain('text-body');
    expect(cls).not.toContain('text-fg-white');
    expect(cls.filter((c) => /^dark:(?:text|bg|border)-gray-\d/.test(c))).toEqual([]);
  });
});
