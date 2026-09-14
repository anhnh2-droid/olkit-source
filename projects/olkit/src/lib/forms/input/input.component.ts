import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { OlIcon } from '../../icon/icon.component';
import { FormsModule } from '@angular/forms';

export type InputSize = 'sm' | 'base' | 'lg' | 'xl';
/**
 * Figma `ol-input` #1149:46826 trục `State` có bảy giá trị:
 * `Initial | Focus/Typing | Filled | Disabled | Read-only | Success | Danger`
 * — **không có `warning`**. Giá trị đó từng nằm trong union mà template không
 * có nhánh nào, nên `state="warning"` render y hệt `default`. Đã xoá.
 */
export type InputState = 'default' | 'error' | 'success';

let nextInputId = 0;

@Component({
  selector: 'ol-input',
  standalone: true,
  imports: [FormsModule, OlIcon],
  templateUrl: './input.component.html',
  host: {
    // Họ form dùng chung một quy ước: host `block w-full`. Không khai thì thẻ
    // tuỳ biến mặc định `display: inline` và bề rộng chạy theo NỘI DUNG —
    // `ol-autocomplete` phình 240 -> 268px khi gõ chữ vì cụm icon phải chèn
    // thêm nút xoá. Sửa từng cái là vá lẻ, nên chốt cho cả họ.
    class: 'block w-full',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlInput {
  /** Id tự sinh, dùng khi nơi gọi không truyền id — để <label for> và
   *  aria-describedby luôn nối được với ô nhập. */
  private readonly uid = `ol-input-${nextInputId++}`;

  readonly value = model<string>('');
  readonly type = input<string>('text');
  readonly label = input<string>('');
  readonly placeholder = input<string>('');
  readonly helperText = input<string>('');
  readonly disabled = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly size = input<InputSize>('base');
  readonly state = input<InputState>('default');
  readonly required = input<boolean>(false);
  readonly showAsterisk = input<boolean>(false);
  readonly labelIcon = input<boolean>(false);
  readonly labelTooltip = input<string>('');
  readonly prefixText = input<string>('');
  readonly suffixText = input<string>('');
  readonly addOnIcon = input<boolean>(false);
  readonly leftIcon = input<boolean>(false);
  readonly rightIcon = input<boolean>(false);
  readonly rightHelperText = input<string>('');
  readonly id = input<string>('');

  /** Id thực dùng: ưu tiên id do nơi gọi truyền, không thì dùng id tự sinh. */
  readonly inputId = computed(() => this.id() || this.uid);
  readonly helperId = computed(() => `${this.inputId()}-helper`);

  /** Nối ô nhập với dòng gợi ý/lỗi cho trình đọc màn hình. */
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));

  /** Báo trạng thái lỗi cho công nghệ trợ giúp. */
  readonly ariaInvalid = computed(() => (this.state() === 'error' ? 'true' : null));

  /**
   * Padding ngang của ô nhập, theo Figma ol-input:
   * sm 10px · base 12px · lg 14px · xl 16px.
   *
   * Phải gom vào một chuỗi thay vì dùng [class.px-2.5] trên template —
   * Angular cắt phần sau dấu chấm nên [class.px-2.5] render ra "px-2",
   * lệch 2px so với thiết kế.
   */
  readonly paddingClasses = computed(() => {
    const coIconTrai = this.leftIcon() && !this.addOnIcon();
    const coIconPhai = this.rightIcon() || this.state() === 'error' || this.state() === 'success';

    const classes: string[] = [];
    if (!coIconTrai) {
      switch (this.size()) {
        case 'sm':
          classes.push('px-2.5');
          break;
        case 'lg':
          classes.push('px-3.5');
          break;
        case 'xl':
          classes.push('px-4');
          break;
        default:
          classes.push('px-3');
      }
    } else {
      classes.push('ps-2.5');
    }
    if (coIconPhai) classes.push('pe-2.5');

    return classes.join(' ');
  });
}
