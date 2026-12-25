import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OlIconShape } from '@edmicro/olkit-icons';
import { OlModal, type ModalPlacement, type ModalSize } from './modal.component';
import { OlModalHeader } from './modal-header.component';

/**
 * Spec khoá `ol-modal` (Figma trang ⤷ Modals).
 *
 * Kiểm tra toàn diện:
 *   - Lớp phủ overlay, token bg-overlay-backdrop
 *   - Bề rộng theo size (sm, base, lg, xl, 2xl)
 *   - Vị trí theo placement (7 giá trị)
 *   - Bo góc 12px (rounded-md)
 *   - Các phương thức API: show(), hide(), toggle(), isVisible()
 *   - Sự kiện đầu ra: opened, closed
 *   - Phím tắt Escape và tính năng dismissible
 *   - Nhấp vào lớp phủ Backdrop (dynamic vs static)
 *   - Vai trò ARIA (dialog vs alertdialog)
 *   - Bậc tiêu đề headingLevel (h1–h6)
 */
describe('OlModal', () => {
  let fixture: ComponentFixture<OlModal>;
  let component: OlModal;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlModal] }).compileComponents();
    fixture = TestBed.createComponent(OlModal);
    component = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('đóng thì không dựng gì trong DOM', () => {
    expect(el.querySelector('div')).toBeNull();
  });

  it('mở thì lớp phủ dùng token overlay, không dùng bậc số', () => {
    setInputs({ isOpen: true });
    const backdrop = el.querySelector('div') as HTMLElement;

    expect([...backdrop.classList]).toContain('bg-overlay-backdrop');
    const rawColors = [...backdrop.classList].filter((c) =>
      /-(?:gray|slate|zinc)-\d{2,3}(?:\/\d+)?$/.test(c),
    );
    expect(rawColors).toEqual([]);
  });

  describe('bề rộng theo size', () => {
    const EXPECTED: Record<ModalSize, string> = {
      sm: 'max-w-md',
      base: 'max-w-2xl',
      lg: 'max-w-4xl',
      xl: 'max-w-6xl',
      '2xl': 'max-w-7xl',
    };

    for (const [size, expected] of Object.entries(EXPECTED) as [ModalSize, string][]) {
      it(`size=${size} -> ${expected}`, () => {
        setInputs({ isOpen: true, size });
        expect(component.sizeClasses()).toBe(expected);
      });
    }
  });

  describe('vị trí theo placement', () => {
    const EXPECTED: Record<ModalPlacement, string[]> = {
      center: ['items-center', 'justify-center'],
      'top-left': ['items-start', 'justify-start'],
      'top-center': ['items-start', 'justify-center'],
      'top-right': ['items-start', 'justify-end'],
      'bottom-left': ['items-end', 'justify-start'],
      'bottom-center': ['items-end', 'justify-center'],
      'bottom-right': ['items-end', 'justify-end'],
    };

    for (const [placement, expected] of Object.entries(EXPECTED) as [ModalPlacement, string[]][]) {
      it(`placement=${placement}`, () => {
        setInputs({ isOpen: true, placement });
        const c = component.placementClasses().split(/\s+/);
        expect({ placement, c: expected.filter((m) => c.includes(m)) }).toEqual({
          placement,
          c: expected,
        });
      });
    }
  });

  it('bo 12px ở khung và nút — không dùng rounded-xl/2xl (24px)', () => {
    setInputs({ isOpen: true });
    const html = el.innerHTML;
    expect(html).not.toContain('rounded-2xl');
    expect(html).not.toContain('rounded-xl');
    expect(html).toContain('rounded-md');
  });

  describe('phương thức điều khiển & sự kiện', () => {
    it('show() mở modal và phát sự kiện opened', () => {
      let openedEmitted = false;
      component.opened.subscribe(() => (openedEmitted = true));

      component.show();
      fixture.detectChanges();

      expect(component.isOpen()).toBe(true);
      expect(component.isVisible()).toBe(true);
      expect(openedEmitted).toBe(true);
    });

    it('hide() đóng modal và phát sự kiện closed', () => {
      setInputs({ isOpen: true });
      let closedEmitted = false;
      component.closed.subscribe(() => (closedEmitted = true));

      component.hide();
      fixture.detectChanges();

      expect(component.isOpen()).toBe(false);
      expect(component.isVisible()).toBe(false);
      expect(closedEmitted).toBe(true);
    });

    it('toggle() chuyển đổi trạng thái mở/đóng', () => {
      expect(component.isOpen()).toBe(false);

      component.toggle();
      expect(component.isOpen()).toBe(true);

      component.toggle();
      expect(component.isOpen()).toBe(false);
    });
  });

  describe('tương tác đóng mở: Escape, Backdrop, Nút đóng', () => {
    /**
     * Bắn phím THẬT vào `document`: từ 2026-09-23 component đăng ký vào ngăn
     * xếp Escape dùng chung (`OlOverlayContainer`) thay vì tự nghe, nên không
     * còn phương thức nào để gọi thẳng. Cách này còn kiểm được đúng thứ cần —
     * rằng việc đăng ký có thật sự xảy ra.
     */
    it('nhấn phím Escape đóng modal khi dismissible=true', () => {
      setInputs({ isOpen: true, dismissible: true });
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      fixture.detectChanges();
      expect(component.isOpen()).toBe(false);
    });

    it('nhấn phím Escape KHÔNG đóng modal khi dismissible=false', () => {
      setInputs({ isOpen: true, dismissible: false });
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      fixture.detectChanges();
      expect(component.isOpen()).toBe(true);
    });

    it('click vào nền backdrop đóng modal khi backdrop="dynamic" và dismissible=true', () => {
      setInputs({ isOpen: true, backdrop: 'dynamic', dismissible: true });
      const backdropEl = el.querySelector('.fixed.inset-0') as HTMLElement;

      const mockEvent = {
        target: backdropEl,
        currentTarget: backdropEl,
      } as unknown as MouseEvent;

      component.onBackdropClick(mockEvent);
      expect(component.isOpen()).toBe(false);
    });

    it('click vào nền backdrop KHÔNG đóng khi backdrop="static"', () => {
      setInputs({ isOpen: true, backdrop: 'static', dismissible: true });
      const backdropEl = el.querySelector('.fixed.inset-0') as HTMLElement;

      const mockEvent = {
        target: backdropEl,
        currentTarget: backdropEl,
      } as unknown as MouseEvent;

      component.onBackdropClick(mockEvent);
      expect(component.isOpen()).toBe(true);
    });

    it('bấm nút đóng (X) trong tiêu đề đóng modal', () => {
      setInputs({ isOpen: true, title: 'Hộp thoại thử nghiệm', dismissible: true });
      const closeBtn = el.querySelector('button[aria-label="Đóng hộp thoại"]') as HTMLButtonElement;
      expect(closeBtn).toBeTruthy();

      closeBtn.click();
      fixture.detectChanges();

      expect(component.isOpen()).toBe(false);
    });

    /**
     * Đổi 2026-09-24: `dismissible=false` KHÔNG còn ẩn nút X.
     *
     * Trước đây một input gánh bốn việc, nên chặn bấm-ra-ngoài thì mất luôn
     * nút đóng — người dùng phải tự lắp `ol-modal-header` để lấy lại, tức khai
     * lại tiêu đề đã truyền qua `title`. Nay tách thành `showClose`, xem
     * `modal-show-close.spec.ts`.
     */
    it('dismissible=false vẫn GIỮ nút đóng (X)', () => {
      setInputs({ isOpen: true, title: 'Hộp thoại không cho huỷ', dismissible: false });
      expect(el.querySelector('button[aria-label="Đóng hộp thoại"]')).not.toBeNull();
    });

    it('showClose=false mới là thứ ẩn nút đóng (X)', () => {
      setInputs({ isOpen: true, title: 'Hộp thoại không cho huỷ', showClose: false });
      expect(el.querySelector('button[aria-label="Đóng hộp thoại"]')).toBeNull();
    });
  });

  describe('vai trò ARIA & Bậc tiêu đề headingLevel', () => {
    it('role mặc định là dialog và có aria-modal="true"', () => {
      setInputs({ isOpen: true });
      const panel = el.querySelector('[aria-modal="true"]') as HTMLElement;
      expect(panel.getAttribute('role')).toBe('dialog');
    });

    it('role="alertdialog" đặt đúng thuộc tính role', () => {
      setInputs({ isOpen: true, role: 'alertdialog' });
      const panel = el.querySelector('[aria-modal="true"]') as HTMLElement;
      expect(panel.getAttribute('role')).toBe('alertdialog');
    });

    it('headingLevel render đúng thẻ h1..h6 tương ứng', () => {
      for (const level of [1, 2, 3, 4, 5, 6] as const) {
        setInputs({ isOpen: true, title: `Tiêu đề H${level}`, headingLevel: level });
        const heading = el.querySelector(`h${level}`);
        expect(heading).toBeTruthy();
        expect(heading?.textContent).toContain(`Tiêu đề H${level}`);
      }
    });
  });

  /**
   * `headerSize` chỉ chuyển xuống `ol-modal-header` của phần đầu mặc định —
   * thang cỡ đã khoá ở spec của header, ở đây chỉ kiểm việc chuyển tiếp.
   */
  describe('cỡ phần đầu headerSize', () => {
    it('mặc định base: tiêu đề text-xl, KHÔNG nhầm sang size bề rộng', () => {
      setInputs({ isOpen: true, title: 'Tiêu đề', size: 'lg' });
      expect([...el.querySelector('h3')!.classList]).toContain('text-xl');
    });

    it('headerSize="lg" chuyển xuống header: tiêu đề text-2xl', () => {
      setInputs({ isOpen: true, title: 'Tiêu đề', headerSize: 'lg' });
      const cls = [...el.querySelector('h3')!.classList];
      expect(cls).toContain('text-2xl');
      expect(cls).not.toContain('text-xl');
    });
  });

  describe('màu khung icon iconColor', () => {
    const shapeColor = () =>
      fixture.debugElement.query(By.directive(OlIconShape)).componentInstance.color;

    it('mặc định white, đặt brand thì chuyển xuống header', () => {
      setInputs({ isOpen: true, title: 'Tiêu đề', icon: 'fire' });
      expect(shapeColor()).toBe('white');

      setInputs({ iconColor: 'brand' });
      expect(shapeColor()).toBe('brand');
    });
  });
});

