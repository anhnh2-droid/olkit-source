import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawerComponent, type DrawerPlacement } from './drawer.component';

/**
 * Spec khoá `ol-drawer` (Figma trang ⤷ Drawer — component này CHƯA có trang
 * docs nên spec là chốt chặn duy nhất).
 *
 * Lớp phủ dùng chung token `bg-overlay-backdrop` với ol-modal và ol-backdrop.
 */
describe('DrawerComponent', () => {
  let fixture: ComponentFixture<DrawerComponent>;
  let el: HTMLElement;

  /**
   * Template có HAI chỗ mang `aria-hidden="true"`: lớp phủ và icon SVG trong
   * nút đóng. Bộ chọn phải bám `div.fixed.inset-0`; dùng `[aria-hidden="true"]`
   * trần thì khi tắt lớp phủ phép chọn vẫn trả về icon.
   */
  const backdrop = () =>
    el.querySelector('div.fixed.inset-0[aria-hidden="true"]') as HTMLElement | null;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DrawerComponent] }).compileComponents();
    fixture = TestBed.createComponent(DrawerComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('đóng thì không dựng lớp phủ', () => {
    expect(backdrop()).toBeNull();
  });

  it('mở thì lớp phủ dùng token overlay, không dùng bậc số', () => {
    setInputs({ isOpen: true });
    const overlay = backdrop();

    expect(overlay).toBeTruthy();
    expect([...overlay!.classList]).toContain('bg-overlay-backdrop');
    const rawColors = [...overlay!.classList].filter((c) =>
      /-(?:gray|slate|zinc)-\d{2,3}(?:\/\d+)?$/.test(c),
    );
    expect(rawColors).toEqual([]);
  });

  it('backdrop=false thì không dựng lớp phủ dù đang mở', () => {
    setInputs({ isOpen: true, backdrop: false });
    expect(backdrop()).toBeNull();
  });

  it('mỗi hướng mở dựng đúng một ngăn kéo', () => {
    for (const placement of ['left', 'right', 'top', 'bottom'] as DrawerPlacement[]) {
      setInputs({ isOpen: true, placement });
      const panel = el.querySelector('[role=dialog]') as HTMLElement;
      expect({ placement, co: !!panel }).toEqual({ placement, co: true });
    }
  });

  it('không hướng nào còn tên màu thô', () => {
    for (const placement of ['left', 'right', 'top', 'bottom'] as DrawerPlacement[]) {
      setInputs({ isOpen: true, placement });
      const rawColors = [...el.querySelectorAll('*')]
        .flatMap((n) => [...n.classList])
        .filter((c) =>
          /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
            c,
          ),
        );
      expect({ placement, mauTho: [...new Set(rawColors)] }).toEqual({ placement, mauTho: [] });
    }
  });
});
