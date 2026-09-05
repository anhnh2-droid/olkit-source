import { ChangeDetectionStrategy, Component, ElementRef, ViewChild, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ol-rich-text-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './rich-text-editor.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RichTextEditorComponent {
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
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + selectedText.length);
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
