import { ChangeDetectionStrategy, Component, ElementRef, QueryList, ViewChildren, computed, input, model, output } from '@angular/core';
import { CommonModule } from '@angular/common';

let nextOtpInputId = 0;

@Component({
  selector: 'ol-otp-input',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './otp-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OtpInputComponent {
  /** Id tự sinh khi nơi gọi không truyền id — để <label for> và
   *  aria-describedby luôn nối được với ô nhập. */
  private readonly uid = `ol-otp-input-${nextOtpInputId++}`;

  readonly inputId = computed(() => this.id() || this.uid);
  readonly helperId = computed(() => `${this.inputId()}-helper`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => null);

  readonly length = input<number>(6);
  readonly value = model<string>('');
  readonly disabled = input<boolean>(false);
  readonly label = input<string>('');
  readonly helperText = input<string>('');
  readonly masked = input<boolean>(false);
  readonly id = input<string>('');

  readonly completed = output<string>();

  @ViewChildren('otpInput') inputElements!: QueryList<ElementRef<HTMLInputElement>>;

  get digits(): string[] {
    const val = this.value() || '';
    const len = this.length();
    const result: string[] = [];
    for (let i = 0; i < len; i++) {
      result.push(val[i] || '');
    }
    return result;
  }

  get lengthArray(): number[] {
    return Array.from({ length: this.length() }, (_, i) => i);
  }

  onInput(event: Event, index: number): void {
    const inputEl = event.target as HTMLInputElement;
    const inputVal = inputEl.value;

    let currentDigits = [...this.digits];

    if (inputVal.length > 1) {
      // User pasted into single input
      const cleanVal = inputVal.replace(/\D/g, '').slice(0, this.length());
      this.value.set(cleanVal);
      const nextFocusIdx = Math.min(cleanVal.length, this.length() - 1);
      this.focusIndex(nextFocusIdx);
      if (cleanVal.length === this.length()) {
        this.completed.emit(cleanVal);
      }
      return;
    }

    currentDigits[index] = inputVal.slice(-1);
    const newVal = currentDigits.join('');
    this.value.set(newVal);

    if (inputVal && index < this.length() - 1) {
      this.focusIndex(index + 1);
    }

    if (newVal.length === this.length() && !currentDigits.includes('')) {
      this.completed.emit(newVal);
    }
  }

  onKeyDown(event: KeyboardEvent, index: number): void {
    if (event.key === 'Backspace') {
      const currentDigits = [...this.digits];
      if (!currentDigits[index] && index > 0) {
        currentDigits[index - 1] = '';
        this.value.set(currentDigits.join(''));
        this.focusIndex(index - 1);
      } else {
        currentDigits[index] = '';
        this.value.set(currentDigits.join(''));
      }
    } else if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      this.focusIndex(index - 1);
    } else if (event.key === 'ArrowRight' && index < this.length() - 1) {
      event.preventDefault();
      this.focusIndex(index + 1);
    }
  }

  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pasteData = event.clipboardData?.getData('text') || '';
    const cleanDigits = pasteData.replace(/\D/g, '').slice(0, this.length());
    if (cleanDigits) {
      this.value.set(cleanDigits);
      const nextFocusIdx = Math.min(cleanDigits.length, this.length() - 1);
      this.focusIndex(nextFocusIdx);
      if (cleanDigits.length === this.length()) {
        this.completed.emit(cleanDigits);
      }
    }
  }

  private focusIndex(idx: number): void {
    setTimeout(() => {
      const elements = this.inputElements?.toArray();
      if (elements && elements[idx]) {
        elements[idx].nativeElement.focus();
        elements[idx].nativeElement.select();
      }
    }, 10);
  }
}
