import {
  Directive,
  ElementRef,
  HostListener,
  inject,
  input,
  output,
  ViewContainerRef,
  ComponentRef,
  OnDestroy,
} from '@angular/core';
import { OlDatepickerPopup } from './components/datepicker-popup/datepicker-popup.component';
import { OlDatepickerStateService } from './services/datepicker-state.service';
import { formatDate, parseDate } from './utils/date-utils';

@Directive({
  selector: 'input[olDatepicker]',
  standalone: true,
  providers: [OlDatepickerStateService],
  exportAs: 'olDatepicker',
})
export class OlDatepickerDirective implements OnDestroy {

  constructor() {

    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build

    this.el = inject(ElementRef<HTMLInputElement>);

    this.vcr = inject(ViewContainerRef);

  }

  private readonly el: ElementRef<HTMLInputElement>;
  private readonly vcr: ViewContainerRef;
  readonly state = inject(OlDatepickerStateService);

  readonly format = input<string>('DD/MM/YYYY');
  readonly minDate = input<Date | null>(null);
  readonly maxDate = input<Date | null>(null);

  readonly dateChange = output<Date | null>();

  private popupRef: ComponentRef<OlDatepickerPopup> | null = null;

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent): void {
    event.stopPropagation();
    this.toggle();
  }

  @HostListener('input')
  onInput(): void {
    const val = this.el.nativeElement.value;
    const parsed = parseDate(val, this.format());
    this.state.initSingle(parsed);
    this.dateChange.emit(parsed);
  }

  toggle(): void {
    if (this.popupRef) {
      this.close();
    } else {
      this.open();
    }
  }

  open(): void {
    if (this.popupRef) return;
    this.state.minDate.set(this.minDate());
    this.state.maxDate.set(this.maxDate());

    const currentVal = parseDate(this.el.nativeElement.value, this.format());
    this.state.initSingle(currentVal);

    this.popupRef = this.vcr.createComponent(OlDatepickerPopup);
    const popupEl = this.popupRef.location.nativeElement as HTMLElement;
    popupEl.classList.add('absolute', 'z-dropdown', 'mt-1.5');

    this.popupRef.instance.valueChange.subscribe((val) => {
      if (val instanceof Date) {
        this.el.nativeElement.value = formatDate(val, this.format());
        this.dateChange.emit(val);
        this.close();
      }
    });

    this.popupRef.instance.clearClick.subscribe(() => {
      this.el.nativeElement.value = '';
      this.dateChange.emit(null);
      this.close();
    });
  }

  close(): void {
    if (this.popupRef) {
      this.popupRef.destroy();
      this.popupRef = null;
    }
  }

  ngOnDestroy(): void {
    this.close();
  }
}
