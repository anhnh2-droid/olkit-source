import { ChangeDetectionStrategy, Component, ElementRef, ViewChild, input, model, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ol-tag-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tag-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TagInputComponent {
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
