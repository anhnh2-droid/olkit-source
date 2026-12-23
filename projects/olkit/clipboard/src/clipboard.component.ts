import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { OlTooltipDirective } from '@edmicro/olkit/tooltip';

/** `idle` chờ bấm · `copied` vừa chép xong · `failed` trình duyệt từ chối. */
export type OlClipboardState = 'idle' | 'copied' | 'failed';

@Component({
  selector: 'ol-clipboard',
  standalone: true,
  imports: [OlTooltipDirective],
  templateUrl: './clipboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex min-w-0 max-w-full align-middle' },
})
export class OlClipboard {
  readonly targetValue = input<string>('');
  /**
   * Giá trị hiện cạnh biểu tượng. Có thì cả khối (chữ + biểu tượng) là một nút:
   * rê vào nền ôm trọn cả hai, bấm chỗ nào cũng chép. Bỏ trống = nút chỉ-icon.
   */
  readonly text = input<string>('');

  protected readonly state = signal<OlClipboardState>('idle');
  readonly copied = computed(() => this.state() === 'copied');
  private timer?: ReturnType<typeof setTimeout>;

  /** Bao lâu thì nút quay lại biểu tượng sao chép, tính bằng mili giây. */
  readonly resetAfter = input<number>(2000);

  /**
   * Tên đọc được cho nút. Nhánh "chưa sao chép" chỉ có SVG mang
   * `aria-hidden="true"` nên nút HOÀN TOÀN CÂM với trình đọc màn hình — và đó
   * là trạng thái người dùng thấy đầu tiên (BUG-013 mục 1b).
   */
  readonly ariaLabel = input<string>('Sao chép');

  /** Chuỗi báo đã sao chép. Bản cũ khoá cứng tiếng Anh `Copied!`. */
  readonly copiedText = input<string>('Đã sao chép');

  /** Chuỗi báo khi trình duyệt không cho ghi vào bộ nhớ tạm. */
  readonly failedText = input<string>('Không sao chép được');

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected readonly status = computed(() => {
    const state = this.state();
    if (state === 'copied') return this.copiedText();
    return state === 'failed' ? this.failedText() : this.ariaLabel();
  });

  protected readonly buttonClass = computed(() => {
    const tone = {
      // Đậm hơn nền dòng đang rê của bảng một bậc, trùng màu thì không thấy nền.
      idle: 'hover:bg-neutral-quaternary/60 hover:text-heading active:bg-neutral-quaternary',
      copied: 'bg-success-soft text-fg-success-strong',
      failed: 'bg-danger-soft text-fg-danger-strong',
    }[this.state()];
    return [
      'inline-flex cursor-pointer items-center rounded-md text-start align-middle',
      'transition-[background-color,color,scale] duration-200 ease-out active:scale-[0.97]',
      'motion-reduce:transition-none motion-reduce:active:scale-100',
      'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand',
      this.text()
        ? // Lề âm bằng đệm: chữ vẫn thẳng hàng với dòng trên, chỉ nền lấn ra ngoài.
          '-mx-1.5 min-h-6 min-w-0 max-w-[calc(100%+0.75rem)] gap-1.5 px-1.5 pointer-coarse:min-h-11'
        : 'size-7 shrink-0 justify-center pointer-coarse:size-11',
      this.text() || this.state() !== 'idle' ? '' : 'text-body-subtle',
      tone,
    ].join(' ');
  });

  protected iconClass(shownIn: OlClipboardState): string {
    const shown = this.state() === shownIn;
    return `origin-center [transform-box:fill-box] transition-[opacity,scale] duration-200 ease-out motion-reduce:transition-none ${
      shown ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
    }`;
  }

  copy(): void {
    // Trước đây thân hàm rỗng: bấm nút không sao chép gì và nhánh "Copied!"
    // trong template không bao giờ hiện, vì `copied` không ai đặt.
    const text = this.targetValue();
    if (!text) return;

    // `navigator.clipboard` vắng mặt ngoài HTTPS/localhost: báo hỏng, im lặng
    // thì người dùng tưởng đã chép rồi dán nhầm nội dung cũ.
    const writing =
      navigator.clipboard?.writeText(text) ?? Promise.reject(new Error('no clipboard'));
    writing.then(
      () => this.show('copied'),
      () => this.show('failed'),
    );
  }

  private show(state: OlClipboardState): void {
    this.state.set(state);
    // Bấm liên tiếp: đếm lại từ đầu, không để hẹn cũ tắt sớm.
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.state.set('idle'), this.resetAfter());
  }
}
