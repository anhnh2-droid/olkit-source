import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  forwardRef,
  effect,
} from '@angular/core';
import { OlIcon } from '../../icon/icon.component';
import { OlIconShape } from '../../icon-shape/icon-shape.component';
import { OlHelper } from '../helper/helper.component';
import { OlLabel } from '../label/label.component';

/** Ô điều khiển đứng đầu hàng. `none` cho thẻ chọn không hiện ô nào. */
export type ChoiceControl = 'checkbox' | 'radio' | 'none';

/** Ô đứng trước hay sau phần nội dung. Figma để trước ở thẻ chữ, sau ở thẻ icon. */
export type ChoiceControlPosition = 'start' | 'end';

/** Phần dẫn đầu nằm TRÊN chữ (`vertical`) hay BÊN chữ (`horizontal`). */
export type ChoiceLayout = 'horizontal' | 'vertical';

/**
 * Khung ngoài: `card` là thẻ có viền đệm 16px, `chip` là thẻ nhỏ đệm 8/12px
 * (Figma `Type=Simple`), `bare` là không khung, `pill` là ô tròn 36px chỉ chứa
 * icon hoặc một chữ.
 */
export type ChoiceShape = 'card' | 'chip' | 'bare' | 'pill';

/**
 * Một lựa chọn dạng thẻ — khớp Figma `ol-checkbox-radio-form` (#1149:54726).
 *
 * Figma khai 53 variant, nhưng đó là **18 `Type` × 3 `Status`**, mà `Status`
 * (`Initial|Hover|Checked`) là ba trạng thái CSS chứ không phải ba API. Phần
 * cần dựng thật là 18 kiểu.
 *
 * 18 kiểu ấy khác nhau ở bốn chỗ độc lập, nên ở đây tách thành bốn trục thay vì
 * một trục `type` 18 giá trị — tổ hợp được nhiều hơn mà ít input hơn. Cùng lối
 * `ol-toggle-input` đã làm.
 *
 *   `control`         hiện ô đánh dấu, ô tròn, hay không ô nào
 *   `controlPosition` ô đứng trước hay sau nội dung
 *   `layout`          phần dẫn đầu nằm trên chữ hay bên chữ
 *   `shape`           thẻ có viền, không khung, hay ô tròn
 *
 * Đo từ Figma cho `shape='card'`: đệm 16px, bo 12px, viền 1px, cách nhau 10px.
 * Ba trạng thái nền/viền:
 *
 *   thường  `bg-neutral-primary-soft`    + `border-default`
 *   di chuột `bg-neutral-secondary-medium` + `border-default-medium`
 *   đã chọn  `bg-brand-softer`            + `border-brand-subtle`
 *
 * **Figma tự mâu thuẫn, không có bản đúng để theo:**
 * - Sáu kiểu (`Left checkbox card`, `Icon & text`, `Advanced`, `Payment`,
 *   `Icon & toggle`, `Bordered left input`) để `Status=Checked` **y hệt**
 *   `Initial`, tức chưa vẽ trạng thái đã chọn. Ở đây áp luật chung cho cả 18.
 * - Riêng `Bordered left input` khi chọn dùng `border-brand` đậm hơn
 *   `border-brand-subtle` của mười một kiểu kia.
 * - Khoảng cách nhãn↔gợi ý là 2px ở `Left checkbox card` nhưng 4px ở
 *   `With side icon & text`. Dùng 4px cho cả hai, cùng cách `ol-toggle-input`.
 * - `Type=Color`, `Type=Rating`, `Type=Dots & text` nền `#FFFFFF` **không bound
 *   biến nào** — hex trần, không có token để bám.
 *
 * **Bốn kiểu chưa làm, có lý do:**
 * `Rating` đã có `ol-rating`; `Color` và `Dots & text` là ô màu và chấm màu,
 * không có nhãn/gợi ý nên không cùng component; `Icon & toggle` cần lồng
 * `ol-toggle` mà `ol-toggle` tự dựng thẻ `<label>` — lồng hai `<label>` là HTML
 * hỏng. Bốn kiểu này để lô sau.
 */
export type OlCheckboxRadioFormAlign = 'start' | 'center';

import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

let nextChoiceId = 0;

@Component({
  selector: 'ol-checkbox-radio-form',
  standalone: true,
  imports: [NgTemplateOutlet, OlIcon, OlIconShape, OlLabel, OlHelper],
  templateUrl: './checkbox-radio-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OlCheckboxRadioForm),
      multi: true,
    },
  ],
})
export class OlCheckboxRadioForm implements ControlValueAccessor {
  readonly checked = model<boolean>(false);
  readonly disabled = model<boolean>(false);

  readonly control = input<ChoiceControl>('checkbox');
  readonly controlPosition = input<ChoiceControlPosition>('start');
  readonly layout = input<ChoiceLayout>('horizontal');
  readonly shape = input<ChoiceShape>('card');

