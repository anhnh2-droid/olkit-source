import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlInput } from './input/input.component';
import { OlTextarea } from './textarea/textarea.component';
import { OlTagInput } from './tag-input/tag-input.component';
import { OlOtpInput } from './otp-input/otp-input.component';
import { OlRange } from './range/range.component';
import { OlRichTextEditor } from './rich-text-editor/rich-text-editor.component';

/**
 * Rà 21 component `forms/` ngày 2026-09-17 lộ ba khoảng trống, sửa cả ba.
 *
 * 1. THIẾU ControlValueAccessor — `ol-input`, `ol-textarea`, `ol-tag-input`.
 *    Không có nó thì `formControlName` / `[formControl]` KHÔNG gắn được: dùng
 *    trong Reactive Forms là lỗi runtime "No value accessor for form control".
 *    `ol-select`, `ol-autocomplete`, `ol-range`, `ol-timepicker` đã có sẵn.
 *
 *    Kèm đổi `disabled` từ `input()` sang `model()`: `setDisabledState()` cần
 *    ghi được, mà `input()` chỉ đọc.
 *
 * 2. THIẾU TÊN ĐỌC ĐƯỢC ở `ol-otp-input`. Đo /forms: ô OTP có `id` rỗng,
 *    không nhãn, không `aria-label` — trình đọc màn hình đọc ra ô nhập trống
 *    trơn. OTP là NHIỀU ô nên `<label for>` chỉ nối được ô đầu.
 *
 *    ĐÃ BÁC BỎ phần còn lại của nghi ngờ ban đầu: `ol-checkbox` và `ol-toggle`
 *    tưởng cũng thiếu (0 thuộc tính `aria-*` trong mã), nhưng đo DOM thật thì
 *    chúng CÓ tên đọc được qua `<label for>` bọc ngoài — không cần `aria-*`.
 *
 * 3. THIẾU `cursor-not-allowed` khi disabled ở `ol-range` (3 input) và
 *    `ol-rich-text-editor` (8 nút). `ol-toggle-group` cũng nằm trong danh sách
 *    nghi nhưng nó KHÔNG có input `disabled` — bỏ qua, không bịa tính năng.
 */
@Component({
  standalone: true,
  imports: [ReactiveFormsModule, OlInput, OlTextarea, OlTagInput],
  template: `
    <ol-input [formControl]="oInput" />
    <ol-textarea [formControl]="oTextarea" />
    <ol-tag-input [formControl]="oTags" />
  `,
})
class Host {
  oInput = new FormControl('');
  oTextarea = new FormControl('');
  oTags = new FormControl<string[]>([]);
}

describe('forms — gắn được với Reactive Forms', () => {
  let f: ReturnType<typeof TestBed.createComponent<Host>>;
  let h: Host;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    h = f.componentInstance;
    f.detectChanges();
  });

  /**
   * Đối chứng dương quan trọng nhất: chỉ cần dựng được host này mà không ném
   * "No value accessor for form control" đã chứng minh cả ba đều có CVA.
   */
  it('đối chứng dương: dựng được 3 component trong Reactive Forms', () => {
    expect(f.nativeElement.querySelector('ol-input')).toBeTruthy();
    expect(f.nativeElement.querySelector('ol-textarea')).toBeTruthy();
    expect(f.nativeElement.querySelector('ol-tag-input')).toBeTruthy();
  });

  it('form ghi giá trị XUỐNG component (writeValue)', () => {
    h.oInput.setValue('xin chào');
    h.oTextarea.setValue('nội dung dài');
    h.oTags.setValue(['toan', 'ly']);
    f.detectChanges();

    const inp = f.debugElement.children[0].componentInstance as OlInput;
    const ta = f.debugElement.children[1].componentInstance as OlTextarea;
    const tg = f.debugElement.children[2].componentInstance as OlTagInput;
    expect(inp.value()).toBe('xin chào');
    expect(ta.value()).toBe('nội dung dài');
    expect(tg.tags()).toEqual(['toan', 'ly']);
  });

  it('component đẩy giá trị LÊN form (onChange)', () => {
    const tg = f.debugElement.children[2].componentInstance as OlTagInput;
    tg.tags.set(['van']);
    f.detectChanges();
    expect(h.oTags.value).toEqual(['van']);
  });

  /**
   * `setDisabledState` cần `disabled` là `model()`. Để `input()` thì form khoá
   * control mà component không hay biết — ô vẫn gõ được.
   */
  it('form khoá control thì component disabled theo', () => {
    h.oInput.disable();
    h.oTextarea.disable();
    h.oTags.disable();
    f.detectChanges();

    const inp = f.debugElement.children[0].componentInstance as OlInput;
    const ta = f.debugElement.children[1].componentInstance as OlTextarea;
    const tg = f.debugElement.children[2].componentInstance as OlTagInput;
    expect(inp.disabled()).toBe(true);
    expect(ta.disabled()).toBe(true);
    expect(tg.disabled()).toBe(true);

    h.oInput.enable();
    f.detectChanges();
    expect(inp.disabled()).toBe(false);
  });

  it('writeValue(null) không làm vỡ — về giá trị rỗng', () => {
    h.oInput.setValue(null);
    h.oTags.setValue(null);
    f.detectChanges();
    const inp = f.debugElement.children[0].componentInstance as OlInput;
    const tg = f.debugElement.children[2].componentInstance as OlTagInput;
    expect(inp.value()).toBe('');
    expect(tg.tags()).toEqual([]);
  });
});

describe('forms — tên đọc được và con trỏ khi disabled', () => {
  const dung = <T>(t: new () => T, props: Record<string, unknown> = {}) => {
    TestBed.configureTestingModule({ imports: [t as never] });
    const f = TestBed.createComponent(t);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  it('MỖI ô OTP có aria-label riêng, chỉ ô ĐẦU mang id', () => {
    const el = dung(OlOtpInput, { length: 4 });
    const os = [...el.querySelectorAll('input')];
    expect(os.length).toBe(4); // đối chứng dương

    for (let i = 0; i < os.length; i++) {
      expect(os[i].getAttribute('aria-label')).toBe(`Ký tự thứ ${i + 1} trên 4`);
    }
    // id trùng nhau ở nhiều ô là HTML hỏng
    expect(os[0].getAttribute('id')).toBeTruthy();
    for (let i = 1; i < os.length; i++) {
      expect(os[i].getAttribute('id')).toBeNull();
    }
  });

  it('ol-range: thanh trượt có con trỏ cấm khi disabled', () => {
    const el = dung(OlRange);
    for (const i of el.querySelectorAll('input[type=range]')) {
      expect([...i.classList]).toContain('disabled:cursor-not-allowed');
    }
  });

  it('ol-rich-text-editor: nút thanh công cụ có con trỏ cấm khi disabled', () => {
    const el = dung(OlRichTextEditor);
    const nut = [...el.querySelectorAll('button')].filter((b) =>
      [...b.classList].some((c) => c.startsWith('disabled:')),
    );
    expect(nut.length).toBeGreaterThan(0); // đối chứng dương
    for (const b of nut) {
      expect([...b.classList]).toContain('disabled:cursor-not-allowed');
    }
  });
});
