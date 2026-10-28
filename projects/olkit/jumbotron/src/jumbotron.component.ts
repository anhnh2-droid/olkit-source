import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type JumbotronVariant = 'brand' | 'dark' | 'gradient' | 'light';

@Component({
  selector: 'ol-jumbotron',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './jumbotron.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlJumbotron {
  /**
   * Bậc thẻ tiêu đề (h1–h6). Mặc định 1 — giữ nguyên bậc đang chạy.
   *
   * Khoá cứng một bậc thì nơi gọi không sửa được: đặt component này sau
   * `<h2>` của trang là nhảy bậc, và nhiều instance trên một trang sinh ra
   * nhiều thẻ cùng bậc.
   */
  readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6>(1);
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly badgeText = input<string>('');
  readonly variant = input<JumbotronVariant>('gradient');

  /**
   * Class cho badge — đổi theo `variant` vì NỀN đổi theo `variant`.
   *
   * Bản cũ khoá cứng `bg-white/10 … text-fg-yellow` cho mọi biến thể. Hợp lý
   * trên nền tối, nhưng `variant="light"` có nền gần trắng nên chữ vàng chỉ
   * đạt **1.58:1** — dưới xa ngưỡng WCAG 4.5 (BUG-013 mục 3b). Đo cả 5 badge
   * trên `/jumbotron`:
   *
   * | nền                    | tỷ lệ    |
   * |------------------------|----------|
   * | `light` rgb(249,250,251) | **1.58** |
   * | `brand` rgb(43,65,130)   | **4.45** (thiếu 0.05) |
   * | `dark` rgb(16,24,40)     | 8.18 ✅  |
   *
   * `brand` cũng trượt (4.45, thiếu 0.05) — sát ngưỡng vẫn là trượt. Sửa bằng
   * cách làm nền badge TỐI hơn (`bg-white/5` thay `bg-white/10`) để giữ sắc
   * vàng, thay vì đổi màu chữ: đo `bg-white/5` ra **5.15**.
   *
   * Đã thử `text-fg-yellow-strong`, `text-yellow-200`, `text-yellow-100` —
   * cả ba là **class chết**, `getComputedStyle` trả về đen. `text-white` đạt
   * 7.3 nhưng mất sắc vàng của badge.
   *
   * Nền badge cũng phải đổi ở `light`: `bg-white/10` trên nền sáng gần như
   * vô hình.
   */
  readonly badgeClasses = computed(() => {
    const shared =
      'inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border backdrop-blur-md';
    return this.variant() === 'light'
      ? `${shared} bg-warning-soft border-warning-subtle text-fg-warning`
      : `${shared} bg-white/5 border-white/20 text-fg-yellow`;
  });
}
