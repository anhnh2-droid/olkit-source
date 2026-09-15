import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { OlIcon } from '../../icon/icon.component';
import { FormsModule } from '@angular/forms';

/**
 * Thang cỡ theo Figma: `sm | base | lg`. `'md'` là BÍ DANH của `'base'`,
 * giữ cho mã cũ chạy tiếp và sẽ bỏ ở bản sau — dùng `'base'` cho mã mới.
 */
export type SelectSize = 'sm' | 'base' | 'lg' | 'md';
export type SelectState = 'default' | 'error' | 'success';

export interface SelectOption {
  label: string;
  value: any;
  disabled?: boolean;
}

let nextSelectId = 0;

@Component({
  selector: 'ol-select',
  standalone: true,
  imports: [FormsModule, OlIcon],
  templateUrl: './select.component.html',
  host: {
    // Họ form dùng chung một quy ước: host `block w-full`. Không khai thì thẻ
    // tuỳ biến mặc định `display: inline` và bề rộng chạy theo NỘI DUNG —
    // `ol-autocomplete` phình 240 -> 268px khi gõ chữ vì cụm icon phải chèn
    // thêm nút xoá. Sửa từng cái là vá lẻ, nên chốt cho cả họ.
    class: 'block w-full',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlSelect {
  /** Id tự sinh khi nơi gọi không truyền id — để <label for> và
   *  aria-describedby luôn nối được với ô nhập. */
  private readonly uid = `ol-select-${nextSelectId++}`;

  readonly inputId = computed(() => this.id() || this.uid);
  readonly helperId = computed(() => `${this.inputId()}-helper`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => (this.state() === 'error' ? 'true' : null));

  readonly value = model<any>(null);
  readonly options = input<SelectOption[]>([]);
  readonly label = input<string>('');
  readonly disabled = input<boolean>(false);
  readonly size = input<SelectSize>('base');

  /** Cỡ đã quy bí danh: `'md'` -> `'base'`. Template so với cái này. */

  protected readonly resolvedSize = computed(() => (this.size() === 'md' ? 'base' : this.size()));
  readonly helperText = input<string>('');
  readonly state = input<SelectState>('default');
  readonly required = input<boolean>(false);
  readonly showAsterisk = input<boolean>(false);
  readonly leftIcon = input<boolean>(false);

  /**
   * Padding trái: 10 khi có icon, 3.5 khi không.
   * Không dùng [class.ps-3.5] trên template vì Angular cắt phần sau dấu
   * chấm — nó render ra "ps-3" (12px thay vì 14px).
   */
  readonly paddingStartClass = computed(() => (this.leftIcon() ? 'ps-10' : 'ps-3.5'));
  readonly id = input<string>('');
}
