import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { OlIcon } from '@edmicro/olkit-icons';
import { OlEdgeFade } from '@edmicro/olkit/core';
import { OlTooltipDirective } from '@edmicro/olkit/tooltip';

/**
 * Một lựa chọn của `ol-segmented`. `value` là thứ đổ vào model — dùng chuỗi
 * hoặc số, so bằng `===`.
 */
export interface SegmentedOption<T = string | number> {
  value: T;
  label: string;
  icon?: string;
  disabled?: boolean;
  /**
   * Màu của mục KHI ĐANG CHỌN — cho lựa chọn mang nghĩa (Đạt / Chưa đạt,
   * Đúng / Sai). Không truyền thì nền trắng chữ đậm như mặc định.
   */
  color?: SegmentedColor;
}

export type SegmentedColor = 'neutral' | 'brand' | 'success' | 'warning' | 'danger';

/**
 * `neutral` dùng `-strong`: trắng ở nền sáng, SÁNG HƠN rãnh ở nền tối (bản trước dùng
 * `bg-neutral-primary`, tối hơn rãnh nên mục đang chọn chìm xuống).
 *
 * Mục đang chọn theo màu. Nền `-soft` (mức 50) gần trùng rãnh xám `#f3f4f6`,
 * nên kèm viền trong cùng tông `ring-*-subtle` mới tách được. Toàn token ngữ
 * nghĩa có khối `.dark` — không ghim `dark:`.
 */
const SELECTED_COLOR: Record<SegmentedColor, string> = {
  neutral: 'bg-neutral-primary-strong text-heading shadow-xs',
  brand: 'bg-brand-soft text-fg-brand-strong shadow-xs ring-1 ring-inset ring-brand-subtle',
  success: 'bg-success-soft text-fg-success-strong shadow-xs ring-1 ring-inset ring-success-subtle',
  warning: 'bg-warning-soft text-fg-warning-strong shadow-xs ring-1 ring-inset ring-warning-subtle',
  danger: 'bg-danger-soft text-fg-danger-strong shadow-xs ring-1 ring-inset ring-danger-subtle',
};

export type SegmentedSize = 'sm' | 'base' | 'lg';

/**
 * Tông của khung theo NỀN đặt nó lên.
 *
 *   `default`  rãnh xám `bg-neutral-tertiary`, mục chọn nổi nền trắng — nền sáng
 *   `inverse`  cho nền TỐI / màu (thanh menu navy): rãnh trắng 15% để LỘ màu nền
 *              bên dưới, chữ mục chưa chọn trắng; mục chọn vẫn nền trắng, chữ
 *              brand-900 GHIM (không đổi theo `.dark`: nền trắng ở cả hai chế
 *              độ — `--text-fg-brand-strong` lật sang brand-300 sẽ chìm)
 */
export type SegmentedVariant = 'default' | 'inverse';

/**
 * Chọn MỘT trong vài chế độ loại trừ nhau, đặt cạnh nhau trên một rãnh xám;
 * mục đang chọn nổi lên nền trắng (segmented control).
 *
 * Khác `ol-tabs`: tabs chuyển PANEL nội dung, đây chọn GIÁ TRỊ (có CVA, dùng
 * được trong form). Khác `ol-toggle`: công tắc chỉ có hai trạng thái bật/tắt.
 *
 * Trợ năng theo mẫu radio group của WAI-ARIA: `role="radiogroup"`, mỗi mục
 * `role="radio"`, chỉ mục đang chọn nằm trong thứ tự Tab (roving tabindex),
 * mũi tên trái/phải/lên/xuống chuyển VÀ chọn luôn, Home/End về đầu/cuối.
 *
 * Figma chưa có thiết kế (tra `lip4g3...` 2026-09-28: không có component nào
 * tên segmented) — dựng theo token của hệ thống.
 */
@Component({
  selector: 'ol-segmented',
  standalone: true,
  imports: [OlEdgeFade, OlIcon, OlTooltipDirective],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => OlSegmented), multi: true },
  ],
  templateUrl: './segmented.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'hostClasses()' },
})
export class OlSegmented implements ControlValueAccessor {
  readonly options = input<SegmentedOption[]>([]);
  readonly value = model<string | number | null>(null);
  readonly size = input<SegmentedSize>('base');
  /** Bo tròn hoàn toàn (`rounded-full`) cho cả rãnh và từng mục. */
  readonly pill = input<boolean>(false);
  /** Giãn hết bề ngang khung, các mục chia đều. */
  readonly fullWidth = input<boolean>(false);
  /** Các mục rộng bằng mục dài nhất; `fullWidth` thì đã chia đều sẵn. */
  readonly equalWidth = input<boolean>(false);
  /**
   * Chỉ hiện icon; nhãn vào tooltip và trình đọc màn hình. Mục không có `icon` vẫn hiện chữ.
   */
  readonly iconOnly = input<boolean>(false);
  /** `model()` để `setDisabledState()` của Reactive Forms đặt được. */
  readonly disabled = model<boolean>(false);
  /** Tên nhóm cho bộ đọc màn hình — nên đặt, vì nhóm không có nhãn nhìn thấy. */
  readonly ariaLabel = input<string>('');
  /** Tông khung theo nền — xem `SegmentedVariant`. */
  readonly variant = input<SegmentedVariant>('default');
  /**
   * Class màu nền tuỳ ý cho khung (rãnh), thay nền của `variant` — ví dụ
   * `bg-brand` hay `bg-[var(--bg-app-nav-hover)]`. Mục đang chọn giữ nguyên.
   */
  readonly trackClass = input<string>('');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  /** Mục chọn được cuộn vào khung khi rãnh tràn; chỉ cuộn rãnh, không cuộn trang. */
  private readonly keepSelectedVisible = afterRenderEffect(() => {
    this.value();
    this.options();
    const item = this.host.nativeElement.querySelector<HTMLElement>('[aria-checked="true"]');
    const track = item?.parentElement;
    if (!item || !track || track.scrollWidth <= track.clientWidth) return;
    const offset = item.getBoundingClientRect().left - track.getBoundingClientRect().left;
    track.scrollLeft += offset - (track.clientWidth - item.offsetWidth) / 2;
  });
  private onChange: (v: string | number | null) => void = () => {};
  private onTouched: () => void = () => {};

