import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * 20 hoạ tiết của Figma component "Pattern" (#1240:55097). Thứ tự theo Figma.
 * Dùng mảng này cho bộ chọn / trang trưng bày.
 */
export const OL_PATTERN_TYPES = [
  'lines',
  'rounded-lines',
  'creative',
  'diamond-right',
  'diamond-left',
  'vertical-lines',
  'oblique-lines',
  'dots',
  'lines-modern',
  'squares',
  'modern',
  'comb',
  'tech',
  'tech-square',
  'tech-squares',
  'technology',
  'comb-linear',
  'big-comb',
  'lines-oblique',
  'technology-top',
] as const;

export type PatternType = (typeof OL_PATTERN_TYPES)[number];

/**
 * Cách phủ hình lên khung:
 *   cover    phủ kín, cắt phần thừa (mặc định — nền trang, banner)
 *   contain  hiện trọn hình, có thể chừa lề
 *   repeat   lặp hình gốc theo kích thước thật (~1512×776)
 */
export type PatternFit = 'cover' | 'contain' | 'repeat';

/** Class của từng cách phủ — `cover` là mặc định của `.ol-pattern`. */
const FIT_CLASS: Record<PatternFit, string> = {
  cover: '',
  contain: 'ol-pattern--fit-contain',
  repeat: 'ol-pattern--fit-repeat',
};

/** `absolute` phủ khối cha (cha cần `relative`); `fixed` phủ cả màn, đứng yên khi cuộn. */
export type PatternPosition = 'absolute' | 'fixed';

/**
 * Hoạ tiết nền — lớp trang trí phủ khối cha (banner, thẻ, nền trang).
 *
 * Màu = `currentColor`: đặt `class="text-white"` trên nền tối,
 * `class="text-fg-brand"` trên nền sáng. Độ đậm qua `opacity`.
 *
 * CẦN import `@edmicro/olkit/styles/patterns.css` (file riêng — 20 SVG chỉ tải
 * kiểu đang dùng). Thiếu file đó thì hoạ tiết không hiện.
 *
 * ```html
 * <div class="relative overflow-hidden rounded-lg bg-brand">
 *   <ol-pattern type="tech" class="text-white" [opacity]="0.2" />
 *   …nội dung…
 * </div>
 * ```
 */
@Component({
  selector: 'ol-pattern',
  standalone: true,
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[class]': 'hostClasses()',
    '[style.opacity]': 'opacity()',
  },
})
export class OlPattern {
  readonly type = input<PatternType>('lines');
  readonly fit = input<PatternFit>('cover');
  readonly position = input<PatternPosition>('absolute');
  /** Độ đậm 0–1. Trên nền sáng thường 0,06–0,15; trên nền tối 0,15–0,4. */
  readonly opacity = input<number>(1);

  readonly hostClasses = computed(() => {
    const position = this.position() === 'fixed' ? 'fixed' : 'absolute';
    const fit = FIT_CLASS[this.fit()] ?? '';
    return `ol-pattern ol-pattern--${this.type()} ${fit} pointer-events-none inset-0 block ${position}`;
  });
}
