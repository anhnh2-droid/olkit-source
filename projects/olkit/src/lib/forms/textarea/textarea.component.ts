import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { OlIcon } from '../../icon/icon.component';
import { FormsModule } from '@angular/forms';

export type TextareaState = 'default' | 'error' | 'success';

let nextTextareaId = 0;

@Component({
  selector: 'ol-textarea',
  standalone: true,
  imports: [FormsModule, OlIcon],
  templateUrl: './textarea.component.html',
  host: {
    // Họ form dùng chung một quy ước: host `block w-full`. Không khai thì thẻ
    // tuỳ biến mặc định `display: inline` và bề rộng chạy theo NỘI DUNG —
    // `ol-autocomplete` phình 240 -> 268px khi gõ chữ vì cụm icon phải chèn
    // thêm nút xoá. Sửa từng cái là vá lẻ, nên chốt cho cả họ.
    class: 'block w-full',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlTextarea {
  /** Id tự sinh khi nơi gọi không truyền id — để <label for> và
   *  aria-describedby luôn nối được với ô nhập. */
  private readonly uid = `ol-textarea-${nextTextareaId++}`;

  readonly inputId = computed(() => this.id() || this.uid);
  readonly helperId = computed(() => `${this.inputId()}-helper`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => (this.state() === 'error' ? 'true' : null));

  readonly value = model<string>('');
  readonly label = input<string>('');
  readonly placeholder = input<string>('');
  readonly rows = input<number>(4);
  readonly disabled = input<boolean>(false);
  readonly helperText = input<string>('');
  readonly maxLength = input<number | undefined>(undefined);
  readonly showCharCount = input<boolean>(false);
  readonly state = input<TextareaState>('default');
  readonly required = input<boolean>(false);
  readonly showAsterisk = input<boolean>(false);
  readonly commentBox = input<boolean>(false);
  readonly id = input<string>('');

  readonly submitComment = output<string>();

  onSubmit(): void {
    // `?.` chứ không phải `.`: bind `[value]="undefined"` đè mất giá trị mặc
    // định của input (Angular chỉ dùng default khi KHÔNG bind). Cùng lớp lỗi
    // với `ol-badge` — BUG-009.
    if (this.value()?.trim()) {
      this.submitComment.emit(this.value());
    }
  }
}
