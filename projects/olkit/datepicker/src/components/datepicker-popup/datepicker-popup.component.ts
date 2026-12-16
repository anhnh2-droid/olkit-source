import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { OlIcon } from '@edmicro/olkit-icons';
import { CommonModule } from '@angular/common';
import { OlDatepickerStateService } from '../../services/datepicker-state.service';
import { OlDatepickerHeader } from '../datepicker-header/datepicker-header.component';
import { OlDayView } from '../day-view/day-view.component';
import { OlMonthView } from '../month-view/month-view.component';
import { OlYearView } from '../year-view/year-view.component';
import { OlDatepickerFooter } from '../datepicker-footer/datepicker-footer.component';
import { DatepickerPreset } from '../../datepicker.types';

@Component({
  selector: 'ol-datepicker-popup',
  standalone: true,
  imports: [
    CommonModule,
    OlDatepickerHeader,
    OlDayView,
    OlMonthView,
    OlYearView,
    OlDatepickerFooter,
    OlIcon,
  ],
  templateUrl: './datepicker-popup.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlDatepickerPopup {
  readonly state = inject(OlDatepickerStateService);
  readonly showFooter = input<boolean>(true);
  readonly dualMonth = input<boolean>(false);
  readonly presets = input<DatepickerPreset[]>([]);

  /**
   * Lịch NHÚNG nằm trong luồng trang, không phải lớp nổi.
   *
   * Trần chiều cao và `overflow-y: auto` chỉ dành cho popup nổi — áp cho lịch
   * nhúng là sai: nó ăn giá trị dự phòng `85svh` dù không ai đặt biến. Đo ở
   * 414×500: lịch nhúng **bị cắt 56px**, footer chứa nút "Xác nhận" nằm NGOÀI
   * khung, và nó mọc thanh cuộn riêng trong khi người dùng đáng lẽ chỉ cần cuộn
   * trang như mọi nội dung khác.
   */
  readonly inline = input<boolean>(false);

  /**
   * Bề rộng màn tối thiểu để hiện hai lịch: hai lịch `w-63` (252px) + khe 24px
   * + đệm 40px ≈ 570, làm tròn lên 600 cho chắc.
   */
  private static readonly MIN_WIDTH_TWO_MONTHS = 600;

  /**
   * Bề rộng MÀN HÌNH.
   *
   * Đã thử đo popup và đo `#panel` bằng ResizeObserver — cả hai đều SAI vì
   * chúng `absolute`/co theo nội dung, tạo vòng lặp phản hồi: hai lịch xuống
   * dòng làm khung hẹp lại, khung hẹp lại không kéo được về một lịch. Đo thật:
   * ở 1440px, đo popup ra 482 (vẫn 2 tháng xếp dọc), đo panel ra 440 (tụt về 1
   * tháng dù màn rất rộng).
   *
   * Màn hình là thước ỔN ĐỊNH duy nhất ở đây — nó không phụ thuộc nội dung.
   * Phần "chỗ thật còn lại bao nhiêu" vẫn do `flex-wrap` trong template lo, như
   * chú thích ở đó đã nêu; hai cơ chế bổ sung nhau chứ không chống nhau:
   * ngưỡng này cắt ca mobile (nơi hai lịch xếp dọc là không dùng được), còn
   * `flex-wrap` lo ca khung cha hẹp trên desktop.
   */
  private readonly screenWidth = signal<number>(
    typeof window === 'undefined' ? 1024 : window.innerWidth,
  );

  /**
   * `dualMonth` là ý định của người dùng, `showTwoMonths` là thứ VẼ ĐƯỢC.
   *
   * Đo ở 375×812: hai lịch + footer cao 690px trong khi chỗ trống dưới ô nhập
   * chỉ ~320px — **49/70 ô ngày và toàn bộ nút "Xác nhận" nằm ngoài màn**,
   * người dùng không chốt nổi dải ngày. Hẹp thì hiện một tháng, điều hướng
   * bằng mũi tên vẫn đủ.
   */
  /**
   * Trần chiều cao + cuộn CHỈ cho popup nổi.
   *
   * Dùng `[class]` trả chuỗi chứ KHÔNG `[class.max-h-…]` với giá trị tuỳ ý: tên
   * class chứa dấu chấm và ngoặc vuông nên Angular cắt hỏng tên khi dùng class
   * binding từng cái (`[class.h-1.5]` ra `h-1`).
   *
   * Dấu `…` ở trên là cố ý, không phải ba chấm ASCII: Tailwind quét file thô,
   * không phân biệt chú thích với mã, nên tên class đầy đủ viết trong chú thích
   * cũng bị sinh thành luật CSS và làm build cảnh báo `Unexpected token Delim`.
   */
  readonly limitText = input<string>('');
  readonly wrapperClasses = computed(() =>
    this.inline() ? '' : 'max-h-[var(--ol-dp-max-height,85svh)] overflow-y-auto overscroll-contain',
  );

  /**
   * Trần cho KHỐI LỊCH, để footer ghim lại còn vùng ngày cuộn.
   *
   * `wrapperClasses` đặt trần cho cả popup nên footer cuộn theo — đo
   * /datepicker ở 1278px: footer cao 49px, đáy ở 383 trong khung 350, tràn
   * 33px, nút "Xác nhận" phải cuộn mới thấy. Trần đặt thêm ở đây cho khối chứa
   * `[lịch + footer]`, còn `overflow` nằm ở riêng vùng lịch bên trong.
   *
   * Trừ đi `p-3.5`/`sm:p-5` của wrapper: dùng `calc` thay số cứng vì đệm đổi
   * theo breakpoint.
   */
  readonly calendarBlockClasses = computed(() =>
    this.inline() ? '' : 'max-h-[calc(var(--ol-dp-max-height,85svh)-2rem)] min-h-0',
  );

  readonly showTwoMonths = computed(
    () => this.dualMonth() && this.screenWidth() >= OlDatepickerPopup.MIN_WIDTH_TWO_MONTHS,
  );

  constructor() {
    if (typeof window !== 'undefined') {
      const onResize = () => this.screenWidth.set(window.innerWidth);
      window.addEventListener('resize', onResize, { passive: true });
      inject(DestroyRef).onDestroy(() => window.removeEventListener('resize', onResize));
    }
  }

  readonly valueChange = output<Date | [Date | null, Date | null]>();
  readonly clearClick = output<void>();
  readonly applyClick = output<void>();
  readonly cancelClick = output<void>();

  onDaySelected(date: Date): void {
    if (this.state.selectionMode() === 'single') {
      this.valueChange.emit(date);
    } else {
      const start = this.state.rangeStart();
      const end = this.state.rangeEnd();
      this.valueChange.emit([start, end]);
    }
  }

  onFooterToday(): void {
    if (this.state.selectionMode() === 'single') {
      this.valueChange.emit(this.state.selectedDate()!);
    } else {
      this.valueChange.emit([this.state.rangeStart(), this.state.rangeEnd()]);
    }
  }

  onFooterClear(): void {
    this.clearClick.emit();
  }

  onFooterApply(): void {
    this.applyClick.emit();
  }

  onFooterCancel(): void {
    this.cancelClick.emit();
  }

  applyPreset(preset: DatepickerPreset): void {
    const [start, end] = preset.range();
    this.state.initRange([start, end]);
    this.valueChange.emit([start, end]);
  }
}
