import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { IconComponent } from '../../icon/icon.component';
import { FormsModule } from '@angular/forms';

export type TextareaState = 'default' | 'error' | 'success';

let nextTextareaId = 0;

@Component({
  selector: 'ol-textarea',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './textarea.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextareaComponent {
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
    if (this.value().trim()) {
      this.submitComment.emit(this.value());
    }
  }
}
