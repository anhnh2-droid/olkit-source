import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  forwardRef,
  effect,
} from '@angular/core';
import { OlIconShape } from '../../icon-shape/icon-shape.component';
import { OlHelper } from '../helper/helper.component';
import { OlLabel } from '../label/label.component';
import { OlToggle } from '../toggle/toggle.component';

/** Công tắc đứng bên nào của hàng. Figma `Type=Default` để bên trái. */
export type TogglePosition = 'start' | 'end';

/**
 * Một hàng thẻ có công tắc — khớp Figma `ol-toggle-input` (#1149:54457), trục
 * `Type=[Default | Integration | Settings]` cùng năm cờ `Show label`,
 * `Show helper`, `Left icon`, `Right icon`, `Logo`.
 *
 * Đo từ Figma: thẻ đệm 16px, bo 12px (`rounded-md`), nền
 * `colors/background/bg-neutral-primary-soft`, viền 1px
 * `colors/border/border-default`. Công tắc cách phần chữ 10px khi đứng bên
 * trái (`Default`) và 64px khi đứng bên phải (`Integration`, `Settings`).
 * Trong phần chữ: icon cách chữ 10px, logo nằm trên đoạn mô tả cách 8px.
 *
 * Ba variant khác nhau đúng ở chỗ đặt công tắc và phần dẫn đầu, nên ở đây tách
 * thành hai trục độc lập (`togglePosition`, `align`) thay vì một trục `type` —
 * tổ hợp được nhiều hơn mà ít input hơn.
 *
 * Nhãn và chữ gợi ý dùng lại `ol-label` / `ol-helper`. Figma có thêm hai
 * component set `ol-label-toggle` (#1149:54502) và `ol-helper-toggle`
 * (#1149:54510), nhưng đo ra chúng trùng hoàn toàn với `ol-label-choice` và
 * `ol-helper-choice` — cùng 14px, cùng token. Ba cặp Figma chỉ là một cặp.
 *
 * Lệch còn lại: Figma để khoảng cách nhãn↔gợi ý là 4px ở `Default` nhưng 2px ở
 * `Settings`, và đoạn mô tả của `Integration` là 16px thay vì 14px. Ở đây dùng
 * 4px và 14px cho cả ba — thiết kế tự mâu thuẫn, không có bản đúng để theo.
 */
export type OlToggleInputAlign = 'start' | 'center';

import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'ol-toggle-input',
  standalone: true,
  imports: [OlToggle, OlLabel, OlHelper, OlIconShape],
  templateUrl: './toggle-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OlToggleInput),
      multi: true,
    },
  ],
})
export class OlToggleInput implements ControlValueAccessor {
  readonly checked = model<boolean>(false);
  readonly disabled = model<boolean>(false);

  readonly label = input<string>('');
  readonly helper = input<string>('');

  /** Id của ô đánh dấu, để `ol-label` trỏ `for` tới. */
  readonly inputId = input<string>('');

  /** Tên icon dẫn đầu — Figma bọc trong `ol-icon-shape` 36px. */
  readonly icon = input<string>('');

  readonly togglePosition = input<TogglePosition>('start');

  /** Figma `Settings` canh giữa theo chiều dọc, hai variant kia canh đầu. */
  readonly align = input<OlToggleInputAlign>('start');

  readonly cardClasses = computed(
    () =>
      'flex rounded-md border border-default bg-neutral-primary-soft p-4 ' +
      (this.align() === 'center' ? 'items-center ' : 'items-start ') +
      (this.togglePosition() === 'start' ? 'gap-2.5' : 'gap-16'),
  );
  // ── ControlValueAccessor ─────────────────────────────────────────
  /**
   * Thiếu bốn phương thức này thì `formControlName` / `[formControl]` KHÔNG
   * gắn được — dùng trong Reactive Forms là lỗi runtime "No value accessor
   * for form control".
   */
  private onChange: (val: boolean) => void = () => {};
  private onTouched: () => void = () => {};

  /** Lần chạy đầu của `effect` là lúc dựng, chưa phải người dùng đổi. */
  private initialized = false;

  constructor() {
    /**
     * Phát `onChange` từ MỘT chỗ thay vì gọi tại từng nơi `checked` đổi — gọi
     * rải rác thì chắc chắn sót, và ai thêm nhánh mới cũng sót tiếp. Cùng cách
     * đã chốt cho `isOpen` của `ol-select` và `tags` của `ol-tag-input`.
     */
    effect(() => {
      const v = this.checked();
      if (!this.initialized) {
        this.initialized = true;
        return;
      }
      this.onChange(v);
    });
  }

  writeValue(val: boolean): void {
    this.checked.set(val ?? false);
  }

  registerOnChange(fn: (val: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
