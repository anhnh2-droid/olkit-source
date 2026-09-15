import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { OlIcon } from '../../icon/icon.component';

/**
 * Thang cỡ theo Figma: `sm | base | lg`. `'md'` là BÍ DANH của `'base'`,
 * giữ cho mã cũ chạy tiếp và sẽ bỏ ở bản sau — dùng `'base'` cho mã mới.
 */
export type InputCounterSize = 'sm' | 'base' | 'lg' | 'md';

let nextInputCounterId = 0;

@Component({
  selector: 'ol-input-counter',
  standalone: true,
  imports: [OlIcon],
  templateUrl: './input-counter.component.html',
  host: {
    // Họ form dùng chung một quy ước: host `block w-full`. Không khai thì thẻ
    // tuỳ biến mặc định `display: inline` và bề rộng chạy theo NỘI DUNG —
    // `ol-autocomplete` phình 240 -> 268px khi gõ chữ vì cụm icon phải chèn
    // thêm nút xoá. Sửa từng cái là vá lẻ, nên chốt cho cả họ.
    class: 'block w-full',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlInputCounter {
  /** Id tự sinh khi nơi gọi không truyền id — để <label for> và
   *  aria-describedby luôn nối được với ô nhập. */
  private readonly uid = `ol-input-counter-${nextInputCounterId++}`;

  readonly inputId = computed(() => this.id() || this.uid);
  readonly helperId = computed(() => `${this.inputId()}-helper`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => null);

  readonly value = model<number>(0);
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly step = input<number>(1);
  readonly disabled = input<boolean>(false);
  readonly size = input<InputCounterSize>('base');

  /** Cỡ đã quy bí danh: `'md'` -> `'base'`. Template so với cái này. */

  protected readonly resolvedSize = computed(() => (this.size() === 'md' ? 'base' : this.size()));
  readonly label = input<string>('');
  readonly helperText = input<string>('');
  readonly id = input<string>('');

  increment(): void {
    if (this.disabled()) return;
    const current = this.value() ?? 0;
    const nextVal = current + this.step();
    if (nextVal <= this.max()) {
      this.value.set(nextVal);
    }
  }

  decrement(): void {
    if (this.disabled()) return;
    const current = this.value() ?? 0;
    const nextVal = current - this.step();
    if (nextVal >= this.min()) {
      this.value.set(nextVal);
    }
  }
}
