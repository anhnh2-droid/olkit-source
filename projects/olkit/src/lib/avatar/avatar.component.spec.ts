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

/**
 * Cỡ chữ theo Figma `ol-avatar-group-label` (#1146:5592) và Placeholder của
 * `ol-avatar`. Figma chỉ định nghĩa tới `xl` cho phần nhãn, nên `2xl` dùng
 * chung với `xl`; `2xs`/`md` là cỡ ngoài Figma.
 *
 * Có bảng này vì hai `[class.text-2xl]` khai trùng trên cùng một thẻ từng làm
 * cỡ `xl` mất hẳn class cỡ chữ mà không lộ ra ở bất kỳ test nào.
 */
const CO_CHU_TEN: Partial<Record<AvatarSize, string>> = {
  sm: 'text-xs',
  base: 'text-base',
  lg: 'text-base',
  xl: 'text-xl',
};

const CO_CHU_VIET_TAT: Partial<Record<AvatarSize, string>> = {
  sm: 'text-xs',
  base: 'text-sm',
  lg: 'text-lg',
  xl: 'text-2xl',
  '2xl': 'text-2xl',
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

  describe('cỡ chữ khớp Figma', () => {
    for (const [size, cls] of Object.entries(CO_CHU_VIET_TAT) as [AvatarSize, string][]) {
      it(`chữ viết tắt size=${size} -> ${cls}`, () => {
        fixture.componentRef.setInput('initials', 'AB');
        fixture.componentRef.setInput('size', size);
        fixture.detectChanges();
        expect(o().classList.contains(cls)).toBe(true);
      });
    }

    for (const [size, cls] of Object.entries(CO_CHU_TEN) as [AvatarSize, string][]) {
      it(`tên size=${size} -> ${cls}`, () => {
        fixture.componentRef.setInput('initials', 'AB');
        fixture.componentRef.setInput('name', 'Ngô Hoàng Giang');
        fixture.componentRef.setInput('size', size);
        fixture.detectChanges();
        const ten = (fixture.nativeElement as HTMLElement).querySelector('span.text-heading');
        expect(ten?.classList.contains(cls)).toBe(true);
      });
    }
  });
});
