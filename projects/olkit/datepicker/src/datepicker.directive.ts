import {
  Directive,
  ElementRef,
  HostListener,
  inject,
  Injector,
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

    this.injector = inject(Injector);
  }

  private readonly el: ElementRef<HTMLInputElement>;
  private readonly vcr: ViewContainerRef;
  /**
   * Injector CỦA CHÍNH directive — nơi khai `OlDatepickerStateService`.
   *
   * `vcr.createComponent()` không truyền `injector` thì dùng injector CHA của
   * phần tử neo, tức là bỏ qua `providers` của directive: popup ném NG0201
   * "No provider found for OlDatepickerStateService" ngay khi mở, nên
   * `input[olDatepicker]` không mở nổi lịch. Đo bằng
   * `datepicker-focus-after-pick.spec.ts` trên mã gốc.
   */
  private readonly injector: Injector;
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

    this.popupRef = this.vcr.createComponent(OlDatepickerPopup, { injector: this.injector });
    const popupEl = this.popupRef.location.nativeElement as HTMLElement;
    popupEl.classList.add('absolute', 'z-dropdown', 'mt-1.5');

    this.popupRef.instance.valueChange.subscribe((val) => {
      if (val instanceof Date) {
        this.el.nativeElement.value = formatDate(val, this.format());
        this.dateChange.emit(val);
        this.closeAfterPick();
      }
    });

    this.popupRef.instance.clearClick.subscribe(() => {
      this.el.nativeElement.value = '';
      this.dateChange.emit(null);
      this.closeAfterPick();
    });
  }

  /**
   * Đóng popup SAU MỘT THAO TÁC TRONG POPUP (chọn ngày, "Hôm nay", "Xóa") và
   * trả focus về ô nhập nếu focus đang lạc.
   *
   * Ô ngày là `<button>` thật: nhấn chuột là focus dời vào nút trong popup,
   * `destroy()` gỡ popup thì focus rơi về `<body>` và Tab kế tiếp chạy từ đầu
   * trang. Cùng luật với `closeAfterPick` của `ol-datepicker`: đọc
   * `activeElement` TRƯỚC khi gỡ, chỉ kéo focus khi nó là `null`, `<body>`
   * hoặc nằm trong popup. Không đặt vào `close()` — đó là đường đóng chung
   * (`toggle()`, huỷ directive), nơi focus đã ở đúng chỗ người dùng muốn.
   */
  private closeAfterPick(): void {
    const input = this.el.nativeElement;
    const ownerDocument = input.ownerDocument;
    const active = ownerDocument?.activeElement ?? null;
    const popupEl = this.popupRef?.location.nativeElement as HTMLElement | undefined;
    const focusLost =
      !active || active === ownerDocument.body || (!!popupEl && popupEl.contains(active));

    this.close();

    if (focusLost) input.focus();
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
