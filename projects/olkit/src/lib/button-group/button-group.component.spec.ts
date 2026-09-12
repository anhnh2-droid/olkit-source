import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ButtonGroupComponent } from './button-group.component';

/**
 * Spec khoá bố cục của `ol-button-group` (Figma trang ⤷ Button group).
 *
 * Phần dễ sai lặng lẽ là bảng bo góc: nút đầu bo một bên, nút cuối bo bên kia,
 * nút giữa vuông — và bảng này ĐẢO khi đổi sang chiều dọc. Sai thì nhóm nút vỡ
 * hình mà không có lỗi nào báo.
 *
 * Lưu ý: trục Size của component này dùng `l` (không phải `lg`) theo Figma
 * `ol-button-group`, khác `ol-button` đã chuyển sang `base`/`lg` — chênh lệch
 * nằm ở Figma, đã ghi vào danh sách cần thiết kế thống nhất.
 */
describe('ButtonGroupComponent', () => {
  let fixture: ComponentFixture<ButtonGroupComponent>;

  const classes = () => fixture.componentInstance.containerClasses().split(/\s+/);

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ButtonGroupComponent] }).compileComponents();
    fixture = TestBed.createComponent(ButtonGroupComponent);
    fixture.detectChanges();
  });

  it('mặc định — nằm ngang, các nút chồng mép, có đổ bóng', () => {
    expect(classes()).toEqual(
      expect.arrayContaining(['inline-flex', 'flex-row', '-space-x-px', 'rounded-xl', 'shadow-xs']),
    );
  });

  it('orientation=vertical — đổi trục và đảo bảng bo góc', () => {
    setInputs({ orientation: 'vertical' });
    const c = classes();

    expect(c).toEqual(expect.arrayContaining(['flex-col', '-space-y-px']));
    expect(c).toContain('[&>*:first-child]:rounded-t-xl');
    expect(c).toContain('[&>*:last-child]:rounded-b-xl');
    // bảng ngang phải biến mất, nếu không hai bảng chồng nhau
    expect(c).not.toContain('[&>*:first-child]:rounded-s-xl');
  });

  it('nút giữa luôn vuông, nút đơn lẻ bo cả bốn góc', () => {
    for (const orientation of ['horizontal', 'vertical']) {
      setInputs({ orientation });
      const c = classes();
      expect({
        orientation,
        giua: c.includes('[&>*:not(:first-child):not(:last-child)]:rounded-none'),
      }).toEqual({ orientation, giua: true });
      expect({ orientation, donLe: c.includes('[&>*:only-child]:rounded-xl') }).toEqual({
        orientation,
        donLe: true,
      });
    }
  });

  it('shadow=false thì bỏ đổ bóng', () => {
    setInputs({ shadow: false });
    expect(classes()).not.toContain('shadow-xs');
  });

  it('fullWidth=true đổi từ inline-flex sang flex chiếm hết bề ngang', () => {
    setInputs({ fullWidth: true });
    const c = classes();
    expect(c).toEqual(expect.arrayContaining(['flex', 'w-full']));
    expect(c).not.toContain('inline-flex');
  });

  it('không tổ hợp nào còn tên màu thô', () => {
    for (const orientation of ['horizontal', 'vertical']) {
      for (const fullWidth of [false, true]) {
        setInputs({ orientation, fullWidth });
        const rawColors = classes().filter((c) =>
          /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
            c,
          ),
        );
        expect({ orientation, fullWidth, mauTho: rawColors }).toEqual({
          orientation,
          fullWidth,
          mauTho: [],
        });
      }
    }
  });
});
