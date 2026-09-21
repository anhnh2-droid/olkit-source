import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlDrawer, type DrawerPlacement } from './drawer.component';
import { OlDrawerHeader } from './drawer-header.component';

/**
 * Spec khoá `ol-drawer` (Figma trang ⤷ Drawer — component này CHƯA có trang
 * docs nên spec là chốt chặn duy nhất).
 *
 * Lớp phủ dùng chung token `bg-overlay-backdrop` với ol-modal và ol-backdrop.
 */
describe('OlDrawer', () => {
  let fixture: ComponentFixture<OlDrawer>;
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
    await TestBed.configureTestingModule({ imports: [OlDrawer] }).compileComponents();
    fixture = TestBed.createComponent(OlDrawer);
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

  /**
   * `ol-drawer` và `ol-drawer-header` cùng tự vẽ nút đóng và cùng mặc định
   * bật — dùng chung là HIỆN HAI CHỮ X. Đo DOM /drawer 2026-09-16 đếm được 2
   * nút trong cùng một ngăn kéo. Nay có header thì drawer nhường nút cho nó.
   */
  describe('không hiện hai nút đóng', () => {
    const countCloseButtons = (el: HTMLElement) =>
      [...el.querySelectorAll('button')].filter(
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
