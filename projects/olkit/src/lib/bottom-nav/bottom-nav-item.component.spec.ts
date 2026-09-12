import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BottomNavItemComponent } from './bottom-nav-item.component';

/**
 * Spec khoá class trạng thái của `ol-bottom-nav-item`.
 *
 * `text-body` gắn VÔ ĐIỀU KIỆN, `text-fg-brand` gắn thêm khi `active()`; hai
 * class cùng thuộc tính nên cùng nằm trên thẻ và trình duyệt chọn theo THỨ TỰ
 * LUẬT trong file CSS. Đo trên DOM thật: `text-fg-brand` (#2B4182) thắng
 * `text-body` (#4A5565) — đúng ý người viết, nhưng nhờ thứ tự sinh luật của
 * Tailwind chứ không nhờ loại trừ tường minh.
 *
 * Template có hai nhánh: `routerLink` dựng `<a>`, còn lại dựng `<button>`;
 * cả hai dùng chung `itemClasses()`.
 */
describe('BottomNavItemComponent — class trạng thái', () => {
  let fixture: ComponentFixture<BottomNavItemComponent>;
  let el: HTMLElement;

  const link = () => el.querySelector('a, button') as HTMLElement;
  const classes = () => [...link().classList];

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BottomNavItemComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(BottomNavItemComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('mặc định — chữ text-body, chưa có màu brand', () => {
    expect(classes()).toContain('text-body');
    expect(classes()).not.toContain('text-fg-brand');
  });

  it('active — thêm text-fg-brand theo Figma', () => {
    setInputs({ active: true });

    expect(classes()).toContain('text-fg-brand');
  });

  it('giữ luật [&.active] cho routerLinkActive', () => {
    // Tailwind sinh luật từ chính chuỗi này; mất nó thì điều hướng router
    // không còn tô sáng mục đang mở.
    expect(classes()).toContain('[&.active]:text-fg-brand');
  });

  it('nút hành động giữa dùng bố cục nổi riêng, không mang class màu chung', () => {
    setInputs({ isCenterAction: true });

    expect(classes()).toContain('-top-5');
    expect(classes()).not.toContain('text-body');
  });

  it('không còn tên màu thô ở mọi tổ hợp', () => {
    for (const active of [false, true]) {
      for (const isCenterAction of [false, true]) {
        setInputs({ active, isCenterAction });
        const rawColors = classes().filter((c) =>
          /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
            c,
          ),
        );
        expect({ active, isCenterAction, mauTho: rawColors }).toEqual({
          active,
          isCenterAction,
          mauTho: [],
        });
      }
    }
  });
});
