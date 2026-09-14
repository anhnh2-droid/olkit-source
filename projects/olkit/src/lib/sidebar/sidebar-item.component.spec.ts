import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SidebarItemComponent } from './sidebar-item.component';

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
describe('SidebarItemComponent — class trạng thái', () => {
  let fixture: ComponentFixture<SidebarItemComponent>;
  let el: HTMLElement;

  const link = () => el.querySelector('a') as HTMLAnchorElement;
  const classes = () => [...link().classList];

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarItemComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(SidebarItemComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('routerLink', '/trang-chu');
    fixture.detectChanges();
  });

  it('mặc định — chữ text-body, chưa có class của trạng thái active', () => {
    expect(classes()).toContain('text-body');
    expect(classes()).not.toContain('font-semibold');
    expect(classes()).toContain('cursor-pointer');
  });

  it('active — thêm text-fg-brand, nền và chữ đậm theo Figma', () => {
    setInputs({ active: true });

    expect(classes()).toContain('text-fg-brand');
    expect(classes()).toContain('bg-neutral-secondary-medium');
    expect(classes()).toContain('font-semibold');
  });

  it('disabled — mờ đi và chặn tương tác, không còn cursor-pointer', () => {
    setInputs({ disabled: true });

    expect(classes()).toContain('opacity-50');
    expect(classes()).toContain('pointer-events-none');
    expect(classes()).not.toContain('cursor-pointer');
  });

  it('giữ luật [&.active] cho routerLinkActive', () => {
    expect(classes()).toContain('[&.active]:text-fg-brand');
    expect(classes()).toContain('[&.active]:bg-neutral-secondary-medium');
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
   * Figma `ol-sidebar-item` (#1149:82699) để `cornerRadius: 12` ở 7/8 variant
   * (riêng `Collapsed` là 0 vì đó là khung gộp, không phải một mục). Thang bo
   * góc: `--radius-md` là 12px, `--radius-xl` là **24px** — `rounded-xl` gấp
   * đôi thiết kế.
   */
  it('bo 12px — rounded-md, KHÔNG phải rounded-xl (24px)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const muc = el.querySelector('a, button, div') as HTMLElement;
    expect([...muc.classList]).toContain('rounded-md');
    expect([...muc.classList]).not.toContain('rounded-xl');
  });
});