  /** Figma canh giữa ở `Icons & text` và `Payment`, canh đầu ở các kiểu còn lại. */
  readonly align = input<OlCheckboxRadioFormAlign>('start');

  readonly label = input<string>('');
  readonly helper = input<string>('');

  /** Con số cuối nhãn — Figma `ol-label-choice` variant `With number`. */
  readonly number = input<string | number | null>(null);

  /** Tên icon dẫn đầu. Rỗng thì không render phần dẫn đầu. */
  readonly icon = input<string>('');

  /** Bọc icon trong `ol-icon-shape` 36px (Figma `With side icon & text`). */
  readonly iconBoxed = input<boolean>(false);

  /** Tên nhóm cho ô tròn — cùng `name` thì chỉ chọn được một. */
  readonly name = input<string>('');
  readonly value = input<string>('');

  /**
   * Id của ô nhập, để `<label for>` nối được.
   *
   * TỰ SINH khi nơi gọi không truyền. Mặc định RỖNG trước đây làm
   * `[attr.id]="inputId() || null"` ra `null`, nên `<ol-label [for]="">` trỏ
   * vào hư không: đo `/checkbox-radio` ra **29 control không tên** trong cây
   * trợ năng dù nhãn hiển thị đẹp trên màn hình (BUG-031).
   *
   * Cùng nếp với `ol-input`, `ol-checkbox`, `ol-select` — chúng đều
   * `computed(() => this.id() || this.uid)`.
   */
  private readonly uid = `ol-choice-${nextChoiceId++}`;
  readonly inputIdInput = input<string>('', { alias: 'inputId' });
  readonly inputId = computed(() => this.inputIdInput() || this.uid);

  /**
   * Tên trợ năng khi thẻ KHÔNG có nhãn chữ.
   *
   * Ca `control="none"` kèm `icon`: thẻ chỉ là một ô vuông có icon, `label()`
   * rỗng nên `<ol-label>` không render. Đo `/checkbox-radio`: ô nhập không
   * tên trong cây trợ năng dù bấm được (BUG-031).
   */
  readonly ariaLabel = input<string>('');

  readonly changed = output<boolean>();

  /** `none` vẫn phải bấm được, nên hàng luôn là nhãn bấm được trừ khi bị khoá. */
  readonly interactive = computed(() => !this.disabled());

  readonly cardClasses = computed(() => {
    const parts = ['flex', 'relative', this.align() === 'center' ? 'items-center' : 'items-start'];

    if (this.shape() === 'pill') {
      parts.push('size-9 justify-center rounded-full border shadow-xs');
    } else if (this.shape() === 'chip') {
      // Figma `Type=Simple`: 80x36, đệm dọc 8px ngang 12px, nội dung canh giữa.
      parts.push('gap-2 justify-center rounded-md border px-3 py-2 shadow-xs');
    } else if (this.shape() === 'card') {
      parts.push('gap-2.5 rounded-md border p-4 shadow-xs');
    } else {
      parts.push('gap-2.5');
    }

    if (this.shape() !== 'bare') parts.push(this.chromeClasses());
    parts.push(this.disabled() ? 'cursor-not-allowed opacity-60' : 'cursor-pointer');
    return parts.join(' ');
  });

  /**
   * Nền và viền theo trạng thái. Gộp thành MỘT chuỗi chứ không dùng nhiều
   * `[class.x]`: hai binding trùng tên bị Angular gộp, cái sau thắng im lặng.
   */
  private readonly chromeClasses = computed(() => {
    if (this.checked()) return 'bg-brand-softer border-brand-subtle';
    if (this.disabled()) return 'bg-neutral-secondary-medium border-default';
    return 'bg-neutral-primary-soft border-default hover:bg-neutral-secondary-medium hover:border-default-medium';
  });

  /** Khối dẫn đầu + chữ. Figma xếp dọc cách 8px, xếp ngang cách 10px. */
  readonly bodyClasses = computed(
    () =>
      'flex min-w-0 flex-1 ' +
      (this.layout() === 'vertical' ? 'flex-col gap-2' : 'flex-row items-start gap-2.5'),
  );

  /** Ô vuông của `checkbox`, ô tròn của `radio` — Figma đều 16px. */
  readonly boxClasses = computed(() => {
    const shape = this.control() === 'radio' ? 'rounded-full' : 'rounded-xs';
    const state = this.checked()
      ? 'bg-brand border-brand'
      : 'bg-neutral-primary border-default-strong';
    return `mt-0.5 flex size-4 shrink-0 items-center justify-center border ${shape} ${state}`;
  });

  toggle(): void {
    if (this.disabled()) return;
    // Ô tròn đã chọn thì bấm lại không bỏ chọn — đúng lối radio của trình duyệt.
    if (this.control() === 'radio' && this.checked()) return;
    const next = !this.checked();
    this.checked.set(next);
    this.changed.emit(next);
  }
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
