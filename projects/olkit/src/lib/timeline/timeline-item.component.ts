import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ol-timeline-item',
  standalone: true,
  templateUrl: './timeline-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlTimelineItem {
  /**
   * Bậc thẻ tiêu đề (h1–h6). Mặc định 3 — giữ nguyên bậc đang chạy.
   *
   * Khoá cứng một bậc thì nơi gọi không sửa được: đặt component này sau
   * `<h2>` của trang là nhảy bậc, và nhiều instance trên một trang sinh ra
   * nhiều thẻ cùng bậc.
   */
  readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6>(3);
  readonly date = input<string>('');
  readonly title = input<string>('');

  // Logic to be implemented
}
