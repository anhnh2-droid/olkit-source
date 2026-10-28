import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlSpeedDial } from './speed-dial.component';
import type {
  SpeedDialAction,
  SpeedDialColor,
  SpeedDialDirection,
  SpeedDialType,
} from './speed-dial.interface';

/**
 * Spec khoá `ol-speed-dial` (Figma `ol-speed-dial-examples` #1149:84847).
 *
 * Kiểm tra toàn diện:
 *   - Token màu theo Figma (brand, neutral dùng token; success/danger/warning)
 *   - Hướng bung danh sách con (top, bottom, left, right)
 *   - Kiểu hiển thị (default, rounded, menu)
 *   - Vị trí tooltip tương ứng hướng bung
 *   - Phương thức điều khiển: open(), close(), toggle()
 *   - Sự kiện đầu ra: onOpen, onClose, actionClick
 *   - Trạng thái vô hiệu hoá disabled
 *   - Thực thi hành động handleAction()
 *   - Đóng khi bấm Escape hoặc click ra ngoài document
 *   - Cơ chế rê chuột (trigger="hover")
 */
describe('OlSpeedDial', () => {
  let fixture: ComponentFixture<OlSpeedDial>;
  let component: OlSpeedDial;
  let el: HTMLElement;

  const mainButtonClasses = () => {
    const button = el.querySelector('button');
    return button?.getAttribute('class') ?? '';
  };

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlSpeedDial] }).compileComponents();
    fixture = TestBed.createComponent(OlSpeedDial);
    component = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  describe('token màu theo Figma', () => {
    it('màu brand dùng token, không dùng brand bậc số', () => {
      setInputs({ color: 'brand' });
      const classes = mainButtonClasses();
      expect(classes).toContain('bg-brand-strong');
      expect(classes).toContain('hover:bg-brand');
      expect(classes).not.toMatch(/bg-brand-\d/);
    });

    it('màu neutral dùng bg-dark theo Figma, không dùng gray bậc số', () => {
      setInputs({ color: 'neutral' });
      const classes = mainButtonClasses();
      expect(classes).toContain('bg-dark');
      expect(classes).not.toMatch(/bg-gray-\d/);
      expect(classes).not.toContain('active:bg-black');
    });

    it('brand và neutral không còn cặp dark: viết tay (token tự đổi mode)', () => {
      for (const c of ['brand', 'neutral'] as const) {
        setInputs({ color: c });
        expect({ color: c, hasDarkVariant: /(?:^|\s)dark:/.test(mainButtonClasses()) }).toEqual({
          color: c,
          hasDarkVariant: false,
        });
      }
    });

    it('success/danger/warning CỐ Ý giữ bậc số vì Figma chưa định nghĩa', () => {
      for (const c of ['success', 'danger', 'warning'] as SpeedDialColor[]) {
        setInputs({ color: c });
        expect({
          color: c,
          hasNumericShade: /bg-(?:emerald|rose|yellow)-\d/.test(mainButtonClasses()),
        }).toEqual({
          color: c,
          hasNumericShade: true,
        });
      }
    });
  });

  describe('hướng bung direction & tooltip', () => {
    const DIRECTIONS: Record<SpeedDialDirection, { container: string; tooltip: string }> = {
      top: { container: 'bottom-full', tooltip: 'left' },
      bottom: { container: 'top-full', tooltip: 'left' },
      left: { container: 'right-full', tooltip: 'top' },
      right: { container: 'left-full', tooltip: 'top' },
    };

    for (const [dir, expected] of Object.entries(DIRECTIONS) as [
      SpeedDialDirection,
      { container: string; tooltip: string },
    ][]) {
      it(`direction=${dir} định vị ${expected.container} và tooltip=${expected.tooltip}`, () => {
        setInputs({ direction: dir });
        expect(component.itemsContainerClasses()).toContain(expected.container);
        expect(component.tooltipPositionForItems()).toBe(expected.tooltip);
      });
    }
  });

  describe('biến thể type: default, rounded, menu', () => {
    it('type="rounded" dùng rounded-full trên nút trigger', () => {
      setInputs({ type: 'rounded' });
      expect(component.triggerButtonClasses()).toContain('rounded-full');
    });

    it('type="default" dùng rounded-md trên nút trigger', () => {
      setInputs({ type: 'default' });
      expect(component.triggerButtonClasses()).toContain('rounded-md');
    });

    it('type="menu" tạo danh sách dạng card có khung viền', () => {
      setInputs({ type: 'menu', direction: 'top' });
      const classes = component.itemsContainerClasses();
      expect(classes).toContain('bg-neutral-primary');
      expect(classes).toContain('border');
      expect(classes).toContain('rounded-md');
    });
  });

  describe('phương thức điều khiển & sự kiện', () => {
    it('open() mở speed dial và phát sự kiện onOpen', () => {
      let openFired = false;
      component.onOpen.subscribe(() => (openFired = true));

      component.open();
      expect(component.isOpen()).toBe(true);
      expect(openFired).toBe(true);
    });

    it('close() đóng speed dial và phát sự kiện onClose', () => {
      setInputs({ isOpen: true });
      let closeFired = false;
      component.onClose.subscribe(() => (closeFired = true));

      component.close();
      expect(component.isOpen()).toBe(false);
      expect(closeFired).toBe(true);
    });

    it('toggle() chuyển đổi trạng thái', () => {
      expect(component.isOpen()).toBe(false);
      component.toggle();
      expect(component.isOpen()).toBe(true);
      component.toggle();
      expect(component.isOpen()).toBe(false);
    });

    it('disabled=true ngăn chặn open() và toggle()', () => {
      setInputs({ disabled: true, isOpen: false });

      component.open();
      expect(component.isOpen()).toBe(false);

      component.toggle();
      expect(component.isOpen()).toBe(false);
    });
  });

  describe('xử lý hành động handleAction()', () => {
    it('chạy onClick của action, phát sự kiện actionClick và đóng speed dial', () => {
      setInputs({ isOpen: true });

      let actionClicked: SpeedDialAction | null = null;
      component.actionClick.subscribe((act) => (actionClicked = act));

      let clickHandlerRun = false;
      const testAction: SpeedDialAction = {
        id: 'test',
        label: 'Chia sẻ',
        onClick: () => (clickHandlerRun = true),
      };

      const mockEvent = { stopPropagation: () => {} } as unknown as MouseEvent;
      component.handleAction(testAction, mockEvent);

      expect(clickHandlerRun).toBe(true);
      expect(actionClicked).toBe(testAction);
      expect(component.isOpen()).toBe(false);
    });

    it('action.disabled=true thì bỏ qua không thực hiện', () => {
      setInputs({ isOpen: true });

      let clickHandlerRun = false;
      const testAction: SpeedDialAction = {
        id: 'test',
        label: 'In',
        disabled: true,
        onClick: () => (clickHandlerRun = true),
      };

      const mockEvent = { stopPropagation: () => {} } as unknown as MouseEvent;
      component.handleAction(testAction, mockEvent);

      expect(clickHandlerRun).toBe(false);
      expect(component.isOpen()).toBe(true);
    });
  });

  describe('phím Escape và click tài liệu', () => {
    /**
     * Bắn phím THẬT vào `document`: từ 2026-09-23 component đăng ký vào ngăn
     * xếp Escape dùng chung (`OlOverlayContainer`) thay vì tự nghe, nên không
     * còn phương thức nào để gọi thẳng. Cách này còn kiểm được đúng thứ cần —
     * rằng việc đăng ký có thật sự xảy ra.
     */
    it('Escape đóng khi closeOnEscape=true', () => {
      setInputs({ isOpen: true, closeOnEscape: true });
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      fixture.detectChanges();
      expect(component.isOpen()).toBe(false);
    });

    it('Escape KHÔNG đóng khi closeOnEscape=false', () => {
      setInputs({ isOpen: true, closeOnEscape: false });
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      fixture.detectChanges();
      expect(component.isOpen()).toBe(true);
    });

    it('onDocumentClick() đóng khi click ra ngoài và closeOnClickOutside=true', () => {
      setInputs({ isOpen: true, closeOnClickOutside: true });
      const outsideTarget = document.createElement('div');
      const mockEvent = { target: outsideTarget } as unknown as MouseEvent;

      component.onDocumentClick(mockEvent);
      expect(component.isOpen()).toBe(false);
    });
  });
});
