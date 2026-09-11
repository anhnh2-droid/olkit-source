import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InputComponent, InputSize } from './input.component';

/**
 * Bảng khoá theo Figma `ol-input` (trang ⤷ Forms, 140 variant —
 * Type 5 × Size 4 × State 7). Lệch bảng này nghĩa là code đã trôi
 * khỏi thiết kế.
 */
const SIZE_SPEC: Record<InputSize, { cao: string; padding: string; chu: string }> = {
  // Figma: sm cao 36px, padding ngang 10px, chữ 14px
  sm: { cao: 'h-9', padding: 'px-2.5', chu: 'text-sm' },
  // Figma gọi là "base": cao 40px, padding 12px, chữ 14px
  base: { cao: 'h-10', padding: 'px-3', chu: 'text-sm' },
  // Figma: lg cao 48px, padding 14px, chữ 16px
  lg: { cao: 'h-12', padding: 'px-3.5', chu: 'text-base' },
  // Figma: xl cao 52px, padding 16px, chữ 16px
  xl: { cao: 'h-13', padding: 'px-4', chu: 'text-base' },
};

describe('InputComponent', () => {
  let fixture: ComponentFixture<InputComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [InputComponent] }).compileComponents();
    fixture = TestBed.createComponent(InputComponent);
    el = fixture.nativeElement as HTMLElement;
  });

  const khung = () => el.querySelector('div.relative.flex.items-center') as HTMLElement;
  const oNhap = () => el.querySelector('input') as HTMLInputElement;

  describe('kích thước khớp Figma', () => {
    for (const [size, spec] of Object.entries(SIZE_SPEC) as [InputSize, typeof SIZE_SPEC.sm][]) {
      it(`size=${size} — ${spec.cao}, ${spec.padding}, ${spec.chu}`, () => {
        fixture.componentRef.setInput('size', size);
        fixture.detectChanges();

        expect(khung().classList.contains(spec.cao)).toBe(true);
        expect(oNhap().classList.contains(spec.padding)).toBe(true);
        expect(oNhap().classList.contains(spec.chu)).toBe(true);
      });
    }
  });

  describe('bo góc khớp Figma', () => {
    // Figma dùng 12px cho CẢ 4 size — trước đây code dùng
    // rounded-lg (16px) cho sm/md và rounded-xl (24px) cho lg/xl.
    for (const size of Object.keys(SIZE_SPEC) as InputSize[]) {
      it(`size=${size} luôn là rounded-md (12px)`, () => {
        fixture.componentRef.setInput('size', size);
        fixture.detectChanges();

        const cls = khung().classList;
        expect(cls.contains('rounded-md')).toBe(true);
        expect(cls.contains('rounded-lg')).toBe(false);
        expect(cls.contains('rounded-xl')).toBe(false);
      });
    }
  });

  describe('trạng thái dùng token semantic', () => {
    it('mặc định — nền bg-neutral-secondary-medium, viền border-default-medium', () => {
      fixture.detectChanges();
      expect(khung().classList.contains('bg-neutral-secondary-medium')).toBe(true);
      expect(khung().classList.contains('border-default-medium')).toBe(true);
    });

    // Khoá theo TOKEN chứ không theo hex: hex thuộc về token, đổi token thì
    // component phải đổi theo mà không cần sửa test.
    it('không còn palette thô — mọi màu đi qua token semantic', () => {
      fixture.detectChanges();
      const html = (fixture.nativeElement as HTMLElement).innerHTML;
      expect(html).not.toMatch(/\b(?:bg|text|border|ring|placeholder)-gray-\d{2,3}\b/);
      expect(html).not.toMatch(/\bbg-gray-\d+\/\d+\b/);
    });

    it('success — nền bg-success-soft, chữ text-fg-success-strong', () => {
      fixture.componentRef.setInput('state', 'success');
      fixture.detectChanges();
      expect(khung().classList.contains('bg-success-soft')).toBe(true);
      expect(oNhap().classList.contains('text-fg-success-strong')).toBe(true);
    });

    it('error — nền bg-danger-soft, chữ text-fg-danger-strong', () => {
      fixture.componentRef.setInput('state', 'error');
      fixture.detectChanges();
      expect(khung().classList.contains('bg-danger-soft')).toBe(true);
      expect(oNhap().classList.contains('text-fg-danger-strong')).toBe(true);
    });

    // NgModel đặt thuộc tính disabled qua microtask nên phải chờ whenStable();
    // detectChanges() một lần là chưa đủ.
    it('disabled — chữ text-fg-disabled và ô thật sự bị khoá', async () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(oNhap().classList.contains('text-fg-disabled')).toBe(true);
      expect(oNhap().disabled).toBe(true);
    });
  });

  /**
   * `border-default-medium` từng nằm trong chuỗi `class` TĨNH còn hai class
   * kia gắn qua `[class.X]`, nên cả hai cùng nằm trên thẻ và trình duyệt chọn
   * theo THỨ TỰ LUẬT trong file CSS chứ không theo thứ tự class — trạng thái
   * `error` mất viền đỏ. Ba class viền phải LOẠI TRỪ nhau.
   */
  describe('viền loại trừ theo state', () => {
    const VIEN = ['border-default-medium', 'border-danger', 'border-success'] as const;

    const vienDangCo = () => {
      const co = [...khung().classList];
      return VIEN.filter((v) => co.includes(v));
    };

    const BANG: Record<string, string> = {
      default: 'border-default-medium',
      error: 'border-danger',
      success: 'border-success',
    };

    for (const [trangThai, mong] of Object.entries(BANG)) {
      it(`state=${trangThai} mang đúng MỘT class viền: ${mong}`, () => {
        fixture.componentRef.setInput('state', trangThai);
        fixture.detectChanges();

        expect({ trangThai, vien: vienDangCo() }).toEqual({ trangThai, vien: [mong] });
      });
    }

    it('không bao giờ có hai class viền cùng lúc ở mọi tổ hợp', () => {
      for (const trangThai of Object.keys(BANG)) {
        for (const tat of [false, true]) {
          fixture.componentRef.setInput('state', trangThai);
          fixture.componentRef.setInput('disabled', tat);
          fixture.detectChanges();

          expect({ trangThai, tat, soVien: vienDangCo().length }).toEqual({
            trangThai,
            tat,
            soVien: 1,
          });
        }
      }
    });
  });

  describe('trợ năng', () => {
    it('không khai trùng binding aria trên cùng thẻ', () => {
      fixture.componentRef.setInput('state', 'error');
      fixture.componentRef.setInput('helperText', 'Sai định dạng');
      fixture.detectChanges();

      // Trước đây template khai [attr.aria-invalid] và [attr.aria-describedby]
      // hai lần trên cùng thẻ input.
      expect(oNhap().getAttribute('aria-invalid')).toBe('true');
      expect(oNhap().getAttribute('aria-describedby')).toContain('-helper');
    });

    it('aria-invalid chỉ bật khi state=error', () => {
      fixture.detectChanges();
      expect(oNhap().getAttribute('aria-invalid')).toBeNull();

      fixture.componentRef.setInput('state', 'error');
      fixture.detectChanges();
      expect(oNhap().getAttribute('aria-invalid')).toBe('true');
    });

    it('label nối với ô nhập qua id tự sinh', () => {
      fixture.componentRef.setInput('label', 'Họ tên');
      fixture.detectChanges();

      const label = el.querySelector('label') as HTMLLabelElement;
      expect(label.getAttribute('for')).toBe(oNhap().id);
      expect(oNhap().id).toBeTruthy();
    });
  });
});
