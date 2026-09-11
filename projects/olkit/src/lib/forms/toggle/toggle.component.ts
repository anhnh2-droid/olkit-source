import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * Cỡ theo Figma `ol-toggle` (#1149:54431): base 36x20, lg 44x24.
 * Figma chỉ định nghĩa hai cỡ này nên thư viện cũng chỉ có hai.
 */
export type ToggleSize = 'base' | 'lg';
export type ToggleColor = 'brand' | 'orange' | 'green' | 'red';

let uniqueToggleId = 0;

@Component({
  selector: 'ol-toggle',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './toggle.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ToggleComponent),
      multi: true,
    },
  ],
})
export class ToggleComponent implements ControlValueAccessor {
  readonly checked = model<boolean>(false);
  readonly label = input<string>('');
  readonly description = input<string>('');
  /**
   * Khai bằng `model()` thay vì `input()` để Reactive Forms khoá được component:
   * `setDisabledState()` cần `set()` giá trị, mà `input()` chỉ đọc. Cách dùng từ
   * ngoài không đổi — `[disabled]="true"` và `disabled()` trong template vẫn như cũ.
   */
  readonly disabled = model<boolean>(false);
  readonly size = input<ToggleSize>('base');
  readonly color = input<ToggleColor>('brand');
  readonly justifyBetween = input<boolean>(false);
  readonly id = input<string>('');

  private readonly generatedId = `ol-toggle-${uniqueToggleId++}`;
  protected readonly inputId = computed(() => this.id() || this.generatedId);

  private onChange: (val: boolean) => void = () => {};
  private onTouched: () => void = () => {};

  onModelChange(val: boolean): void {
    this.checked.set(val);
    this.onChange(val);
    this.onTouched();
  }

  // CVA Implementation
  writeValue(val: boolean): void {
    this.checked.set(!!val);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
