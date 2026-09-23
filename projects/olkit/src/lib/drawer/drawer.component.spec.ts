import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlDrawer, type DrawerPlacement, type DrawerSize } from './drawer.component';
import { OlDrawerHeader } from './drawer-header.component';

/**
 * Spec khoá `ol-drawer` (Figma trang ⤷ Drawer).
 *
 * Kiểm tra toàn diện:
 *   - Lớp phủ overlay, token bg-overlay-backdrop
 *   - 4 hướng trượt vào (left, right, top, bottom)
 *   - Các cấp kích thước size (sm, base, lg, xl, full)
 *   - Lớp biến đổi hoạt họa ẩn hiddenTransform
 *   - Phương thức điều khiển: open(), close(), toggle()
 *   - Sự kiện đóng closed
 *   - Tương tác nhấp vào lớp phủ closeOnBackdrop
 *   - Nhãn trợ năng ariaLabel
 *   - Xử lý nút đóng duy nhất khi có/không có OlDrawerHeader
 */
describe('OlDrawer', () => {
  let fixture: ComponentFixture<OlDrawer>;
  let component: OlDrawer;
  let el: HTMLElement;

  const backdrop = () =>
    el.querySelector('div.fixed.inset-0[aria-hidden="true"]') as HTMLElement | null;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlDrawer] }).compileComponents();
    fixture = TestBed.createComponent(OlDrawer);
    component = fixture.componentInstance;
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
      expect({ placement, found: !!panel }).toEqual({ placement, found: true });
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
      expect({ placement, rawColorNames: [...new Set(rawColors)] }).toEqual({
        placement,
        rawColorNames: [],
      });
    }
  });

  describe('phương thức điều khiển & sự kiện', () => {
    it('open() mở drawer', () => {
      expect(component.isOpen()).toBe(false);
      component.open();
      expect(component.isOpen()).toBe(true);
    });

    it('close() đóng drawer và phát sự kiện closed', () => {
      setInputs({ isOpen: true });
      let closedFired = false;
      component.closed.subscribe(() => (closedFired = true));

      component.close();
      expect(component.isOpen()).toBe(false);
      expect(closedFired).toBe(true);
    });

    it('toggle() chuyển đổi trạng thái', () => {
      expect(component.isOpen()).toBe(false);
      component.toggle();
      expect(component.isOpen()).toBe(true);
      component.toggle();
      expect(component.isOpen()).toBe(false);
    });
  });

  describe('hướng ẩn hiddenTransform', () => {
    const EXPECTED: Record<DrawerPlacement, string> = {
      left: '-translate-x-full',
      right: 'translate-x-full',
      top: '-translate-y-full',
      bottom: 'translate-y-full',
    };

    for (const [placement, expected] of Object.entries(EXPECTED) as [DrawerPlacement, string][]) {
      it(`placement=${placement} -> ${expected}`, () => {
        setInputs({ placement });
        expect(component.hiddenTransform()).toBe(expected);
      });
    }
  });

  describe('kích thước panelClasses', () => {
    it('cạnh ngang (left/right) định vị bề rộng SIZE_X', () => {
      const EXPECTED_X: Record<DrawerSize, string> = {
        sm: 'w-64',
        base: 'w-80',
        lg: 'w-96',
        xl: 'w-[32rem]',
        full: 'w-screen',
      };
      for (const [size, expected] of Object.entries(EXPECTED_X) as [DrawerSize, string][]) {
        setInputs({ placement: 'left', size });
        expect(component.panelClasses()).toContain(expected);
      }
    });

    it('cạnh dọc (top/bottom) định vị chiều cao SIZE_Y', () => {
      const EXPECTED_Y: Record<DrawerSize, string> = {
        sm: 'h-48',
        base: 'h-64',
        lg: 'h-96',
        xl: 'h-[32rem]',
        full: 'h-screen',
      };
      for (const [size, expected] of Object.entries(EXPECTED_Y) as [DrawerSize, string][]) {
        setInputs({ placement: 'bottom', size });
        expect(component.panelClasses()).toContain(expected);
      }
    });
  });

  describe('tương tác Backdrop & Nhãn trợ năng', () => {
    it('onBackdropClick() đóng drawer khi closeOnBackdrop=true', () => {
      setInputs({ isOpen: true, closeOnBackdrop: true });
      component.onBackdropClick();
      expect(component.isOpen()).toBe(false);
    });

    it('onBackdropClick() KHÔNG đóng khi closeOnBackdrop=false', () => {
      setInputs({ isOpen: true, closeOnBackdrop: false });
      component.onBackdropClick();
      expect(component.isOpen()).toBe(true);
    });

    it('ariaLabel được gán vào thuộc tính aria-label của panel', () => {
      setInputs({ isOpen: true, ariaLabel: 'Menu tiện ích mở rộng' });
      const panel = el.querySelector('[role="dialog"]') as HTMLElement;
      expect(panel.getAttribute('aria-label')).toBe('Menu tiện ích mở rộng');
    });
  });

  describe('không hiện hai nút đóng', () => {
    const countCloseButtons = (hostEl: HTMLElement) =>
      [...hostEl.querySelectorAll('button')].filter(
        (b) => /đóng/i.test(b.getAttribute('aria-label') ?? '') || b.querySelector('ol-icon'),
      ).length;

    it('KHÔNG có header: drawer tự vẽ một nút', async () => {
      @Component({
        standalone: true,
        imports: [OlDrawer],
        template: `<ol-drawer [isOpen]="true"><p>Nội dung</p></ol-drawer>`,
      })
      class HostWithoutHeader {}

      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({ imports: [HostWithoutHeader] }).compileComponents();
      const f = TestBed.createComponent(HostWithoutHeader);
      f.detectChanges();
      expect(countCloseButtons(f.nativeElement as HTMLElement)).toBe(1);
    });

    it('CÓ header: drawer nhường nút, tổng vẫn là một', async () => {
      @Component({
        standalone: true,
        imports: [OlDrawer, OlDrawerHeader],
        template: `<ol-drawer [isOpen]="true"><ol-drawer-header heading="Tiêu đề" /></ol-drawer>`,
      })
      class HostWithHeader {}

      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({ imports: [HostWithHeader] }).compileComponents();
      const f = TestBed.createComponent(HostWithHeader);
      f.detectChanges();
      expect(countCloseButtons(f.nativeElement as HTMLElement)).toBe(1);
    });
  });
});
