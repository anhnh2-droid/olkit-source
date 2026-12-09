import { ChangeDetectionStrategy, Component, computed, Input, signal } from '@angular/core';

export type OlIconStackSize = 'sm' | 'base' | 'lg';

/**
 * Chồng nhiều icon hoặc logo lên nhau, kèm số đếm "+N".
 *
 * Chưa có node Figma — dựng theo `ol-avatar-group`, component cùng cơ chế đã
 * có trong thư viện. Khác ở chỗ: avatar là ảnh người nên luôn tròn, còn icon
 * thường là biểu tượng dịch vụ hay môn học nên mặc định bo vừa (`rounded-lg`)
 * và có nền để icon một màu vẫn tách khỏi icon bên dưới.
 *
 * ## Vòng viền là thứ làm nên hiệu ứng chồng
 *
 * Mỗi ô có `ring-2 ring-buffer` — vòng viền màu nền trang, không phải viền
 * màu. Nhờ nó hai ô chồng nhau vẫn thấy rõ ranh giới. Bỏ vòng này thì các ô
 * dính thành một khối nhoè.
 *
 * `ring-buffer` chứ không `ring-white`: ở chế độ tối nền không phải trắng, và
 * viền trắng trên nền đen là đường kẻ sáng chói quanh mỗi icon.
 *
 * ## Thứ tự chồng
 *
 * Mặc định ô ĐẦU nằm trên — giống xếp bài. `reverse` lật lại cho ô cuối nằm
 * trên, dùng khi ô cuối là thứ cần nhấn (icon "thêm", trạng thái mới nhất).
 *
 * Làm bằng `flex-row-reverse` cộng đảo thứ tự dữ liệu chứ không bằng
 * `z-index`: `z-index` cần stacking context và sẽ hỏng khi nơi gọi đặt
 * component vào một phần tử có `transform` hay `opacity`.
 */
@Component({
  selector: 'ol-icon-stack',
  standalone: true,
  template: `
    <div [class]="rootClasses()">
      <ng-content />

      @if (_counter()) {
        <!-- Xem chú thích counterClasses() về lựa chọn màu chữ. -->
        <span [class]="counterClasses()" [attr.aria-label]="_counterAriaLabel()">
          {{ _counter() }}
        </span>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-block' },
})
export class OlIconStack {
  @Input()
  set size(value: OlIconStackSize) {
    this._size.set(value);
  }
  get size(): OlIconStackSize {
    return this._size();
  }
  readonly _size = signal<OlIconStackSize>('base');

  /** Số đếm "+N" ở cuối. `null` thì không vẽ. */
  @Input()
  set counter(value: string | number | null) {
    this._counter.set(value);
  }
  get counter(): string | number | null {
    return this._counter();
  }
  readonly _counter = signal<string | number | null>(null);

  @Input()
  set counterAriaLabel(value: string) {
    this._counterAriaLabel.set(value);
  }
  get counterAriaLabel(): string {
    return this._counterAriaLabel();
  }
  readonly _counterAriaLabel = signal<string>('mục khác');

  /** Lật thứ tự chồng: ô CUỐI nằm trên thay vì ô đầu. */
  @Input()
  set reverse(value: boolean) {
    this._reverse.set(value);
  }
  get reverse(): boolean {
    return this._reverse();
  }
  readonly _reverse = signal<boolean>(false);

  /**
   * Bo góc của từng ô. `full` cho logo tròn, `lg` cho biểu tượng vuông.
   *
   * Áp lên CON qua biến thể `*:` của Tailwind, nên nơi gọi chỉ việc đặt
   * `<ol-icon>` hay `<img>` vào là xong.
   */
  @Input()
  set rounded(value: 'lg' | 'full') {
    this._rounded.set(value);
  }
  get rounded(): 'lg' | 'full' {
    return this._rounded();
  }
  readonly _rounded = signal<'lg' | 'full'>('lg');

  protected readonly rootClasses = computed(() => {
    const gap = { sm: '-space-x-1.5', base: '-space-x-2', lg: '-space-x-2.5' }[
      this._size() as OlIconStackSize
    ];
    const box = { sm: '*:size-6', base: '*:size-8', lg: '*:size-10' }[
      this._size() as OlIconStackSize
    ];
    const radius = this._rounded() === 'full' ? '*:rounded-full' : '*:rounded-lg';
    const dir = this._reverse() ? 'flex-row-reverse space-x-reverse' : '';

    return [
      'flex items-center',
      gap,
      dir,
      // Vòng viền màu nền trang tạo ranh giới giữa hai ô chồng nhau.
      `${box} ${radius} *:shrink-0 *:ring-2 *:ring-buffer *:bg-neutral-secondary`,
      '*:flex *:items-center *:justify-center *:text-body-subtle',
    ].join(' ');
  });

  /**
   * Ô đếm "+N".
   *
   * `text-heading` chứ KHÔNG `text-body`: tổ hợp `bg-neutral-quaternary` +
   * `text-body` đo được 6.10 ở chế độ sáng nhưng chỉ 3.96 ở chế độ tối — dưới
   * ngưỡng WCAG 4.5. Đây là kết luận đã đo ở `ol-avatar-group` (BUG-016 mục 5),
   * theo tiền lệ sẵn có chứ không đoán lại.
   *
   * Chú thích để Ở ĐÂY chứ không trong template: template là một chuỗi
   * template literal, nên dấu backtick trong chú thích HTML đóng chuỗi sớm và
   * TS báo lỗi ở dòng chẳng liên quan (đã mắc khi viết file này).
   */
  protected readonly counterClasses = computed(() => {
    const font = { sm: 'text-2xs', base: 'text-xs', lg: 'text-sm' }[
      this._size() as OlIconStackSize
    ];
    return `font-medium bg-neutral-quaternary text-heading select-none ${font}`;
  });
}
