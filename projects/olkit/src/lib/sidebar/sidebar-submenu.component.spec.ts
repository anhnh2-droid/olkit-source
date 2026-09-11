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

  const nut = () => el.querySelector('button') as HTMLButtonElement;
  const cls = () => [...nut().classList];

  const dat = (props: Record<string, unknown>) => {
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
    expect(cls()).toContain('text-body');
    expect(cls()).not.toContain('font-semibold');
  });

  it('active — sáng lên dù nhóm đang đóng', () => {
    dat({ active: true });

    expect(cls()).toContain('text-fg-brand');
    expect(cls()).toContain('font-semibold');
  });

  it('đang mở — cũng sáng lên dù không active', () => {
    dat({ isOpen: true });

    expect(cls()).toContain('text-fg-brand');
    expect(cls()).toContain('font-semibold');
  });

  it('aria-expanded phản ánh đúng trạng thái mở', () => {
    expect(nut().getAttribute('aria-expanded')).toBe('false');

    dat({ isOpen: true });
    expect(nut().getAttribute('aria-expanded')).toBe('true');
  });

  it('không còn tên màu thô ở mọi tổ hợp', () => {
    for (const active of [false, true]) {
      for (const isOpen of [false, true]) {
        dat({ active, isOpen });
        const tho = cls().filter((c) =>
          /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
            c,
          ),
        );
        expect({ active, isOpen, mauTho: tho }).toEqual({ active, isOpen, mauTho: [] });
      }
    }
  });
});
