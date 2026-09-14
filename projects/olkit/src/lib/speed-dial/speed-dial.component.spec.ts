import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlSpeedDialComponent } from './speed-dial.component';
import type { SpeedDialColor } from './ol-speed-dial.interface';

/**
 * Spec khoá TOKEN màu của speed-dial theo Figma `ol-speed-dial-examples`
 * (#1149:84847) và `ol-speed-dial-item` (#1149:84896).
 *
 * Figma KHÔNG có trục màu cho nút chính: chỉ bind `bg-brand-strong` và
 * `bg-dark`. Vì vậy spec này khoá hai điều khác nhau:
 *   - brand / neutral  -> phải dùng token (Figma định nghĩa)
 *   - success/danger/warning -> CỐ Ý giữ bậc số (Figma chưa định nghĩa)
 *
 * Vòng focus nay dùng token `ring-brand-subtle` (#D2DCFA). Bậc số cũ không
 * sinh CSS: đo trên phần tử mới ra #000000, y hệt class bịa — vòng focus vô
 * hình. KHÔNG viết lại tên lớp cũ ở đây: Tailwind quét cả chú thích, nhắc tên
 * là nó sinh CSS trở lại và phép đo "lớp này chết chưa" sẽ sai.
 */
describe('OlSpeedDialComponent — token màu theo Figma', () => {
  let fixture: ComponentFixture<OlSpeedDialComponent>;

  const mainButtonClasses = () => {
    const el = fixture.nativeElement as HTMLElement;
    const button = el.querySelector('button');
    return button?.getAttribute('class') ?? '';
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlSpeedDialComponent] }).compileComponents();
    fixture = TestBed.createComponent(OlSpeedDialComponent);
    fixture.detectChanges();
  });

  it('màu brand dùng token, không dùng brand bậc số', () => {
    fixture.componentRef.setInput('color', 'brand');
    fixture.detectChanges();

    const classes = mainButtonClasses();
    expect(classes).toContain('bg-brand-strong');
    expect(classes).toContain('hover:bg-brand');
    expect(classes).not.toMatch(/bg-brand-\d/);
  });

  it('màu neutral dùng bg-dark theo Figma, không dùng gray bậc số', () => {
    fixture.componentRef.setInput('color', 'neutral');
    fixture.detectChanges();

    const classes = mainButtonClasses();
    expect(classes).toContain('bg-dark');
    expect(classes).not.toMatch(/bg-gray-\d/);
    expect(classes).not.toContain('active:bg-black');
  });

  it('brand và neutral không còn cặp dark: viết tay (token tự đổi mode)', () => {
    for (const c of ['brand', 'neutral'] as const) {
      fixture.componentRef.setInput('color', c);
      fixture.detectChanges();
      expect({ mau: c, coDark: /(?:^|\s)dark:/.test(mainButtonClasses()) }).toEqual({
        mau: c,
        coDark: false,
      });
    }
  });

  it('success/danger/warning CỐ Ý giữ bậc số vì Figma chưa định nghĩa', () => {
    for (const c of ['success', 'danger', 'warning'] as SpeedDialColor[]) {
      fixture.componentRef.setInput('color', c);
      fixture.detectChanges();
      // Nếu Figma bổ sung ba màu này, đổi sang token rồi sửa test cho khớp.
      expect({
        mau: c,
        coBacSo: /bg-(?:emerald|rose|yellow)-\d/.test(mainButtonClasses()),
      }).toEqual({
        mau: c,
        coBacSo: true,
      });
    }
  });
});
