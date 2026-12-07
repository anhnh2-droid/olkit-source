import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
  computed,
  input,
  model,
  forwardRef,
  effect,
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { CommonModule } from '@angular/common';

let nextRichTextEditorId = 0;

@Component({
  selector: 'ol-rich-text-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, OlIcon],
  templateUrl: './rich-text-editor.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OlRichTextEditor),
      multi: true,
    },
    provideOlIcons({
      minus:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 12h12"/></svg>',
      link: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
      list: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 6h12M9 12h12M9 18h12M5 6v.01M5 12v.01M5 18v.01"/></svg>',
      'menu-dots':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/></svg>',
      'lucide:bold':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6zM6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/></svg>',
      'lucide:italic':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 4H5m14 0l-8 16M5 20l8-16"/></svg>',
      'lucide:code':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 18l4-4-4-4M8 6l-4 4 4 4"/></svg>',
    }),
  ],
})
export class OlRichTextEditor implements ControlValueAccessor {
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
  /**
   * `model()` chứ không `input()`: Reactive Forms gọi `setDisabledState()` khi
   * form khoá/mở control, mà `input()` chỉ đọc nên không ghi được. Cách dùng
   * từ ngoài KHÔNG đổi.
   */
  readonly disabled = model<boolean>(false);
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
  // ── ControlValueAccessor ─────────────────────────────────────────
  /**
   * Thiếu bốn phương thức này thì `formControlName` / `[formControl]` KHÔNG
   * gắn được — dùng trong Reactive Forms là lỗi runtime "No value accessor
   * for form control".
   */
  private onChange: (val: string) => void = () => {};
  private onTouched: () => void = () => {};

  /** Lần chạy đầu của `effect` là lúc dựng, chưa phải người dùng đổi. */
  private initialized = false;

  constructor() {
    /**
     * Phát `onChange` từ MỘT chỗ thay vì gọi tại từng nơi `value` đổi — gọi
     * rải rác thì chắc chắn sót, và ai thêm nhánh mới cũng sót tiếp. Cùng cách
     * đã chốt cho `isOpen` của `ol-select` và `tags` của `ol-tag-input`.
     */
    effect(() => {
      const v = this.value();
      if (!this.initialized) {
        this.initialized = true;
        return;
      }
      this.onChange(v);
    });
  }

  writeValue(val: string): void {
    this.value.set(val ?? '');
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
