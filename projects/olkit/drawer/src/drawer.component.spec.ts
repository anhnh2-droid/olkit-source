import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OlFocusTrapService } from '@edmicro/olkit/core';
import { OlIconShape } from '@edmicro/olkit-icons';
import { OlDrawer, type DrawerPlacement, type DrawerSize } from './drawer.component';
import { OlDrawerHeader } from './drawer-header.component';
import { OlDrawerFooter } from './drawer-footer.component';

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
 *   - width % theo trục trượt, fullScreen, modal=false, headless
 *   - Phần đầu mặc định từ `heading`, aria-labelledby / aria-describedby
 *   - opened/closed theo mọi lần đổi isOpen, appendTo="body"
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
        // `dvh` chứ không `h-screen` (100vh): trên mobile 100vh cao hơn vùng
        // nhìn thấy khi thanh địa chỉ hiện, đáy panel bị che.
        full: 'h-dvh',
      };
      for (const [size, expected] of Object.entries(EXPECTED_Y) as [DrawerSize, string][]) {
        setInputs({ placement: 'bottom', size });
        expect(component.panelClasses()).toContain(expected);
      }
    });
  });

  describe('không vượt khung nhìn', () => {
    /** `lg` = `w-96` (384px) rộng hơn màn 375px: không có trần là panel bị cắt mép trái. */
    it('cạnh ngang có max-w-full, cạnh dọc có max-h-dvh, ở mọi cỡ', () => {
      for (const size of ['sm', 'base', 'lg', 'xl', 'full'] as DrawerSize[]) {
        setInputs({ placement: 'right', size });
        expect({ size, cls: component.panelClasses().split(' ') }).toEqual({
          size,
          cls: expect.arrayContaining(['max-w-full']),
        });
        setInputs({ placement: 'bottom', size });
        expect({ size, cls: component.panelClasses().split(' ') }).toEqual({
          size,
          cls: expect.arrayContaining(['max-h-dvh']),
        });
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

  it('`floating`: hở mép và bo bốn góc; `fullScreen` thì bỏ qua', () => {
    setInputs({ isOpen: true, floating: true, placement: 'right' });
    const panel = () => el.querySelector('.z-drawer') as HTMLElement;
    expect(panel().className).toContain('right-(--ol-drawer-gap)');
    expect(panel().className).toContain('inset-y-(--ol-drawer-gap)');
    expect(panel().classList).toContain('rounded-xl');

    setInputs({ fullScreen: true });
    expect(panel().className).not.toContain('--ol-drawer-gap');
    expect(panel().classList).toContain('inset-0');
  });
});

/**
 * Đệm KHÔNG cộng dồn giữa panel và phần đầu/chân.
 *
 * ## Lỗi
 *
 * `ol-drawer` có `p-4` bọc ngoài, rồi `ol-drawer-header`/`footer` lại thêm
 * `p-3` — tổng 16 + 12 ở hai cạnh ngang. Đo /drawer trước khi sửa: tiêu đề và
 * nút cách mép 29px còn chữ thân 17px, lệch đúng 12px.
 *
 * Nay panel lo phần NGANG (`p-3`), hai component con chỉ giữ phần DỌC
 * (`py-3`). Ba phần nhờ đó thẳng hàng lề trái — đo lại: cả ba 13px (12 đệm +
 * 1 viền).
 *
 * Spec này khoá cơ chế, không khoá con số: đổi 12px thành số khác là việc
 * thiết kế bình thường, nhưng để cả hai tầng cùng có đệm NGANG thì lệch trở
 * lại.
 */
describe('OlDrawer — đệm không cộng dồn', () => {
  const render = async <T>(t: new () => T) => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [t as never] }).compileComponents();
    const f = TestBed.createComponent(t);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  it('panel lo đệm NGANG, header/footer chỉ giữ đệm DỌC', async () => {
    const el = await render(HostPadding);

    const panel = el.querySelector('[role="dialog"]') as HTMLElement;
    const header = el.querySelector('ol-drawer-header > div') as HTMLElement;
    const footer = el.querySelector('[footer-frame]') as HTMLElement;

    expect(panel, 'phải dựng được panel — đối chứng dương').toBeTruthy();
    expect(header, 'phải dựng được header').toBeTruthy();
    expect(footer, 'phải dựng được footer').toBeTruthy();

    // Panel: đệm ĐỦ BỐN CẠNH (ngang theo --ol-overlay-padding, mặc định 12px)
    expect([...panel.classList]).toEqual(
      expect.arrayContaining(['p-3', 'px-[var(--ol-overlay-padding,0.75rem)]']),
    );

    // Header/footer: CHỈ đệm dọc, không `p-*` bốn cạnh
    for (const [name, e] of [
      ['header', header],
      ['footer', footer],
    ] as const) {
      const cls = [...e.classList];
      expect({ name, hasVerticalPadding: cls.some((c) => /^py-\d/.test(c)) }).toEqual({
        name,
        hasVerticalPadding: true,
      });
      expect({ name, hasAllSidePadding: cls.some((c) => /^p[x-]/.test(c)) }).toEqual({
        name,
        hasAllSidePadding: false,
      });
    }
  });
});

@Component({
  standalone: true,
  imports: [OlDrawer, OlDrawerHeader, OlDrawerFooter],
  template: `
    <ol-drawer [isOpen]="true">
      <ol-drawer-header heading="Tiêu đề" />
      <div class="flex-1"><p>Thân</p></div>
      <ol-drawer-footer><button type="button">Lưu</button></ol-drawer-footer>
    </ol-drawer>
  `,
})
class HostPadding {}

/**
 * Phần mở rộng theo PrimeNG Drawer (2026-12-10): width %, fullScreen, modal,
 * phần đầu mặc định, aria-labelledby, opened/closed, appendTo, headless.
 */
describe('OlDrawer — tính năng mở rộng', () => {
  let fixture: ComponentFixture<OlDrawer>;
  let component: OlDrawer;
  let el: HTMLElement;

  const panel = () => document.querySelector('[role="dialog"]') as HTMLElement | null;
  const backdrop = () =>
    document.querySelector('div.fixed.inset-0[aria-hidden="true"]') as HTMLElement | null;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [OlDrawer] }).compileComponents();
    fixture = TestBed.createComponent(OlDrawer);
    component = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    el.remove();
  });

  describe('width % theo trục trượt', () => {
    it('left/right: đặt width bằng vw, bỏ class bề rộng của size', () => {
      setInputs({ isOpen: true, placement: 'left', size: 'lg', width: 40 });
      const p = panel()!;
      expect(p.style.width).toBe('40vw');
      expect(p.style.height).toBe('');
      expect(p.classList).not.toContain('w-96');
      expect(p.classList).toContain('max-w-full');
    });

    it('top/bottom: đặt height bằng dvh, không đụng width', () => {
      setInputs({ isOpen: true, placement: 'top', size: 'lg', width: 40 });
      const p = panel()!;
      expect(p.style.height).toBe('40dvh');
      expect(p.style.width).toBe('');
      expect(p.classList).not.toContain('h-96');
      expect(p.classList).toContain('max-h-dvh');
    });

    it('kẹp vào 1–100', () => {
      setInputs({ isOpen: true, placement: 'right', width: 150 });
      expect(panel()!.style.width).toBe('100vw');
      setInputs({ width: 0.5 });
      expect(panel()!.style.width).toBe('1vw');
    });

    // Playground phát `0` khi xoá trống ô — kẹp lên 1 là ra ngăn kéo 1%.
    it('<= 0 là chưa đặt, quay về size', () => {
      setInputs({ isOpen: true, placement: 'right', size: 'sm', width: 40 });
      expect(panel()!.style.width).toBe('40vw');
      setInputs({ width: 0 });
      expect(panel()!.style.width).toBe('');
      expect(panel()!.classList).toContain('w-64');
      setInputs({ width: -20 });
      expect(panel()!.style.width).toBe('');
      expect(panel()!.classList).toContain('w-64');
    });

    it('giá trị không hợp lệ thì bỏ qua, quay về size', () => {
      setInputs({ isOpen: true, placement: 'left', size: 'sm', width: Number.NaN });
      expect(panel()!.style.width).toBe('');
      expect(panel()!.classList).toContain('w-64');
      setInputs({ width: Number.POSITIVE_INFINITY });
      expect(panel()!.style.width).toBe('');
      setInputs({ width: null });
      expect(panel()!.classList).toContain('w-64');
    });
  });

  it('fullScreen phủ kín, bỏ qua size/width và đường viền cạnh', () => {
    setInputs({ isOpen: true, placement: 'left', size: 'sm', width: 30, fullScreen: true });
    const p = panel()!;
    expect(p.classList).toContain('inset-0');
    expect(p.classList).not.toContain('w-64');
    expect(p.classList).not.toContain('border-e');
    expect(p.style.width).toBe('');
    expect(component['enterClass']()).toBe('ol-drawer-enter-full');
    expect(component['leaveClass']()).toBe('ol-drawer-leave-full');
  });

  it('class hoạt họa vào/ra theo từng cạnh', () => {
    for (const placement of ['left', 'right', 'top', 'bottom'] as DrawerPlacement[]) {
      setInputs({ placement });
      expect([component['enterClass'](), component['leaveClass']()]).toEqual([
        `ol-drawer-enter-${placement}`,
        `ol-drawer-leave-${placement}`,
      ]);
    }
  });

  describe('modal=false', () => {
    it('không lớp phủ, không aria-modal, không bẫy focus', () => {
      const trap = TestBed.inject(OlFocusTrapService);
      const trapSpy = vi.spyOn(trap, 'trap');

      setInputs({ isOpen: true, modal: false });

      expect(backdrop()).toBeNull();
      expect(panel()!.hasAttribute('aria-modal')).toBe(false);
      expect(trapSpy).not.toHaveBeenCalled();
    });

    it('modal=true (mặc định) thì bẫy focus và có aria-modal', () => {
      const trapSpy = vi.spyOn(TestBed.inject(OlFocusTrapService), 'trap');
      setInputs({ isOpen: true });
      expect(panel()!.getAttribute('aria-modal')).toBe('true');
      expect(trapSpy).toHaveBeenCalledWith(panel());
    });

    it('Escape vẫn đóng khi closeOnEscape', () => {
      setInputs({ isOpen: true, modal: false });
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(component.isOpen()).toBe(false);
    });

    it('drawer đóng KHÔNG nhả bẫy của lớp khác', () => {
      const releaseSpy = vi.spyOn(TestBed.inject(OlFocusTrapService), 'release');
      setInputs({ placement: 'right' });
      expect(releaseSpy).not.toHaveBeenCalled();
    });
  });

  it('panelClass / backdropClass nối thêm, không thay class sẵn có', () => {
    setInputs({
      isOpen: true,
      panelClass: 'shadow-2xl my-panel',
      backdropClass: 'backdrop-blur-xs',
    });
    const p = panel()!;
    for (const c of ['fixed', 'z-drawer', 'bg-neutral-primary', 'p-3', 'shadow-2xl', 'my-panel']) {
      expect({ c, has: p.classList.contains(c) }).toEqual({ c, has: true });
    }
    const b = backdrop()!;
    expect([...b.classList]).toEqual(
      expect.arrayContaining(['fixed', 'inset-0', 'bg-overlay-backdrop', 'backdrop-blur-xs']),
    );

    setInputs({ panelClass: 'other' });
    expect(p.classList).toContain('other');
    expect(p.classList).not.toContain('my-panel');
    expect(p.classList).toContain('fixed');
  });

  it('headless: không đệm, không nút đóng, không phần đầu mặc định', () => {
    setInputs({ isOpen: true, headless: true, heading: 'Tiêu đề' });
    const p = panel()!;
    expect([...p.classList].some((c) => /^p-\d/.test(c))).toBe(false);
    expect(p.querySelector('button')).toBeNull();
    expect(p.querySelector('ol-drawer-header')).toBeNull();
  });

  describe('phần đầu mặc định từ heading', () => {
    it('dựng ol-drawer-header, chỉ MỘT nút đóng, bấm X thì đóng và phát closed một lần', () => {
      setInputs({ isOpen: true, heading: 'Bộ lọc', description: 'Chọn môn', icon: 'close' });
      let closedCount = 0;
      component.closed.subscribe(() => closedCount++);

      const header = panel()!.querySelector('ol-drawer-header')!;
      expect(header.querySelector('h2')!.textContent!.trim()).toBe('Bộ lọc');
      expect(header.querySelector('p')!.textContent!.trim()).toBe('Chọn môn');

      const buttons = panel()!.querySelectorAll('button');
      expect(buttons.length).toBe(1);
      expect(buttons[0].hasAttribute('data-ol-dismiss')).toBe(true);

      buttons[0].click();
      fixture.detectChanges();
      expect(component.isOpen()).toBe(false);
      expect(closedCount).toBe(1);
    });

    it('showClose=false ẩn X của phần đầu mặc định', () => {
      setInputs({ isOpen: true, heading: 'Bộ lọc', showClose: false });
      expect(panel()!.querySelectorAll('button').length).toBe(0);
    });

    it('headingLevel và closeLabel truyền xuống', () => {
      setInputs({ isOpen: true, heading: 'Bộ lọc', headingLevel: 3, closeLabel: 'Đóng bộ lọc' });
      expect(panel()!.querySelector('h3')).toBeTruthy();
      expect(panel()!.querySelector('button')!.getAttribute('aria-label')).toBe('Đóng bộ lọc');
    });

    it('headerSize truyền xuống thành size của phần đầu, mặc định base', () => {
      setInputs({ isOpen: true, heading: 'Bộ lọc' });
      const header = () => panel()!.querySelector('ol-drawer-header')!;
      expect([...header().querySelector('h2')!.classList]).toContain('text-xl');

      setInputs({ headerSize: 'lg' });
      expect([...header().querySelector('h2')!.classList]).toContain('text-2xl');
      expect([...header().querySelector('button')!.classList]).toContain('h-10');

      // `size` của drawer là bề rộng panel, không đụng tới phần đầu.
      setInputs({ headerSize: 'base', size: 'sm' });
      expect([...header().querySelector('h2')!.classList]).toContain('text-xl');
    });

    it('iconColor truyền xuống phần đầu mặc định, mặc định white', () => {
      setInputs({ isOpen: true, heading: 'Bộ lọc', icon: 'close' });
      const shapeColor = () =>
        (fixture.debugElement.query(By.directive(OlIconShape)).componentInstance as OlIconShape)
          .color;
      expect(shapeColor()).toBe('white');

      setInputs({ iconColor: 'brand' });
      expect(shapeColor()).toBe('brand');
    });

    it('closeLabel đặt tên cho nút đóng riêng của drawer', () => {
      setInputs({ isOpen: true, closeLabel: 'Đóng menu' });
      const btn = panel()!.querySelector('button')!;
      expect(btn.getAttribute('aria-label')).toBe('Đóng menu');
      expect(btn.textContent!.trim()).toBe('Đóng menu');
    });
  });

  describe('aria-labelledby / aria-describedby', () => {
    it('phần đầu mặc định: trỏ tới tiêu đề + mô tả, bỏ aria-label', () => {
      setInputs({ isOpen: true, heading: 'Bộ lọc', description: 'Chọn môn' });
      const p = panel()!;
      const h = p.querySelector('h2')!;
      const d = p.querySelector('ol-drawer-header p')!;
      expect(h.id).toBeTruthy();
      expect(p.getAttribute('aria-labelledby')).toBe(h.id);
      expect(p.getAttribute('aria-describedby')).toBe(d.id);
      expect(p.hasAttribute('aria-label')).toBe(false);
    });

    it('không tiêu đề: giữ ariaLabel, không aria-labelledby', () => {
      setInputs({ isOpen: true, ariaLabel: 'Menu' });
      expect(panel()!.getAttribute('aria-label')).toBe('Menu');
      expect(panel()!.hasAttribute('aria-labelledby')).toBe(false);
      expect(panel()!.hasAttribute('aria-describedby')).toBe(false);
    });

    it('ol-drawer-header lắp vào: trỏ tới tiêu đề của nó, phần đầu mặc định không dựng', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({ imports: [HostProjectedHeader] }).compileComponents();
      const f = TestBed.createComponent(HostProjectedHeader);
      f.detectChanges();
      const host = f.nativeElement as HTMLElement;
      const p = host.querySelector('[role="dialog"]') as HTMLElement;

      expect(host.querySelectorAll('ol-drawer-header').length).toBe(1);
      const h = p.querySelector('h2')!;
      expect(h.textContent!.trim()).toBe('Tự lắp');
      expect(p.getAttribute('aria-labelledby')).toBe(h.id);
      expect(p.getAttribute('aria-describedby')).toBe(p.querySelector('ol-drawer-header p')!.id);
      expect(p.querySelector('ol-drawer-header button')!.hasAttribute('data-ol-dismiss')).toBe(
        true,
      );
    });

    it('hai header không trùng id', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({ imports: [OlDrawerHeader] }).compileComponents();
      const a = TestBed.createComponent(OlDrawerHeader);
      const b = TestBed.createComponent(OlDrawerHeader);
      expect(a.componentInstance.headingId()).not.toBe(b.componentInstance.headingId());
    });
  });

  /**
   * X của `ol-drawer-header` lắp vào ngăn kéo tự đóng ngăn kéo. Trước đây chỉ
   * phát `(closeClick)`: không nối `(closeClick)="d.close()"` là bấm X không
   * có gì xảy ra.
   */
  describe('X của ol-drawer-header lắp vào', () => {
    const renderHost = async <T>(t: new () => T) => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({ imports: [t as never] }).compileComponents();
      const f = TestBed.createComponent(t);
      f.detectChanges();
      return f;
    };
    const clickX = (f: ComponentFixture<unknown>) => {
      (f.nativeElement as HTMLElement)
        .querySelector<HTMLElement>('ol-drawer-header button')!
        .click();
      f.detectChanges();
    };

    it('mặc định: đóng ngăn kéo, phát closeClick rồi closed, mỗi thứ một lần', async () => {
      const f = await renderHost(HostHeaderAutoClose);
      clickX(f);
      expect(f.componentInstance.open()).toBe(false);
      expect(f.componentInstance.log).toEqual(['closeClick', 'closed']);
    });

    it('autoClose=false: chỉ phát closeClick, KHÔNG đóng', async () => {
      const f = await renderHost(HostHeaderAutoClose);
      f.componentInstance.autoClose.set(false);
      f.detectChanges();
      clickX(f);
      expect(f.componentInstance.open()).toBe(true);
      expect(f.componentInstance.log).toEqual(['closeClick']);
    });

    it('nơi dùng vẫn nối (closeClick)="d.close()": closed đúng MỘT lần', async () => {
      const f = await renderHost(HostHeaderManualClose);
      clickX(f);
      expect(f.componentInstance.open()).toBe(false);
      expect(f.componentInstance.log).toEqual(['closed']);
    });

    it('header đứng ngoài ol-drawer: chỉ phát closeClick', async () => {
      const f = await renderHost(HostStandaloneHeader);
      clickX(f);
      expect(f.componentInstance.clicks).toBe(1);
    });
  });

  describe('opened / closed theo mọi lần đổi isOpen', () => {
    let host: ComponentFixture<HostTwoWay>;
    let drawer: OlDrawer;
    let log: string[];

    beforeEach(async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({ imports: [HostTwoWay] }).compileComponents();
      host = TestBed.createComponent(HostTwoWay);
      host.detectChanges();
      drawer = host.debugElement.children[0].componentInstance as OlDrawer;
      log = host.componentInstance.log;
    });

    it('cha ghi thẳng [(isOpen)] vẫn phát opened rồi closed', () => {
      host.componentInstance.open.set(true);
      host.detectChanges();
      host.componentInstance.open.set(false);
      host.detectChanges();
      expect(log).toEqual(['opened', 'closed']);
    });

    it('close() phát closed đúng MỘT lần, kể cả sau lượt effect', () => {
      host.componentInstance.open.set(true);
      host.detectChanges();
      drawer.close();
      expect(log).toEqual(['opened', 'closed']);
      host.detectChanges();
      expect(log).toEqual(['opened', 'closed']);
      expect(host.componentInstance.open()).toBe(false);
    });

    it('open() phát opened đồng bộ, không phát lại', () => {
      drawer.open();
      expect(log).toEqual(['opened']);
      host.detectChanges();
      expect(log).toEqual(['opened']);
    });
  });

  describe('appendTo="body"', () => {
    const container = () => document.querySelector('.ol-overlay-container');

    it('mở: lớp phủ + panel nằm trong .ol-overlay-container, panel trên lớp phủ', () => {
      setInputs({ isOpen: true, appendTo: 'body' });
      const p = panel()!;
      const b = backdrop()!;
      expect(container()!.contains(p)).toBe(true);
      expect(container()!.contains(b)).toBe(true);
      expect(el.contains(p)).toBe(false);
      expect(Number(p.style.zIndex)).toBeGreaterThan(Number(b.style.zIndex));
    });

    it('đóng: gỡ khỏi container, KHÔNG trả lại vào host', () => {
      setInputs({ isOpen: true, appendTo: 'body' });
      setInputs({ isOpen: false });
      expect(panel()).toBeNull();
      expect(backdrop()).toBeNull();
      expect(el.querySelector('[role="dialog"]')).toBeNull();
    });

    it('huỷ khi đang mở: không bỏ lại gì trong container', () => {
      setInputs({ isOpen: true, appendTo: 'body' });
      const p = panel()!;
      const b = backdrop()!;
      fixture.destroy();
      // Trả về host — host bị cha gỡ khỏi trang thì chúng đi theo.
      expect(container()!.contains(p)).toBe(false);
      expect(container()!.contains(b)).toBe(false);
      expect(el.contains(p)).toBe(true);
    });

    it('mặc định self: không chuyển đi đâu', () => {
      setInputs({ isOpen: true });
      expect(el.contains(panel())).toBe(true);
    });
  });
});

