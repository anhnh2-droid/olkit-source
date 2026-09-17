import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { OlInput } from './input/input.component';
import { OlOtpInput } from './otp-input/otp-input.component';
import { OlTagInput } from './tag-input/tag-input.component';
import { OlTextarea } from './textarea/textarea.component';

/**
 * Họ ô nhập phải DÙNG CHUNG token: cùng nền, cùng bo góc, cùng thang cỡ.
 *
 * Rà toàn bộ 21 component trong `forms/` ngày 2026-09-17 (đo DOM thật trên
 * `/forms`, không đọc mã):
 *
 *   NỀN     ol-input · ol-select · ol-textarea   #F9FAFB
 *           ol-otp-input · ol-tag-input          **#FFFFFF**  <- lệch
 *   BO GÓC  9/10 component                       12px
 *           ol-textarea (Type=Chatroom)          **16px**     <- lệch
 *
 * Figma chốt cả hai:
 *   · `ol-input` (Size=base, State=Initial) và `ol-otp-input`
 *     (Size=base, State=Initial) đều bind nền vào
 *     `colors/background/bg-neutral-secondary-medium` = #F9FAFB.
 *   · `ol-textarea` (Type=Chatroom, State=Initial) có **radius 12**, không
 *     phải 16.
 *
 * KHÔNG sửa ba chỗ còn nền trắng vì đều có lý do, đã soi từng cái:
 *   · `ol-textarea` Type=Chatroom — Figma đo ra #FFFFFF
 *     (`bg-neutral-primary-medium`), khác hẳn biến thể thường.
 *   · `ol-file-input` — Figma không có variant tương ứng để đối chiếu, không
 *     đoán.
 *   · `ol-input-counter` — dùng `bg-transparent`; nền trắng nhìn thấy là của
 *     thẻ demo phía sau, không phải component.
 *
 * Spec khoá CLASS chứ không khoá px: jsdom không dựng bố cục nên
 * `getBoundingClientRect` trả 0. Phép đo px thật làm trên Chrome, ghi ở trên.
 */
describe('forms — token nhất quán giữa các ô nhập', () => {
  const dung = <T>(t: new () => T, props: Record<string, unknown> = {}) => {
    TestBed.configureTestingModule({ imports: [t as never] });
    const f = TestBed.createComponent(t);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  const NEN_CHUAN = 'bg-neutral-secondary-medium';

  it('đối chứng dương: ol-input dùng đúng nền chuẩn của họ', () => {
    const el = dung(OlInput);
    expect(el.innerHTML).toContain(NEN_CHUAN);
  });

  it('ol-otp-input cùng nền với ol-input, KHÔNG dùng bg-neutral-primary', () => {
    const el = dung(OlOtpInput);
    const o = el.querySelector('input') as HTMLElement;
    const cls = [...o.classList];
    expect(cls).toContain(NEN_CHUAN);
    expect(cls).not.toContain('bg-neutral-primary');
  });

  it('ol-tag-input cùng nền với ol-input', () => {
    const el = dung(OlTagInput);
    expect(el.innerHTML).toContain(NEN_CHUAN);
    // `bg-neutral-primary` trần là nền TRẮNG — lệch tông với ô nhập cùng hàng
    const khung = el.querySelector('[class*="border"]') as HTMLElement;
    expect([...khung.classList]).not.toContain('bg-neutral-primary');
  });

  /**
   * `rounded-lg` là 16px — `ol-textarea` từng là component DUY NHẤT trong họ
   * có hai giá trị bo góc. Figma `Type=Chatroom` đo ra 12px.
   */
  it('ol-textarea commentBox bo 12px như cả họ, không phải 16px', () => {
    const el = dung(OlTextarea, { commentBox: true });
    const khung = el.querySelector('[class*="border-default-medium"]') as HTMLElement;
    expect(khung).toBeTruthy(); // đối chứng dương
    const cls = [...khung.classList];
    expect(cls).toContain('rounded-md');
    expect(cls).not.toContain('rounded-lg');
  });

  /**
   * Dựng MỘT lần rồi lặp, không gọi `dung()` bốn lần trong cùng một `it`:
   * `TestBed.configureTestingModule` lần thứ hai ném "test module has already
   * been instantiated". Bản đầu của test này đỏ đúng vì lý do đó.
   */
  it('mọi ô nhập dùng bậc bo góc rounded-md, không ai lệch bậc', () => {
    TestBed.configureTestingModule({ imports: [OlInput, OlOtpInput, OlTagInput, OlTextarea] });

    const els: HTMLElement[] = [];
    for (const t of [OlInput, OlOtpInput, OlTagInput]) {
      const f = TestBed.createComponent(t as never);
      f.detectChanges();
      els.push(f.nativeElement as HTMLElement);
    }
    const ta = TestBed.createComponent(OlTextarea);
    ta.componentRef.setInput('commentBox', true);
    ta.detectChanges();
    els.push(ta.nativeElement as HTMLElement);

    for (const el of els) {
      const khung = [...el.querySelectorAll('*')].find((e) =>
        [...e.classList].some((c) => c.startsWith('border')),
      ) as HTMLElement;
      expect(khung).toBeTruthy();
      const bo = [...khung.classList].filter((c) => c.startsWith('rounded-'));
      // chỉ được dùng md (12px); không lg (16px), không bậc thô
      expect(bo.filter((b) => b === 'rounded-lg')).toEqual([]);
      expect(bo.some((b) => /rounded-\[/.test(b))).toBe(false);
    }
  });
});
