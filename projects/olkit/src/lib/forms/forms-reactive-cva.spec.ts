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
import { OlCheckboxRadioForm } from './checkbox-radio-form/checkbox-radio-form.component';
import { OlInputCounter } from './input-counter/input-counter.component';
import { OlToggleInput } from './toggle-input/toggle-input.component';
import { OlIcon } from '../icon/icon.component';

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
    <ol-input [formControl]="inputCtrl" />
    <ol-textarea [formControl]="textareaCtrl" />
    <ol-tag-input [formControl]="tagsCtrl" />
  `,
})
class Host {
  inputCtrl = new FormControl('');
  textareaCtrl = new FormControl('');
  tagsCtrl = new FormControl<string[]>([]);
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
    h.inputCtrl.setValue('xin chào');
    h.textareaCtrl.setValue('nội dung dài');
    h.tagsCtrl.setValue(['toan', 'ly']);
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
    expect(h.tagsCtrl.value).toEqual(['van']);
  });

  /**
   * `setDisabledState` cần `disabled` là `model()`. Để `input()` thì form khoá
   * control mà component không hay biết — ô vẫn gõ được.
   */
  it('form khoá control thì component disabled theo', () => {
    h.inputCtrl.disable();
    h.textareaCtrl.disable();
    h.tagsCtrl.disable();
    f.detectChanges();

    const inp = f.debugElement.children[0].componentInstance as OlInput;
    const ta = f.debugElement.children[1].componentInstance as OlTextarea;
    const tg = f.debugElement.children[2].componentInstance as OlTagInput;
    expect(inp.disabled()).toBe(true);
    expect(ta.disabled()).toBe(true);
    expect(tg.disabled()).toBe(true);

    h.inputCtrl.enable();
    f.detectChanges();
    expect(inp.disabled()).toBe(false);
  });

  it('writeValue(null) không làm vỡ — về giá trị rỗng', () => {
    h.inputCtrl.setValue(null);
    h.tagsCtrl.setValue(null);
    f.detectChanges();
    const inp = f.debugElement.children[0].componentInstance as OlInput;
    const tg = f.debugElement.children[2].componentInstance as OlTagInput;
    expect(inp.value()).toBe('');
    expect(tg.tags()).toEqual([]);
  });
});

describe('forms — tên đọc được và con trỏ khi disabled', () => {
  const build = <T>(t: new () => T, props: Record<string, unknown> = {}) => {
    TestBed.configureTestingModule({ imports: [t as never] });
    const f = TestBed.createComponent(t);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  it('MỖI ô OTP có aria-label riêng, chỉ ô ĐẦU mang id', () => {
    const el = build(OlOtpInput, { length: 4 });
    const otpBoxes = [...el.querySelectorAll('input')];
    expect(otpBoxes.length).toBe(4); // đối chứng dương

    for (let i = 0; i < otpBoxes.length; i++) {
      expect(otpBoxes[i].getAttribute('aria-label')).toBe(`Ký tự thứ ${i + 1} trên 4`);
    }
    // id trùng nhau ở nhiều ô là HTML hỏng
    expect(otpBoxes[0].getAttribute('id')).toBeTruthy();
    for (let i = 1; i < otpBoxes.length; i++) {
      expect(otpBoxes[i].getAttribute('id')).toBeNull();
    }
  });

  it('ol-range: thanh trượt có con trỏ cấm khi disabled', () => {
    const el = build(OlRange);
    for (const i of el.querySelectorAll('input[type=range]')) {
      expect([...i.classList]).toContain('disabled:cursor-not-allowed');
    }
  });

  it('ol-rich-text-editor: nút thanh công cụ có con trỏ cấm khi disabled', () => {
    const el = build(OlRichTextEditor);
    const buttons = [...el.querySelectorAll('button')].filter((b) =>
      [...b.classList].some((c) => c.startsWith('disabled:')),
    );
    expect(buttons.length).toBeGreaterThan(0); // đối chứng dương
    for (const b of buttons) {
      expect([...b.classList]).toContain('disabled:cursor-not-allowed');
    }
  });
});

/**
 * Lượt rà thứ HAI (cùng ngày) phát hiện script rà đầu dùng danh sách tên hẹp
 * hơn nên bỏ sót 5 component: `ol-checkbox-radio-form`, `ol-input-counter`,
 * `ol-otp-input`, `ol-rich-text-editor`, `ol-toggle-input` — đều có `value`
 * hoặc `checked` là `model()` mà không có CVA.
 *
 * Nay 16/21 component trong `forms/` có CVA. Năm cái còn lại KHÔNG cần:
 * `ol-label`, `ol-helper` (chỉ hiển thị), `ol-checkbox-radio-group`,
 * `ol-toggle-group`, `ol-floating-label` (vỏ bố cục, giá trị nằm ở con).
 */
@Component({
  standalone: true,
  imports: [
    ReactiveFormsModule,
    OlCheckboxRadioForm,
    OlInputCounter,
    OlOtpInput,
    OlRichTextEditor,
    OlToggleInput,
  ],
  template: `
    <ol-checkbox-radio-form [formControl]="cardCtrl" label="Thẻ" />
    <ol-input-counter [formControl]="counterCtrl" />
    <ol-otp-input [formControl]="otpCtrl" />
    <ol-rich-text-editor [formControl]="rteCtrl" />
    <ol-toggle-input [formControl]="toggleCtrl" label="Bật" />
  `,
})
class Host2 {
  cardCtrl = new FormControl(false);
  counterCtrl = new FormControl(0);
  otpCtrl = new FormControl('');
  rteCtrl = new FormControl('');
  toggleCtrl = new FormControl(false);
}

describe('forms — 5 component còn lại cũng gắn được Reactive Forms', () => {
  let f: ReturnType<typeof TestBed.createComponent<Host2>>;
  let h: Host2;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host2] }).compileComponents();
    f = TestBed.createComponent(Host2);
    h = f.componentInstance;
    f.detectChanges();
  });

  /** Dựng được mà không ném "No value accessor" đã là đối chứng dương. */
  it('đối chứng dương: dựng đủ 5 component trong Reactive Forms', () => {
    for (const t of [
      'ol-checkbox-radio-form',
      'ol-input-counter',
      'ol-otp-input',
      'ol-rich-text-editor',
      'ol-toggle-input',
    ]) {
      expect(f.nativeElement.querySelector(t)).toBeTruthy();
    }
  });

  /**
   * Khoá CHÍNH `providers` chứ không chỉ "form có đồng bộ không".
   *
   * Đối chứng âm lộ ra: gỡ hẳn `NG_VALUE_ACCESSOR` của `ol-input-counter` mà
   * test đồng bộ VẪN XANH — vì `<input>` bên trong template cũng nhận
   * `formControl` qua `DefaultValueAccessor` sẵn có của Angular. Giá trị vẫn
   * chạy, nhưng đó là accessor của thẻ con chứ không phải của component: mọi
   * logic `writeValue`/`setDisabledState` của ta bị bỏ qua.
   *
   * Vì thế phải khoá trực tiếp bảng `providers` — thứ duy nhất chứng minh
   * component TỰ đăng ký làm accessor.
   */
  it('cả 5 component TỰ đăng ký NG_VALUE_ACCESSOR', () => {
    // Angular biên dịch `providers` thành HÀM `providersResolver`, không giữ
    // mảng gốc — đọc `ɵcmp.providers` ra `undefined` (đã đo bằng probe riêng).
    const hasProvider = (t: unknown) =>
      typeof (t as { ɵcmp?: { providersResolver?: unknown } }).ɵcmp?.providersResolver ===
      'function';
    for (const t of [
      OlCheckboxRadioForm,
      OlInputCounter,
      OlOtpInput,
      OlRichTextEditor,
      OlToggleInput,
    ]) {
      expect(hasProvider(t)).toBe(true);
    }
    // ĐỐI CHỨNG ÂM ngay trong test: component không khai `providers` -> false
    expect(hasProvider(OlIcon)).toBe(false);
  });

  it('form ghi giá trị XUỐNG cả 5', () => {
    h.cardCtrl.setValue(true);
    h.counterCtrl.setValue(7);
    h.otpCtrl.setValue('123456');
    h.rteCtrl.setValue('nội dung');
    h.toggleCtrl.setValue(true);
    f.detectChanges();

    const [card, counter, otp, rte, tg] = f.debugElement.children.map((c) => c.componentInstance);
    expect((card as OlCheckboxRadioForm).checked()).toBe(true);
    expect((counter as OlInputCounter).value()).toBe(7);
    expect((otp as OlOtpInput).value()).toBe('123456');
    expect((rte as OlRichTextEditor).value()).toBe('nội dung');
    expect((tg as OlToggleInput).checked()).toBe(true);
  });

  it('component đẩy giá trị LÊN form', () => {
    const counter = f.debugElement.children[1].componentInstance as OlInputCounter;
    counter.value.set(42);
    f.detectChanges();
    expect(h.counterCtrl.value).toBe(42);

    const tg = f.debugElement.children[4].componentInstance as OlToggleInput;
    tg.checked.set(true);
    f.detectChanges();
    expect(h.toggleCtrl.value).toBe(true);
  });

  it('form khoá control thì cả 5 disabled theo', () => {
    for (const c of [h.cardCtrl, h.counterCtrl, h.otpCtrl, h.rteCtrl, h.toggleCtrl]) c.disable();
    f.detectChanges();
    for (const c of f.debugElement.children) {
      expect((c.componentInstance as { disabled: () => boolean }).disabled()).toBe(true);
    }
  });
});
