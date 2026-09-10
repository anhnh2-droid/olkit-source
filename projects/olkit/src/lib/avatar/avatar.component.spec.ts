import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AvatarComponent, AvatarSize } from './avatar.component';

/**
 * Khoá kích thước theo Figma `ol-avatar` (221 variant, 6 size).
 * Figma: xs 18 · sm 24 · base 32 · lg 44 · xl 56 · 2xl 64 (px).
 *
 * Chú ý size xs: Figma là 18px nên phải dùng w-4.5 (--spacing-4_5), không
 * phải w-4 (16px). Class có dấu chấm nên đi qua [ngClass] — nếu viết
 * [class.w-4.5] Angular sẽ cắt thành "w-4" và lệch 2px.
 */
const KICH_THUOC: Partial<Record<AvatarSize, string>> = {
  xs: 'w-4.5',
  sm: 'w-6',
  base: 'w-8',
  lg: 'w-11',
  xl: 'w-14',
  '2xl': 'w-16',
};

describe('AvatarComponent', () => {
  let fixture: ComponentFixture<AvatarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AvatarComponent] }).compileComponents();
    fixture = TestBed.createComponent(AvatarComponent);
  });

  /** Ô vuông chứa ảnh/chữ cái — phần tử mang class kích thước. */
  const o = () => {
    const el = fixture.nativeElement as HTMLElement;
    return (el.querySelector('img') ?? el.querySelector('div.relative.inline-flex')) as HTMLElement;
  };

  describe('kích thước khớp Figma', () => {
    for (const [size, cls] of Object.entries(KICH_THUOC) as [AvatarSize, string][]) {
      it(`size=${size} -> ${cls}`, () => {
        fixture.componentRef.setInput('initials', 'AB');
        fixture.componentRef.setInput('size', size);
        fixture.detectChanges();

        expect(o().classList.contains(cls)).toBe(true);
      });
    }
  });

  it('xs dùng 18px, không bị cắt thành w-4 (16px)', () => {
    fixture.componentRef.setInput('initials', 'AB');
    fixture.componentRef.setInput('size', 'xs');
    fixture.detectChanges();

    const cls = o().classList;
    expect(cls.contains('w-4.5')).toBe(true);
    expect(cls.contains('h-4.5')).toBe(true);
    expect(cls.contains('w-4')).toBe(false);
  });

  it('mặc định bo tròn hoàn toàn (Figma radius 100)', () => {
    fixture.componentRef.setInput('initials', 'AB');
    fixture.detectChanges();
    expect(o().classList.contains('rounded-full')).toBe(true);
  });

  it('shape=rounded dùng bo góc vuông thay vì tròn', () => {
    fixture.componentRef.setInput('initials', 'AB');
    fixture.componentRef.setInput('shape', 'rounded');
    fixture.detectChanges();
    expect(o().classList.contains('rounded-full')).toBe(false);
  });
});
