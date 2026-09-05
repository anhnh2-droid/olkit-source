import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

export type TextareaState = 'default' | 'error' | 'success';

@Component({
  selector: 'ol-textarea',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './textarea.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextareaComponent {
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

