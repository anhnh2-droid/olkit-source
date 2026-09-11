import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ProgressComponent,
  ProgressColor,
  ProgressLabelPosition,
  ProgressSize,
} from './progress.component';

/**
 * Khoá chiều cao thanh tiến trình.
 *
 * Trước đây template dùng [class.h-1.5] / [class.h-2.5]; Angular cắt phần
 * sau dấu chấm nên chúng render ra "h-1" (4px) và "h-2" (8px) — lệch 2px
 * so với thiết kế. Test này giữ cho lỗi đó không quay lại.
 */
const CAO: Record<ProgressSize, string> = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
  xl: 'h-6',
};

describe('ProgressComponent', () => {
  let fixture: ComponentFixture<ProgressComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ProgressComponent] }).compileComponents();
    fixture = TestBed.createComponent(ProgressComponent);
  });

  const thanh = () =>
    (fixture.nativeElement as HTMLElement).querySelector('div.w-full.rounded-full') as HTMLElement;

  /** Thanh màu bên trong máng — nơi mang class màu. */
  const thanhMau = () =>
    (fixture.nativeElement as HTMLElement).querySelector('div.h-full.rounded-full') as HTMLElement;

  for (const [size, cls] of Object.entries(CAO) as [ProgressSize, string][]) {
    it(`size=${size} -> ${cls}`, () => {
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();

      expect(fixture.componentInstance.heightClass()).toBe(cls);
      // và class phải thật sự có mặt trong DOM, đủ cả phần ".5"
      expect(thanh().classList.contains(cls)).toBe(true);
    });
  }

  it('không render class bị cắt mất phần thập phân', () => {
    fixture.componentRef.setInput('size', 'sm');
    fixture.detectChanges();

    const cls = thanh().classList;
    expect(cls.contains('h-1.5')).toBe(true);
    expect(cls.contains('h-1')).toBe(false);
  });

  /**
   * Bảng màu khoá theo Figma `ol-progress` (#1149:82279). Figma bind đủ cả
   * sáu màu — track `bg-neutral-quaternary` #E5E7EB, Primary `bg-brand`
   * #2B4182, Gray `bg-gray` #D1D5DB, Dark `bg-dark` #1E2939. Code trước đây
   * đặt tên theo BẢNG MÀU (blue/red/green/yellow) và thiếu hẳn gray/dark.
   */
  describe('trục màu khớp Figma', () => {
    const MAU: Record<ProgressColor, string> = {
      brand: 'bg-brand',
      gray: 'bg-gray-surface',
      dark: 'bg-dark',
      success: 'bg-success-surface',
      danger: 'bg-danger-surface',
      warning: 'bg-warning-surface',
      // purple/indigo ngoài Figma, giữ bậc primitive
      purple: 'bg-purple-600',
      indigo: 'bg-indigo-600',
    };

    for (const [color, cls] of Object.entries(MAU) as [ProgressColor, string][]) {
      it(`color=${color} -> ${cls}`, () => {
        fixture.componentRef.setInput('color', color);
        fixture.detectChanges();
        expect(thanhMau().classList.contains(cls)).toBe(true);
      });
    }

    it('mặc định là brand, không còn tên theo bảng màu', () => {
      fixture.detectChanges();
      expect(fixture.componentInstance.barColorClass()).toBe('bg-brand');
    });

    /**
     * Hai class nền cùng nằm trên thẻ thì trình duyệt chọn theo thứ tự luật
     * trong file CSS chứ không theo thứ tự class — nên các nhánh màu phải
     * loại trừ nhau ngay từ chỗ sinh chuỗi.
     */
    it('mọi màu chỉ sinh đúng MỘT class nền', () => {
      const tatCa = Object.values(MAU);
      for (const color of Object.keys(MAU) as ProgressColor[]) {
        fixture.componentRef.setInput('color', color);
        fixture.detectChanges();
        const co = tatCa.filter((c) => thanhMau().classList.contains(c));
        expect({ color, soNen: co.length }).toEqual({ color, soNen: 1 });
      }
    });
  });

  /** Trục `Type=[Top label|Side label|Bottom label]` của Figma. */
  describe('vị trí nhãn theo trục Type', () => {
    const dat = (viTri: ProgressLabelPosition) => {
      fixture.componentRef.setInput('label', 'Tiến độ');
      fixture.componentRef.setInput('showProgress', true);
      fixture.componentRef.setInput('labelPosition', viTri);
      fixture.detectChanges();
    };
    const el = () => fixture.nativeElement as HTMLElement;

    it('top — hàng nhãn nằm TRƯỚC thanh', () => {
      dat('top');
      const hang = el().querySelector('div.justify-between') as HTMLElement;
      expect(hang.classList.contains('mb-1')).toBe(true);
      expect(
        hang.compareDocumentPosition(thanhMau()) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });

    it('bottom — hàng nhãn nằm SAU thanh', () => {
      dat('bottom');
      const hang = el().querySelector('div.justify-between') as HTMLElement;
      expect(hang.classList.contains('mt-1')).toBe(true);
      expect(
        hang.compareDocumentPosition(thanhMau()) & Node.DOCUMENT_POSITION_PRECEDING,
      ).toBeTruthy();
    });

    it('side — nhãn cùng hàng với thanh, không có hàng justify-between', () => {
      dat('side');
      expect(el().querySelector('div.justify-between')).toBeNull();
      expect((el().firstElementChild as HTMLElement).classList.contains('flex')).toBe(true);
    });

    it('không có nhãn thì không render hàng nhãn ở mọi vị trí', () => {
      for (const viTri of ['top', 'side', 'bottom'] as ProgressLabelPosition[]) {
        fixture.componentRef.setInput('label', '');
        fixture.componentRef.setInput('showProgress', false);
        fixture.componentRef.setInput('labelPosition', viTri);
        fixture.detectChanges();
        expect({ viTri, span: el().querySelectorAll('span').length }).toEqual({ viTri, span: 0 });
      }
    });
  });

  /** Figma bind nhãn vào colors/text/text-body #4A5565, không phải text-heading. */
  it('nhãn dùng text-body theo Figma, không dùng text-heading', () => {
    fixture.componentRef.setInput('label', 'Tiến độ');
    fixture.componentRef.setInput('showProgress', true);
    fixture.detectChanges();

    const spans = [...(fixture.nativeElement as HTMLElement).querySelectorAll('span')];
    expect(spans.length).toBeGreaterThan(0);
    for (const s of spans) {
      expect(s.classList.contains('text-body')).toBe(true);
      expect(s.classList.contains('text-heading')).toBe(false);
    }
  });
});