@Component({
  standalone: true,
  imports: [OlModal, OlModalHeader],
  template: `
    <ol-modal [isOpen]="true">
      @if (coHeader()) {
        <ol-modal-header heading="Header tự lắp" />
      }
      <p class="noi-dung">Nội dung thân</p>
      <div footer class="chan">Nút chân</div>
    </ol-modal>
  `,
})
class ProjectedHeaderHost {
  readonly coHeader = signal(true);
}

/**
 * Header tự lắp từng rơi vào `ng-content` mặc định BÊN TRONG khối thân
 * (`p-3 space-y-4 …`): đệm cộng hai lần, ăn cỡ chữ của thân, không ghim được
 * khi thân cuộn. Nay có khe `select="ol-modal-header"` riêng, nằm đúng chỗ
 * phần đầu mặc định.
 *
 * jsdom không nạp Tailwind nên KHÔNG đo được px — khoá cấu trúc DOM.
 */
describe('OlModal — vị trí header tự lắp', () => {
  let el: HTMLElement;
  let host: ProjectedHeaderHost;
  let fixture: ComponentFixture<ProjectedHeaderHost>;

  const body = () =>
    [...el.querySelectorAll('div')].find((d) => d.classList.contains('space-y-4'))!;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ProjectedHeaderHost] }).compileComponents();
    fixture = TestBed.createComponent(ProjectedHeaderHost);
    host = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('header là con trực tiếp của khung thẻ, KHÔNG nằm trong khối thân, đứng trước thân', () => {
    const header = el.querySelector('ol-modal-header')!;
    expect(body(), 'phải tìm được khối thân — đối chứng dương').toBeTruthy();

    expect(body().contains(header)).toBe(false);
    expect(header.parentElement).toBe(body().parentElement);
    expect(header.compareDocumentPosition(body()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('nội dung thường vẫn vào khối thân', () => {
    expect(body().contains(el.querySelector('.noi-dung'))).toBe(true);
  });

  it('[footer] vẫn vào khung chân', () => {
    const frame = el.querySelector('[footer-frame]')!;
    expect(frame.contains(el.querySelector('.chan'))).toBe(true);
    expect(body().contains(el.querySelector('.chan'))).toBe(false);
  });

  it('lắp header thì chỉ có MỘT header', () => {
    expect(el.querySelectorAll('ol-modal-header').length).toBe(1);
    expect(el.querySelector('ol-modal-header')!.textContent).toContain('Header tự lắp');
  });

  it('không lắp header thì vẫn dựng phần đầu mặc định', () => {
    host.coHeader.set(false);
    fixture.detectChanges();

    // Phần đầu mặc định cũng là ol-modal-header, cùng chỗ: ngoài khối thân
    const headers = el.querySelectorAll('ol-modal-header');
    expect(headers.length).toBe(1);
    expect(el.querySelector('ol-modal-header')!.textContent).not.toContain('Header tự lắp');
    expect(body().contains(headers[0])).toBe(false);
  });
});

describe('OlModal beforeClose và headless', () => {
  function setup(props: Record<string, unknown>) {
    const fixture = TestBed.createComponent(OlModal);
    for (const [k, v] of Object.entries({ isOpen: true, title: 'Chi tiết', ...props }))
      fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
    return { modal: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
  }

  it('beforeClose chặn Esc, nền và ✕; hide() vẫn đóng ngay', () => {
    const ask = vi.fn(() => false);
    const { modal, el } = setup({ beforeClose: ask });
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    (el.querySelector('[data-ol-dismiss]') as HTMLButtonElement).click();
    (el.querySelector('div') as HTMLElement).click();
    expect(ask).toHaveBeenCalledTimes(3);
    expect(modal.isOpen()).toBe(true);
    modal.hide();
    expect(modal.isOpen()).toBe(false);
  });

  it('headless: bỏ phần đầu và chân, thân không đệm', () => {
    const { el } = setup({ headless: true });
    expect(el.querySelector('ol-modal-header')).toBeNull();
    expect(el.querySelector('[footer-frame]')).toBeNull();
    const body = el.querySelector('[data-ol-modal-body]') as HTMLElement;
    expect(body.className).not.toMatch(/\bp[btx]?-/);
  });
});
