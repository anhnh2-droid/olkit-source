import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlInput, InputSize } from './input.component';

/**
 * Bảng khoá theo Figma `ol-input` (trang ⤷ Forms, 140 variant —
 * Type 5 × Size 4 × State 7). Lệch bảng này nghĩa là code đã trôi
 * khỏi thiết kế.
 */
const SIZE_SPEC: Record<InputSize, { height: string; padding: string; fontSize: string }> = {
  // Figma: sm cao 36px, padding ngang 10px, chữ 14px
  sm: { height: 'h-9', padding: 'px-2.5', fontSize: 'text-sm' },
  // Figma gọi là "base": cao 40px, padding 12px, chữ 14px
  base: { height: 'h-10', padding: 'px-3', fontSize: 'text-sm' },
  // Figma: lg cao 48px, padding 14px, chữ 16px
  lg: { height: 'h-12', padding: 'px-3.5', fontSize: 'text-base' },
  // Figma: xl cao 52px, padding 16px, chữ 16px
  xl: { height: 'h-13', padding: 'px-4', fontSize: 'text-base' },
};

describe('OlInput', () => {
  let fixture: ComponentFixture<OlInput>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlInput] }).compileComponents();
    fixture = TestBed.createComponent(OlInput);
    el = fixture.nativeElement as HTMLElement;
  });

  const box = () => el.querySelector('div.relative.flex.items-center') as HTMLElement;
  const input = () => el.querySelector('input') as HTMLInputElement;

  describe('kích thước khớp Figma', () => {
    for (const [size, spec] of Object.entries(SIZE_SPEC) as [InputSize, typeof SIZE_SPEC.sm][]) {
      it(`size=${size} — ${spec.height}, ${spec.padding}, ${spec.fontSize}`, () => {
        fixture.componentRef.setInput('size', size);
        fixture.detectChanges();

        expect(box().classList.contains(spec.height)).toBe(true);
        // Đệm tách hai đầu (`ps-*`/`pe-*`) để bên có icon bỏ được đệm — xem
        // `FIELD_ICON_GAP`. Không icon thì hai đầu vẫn bằng đúng `spec.padding`.
        const step = spec.padding.replace('px-', '');
        expect(input().classList.contains(`ps-${step}`)).toBe(true);
        expect(input().classList.contains(`pe-${step}`)).toBe(true);
        expect(input().classList.contains(spec.fontSize)).toBe(true);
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

        const classes = box().classList;
        expect(classes.contains('rounded-md')).toBe(true);
        expect(classes.contains('rounded-lg')).toBe(false);
        expect(classes.contains('rounded-xl')).toBe(false);
      });
    }
  });

  describe('trạng thái dùng token semantic', () => {
    it('mặc định — nền bg-neutral-secondary-medium, viền border-default-medium', () => {
      fixture.detectChanges();
      expect(box().classList.contains('bg-neutral-secondary-medium')).toBe(true);
      expect(box().classList.contains('border-default-medium')).toBe(true);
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
      expect(box().classList.contains('bg-success-soft')).toBe(true);
      expect(input().classList.contains('text-fg-success-strong')).toBe(true);
    });

    it('error — nền bg-danger-soft, chữ text-fg-danger-strong', () => {
      fixture.componentRef.setInput('state', 'error');
      fixture.detectChanges();
      expect(box().classList.contains('bg-danger-soft')).toBe(true);
      expect(input().classList.contains('text-fg-danger-strong')).toBe(true);
    });

    // NgModel đặt thuộc tính disabled qua microtask nên phải chờ whenStable();
    // detectChanges() một lần là chưa đủ.
    it('disabled — chữ text-fg-disabled và ô thật sự bị khoá', async () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(input().classList.contains('text-fg-disabled')).toBe(true);
      expect(input().disabled).toBe(true);
    });
  });

  /**
   * `border-default-medium` từng nằm trong chuỗi `class` TĨNH còn hai class
   * kia gắn qua `[class.X]`, nên cả hai cùng nằm trên thẻ và trình duyệt chọn
   * theo THỨ TỰ LUẬT trong file CSS chứ không theo thứ tự class — trạng thái
   * `error` mất viền đỏ. Ba class viền phải LOẠI TRỪ nhau.
   */
  describe('viền loại trừ theo state', () => {
    const BORDERS = ['border-default-medium', 'border-danger', 'border-success'] as const;

    const currentBorders = () => {
      const found = [...box().classList];
      return BORDERS.filter((v) => found.includes(v));
    };

    const EXPECTED: Record<string, string> = {
      default: 'border-default-medium',
      error: 'border-danger',
      success: 'border-success',
    };

    for (const [state, expected] of Object.entries(EXPECTED)) {
      it(`state=${state} mang đúng MỘT class viền: ${expected}`, () => {
        fixture.componentRef.setInput('state', state);
        fixture.detectChanges();

        expect({ state, borders: currentBorders() }).toEqual({ state, borders: [expected] });
      });
    }

    it('không bao giờ có hai class viền cùng lúc ở mọi tổ hợp', () => {
      for (const state of Object.keys(EXPECTED)) {
        for (const off of [false, true]) {
          fixture.componentRef.setInput('state', state);
          fixture.componentRef.setInput('disabled', off);
          fixture.detectChanges();

          expect({ state, off, borderCount: currentBorders().length }).toEqual({
            state,
            off,
            borderCount: 1,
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
      expect(input().getAttribute('aria-invalid')).toBe('true');
      expect(input().getAttribute('aria-describedby')).toContain('-helper');
    });

    it('aria-invalid chỉ bật khi state=error', () => {
      fixture.detectChanges();
      expect(input().getAttribute('aria-invalid')).toBeNull();

      fixture.componentRef.setInput('state', 'error');
      fixture.detectChanges();
      expect(input().getAttribute('aria-invalid')).toBe('true');
    });

    it('label nối với ô nhập qua id tự sinh', () => {
      fixture.componentRef.setInput('label', 'Họ tên');
      fixture.detectChanges();

      const label = el.querySelector('label') as HTMLLabelElement;
      expect(label.getAttribute('for')).toBe(input().id);
      expect(input().id).toBeTruthy();
    });
  });

  /**
   * Nút "con mắt" đổi `type="password"` ↔ `"text"`. Chỉ hiện khi `type="password"` + `passwordToggle=true`; type
   * khác thì bỏ qua input này.
   */
  describe('nút hiện/ẩn mật khẩu (passwordToggle)', () => {
    const toggle = () =>
      el.querySelector('button[data-ol-password-toggle]') as HTMLButtonElement | null;

    it('mặc định tắt: không có nút kể cả khi type="password"', () => {
      fixture.componentRef.setInput('type', 'password');
      fixture.detectChanges();
      expect(toggle()).toBeNull();
      expect(input().type).toBe('password');
    });

    it('bật passwordToggle với type="password" → có nút, ô vẫn là password', () => {
      fixture.componentRef.setInput('type', 'password');
      fixture.componentRef.setInput('passwordToggle', true);
      fixture.detectChanges();
      const btn = toggle();
      expect(btn).not.toBeNull();
      expect(btn!.getAttribute('aria-label')).toBe('Hiện mật khẩu');
      expect(input().type).toBe('password');
    });

    it('bấm nút → ô đổi sang text, aria-label đổi thành "Ẩn mật khẩu"', () => {
      fixture.componentRef.setInput('type', 'password');
      fixture.componentRef.setInput('passwordToggle', true);
      fixture.detectChanges();
      toggle()!.click();
      fixture.detectChanges();
      expect(input().type).toBe('text');
      expect(toggle()!.getAttribute('aria-label')).toBe('Ẩn mật khẩu');
    });

    it('app mở sẵn được bằng `passwordVisible`', () => {
      fixture.componentRef.setInput('type', 'password');
      fixture.componentRef.setInput('passwordToggle', true);
      fixture.componentRef.setInput('passwordVisible', true);
      fixture.detectChanges();
      expect(input().type).toBe('text');
      toggle()!.click();
      fixture.detectChanges();
      expect(input().type).toBe('password');
    });

    it('bấm lần hai → trở lại password', () => {
      fixture.componentRef.setInput('type', 'password');
      fixture.componentRef.setInput('passwordToggle', true);
      fixture.detectChanges();
      toggle()!.click();
      fixture.detectChanges();
      toggle()!.click();
      fixture.detectChanges();
      expect(input().type).toBe('password');
    });

    it('type khác password + passwordToggle=true → không hiện nút', () => {
      fixture.componentRef.setInput('type', 'text');
      fixture.componentRef.setInput('passwordToggle', true);
      fixture.detectChanges();
      expect(toggle()).toBeNull();
    });

    it('disabled → ẩn nút', () => {
      fixture.componentRef.setInput('type', 'password');
      fixture.componentRef.setInput('passwordToggle', true);
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(toggle()).toBeNull();
    });

    it('nhãn trợ năng tuỳ biến được qua passwordShowAriaLabel/HideAriaLabel', () => {
      fixture.componentRef.setInput('type', 'password');
      fixture.componentRef.setInput('passwordToggle', true);
      fixture.componentRef.setInput('passwordShowAriaLabel', 'Show PIN');
      fixture.componentRef.setInput('passwordHideAriaLabel', 'Hide PIN');
      fixture.detectChanges();
      expect(toggle()!.getAttribute('aria-label')).toBe('Show PIN');
      toggle()!.click();
      fixture.detectChanges();
      expect(toggle()!.getAttribute('aria-label')).toBe('Hide PIN');
    });
  });
});
