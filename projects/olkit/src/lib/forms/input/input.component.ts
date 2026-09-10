import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';

export type InputSize = 'sm' | 'md' | 'lg' | 'xl';
export type InputState = 'default' | 'error' | 'success' | 'warning';

let nextInputId = 0;

@Component({
  selector: 'ol-input',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputComponent {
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
  readonly size = input<InputSize>('md');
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
  readonly describedBy = computed(() =>
    this.helperText() ? this.helperId() : null
  );

  /** Báo trạng thái lỗi cho công nghệ trợ giúp. */
  readonly ariaInvalid = computed(() => (this.state() === 'error' ? 'true' : null));
}


