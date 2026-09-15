import { ChangeDetectionStrategy, Component, input } from '@angular/core';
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
}
