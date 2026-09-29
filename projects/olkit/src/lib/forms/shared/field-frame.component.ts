import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { FLOAT_LABEL_START, FieldSize, FieldState, FloatingVariant } from './field-tokens';

/** `px-1` của nhãn, px. */
const LABEL_PAD_X = 4;

/**
 * Khung nhãn nổi DÙNG CHUNG cho mọi ô nhập — bọc quanh khung nhập của host.
 *
 * Host chỉ phải: (1) gắn class `ol-field-box` cho khung nhập, (2) báo
 * `hasValue`/`open`. Khung tự lo phần còn lại:
 *
 * - **Focus**: nghe `focusin`/`focusout` trên chính nó — kể cả combobox là `div`.
 * - **Vị trí nhãn nằm yên**: ĐO vị trí thật của ô chữ bên trong
 *   (`input`/`textarea`/`[data-ol-field-text]`) thay vì mỗi host tự khai toạ độ.
 *   Icon đầu, addon, chip, textarea nhiều dòng đều tự đúng.
 * - **Kiểu khung**: đè class của `.ol-field-box` theo kiểu (viền/gạch chân/nền).
 * - **Placeholder**: ẩn tới khi nhãn nổi — hai chữ cùng chỗ là chồng nhau.
 *
 * Tắt (`enabled = false`) thì khung trong suốt: chỉ chiếu nội dung, không nhãn,
 * không đè class — host giữ nguyên giao diện cũ.
 *
 * Số đo theo Figma `ol-floating-label` #1149:50454: nhãn luôn 14px/20px ở mọi
 * cỡ; Bordered nổi ở `top: -10px` (tâm nhãn trên viền); hai kiểu kia nổi thành
 * hàng 20px phía trên khung.
 *
 * LỆCH FIGMA CÓ CHỦ Ý: Figma cho `filled`/`standard` cao thêm 20px KHI focus
 * (khung Initial 40px, Focus 60px) — form nhảy xuống mỗi lần bấm vào ô. Ở đây
 * hàng nhãn luôn giữ sẵn (`pt-5`), khung không đổi cao.
 */
