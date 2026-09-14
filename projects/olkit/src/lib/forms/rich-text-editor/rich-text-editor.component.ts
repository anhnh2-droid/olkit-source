import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
  computed,
  input,
  model,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../../icon/icon.component';
import { CommonModule } from '@angular/common';

let nextRichTextEditorId = 0;

@Component({
  selector: 'ol-rich-text-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  templateUrl: './rich-text-editor.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RichTextEditorComponent {
  /** Id tự sinh khi nơi gọi không truyền id — để <label for> và
   *  aria-describedby luôn nối được với ô nhập. */
  private readonly uid = `ol-rich-text-editor-${nextRichTextEditorId++}`;

  readonly inputId = computed(() => this.id() || this.uid);
  readonly helperId = computed(() => `${this.inputId()}-helper`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => null);

  readonly value = model<string>('');
  readonly content = model<string>('');
  readonly label = input<string>('');
  readonly placeholder = input<string>('Soạn thảo nội dung văn bản...');
  readonly disabled = input<boolean>(false);
  readonly helperText = input<string>('');
  readonly minHeight = input<string>('160px');
  readonly id = input<string>('');

  get currentValue(): string {
    return this.content() || this.value() || '';
  }

  onModelChange(val: string): void {
    this.content.set(val);
    this.value.set(val);
  }

  @ViewChild('editorArea') editorArea!: ElementRef<HTMLTextAreaElement>;

  formatText(prefix: string, suffix: string = prefix, defaultPlaceholder: string = 'text'): void {
    if (this.disabled() || !this.editorArea) return;
    const textarea = this.editorArea.nativeElement;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const current = this.currentValue;

    const selectedText = current.substring(start, end) || defaultPlaceholder;
    const replacement = `${prefix}${selectedText}${suffix}`;

    const nextValue = current.substring(0, start) + replacement + current.substring(end);
    this.onModelChange(nextValue);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + prefix.length,
        start + prefix.length + selectedText.length,
      );
    }, 0);
  }

  insertList(ordered: boolean): void {
    if (this.disabled() || !this.editorArea) return;
    const prefix = ordered ? '1. ' : '- ';
    this.formatText(prefix, '', 'Mục danh sách');
  }

  insertLink(): void {
    this.formatText('[', '](https://example.com)', 'Tiêu đề liên kết');
  }

  insertCodeBlock(): void {
    this.formatText('```typescript\n', '\n```', '// Viết code ở đây');
  }
}
