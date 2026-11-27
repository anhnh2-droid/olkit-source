import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OlSidebarSubmenu } from './sidebar-submenu.component';

/**
 * Spec khoá class trạng thái của `ol-sidebar-submenu`.
 *
 * Nút mở nhóm CHỈ sáng lên khi `active()` — mở (`isOpen()`) không phải là
 * active. `text-body` + `font-medium` gắn vô điều kiện, `text-fg-brand` +
 * `font-semibold` gắn thêm — class trạng thái thắng nhờ thứ tự luật CSS
 * (đo DOM: #2B4182 thắng #4A5565, 600 thắng 500).
 */
describe('OlSidebarSubmenu — class trạng thái của nút mở nhóm', () => {
  let fixture: ComponentFixture<OlSidebarSubmenu>;
  let el: HTMLElement;

  const button = () => el.querySelector('button') as HTMLButtonElement;
  const classes = () => [...button().classList];

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlSidebarSubmenu],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(OlSidebarSubmenu);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('đóng và không active — chữ text-body, chưa đậm', () => {
    expect(classes()).toContain('text-body');
    expect(classes()).not.toContain('font-semibold');
  });

  it('active — sáng lên dù nhóm đang đóng', () => {
    setInputs({ active: true });

    expect(classes()).toContain('text-fg-brand');
    expect(classes()).toContain('font-semibold');
  });

  /**
   * Mở KHÔNG phải active. Trước đây nhóm mở cũng tô nền brand, nên nhóm luôn
   * mở (`[isOpen]="true"`) trông như mục đang chọn. Mũi tên xoay đã báo mở.
   */
  it('đang mở mà không active — KHÔNG tô nền, chỉ xoay mũi tên', () => {
    setInputs({ isOpen: true });

    expect(classes()).not.toContain('active');
    expect(classes()).not.toContain('bg-brand-soft');
    expect(classes()).not.toContain('font-semibold');
    expect(el.querySelector('ol-icon.rotate-90')).toBeTruthy();
  });

  describe('variant="header"', () => {
    it('chữ hoa nhỏ, nhạt, đệm dọc gọn; giữ px-3 cho thẳng hàng với mục con', () => {
      setInputs({ variant: 'header' });

      for (const c of [
        'uppercase',
        'text-xs',
        'py-1.5',
        'font-medium',
        'text-body-subtle',
        'px-3',
      ]) {
        expect(classes()).toContain(c);
      }
      // ĐỐI CHỨNG: class của bản mặc định phải biến mất, không đè nhau
      expect(classes()).not.toContain('text-sm');
      expect(classes()).not.toContain('py-2.5');
      expect(classes()).not.toContain('text-body');
    });

    it('giữ hover brand-softer / fg-brand như bản mặc định', () => {
      setInputs({ variant: 'header' });
      expect(classes()).toContain('not-[.active]:hover:bg-brand-softer');
      expect(classes()).toContain('not-[.active]:hover:text-fg-brand');
    });

    it('không bao giờ tô nền active, kể cả khi active()', () => {
      setInputs({ variant: 'header', active: true, isOpen: true });
      expect(classes()).not.toContain('active');
      expect(classes()).not.toContain('bg-brand-soft');
    });
  });

  /** Bản cũ `ml-5 pl-4 pr-1 border-l-2` làm mục con quá hẹp trong sidebar 260px. */
  it('khối mục con: thụt ms-3 ps-2, viền 1px, ẩn khi đóng', () => {
    const children = () => [...(el.querySelector(':scope > div > div') as HTMLElement).classList];

    for (const c of ['ms-3', 'ps-2', 'pe-0', 'border-s', 'border-default-subtle']) {
      expect(children()).toContain(c);
    }
    expect(children()).not.toContain('ml-5');
    expect(children()).not.toContain('border-l-2');
    expect(children()).toContain('hidden');

    setInputs({ isOpen: true });
    expect(children()).not.toContain('hidden');
  });

  it('badge sidebar: không viền, cao 20px, tối thiểu 20px, đệm ngang 4px', () => {
    setInputs({ badge: 3 });
    const badge = el.querySelector('ol-badge') as HTMLElement;

    for (const c of [
      '[&>span]:h-5',
      '[&>span]:min-w-5',
      '[&>span]:px-1',
      '[&>span]:justify-center',
    ]) {
      expect([...badge.classList]).toContain(c);
    }
    // class tĩnh trên host của chính badge vẫn còn, không bị [class] ghi đè
    expect([...badge.classList]).toContain('inline-flex');
    expect([...badge.querySelector('span')!.classList]).toContain('border-transparent');
  });

  it('aria-expanded phản ánh đúng trạng thái mở', () => {
    expect(button().getAttribute('aria-expanded')).toBe('false');

    setInputs({ isOpen: true });
    expect(button().getAttribute('aria-expanded')).toBe('true');
  });

  it('không còn tên màu thô ở mọi tổ hợp', () => {
    for (const active of [false, true]) {
      for (const isOpen of [false, true]) {
        for (const variant of ['default', 'header']) {
          setInputs({ active, isOpen, variant });
          const rawColors = classes().filter((c) =>
            /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
              c,
            ),
          );
          expect({ active, isOpen, variant, mauTho: rawColors }).toEqual({
            active,
            isOpen,
            variant,
            mauTho: [],
          });
        }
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
    expect(classes()).toContain('rounded-md');
    expect(classes()).not.toContain('rounded-xl');
  });
});
