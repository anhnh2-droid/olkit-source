import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  viewChild,
  computed,
  effect,
  forwardRef,
  input,
  model,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * Thang cỡ theo Figma: `sm | base | lg`. `'md'` là BÍ DANH của `'base'`,
 * giữ cho mã cũ chạy tiếp và sẽ bỏ ở bản sau — dùng `'base'` cho mã mới.
 */
export type CheckboxSize = 'sm' | 'base' | 'lg' | 'md';

let uniqueCheckboxId = 0;

@Component({
  selector: 'ol-checkbox',
  standalone: true,
  imports: [CommonModule, FormsModule, OlIcon],
  templateUrl: './checkbox.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OlCheckbox),
      multi: true,
    },
    provideOlIcons({
      check:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 6L9 17l-5-5"/></svg>',
      minus:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 12h12"/></svg>',
    }),
  ],
})
export class OlCheckbox implements ControlValueAccessor {
  /**
   * Ô không nhãn: căn giữa dòng để thẳng hàng với chữ đứng cạnh (căn theo chân chữ thì cao hơn 2px).
   * Ô chỉ 16px nên màn cảm ứng mở vùng chạm lên 44px mà không đổi bố cục.
   */
  protected readonly touchClass = computed(() =>
    this.label() || this.description()
      ? ''
      : "align-middle pointer-coarse:after:absolute pointer-coarse:after:-inset-3.5 pointer-coarse:after:content-['']",
  );

  readonly checked = model<boolean>(false);
  readonly label = input<string>('');
  /**
   * Tên trợ năng khi control KHÔNG có nhãn nhìn thấy được. Cùng lý do với
   * `ol-input.ariaLabel`: `<label>` chỉ render khi `label()` có chữ, nên bố
   * cục đặt chữ BÊN NGOÀI component để lại một control hoàn toàn không tên.
   */
  readonly ariaLabel = input<string>('');
  readonly description = input<string>('');
  /**
   * Khai bằng `model()` thay vì `input()` để Reactive Forms khoá được component:
   * `setDisabledState()` cần `set()` giá trị, mà `input()` chỉ đọc. Cách dùng từ
   * ngoài không đổi — `[disabled]="true"` và `disabled()` trong template vẫn như cũ.
   */
  readonly disabled = model<boolean>(false);
  readonly size = input<CheckboxSize>('base');

  /** Cỡ đã quy bí danh: `'md'` -> `'base'`. Template so với cái này. */

  protected readonly resolvedSize = computed(() => (this.size() === 'md' ? 'base' : this.size()));
  readonly indeterminate = input<boolean>(false);
  readonly card = input<boolean>(false);
  readonly id = input<string>('');
  readonly standalone = input<boolean>(false);

  /**
   * `viewChild()` dạng signal, KHÔNG phải `@ViewChild` thường.
   *
   * Bản cũ dùng `@ViewChild` + `effect`: effect chạy lần đầu TRƯỚC
   * `ngAfterViewInit` nên `nativeInput` còn `undefined`, nhánh `if` trượt, và
   * vì `indeterminate()` không đổi về sau nên effect không bao giờ chạy lại —
   * cờ mất vĩnh viễn. Đo /checkbox-radio: ô "Chọn tất cả lớp học" vẽ dấu gạch
   * mà `input.indeterminate` vẫn `false`, tức trình đọc màn hình đọc là "chưa
   * chọn". Dạng signal là phụ thuộc của effect nên effect chạy lại đúng lúc
   * phần tử xuất hiện.
   */
  readonly nativeInput = viewChild<ElementRef<HTMLInputElement>>('nativeInput');

  private readonly generatedId = `ol-checkbox-${uniqueCheckboxId++}`;
  protected readonly inputId = computed(() => this.id() || this.generatedId);

  private onChange: (val: boolean) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    effect(() => {
      const isInd = this.indeterminate();
      const inp = this.nativeInput();
      if (inp) {
        inp.nativeElement.indeterminate = isInd;
      }
    });
  }

  onModelChange(val: boolean): void {
    this.checked.set(val);
    this.onChange(val);
    this.onTouched();
  }

  toggleCard(): void {
    if (this.disabled()) return;
    const nextVal = !this.checked();
    this.checked.set(nextVal);
    this.onChange(nextVal);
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
