import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  OlProgress,
  ProgressColor,
  ProgressLabelPosition,
  ProgressSize,
} from './progress.component';

/**
 * Khoá chiều cao bar tiến trình.
 *
 * Trước đây template dùng [class.h-1.5] / [class.h-2.5]; Angular cắt phần
 * sau dấu chấm nên chúng render ra "h-1" (4px) và "h-2" (8px) — lệch 2px
 * so với thiết kế. Test này giữ cho lỗi đó không quay lại.
 */
const HEIGHTS: Record<ProgressSize, string> = {
  sm: 'h-1.5',
  base: 'h-2.5',
  lg: 'h-4',
  xl: 'h-6',
};

describe('OlProgress', () => {
  let fixture: ComponentFixture<OlProgress>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlProgress] }).compileComponents();
    fixture = TestBed.createComponent(OlProgress);
  });

  const bar = () =>
    (fixture.nativeElement as HTMLElement).querySelector('div.w-full.rounded-full') as HTMLElement;

  /** Thanh màu bên trong máng — nơi mang class màu. */
  const barColors = () =>
    (fixture.nativeElement as HTMLElement).querySelector('div.h-full.rounded-full') as HTMLElement;

  for (const [size, classes] of Object.entries(HEIGHTS) as [ProgressSize, string][]) {
    it(`size=${size} -> ${classes}`, () => {
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();

      expect(fixture.componentInstance.heightClass()).toBe(classes);
      // và class phải thật sự có mặt trong DOM, đủ cả phần ".5"
      expect(bar().classList.contains(classes)).toBe(true);
    });
  }

  it('không render class bị cắt mất phần thập phân', () => {
    fixture.componentRef.setInput('size', 'sm');
    fixture.detectChanges();

    const classes = bar().classList;
    expect(classes.contains('h-1.5')).toBe(true);
    expect(classes.contains('h-1')).toBe(false);
  });

  /**
   * Bảng màu khoá theo Figma `ol-progress` (#1149:82279). Figma bind đủ cả
   * sáu màu — track `bg-neutral-quaternary` #E5E7EB, Primary `bg-brand`
   * #2B4182, Gray `bg-gray` #D1D5DB, Dark `bg-dark` #1E2939. Code trước đây
   * đặt tên theo BẢNG MÀU (blue/red/green/yellow) và thiếu hẳn gray/dark.
   */
  describe('trục màu khớp Figma', () => {
    const COLORS: Record<ProgressColor, string> = {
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

    for (const [color, classes] of Object.entries(COLORS) as [ProgressColor, string][]) {
      it(`color=${color} -> ${classes}`, () => {
        fixture.componentRef.setInput('color', color);
        fixture.detectChanges();
        expect(barColors().classList.contains(classes)).toBe(true);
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
      const all = Object.values(COLORS);
      for (const color of Object.keys(COLORS) as ProgressColor[]) {
        fixture.componentRef.setInput('color', color);
        fixture.detectChanges();
        const found = all.filter((c) => barColors().classList.contains(c));
        expect({ color, soNen: found.length }).toEqual({ color, soNen: 1 });
      }
    });
  });

  /** Trục `Type=[Top label|Side label|Bottom label]` của Figma. */
  describe('vị trí nhãn theo trục Type', () => {
    const setInputs = (position: ProgressLabelPosition) => {
      fixture.componentRef.setInput('label', 'Tiến độ');
      fixture.componentRef.setInput('showProgress', true);
      fixture.componentRef.setInput('labelPosition', position);
      fixture.detectChanges();
    };
    const el = () => fixture.nativeElement as HTMLElement;

    it('top — hàng nhãn nằm TRƯỚC bar', () => {
      setInputs('top');
      const row = el().querySelector('div.justify-between') as HTMLElement;
      expect(row.classList.contains('mb-1')).toBe(true);
      expect(
        row.compareDocumentPosition(barColors()) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });

    it('bottom — hàng nhãn nằm SAU bar', () => {
      setInputs('bottom');
      const row = el().querySelector('div.justify-between') as HTMLElement;
      expect(row.classList.contains('mt-1')).toBe(true);
      expect(
        row.compareDocumentPosition(barColors()) & Node.DOCUMENT_POSITION_PRECEDING,
      ).toBeTruthy();
    });

    it('side — nhãn cùng hàng với bar, không có hàng justify-between', () => {
      setInputs('side');
      expect(el().querySelector('div.justify-between')).toBeNull();
      expect((el().firstElementChild as HTMLElement).classList.contains('flex')).toBe(true);
    });

    it('không có nhãn thì không render hàng nhãn ở mọi vị trí', () => {
      for (const position of ['top', 'side', 'bottom'] as ProgressLabelPosition[]) {
        fixture.componentRef.setInput('label', '');
        fixture.componentRef.setInput('showProgress', false);
        fixture.componentRef.setInput('labelPosition', position);
        fixture.detectChanges();
        expect({ position, span: el().querySelectorAll('span').length }).toEqual({
          position,
          span: 0,
        });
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

/**
 * Trợ năng: `ol-progress` phải khai `role="progressbar"` cùng thang giá trị.
 *
 * ## Lỗi
 *
 * Component không có ARIA nào — trình đọc màn hình gọi đây là một khối trống,
 * người dùng không biết có thanh tiến độ, càng không biết đang bao nhiêu phần
 * trăm. Đo /progress 2026-09-23: **71 thanh trên trang, 0 cái có role**.
 *
 * Bộ e2e của dự án bắt được lỗi này (`accessibility-and-isolation.spec.ts`);
 * spec đơn vị ở đây khoá lại để không cần chạy cả bộ e2e mới biết vỡ.
 *
 * ## Vì sao role nằm ở ĐƯỜNG RAY
 *
 * WAI-ARIA đọc giá trị từ chính thẻ mang `role`, mà thanh chạy bên trong chỉ
 * là phần tô màu — đặt role ở đó thì `aria-valuenow` gắn vào phần tử không
 * đại diện cho cả thanh.
 */
describe('OlProgress — trợ năng', () => {
  let fixture: ComponentFixture<OlProgress>;

  const rail = () => (fixture.nativeElement as HTMLElement).querySelector('[role="progressbar"]');

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlProgress] }).compileComponents();
    fixture = TestBed.createComponent(OlProgress);
    fixture.detectChanges();
  });

  it('có role="progressbar" — đối chứng dương', () => {
    expect(rail()).toBeTruthy();
  });

  it('thang giá trị đủ ba mốc và khớp progress()', () => {
    fixture.componentRef.setInput('progress', 42);
    fixture.detectChanges();

    const el = rail()!;
    expect(el.getAttribute('aria-valuenow')).toBe('42');
    expect(el.getAttribute('aria-valuemin')).toBe('0');
    expect(el.getAttribute('aria-valuemax')).toBe('100');
  });

  it('aria-valuenow đi theo progress khi đổi', () => {
    fixture.componentRef.setInput('progress', 10);
    fixture.detectChanges();
    expect(rail()!.getAttribute('aria-valuenow')).toBe('10');

    fixture.componentRef.setInput('progress', 90);
    fixture.detectChanges();
    expect(rail()!.getAttribute('aria-valuenow')).toBe('90');
  });

  /**
   * Có nhãn thì dùng làm tên trợ năng; không có thì KHÔNG bịa một chuỗi tiếng
   * Việt cố định — để nơi gọi tự đặt.
   */
  it('aria-label lấy theo label, rỗng thì không render thuộc tính', () => {
    expect(rail()!.getAttribute('aria-label')).toBeNull();

    fixture.componentRef.setInput('label', 'Tiến độ ôn tập');
    fixture.detectChanges();
    expect(rail()!.getAttribute('aria-label')).toBe('Tiến độ ôn tập');
  });

  /**
   * Role ở ĐƯỜNG RAY, không ở thanh chạy. Thanh chạy là con của rail và mang
   * `style.width` theo phần trăm.
   */
  it('role nằm ở đường ray, không ở thanh chạy', () => {
    fixture.componentRef.setInput('progress', 50);
    fixture.detectChanges();

    const el = rail()!;
    const bar = el.firstElementChild as HTMLElement;

    expect(bar, 'đường ray phải có thanh chạy bên trong').toBeTruthy();
    expect(bar.getAttribute('role')).toBeNull();
    expect(bar.style.width).toBe('50%');
  });
});
