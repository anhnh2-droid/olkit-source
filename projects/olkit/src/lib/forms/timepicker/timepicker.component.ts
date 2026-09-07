import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

export type TimepickerFormat = '24h' | '12h';
export type TimepickerSize = 'sm' | 'md' | 'lg';
export type TimepickerState = 'default' | 'error' | 'success';

let uniqueTimepickerId = 0;

@Component({
  selector: 'ol-timepicker',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './timepicker.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TimepickerComponent),
      multi: true,
    },
  ],
})
export class TimepickerComponent implements ControlValueAccessor {
  readonly value = model<string>('');
  readonly label = input<string>('');
  readonly placeholder = input<string>('00:00');
  readonly format = input<TimepickerFormat>('24h');
  readonly size = input<TimepickerSize>('md');
  readonly state = input<TimepickerState>('default');
  readonly disabled = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly required = input<boolean>(false);
  readonly showAsterisk = input<boolean>(false);
  readonly helperText = input<string>('');
  readonly errorText = input<string>('');
  readonly id = input<string>('');
  readonly minuteStep = input<number>(1);
  readonly showPresets = input<boolean>(false);

  private readonly generatedId = `ol-timepicker-${uniqueTimepickerId++}`;
  protected readonly inputId = computed(() => this.id() || this.generatedId);

  readonly isOpen = signal<boolean>(false);
  readonly selectedHour = signal<number>(0);
  readonly selectedMinute = signal<number>(0);
  readonly selectedPeriod = signal<'AM' | 'PM'>('AM');

  readonly presetTimes = [
    '08:00', '08:30', '09:00', '09:30',
    '10:00', '10:30', '11:00', '11:30',
    '13:30', '14:00', '14:30', '15:00',
    '15:30', '16:00', '16:30', '17:00',
    '19:00', '19:30', '20:00', '20:30',
  ];

  readonly hours24 = Array.from({ length: 24 }, (_, i) => i);
  readonly hours12 = Array.from({ length: 12 }, (_, i) => (i === 0 ? 12 : i));
  readonly minutes = Array.from({ length: 60 }, (_, i) => i);

  private onChange: (val: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private readonly elementRef: ElementRef) {}

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen.set(false);
    }
  }

  toggleDropdown(): void {
    if (this.disabled() || this.readonly()) return;
    const nextState = !this.isOpen();
    if (nextState) {
      this.parseCurrentValue();
    }
    this.isOpen.set(nextState);
  }

  private parseCurrentValue(): void {
    const val = this.value() || '';
    if (!val) {
      const now = new Date();
      if (this.format() === '12h') {
        let h = now.getHours();
        const p = h >= 12 ? 'PM' : 'AM';
        h = h % 12 || 12;
        this.selectedHour.set(h);
        this.selectedPeriod.set(p);
      } else {
        this.selectedHour.set(now.getHours());
      }
      this.selectedMinute.set(now.getMinutes());
      return;
    }

    if (this.format() === '12h') {
      const parts = val.split(' ');
      const timeParts = parts[0]?.split(':') || ['12', '00'];
      this.selectedHour.set(parseInt(timeParts[0] || '12', 10));
      this.selectedMinute.set(parseInt(timeParts[1] || '00', 10));
      this.selectedPeriod.set((parts[1] as 'AM' | 'PM') || 'AM');
    } else {
      const parts = val.split(':');
      this.selectedHour.set(parseInt(parts[0] || '0', 10));
      this.selectedMinute.set(parseInt(parts[1] || '0', 10));
    }
  }

  selectHour(h: number): void {
    this.selectedHour.set(h);
    this.updateFormattedValue();
  }

  selectMinute(m: number): void {
    this.selectedMinute.set(m);
    this.updateFormattedValue();
  }

  selectPeriod(p: 'AM' | 'PM'): void {
    this.selectedPeriod.set(p);
    this.updateFormattedValue();
  }

  selectPreset(time: string): void {
    this.value.set(time);
    this.onChange(time);
    this.onTouched();
    this.isOpen.set(false);
  }

  clear(event: MouseEvent): void {
    event.stopPropagation();
    this.value.set('');
    this.onChange('');
    this.onTouched();
  }

  apply(): void {
    this.updateFormattedValue();
    this.isOpen.set(false);
  }

  cancel(): void {
    this.isOpen.set(false);
  }

  private updateFormattedValue(): void {
    const h = this.pad(this.selectedHour());
    const m = this.pad(this.selectedMinute());
    let formatted = '';
    if (this.format() === '12h') {
      formatted = `${h}:${m} ${this.selectedPeriod()}`;
    } else {
      formatted = `${h}:${m}`;
    }
    this.value.set(formatted);
    this.onChange(formatted);
    this.onTouched();
  }

  pad(num: number): string {
    return num < 10 ? `0${num}` : `${num}`;
  }

  // CVA methods
  writeValue(val: string): void {
    this.value.set(val || '');
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    // Handled by signal input
  }
}
