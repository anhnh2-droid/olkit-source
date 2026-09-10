import { ChangeDetectionStrategy, Component, ElementRef, ViewChild, computed, input, model, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

let nextTagInputId = 0;

@Component({
  selector: 'ol-tag-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tag-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TagInputComponent {
  /** Id tự sinh khi nơi gọi không truyền id — để <label for> và
   *  aria-describedby luôn nối được với ô nhập. */
  private readonly uid = `ol-tag-input-${nextTagInputId++}`;

  readonly inputId = computed(() => this.id() || this.uid);
  readonly helperId = computed(() => `${this.inputId()}-helper`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => null);

  readonly tags = model<string[]>([]);
  readonly label = input<string>('');
  readonly placeholder = input<string>('Nhập từ khóa và nhấn Enter...');
  readonly disabled = input<boolean>(false);
  readonly helperText = input<string>('');
  readonly maxTags = input<number | undefined>(undefined);
  readonly id = input<string>('');

  readonly inputValue = signal<string>('');

  @ViewChild('tagInputField') tagInputEl!: ElementRef<HTMLInputElement>;

  onKeyDown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    const text = this.inputValue().trim();

    if ((event.key === 'Enter' || event.key === ',') && text) {
      event.preventDefault();
      this.addTag(text);
    } else if (event.key === 'Backspace' && !this.inputValue() && this.tags().length > 0) {
      event.preventDefault();
      this.removeTag(this.tags().length - 1);
    }
  }

  addTag(tagText: string): void {
    const clean = tagText.replace(/,/g, '').trim();
    if (!clean) return;

    if (this.maxTags() !== undefined && this.tags().length >= (this.maxTags() ?? 0)) {
      return;
    }

    if (!this.tags().includes(clean)) {
      this.tags.update((current) => [...current, clean]);
    }
    this.inputValue.set('');
  }

  removeTag(index: number): void {
    if (this.disabled()) return;
    this.tags.update((current) => current.filter((_, i) => i !== index));
  }

  focusInput(): void {
    if (!this.disabled() && this.tagInputEl) {
      this.tagInputEl.nativeElement.focus();
    }
  }
}