@Component({
  standalone: true,
  imports: [OlDrawer, OlDrawerHeader],
  template: `
    <ol-drawer [isOpen]="true" heading="Không dùng">
      <ol-drawer-header heading="Tự lắp" description="Mô tả" />
    </ol-drawer>
  `,
})
class HostProjectedHeader {}

@Component({
  standalone: true,
  imports: [OlDrawer, OlDrawerHeader],
  template: `
    <ol-drawer [(isOpen)]="open" (closed)="log.push('closed')">
      <ol-drawer-header
        heading="Tiêu đề"
        [autoClose]="autoClose()"
        (closeClick)="log.push('closeClick')"
      />
    </ol-drawer>
  `,
})
class HostHeaderAutoClose {
  readonly open = signal(true);
  readonly autoClose = signal(true);
  readonly log: string[] = [];
}

@Component({
  standalone: true,
  imports: [OlDrawer, OlDrawerHeader],
  template: `
    <ol-drawer #d [(isOpen)]="open" (closed)="log.push('closed')">
      <ol-drawer-header heading="Tiêu đề" (closeClick)="d.close()" />
    </ol-drawer>
  `,
})
class HostHeaderManualClose {
  readonly open = signal(true);
  readonly log: string[] = [];
}

@Component({
  standalone: true,
  imports: [OlDrawerHeader],
  template: `<ol-drawer-header heading="Tiêu đề" (closeClick)="clicks = clicks + 1" />`,
})
class HostStandaloneHeader {
  clicks = 0;
}