@Component({
  selector: 'ol-field-frame',
  standalone: true,
  template: `
    <div
      [class]="shellClasses()"
      [attr.data-floated]="enabled() && floated() ? '' : null"
      (focusin)="focused.set(true)"
      (focusout)="onFocusOut($event)"
      (animationstart)="onAnimationStart($event)"
      (input)="autofilled.set(false)"
    >
      <ng-content />
      @if (enabled() && label()) {
        <label
          [attr.for]="forId() || null"
          [attr.id]="labelId() || null"
          [class]="labelClasses()"
          [style.left.px]="labelLeft()"
          [style.top.px]="labelTop()"
          [style.background]="cutout()"
          (click)="focusControl()"
        >
          {{ label() }}
          @if (required()) {
            <span class="text-fg-danger" aria-hidden="true">*</span>
          }
        </label>
      }
    </div>
  `,
  /**
   * AUTOFILL: trình duyệt tự điền (mật khẩu đã lưu, địa chỉ) KHÔNG bắn sự kiện
   * `input` nên `hasValue` của host không biết — nhãn nằm đè lên chữ đã điền.
   * Mẹo chuẩn: gắn một animation rỗng vào `:-webkit-autofill` / `:autofill`,
   * nghe `animationstart` trên khung. Không đóng gói (None) vì ô nhập thuộc
   * template của HOST, style đóng gói của khung không chạm tới được.
   */
  styles: [
    `
      ol-field-frame input:-webkit-autofill,
      ol-field-frame input:autofill {
        animation: ol-field-autofill 1ms;
      }
      @keyframes ol-field-autofill {
        from {
          opacity: 1;
        }
        to {
          opacity: 1;
        }
      }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  host: { class: 'block w-full' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlFieldFrame {
  /** Bật nhãn nổi. Tắt thì khung trong suốt. */
  readonly enabled = input<boolean>(false);
  readonly label = input<string>('');
  /** Id của ô nhập — `<label for>`; combobox `div` thì bấm nhãn tự focus. */
  readonly forId = input<string>('');
  /** Id của nhãn — cho host nối `aria-labelledby` (combobox không nhận `for`). */
  readonly labelId = input<string>('');
  readonly variant = input<FloatingVariant>('outlined');
  readonly size = input<FieldSize>('base');
  readonly state = input<FieldState>('default');
  readonly disabled = input<boolean>(false);
  readonly required = input<boolean>(false);
  /** Ô có giá trị — nhãn nổi. **`0` là có giá trị**, host tự xét. */
  readonly hasValue = input<boolean>(false);
  /** Bảng chọn đang mở (select, picker) — nhãn nổi dù chưa chọn gì. */
  readonly open = input<boolean>(false);
  /**
   * Vị trí ngang của nhãn KHI NỔI (px), ghi đè bảng theo cỡ. Cho host có đệm
   * riêng ngoài thang `FIELD_PADDING_X` — `ol-textarea` không có cỡ, đệm 14px.
   */
  readonly floatStart = input<number | null>(null);

  readonly focused = signal(false);
  /** Trình duyệt vừa tự điền ô — xem chú thích `styles`. Người dùng gõ là tắt. */
  readonly autofilled = signal(false);
  readonly floated = computed(
    () => this.focused() || this.hasValue() || this.open() || this.autofilled(),
  );

  /** Vị trí nhãn nằm yên, đo từ ô chữ bên trong (px, so với khung). */
  private readonly restX = signal(12);
  private readonly restY = signal(10);
  /**
   * Đã đo xong lần đầu. `transition` chỉ bật SAU đó: bật từ đầu thì mỗi lần
   * ô hiện ra (tải trang, mở modal, đổi tab) nhãn TRƯỢT từ vị trí mặc định tới
   * chỗ thật — e2e bắt được lệch 9–14px ngay sau khi vẽ.
   */
  private readonly ready = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    afterRenderEffect(() => {
      // Đo lại mỗi khi bật/tắt hoặc đổi nổi/yên: icon, chip đổi chỗ ô chữ.
      this.enabled();
      this.floated();
      this.size();
      this.variant();
      this.measure();
    });
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => this.measure());
      observer.observe(this.host.nativeElement);
      inject(DestroyRef).onDestroy(() => observer.disconnect());
    }
  }

  protected readonly shellClasses = computed(() => {
    if (!this.enabled()) return '';
    const variant = this.variant();
    // Đè class của khung host. `!` vì host đặt nền/viền bằng class thường và
    // hai bên cùng @layer utilities — thứ tự trong file CSS không đoán được.
    const box = '[&_.ol-field-box]:ring-0! [&_.ol-field-box]:shadow-none!';
    const placeholder = this.floated()
      ? ''
      : ' [&_input]:placeholder:text-transparent [&_textarea]:placeholder:text-transparent [&_[data-ol-field-placeholder]]:invisible';
    const underline =
      '[&_.ol-field-box]:border-0! [&_.ol-field-box]:border-b-2! [&_.ol-field-box]:rounded-none!';
    switch (variant) {
      case 'outlined': {
        // Figma Bordered: nền trắng MỌI trạng thái, trạng thái chỉ đổi màu viền.
        const bg = this.disabled() ? '' : ' [&_.ol-field-box]:bg-neutral-primary!';
        return `relative ${box}${bg}${placeholder}`;
      }
      case 'filled': {
        // Nền phủ cả hàng nhãn KHI nổi; nằm yên thì chỉ phủ khung nhập — đúng
        // Figma Initial (một khối xám cao bằng ô) mà không đổi chiều cao.
        const fill = FILL_BG[this.state()];
        const where = this.floated()
          ? ` ${fill.shell} rounded-t-lg [&_.ol-field-box]:bg-transparent!`
          : ` ${fill.box} [&_.ol-field-box]:rounded-t-lg!`;
        return `relative pt-5 transition-colors ${box} ${underline}${where}${placeholder}`;
      }
      case 'standard':
        // Chỉ gạch chân, không nền.
        return `relative pt-5 ${box} ${underline} [&_.ol-field-box]:bg-transparent!${placeholder}`;
    }
  });

  protected readonly labelClasses = computed(() => {
    const motion = this.ready() ? ' transition-[top,left,color] duration-150 ease-out' : '';
    const base = `absolute z-10 px-1 max-w-[calc(100%-1.5rem)] truncate whitespace-nowrap text-sm leading-5 font-normal cursor-text select-none${motion}`;
    const color = this.disabled()
      ? 'text-fg-disabled'
      : this.state() === 'error'
        ? 'text-fg-danger'
        : this.state() === 'success'
          ? 'text-fg-success'
          : this.floated() && this.focused()
            ? 'text-fg-brand'
            : 'text-body-subtle';
    return `${base} ${color}`;
  });

  /**
   * Nền cắt viền của nhãn nổi Bordered. Nhãn nằm VẮT NGANG viền: nửa trên trên
   * nền trang, nửa dưới trên nền khung nhập — một màu duy nhất sai ở một nửa
   * khi hai nền khác nhau (ô khoá nền xám, ô đặt trên nền màu). Gradient cắt
   * đôi đúng giữa: trên = `--ol-field-surface` (nơi gọi báo), dưới = nền khung.
   */
  protected readonly cutout = computed(() => {
    if (this.variant() !== 'outlined' || !this.floated()) return null;
    const page = 'var(--ol-field-surface, var(--color-neutral-primary))';
    // Khung khoá mang `opacity-60` → màu THẤY ĐƯỢC là xám khoá pha 60% với nền
    // trang, không phải `--color-disabled` nguyên màu (đo: lộ mảng xám đậm hơn).
    const box = this.disabled()
      ? `color-mix(in srgb, var(--color-disabled) 60%, ${page})`
      : 'var(--color-neutral-primary)';
    return `linear-gradient(to bottom, ${page} 50%, ${box} 50%)`;
  });

  /**
   * Nhãn có `px-1` để nền cắt viền (Bordered) chừa 4px hai bên chữ — không có
   * thì đường viền chạm sát chữ. Lùi `left` đúng 4px để CHỮ vẫn thẳng mép chữ
   * trong ô. Đệm có ở mọi trạng thái (không bật/tắt theo `floated`) để chữ
   * không giật 4px lúc nhãn trượt lên.
   */
  protected readonly labelLeft = computed(
    () => (this.floated() ? this.floatX() : this.restX()) - LABEL_PAD_X,
  );

  /**
   * Vị trí nổi = đệm ô, tính từ mép TRONG viền. Bordered có viền trái 1px nên
   * cộng 1 — thiếu thì chữ nhãn lệch trái 1px so với chữ trong ô (đo
   * 2026-09-29: 20/20 ô). Filled/Standard không có viền hai bên.
   */
  private readonly floatX = computed(
    () =>
      (this.floatStart() ?? FLOAT_LABEL_START[this.size()]) +
      (this.variant() === 'outlined' ? 1 : 0),
  );

  protected readonly labelTop = computed(() => {
    if (!this.floated()) return this.restY();
    return this.variant() === 'outlined' ? -10 : 0;
  });

  protected onAnimationStart(event: AnimationEvent): void {
    if (event.animationName === 'ol-field-autofill') this.autofilled.set(true);
  }

  protected onFocusOut(event: FocusEvent): void {
    // Focus chuyển giữa hai phần tử TRONG khung (ô → nút xoá) thì vẫn là focus.
    const next = event.relatedTarget as Node | null;
    if (next && this.host.nativeElement.contains(next)) return;
    this.focused.set(false);
  }

  /** Combobox là `div` — `<label for>` không focus được nó, tự làm. */
  protected focusControl(): void {
    const id = this.forId();
    const target = id ? document.getElementById(id) : null;
    if (target && target !== document.activeElement) target.focus();
  }

  /**
   * Nhãn nằm yên đặt đúng chỗ chữ sẽ hiện: mép trái = mép chữ của ô (tính cả
   * đệm trái), giữa theo chiều dọc = giữa DÒNG ĐẦU. Textarea: dòng đầu nằm
   * sau đệm trên, không phải giữa khung.
   */
  private measure(): void {
    if (!this.enabled()) return;
    const root = this.host.nativeElement;
    const text = root.querySelector<HTMLElement>(
      '[data-ol-field-text], input:not([type=hidden]):not([type=file]), textarea',
    );
    if (!text) return;
    const frame = root.getBoundingClientRect();
    const r = text.getBoundingClientRect();
    if (!r.width && !r.height) return;
    const cs = getComputedStyle(text);
    const padLeft = parseFloat(cs.paddingLeft) || 0;
    const x = r.left - frame.left + padLeft;
    const lineMid =
      text.tagName === 'TEXTAREA'
        ? r.top -
          frame.top +
          (parseFloat(cs.paddingTop) || 0) +
          (parseFloat(cs.lineHeight) || 20) / 2
        : r.top - frame.top + r.height / 2;
    const y = lineMid - 10; // nhãn cao 20px
    if (Math.abs(x - this.restX()) > 0.5) this.restX.set(Math.round(x));
    if (Math.abs(y - this.restY()) > 0.5) this.restY.set(Math.round(y));
    // Bật chuyển động ở khung hình SAU — để vị trí đo được áp ngay, không trượt.
    if (!this.ready()) requestAnimationFrame(() => this.ready.set(true));
  }
}

/**
 * Nền kiểu `filled` theo trạng thái — Figma With background: lỗi nền hồng,
 * thành công nền xanh. Chuỗi viết nguyên văn để Tailwind sinh CSS.
 */
const FILL_BG: Record<FieldState, { shell: string; box: string }> = {
  default: {
    shell: 'bg-neutral-secondary-medium',
    box: '[&_.ol-field-box]:bg-neutral-secondary-medium!',
  },
  error: { shell: 'bg-danger-soft', box: '[&_.ol-field-box]:bg-danger-soft!' },
  success: { shell: 'bg-success-soft', box: '[&_.ol-field-box]:bg-success-soft!' },
};
