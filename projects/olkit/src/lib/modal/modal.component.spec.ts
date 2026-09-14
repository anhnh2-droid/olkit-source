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

  const setInputs = (props: Record<string, unknown>) => {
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
      md: 'max-w-2xl',
      lg: 'max-w-4xl',
      xl: 'max-w-6xl',
      '2xl': 'max-w-7xl',
    };

    for (const [size, expected] of Object.entries(EXPECTED) as [ModalSize, string][]) {
      it(`size=${size} -> ${expected}`, () => {
        setInputs({ isOpen: true, size });
        expect(fixture.componentInstance.sizeClasses()).toBe(expected);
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
        const c = fixture.componentInstance.placementClasses().split(/\s+/);
        expect({ placement, c: expected.filter((m) => c.includes(m)) }).toEqual({
          placement,
          c: expected,
        });
      });
    }
  });

  /**
   * Figma `ol-modal` (#1149:71305) để `cornerRadius: 12` ở cả 11 variant. Thang
   * bo góc: `--radius-md` 12px, `--radius-xl` và `--radius-2xl` đều **24px** —
   * `rounded-2xl` ở khung và `rounded-xl` ở nút đều gấp đôi thiết kế.
   */
  it('bo 12px ở khung và nút — không dùng rounded-xl/2xl (24px)', () => {
    setInputs({ isOpen: true });
    const html = el.innerHTML;
    expect(html).not.toContain('rounded-2xl');
    expect(html).not.toContain('rounded-xl');
    expect(html).toContain('rounded-md');
  });
});
