import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { ToggleComponent } from './toggle/toggle.component';
import { RangeComponent } from './range/range.component';
import { CheckboxComponent } from './checkbox/checkbox.component';
import { RadioComponent } from './radio/radio.component';
import { FloatingLabelComponent } from './floating-label/floating-label.component';
import { AutocompleteComponent } from './autocomplete/autocomplete.component';
import { TimepickerComponent } from './timepicker/timepicker.component';
import { DatepickerComponent } from '../datepicker/datepicker.component';
import { DateRangePickerComponent } from '../datepicker/date-range-picker.component';

/**
 * Spec khoá khả năng khoá component qua Reactive Forms.
 *
 * Chín component khai `ControlValueAccessor` nhưng `setDisabledState()` từng có
 * thân RỖNG, nên `new FormControl({value, disabled: true})` và `control.disable()`
 * KHÔNG có tác dụng — chỉ `[disabled]="true"` truyền thẳng mới khoá được.
 *
 * Nguyên nhân: `disabled` khai bằng `input()` nên chỉ đọc, `setDisabledState`
 * không `set()` được. Cách sửa: đổi sang `model()` — cách dùng từ ngoài giữ
 * nguyên (`[disabled]="true"` và `disabled()` trong template vẫn như cũ) nhưng
 * Reactive Forms khoá được.
 *
 * Template phải viết TĨNH: trình biên dịch Angular không nhận `template` là
 * biến (NG1010 "template must be a string"), nên không dựng Host động trong
 * vòng lặp được.
 */
@Component({
  standalone: true,
  imports: [
    ReactiveFormsModule,
    ToggleComponent,
    RangeComponent,
    CheckboxComponent,
    RadioComponent,
    FloatingLabelComponent,
    AutocompleteComponent,
    TimepickerComponent,
    DatepickerComponent,
    DateRangePickerComponent,
  ],
  template: `
    <ol-toggle [formControl]="c" />
    <ol-range [formControl]="c" />
    <ol-checkbox [formControl]="c" />
    <ol-radio [formControl]="c" />
    <ol-floating-label [formControl]="c" />
    <ol-autocomplete [formControl]="c" />
    <ol-timepicker [formControl]="c" />
    <ol-datepicker [formControl]="c" />
    <ol-date-range-picker [formControl]="c" />
  `,
})
class HostTatCa {
  readonly c = new FormControl<unknown>(null);
}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, ToggleComponent],
  template: `<ol-toggle [formControl]="c" />`,
})
class HostKhoaSan {
  readonly c = new FormControl({ value: false, disabled: true });
}

describe('Forms CVA — control.disable() phải khoá được component', () => {
  /** Chín selector khai ControlValueAccessor và từng có setDisabledState rỗng. */
  const SELECTORS = [
    'ol-toggle',
    'ol-range',
    'ol-checkbox',
    'ol-radio',
    'ol-floating-label',
    'ol-autocomplete',
    'ol-timepicker',
    'ol-datepicker',
    'ol-date-range-picker',
  ];

  it('cả chín component đổi cờ disabled theo control', async () => {
    const f = TestBed.configureTestingModule({ imports: [HostTatCa] }).createComponent(HostTatCa);
    f.detectChanges();
    await f.whenStable();

    const read = () =>
      SELECTORS.map((selector) => {
        const child = f.debugElement.query((d) => d.name === selector);
        const inst = child?.componentInstance as { disabled?: () => boolean } | undefined;
        return { selector, disabled: inst?.disabled?.() };
      });

    expect(read()).toEqual(SELECTORS.map((selector) => ({ selector, disabled: false })));

    f.componentInstance.c.disable();
    f.detectChanges();
    await f.whenStable();

    expect(read()).toEqual(SELECTORS.map((selector) => ({ selector, disabled: true })));

    f.componentInstance.c.enable();
    f.detectChanges();
    await f.whenStable();

    expect(read()).toEqual(SELECTORS.map((selector) => ({ selector, disabled: false })));
  });

  it('FormControl khởi tạo sẵn trạng thái khoá cũng có tác dụng', async () => {
    const f = TestBed.configureTestingModule({ imports: [HostKhoaSan] }).createComponent(
      HostKhoaSan,
    );
    f.detectChanges();
    await f.whenStable();

    const child = f.debugElement.query((d) => d.name === 'ol-toggle');
    const inst = child.componentInstance as { disabled: () => boolean };
    expect(inst.disabled()).toBe(true);
  });
});