@Component({
  standalone: true,
  imports: [OlDrawer],
  template: `
    <ol-drawer [(isOpen)]="open" (opened)="log.push('opened')" (closed)="log.push('closed')" />
  `,
})
class HostTwoWay {
  readonly open = signal(false);
  readonly log: string[] = [];
}

describe('OlDrawer beforeClose', () => {
  function setup(beforeClose: () => boolean | Promise<boolean>) {
    const fixture = TestBed.createComponent(OlDrawer);
    fixture.componentRef.setInput('beforeClose', beforeClose);
    fixture.componentRef.setInput('heading', 'Sửa lớp');
    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return {
      drawer: fixture.componentInstance,
      escape: () =>
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })),
      dismiss: () => (el.querySelector('[data-ol-dismiss]') as HTMLButtonElement).click(),
      backdrop: () => (el.querySelector('div[aria-hidden="true"]') as HTMLElement).click(),
      fixture,
    };
  }

  it('trả false thì Esc, nền và ✕ đều không đóng; đóng bằng mã thì không hỏi', () => {
    const ask = vi.fn(() => false);
    const { drawer, escape, dismiss, backdrop } = setup(ask);
    escape();
    dismiss();
    backdrop();
    expect(ask).toHaveBeenCalledTimes(3);
    expect(drawer.isOpen()).toBe(true);
    drawer.close();
    expect(ask).toHaveBeenCalledTimes(3);
    expect(drawer.isOpen()).toBe(false);
  });

  it('đang chờ trả lời thì chỉ hỏi một lần, đồng ý mới đóng', async () => {
    let answer!: (ok: boolean) => void;
    const ask = vi.fn(() => new Promise<boolean>((r) => (answer = r)));
    const { drawer, escape } = setup(ask);
    escape();
    escape();
    expect(ask).toHaveBeenCalledTimes(1);
    answer(false);
    await new Promise((r) => setTimeout(r));
    expect(drawer.isOpen()).toBe(true);
    escape();
    expect(ask).toHaveBeenCalledTimes(2);
    answer(true);
    await new Promise((r) => setTimeout(r));
    expect(drawer.isOpen()).toBe(false);
  });

  it('bị gỡ khỏi trang lúc đang hỏi thì không phát sự kiện nữa', async () => {
    let answer!: (ok: boolean) => void;
    const { fixture, drawer, escape } = setup(() => new Promise<boolean>((r) => (answer = r)));
    escape();
    fixture.destroy();
    answer(true);
    await new Promise((r) => setTimeout(r));
    expect(drawer.isOpen()).toBe(true);
  });
});
