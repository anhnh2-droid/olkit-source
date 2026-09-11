import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalComponent, type ModalPlacement, type ModalSize } from './modal.component';

/**
 * Spec khoá `ol-modal` (Figma trang ⤷ Modals).
 *
 * Hai bảng dễ trôi: bề rộng theo `size` và vị trí theo `placement` (7 giá trị).
 * Lớp phủ dùng token `bg-overlay-backdrop` dùng chung với ol-drawer và
 * ol-backdrop — token này cố ý giữ cùng giá trị ở cả hai chế độ sáng/tối.
 */
describe('ModalComponent', () => {
  let fixture: ComponentFixture<ModalComponent>;
  let el: HTMLElement;

  const dat = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ModalComponent] }).compileComponents();
    fixture = TestBed.createComponent(ModalComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('đóng thì không dựng gì trong DOM', () => {
    expect(el.querySelector('div')).toBeNull();
  });

  it('mở thì lớp phủ dùng token overlay, không dùng bậc số', () => {
    dat({ isOpen: true });
    const phu = el.querySelector('div') as HTMLElement;

    expect([...phu.classList]).toContain('bg-overlay-backdrop');
    const tho = [...phu.classList].filter((c) => /-(?:gray|slate|zinc)-\d{2,3}(?:\/\d+)?$/.test(c));
    expect(tho).toEqual([]);
  });

  describe('bề rộng theo size', () => {
    const BANG: Record<ModalSize, string> = {
      sm: 'max-w-md',
      md: 'max-w-2xl',
      lg: 'max-w-4xl',
      xl: 'max-w-6xl',
      '2xl': 'max-w-7xl',
    };

    for (const [size, mong] of Object.entries(BANG) as [ModalSize, string][]) {
      it(`size=${size} -> ${mong}`, () => {
        dat({ isOpen: true, size });
        expect(fixture.componentInstance.sizeClasses()).toBe(mong);
      });
    }
  });

  describe('vị trí theo placement', () => {
    const BANG: Record<ModalPlacement, string[]> = {
      center: ['items-center', 'justify-center'],
      'top-left': ['items-start', 'justify-start'],
      'top-center': ['items-start', 'justify-center'],
      'top-right': ['items-start', 'justify-end'],
      'bottom-left': ['items-end', 'justify-start'],
      'bottom-center': ['items-end', 'justify-center'],
      'bottom-right': ['items-end', 'justify-end'],
    };

    for (const [placement, mong] of Object.entries(BANG) as [ModalPlacement, string[]][]) {
      it(`placement=${placement}`, () => {
        dat({ isOpen: true, placement });
        const c = fixture.componentInstance.placementClasses().split(/\s+/);
        expect({ placement, c: mong.filter((m) => c.includes(m)) }).toEqual({ placement, c: mong });
      });
    }
  });
});