  protected readonly hostClasses = computed(() =>
    this.fullWidth() ? 'block w-full' : 'inline-block max-w-full',
  );

  protected readonly trackClasses = computed(() => {
    const width = this.fullWidth()
      ? 'flex w-full'
      : this.equalWidth()
        ? 'inline-grid max-w-full grid-flow-col auto-cols-fr'
        : 'inline-flex max-w-full';
    const state = this.disabled() ? 'opacity-50' : '';
    const bg =
      this.trackClass() || (this.variant() === 'inverse' ? 'bg-white/15' : 'bg-neutral-tertiary');
    const radius = this.pill() ? 'rounded-full' : 'rounded-md';
    return `${width} items-center gap-1 p-1 ${radius} ${bg} overflow-x-auto ${state}`;
  });

  /** Mục đang Tab vào được: mục đang chọn, không có thì mục bật đầu tiên. */
  protected readonly focusIndex = computed(() => {
    const opts = this.options();
    const selected = opts.findIndex((o) => o.value === this.value() && !o.disabled);
    return selected >= 0 ? selected : opts.findIndex((o) => !o.disabled);
  });

  protected hidesLabel(option: SegmentedOption): boolean {
    return this.iconOnly() && !!option.icon;
  }

  protected itemClasses(option: SegmentedOption): string {
    const s = this.size();
    const size = this.hidesLabel(option)
      ? `${s === 'sm' ? 'h-7 w-8' : s === 'lg' ? 'h-12 w-12' : 'h-8 w-9'} pointer-coarse:w-11`
      : s === 'sm'
        ? 'h-7 px-3 text-xs'
        : s === 'lg'
          ? 'h-12 px-5 text-base'
          : 'h-8 px-4 text-sm';
    const grow = this.fullWidth() ? 'flex-1 min-w-0' : 'shrink-0';
    const radius = this.pill() ? 'rounded-full' : 'rounded';
    // Cảm ứng: mục 36px cộng 4px đệm rãnh mỗi phía cho vùng chạm 44px.
    const base = `${size} ${grow} relative pointer-coarse:h-9 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1 pointer-coarse:after:content-[''] inline-flex items-center justify-center gap-1.5 ${radius} whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-subtle`;
    const inverse = this.variant() === 'inverse';
    if (option.value === this.value()) {
      const selected =
        inverse && !option.color
          ? 'bg-white text-[var(--color-brand-900,#152147)] shadow-xs'
          : SELECTED_COLOR[option.color ?? 'neutral'];
      return `${base} font-semibold ${selected}`;
    }
    const blocked = option.disabled || this.disabled();
    const idle = inverse ? 'text-white/85' : 'text-body';
    const hover = inverse
      ? 'hover:bg-white/10 hover:text-white'
      : 'hover:bg-neutral-primary/60 hover:text-heading';
    return `${base} ${idle} font-medium ${blocked ? 'cursor-not-allowed opacity-50' : `cursor-pointer ${hover}`}`;
  }

  select(option: SegmentedOption): void {
    if (option.disabled || this.disabled() || option.value === this.value()) return;
    this.value.set(option.value);
    this.onChange(option.value);
    this.onTouched();
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    const opts = this.options();
    let target = -1;
    if (step) target = this.nextEnabled(index, step);
    else if (event.key === 'Home') target = this.nextEnabled(-1, 1);
    else if (event.key === 'End') target = this.nextEnabled(opts.length, -1);
    if (target < 0) return;
    event.preventDefault();
    this.select(opts[target]);
    this.host.nativeElement.querySelectorAll<HTMLElement>('[role=radio]')[target]?.focus();
  }

  /** Mục bật kế tiếp theo chiều `step`, vòng quanh. -1 khi không có. */
  private nextEnabled(from: number, step: number): number {
    const opts = this.options();
    const n = opts.length;
    for (let k = 1; k <= n; k++) {
      const i = (((from + step * k) % n) + n) % n;
      if (!opts[i].disabled) return i;
    }
    return -1;
  }

  writeValue(v: string | number | null): void {
    this.value.set(v ?? null);
  }

  registerOnChange(fn: (v: string | number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
