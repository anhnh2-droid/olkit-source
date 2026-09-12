import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SidebarSubmenuComponent } from './sidebar-submenu.component';

/**
 * Spec khoá class trạng thái của `ol-sidebar-submenu`.
 *
 * Nút mở nhóm sáng lên khi `active()` HOẶC khi nhóm đang mở (`isOpen()`).
 * `text-body` + `font-medium` gắn vô điều kiện, `text-fg-brand` +
 * `font-semibold` gắn thêm — class trạng thái thắng nhờ thứ tự luật CSS
 * (đo DOM: #2B4182 thắng #4A5565, 600 thắng 500).
 */
describe('SidebarSubmenuComponent — class trạng thái của nút mở nhóm', () => {
  let fixture: ComponentFixture<SidebarSubmenuComponent>;
  let el: HTMLElement;

  const button = () => el.querySelector('button') as HTMLButtonElement;
  const classes = () => [...button().classList];

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarSubmenuComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(SidebarSubmenuComponent);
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

  it('đang mở — cũng sáng lên dù không active', () => {
    setInputs({ isOpen: true });

    expect(classes()).toContain('text-fg-brand');
    expect(classes()).toContain('font-semibold');
  });

  it('aria-expanded phản ánh đúng trạng thái mở', () => {
    expect(button().getAttribute('aria-expanded')).toBe('false');

    setInputs({ isOpen: true });
    expect(button().getAttribute('aria-expanded')).toBe('true');
  });

  it('không còn tên màu thô ở mọi tổ hợp', () => {
    for (const active of [false, true]) {
      for (const isOpen of [false, true]) {
        setInputs({ active, isOpen });
        const rawColors = classes().filter((c) =>
          /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
            c,
          ),
        );
        expect({ active, isOpen, mauTho: rawColors }).toEqual({ active, isOpen, mauTho: [] });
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
