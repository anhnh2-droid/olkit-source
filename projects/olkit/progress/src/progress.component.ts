import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Trục `Color` của Figma `ol-progress` (#1149:82279) là
 * `[Primary|Gray|Dark|Success|Danger|Warning]`, bind sẵn vào token nền:
 * Primary `bg-brand` · Gray `bg-gray` · Dark `bg-dark` · và ba token trạng thái.
 *
 * Code dùng `brand` thay cho `Primary` để cùng một thứ chỉ có một tên trong
 * thư viện — `ol-button` cũng gọi màu đó là `Color=Brand`. Chỗ lệch nằm ở
 * Figma (`ol-button`=Brand vs `ol-progress`=Primary), cùng loại với
 * `ol-button Size=l` và `ol-spinner Size=large`, đã gom vào danh sách chờ chốt.
 *
 * `purple` và `indigo` KHÔNG có trong Figma; giữ bậc primitive như đã làm với
 * `ol-button` màu `light`/`purple`.
 */
export type ProgressColor =
  'brand' | 'gray' | 'dark' | 'success' | 'danger' | 'warning' | 'purple' | 'indigo';

export type ProgressSize = 'sm' | 'base' | 'lg' | 'xl';

/** Trục `Type` của Figma: nhãn nằm trên, cùng hàng, hay dưới thanh. */
export type ProgressLabelPosition = 'top' | 'side' | 'bottom';

@Component({
  selector: 'ol-progress',
  standalone: true,
  templateUrl: './progress.component.html',
  host: {
    // Thẻ tuỳ biến mặc định `display: inline` và bề rộng chạy theo NỘI DUNG.
    // Đo 2026-09-17 trên playground `/progress`: host rộng **140px** trong khi
    // khung cha 831px, nên hàng nhãn `justify-between` cũng chỉ 140px và
    // "Tiến độ ôn tập" dính liền "65%" — trông như nhãn và phần trăm lệch nhau.
    // Thanh thì vẫn vẽ đúng 65% (đo 91/140), lỗi nằm ở BỀ RỘNG HOST.
    //
    // Cùng quy ước với họ form (`ol-range`, `ol-autocomplete`): host `block w-full`.
    class: 'block w-full',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlProgress {
  readonly progress = input<number>(0);
  readonly color = input<ProgressColor>('brand');
  readonly size = input<ProgressSize>('base');
  readonly labelPosition = input<ProgressLabelPosition>('top');

  /**
   * Chiều cao thanh theo size. Phải gom vào chuỗi thay vì [class.h-1.5]
   * trên template: Angular cắt phần sau dấu chấm nên [class.h-1.5] render
   * ra "h-1" (4px thay vì 6px) và [class.h-2.5] ra "h-2" (8px thay vì 10px).
   */
  readonly heightClass = computed(() => {
    switch (this.size()) {
      case 'sm':
        return 'h-1.5';
      case 'lg':
        return 'h-4';
      case 'xl':
        return 'h-6';
      default:
        return 'h-2.5';
    }
  });

  /**
   * Gom màu vào MỘT chuỗi thay vì nhiều `[class.bg-X]`: hai class nền cùng
   * lúc thì trình duyệt chọn theo thứ tự luật trong file CSS chứ không theo
   * thứ tự class, nên nhánh phải loại trừ nhau ngay từ chỗ sinh chuỗi.
   */
  readonly barColorClass = computed(() => {
    switch (this.color()) {
      case 'gray':
        return 'bg-gray-surface';
      case 'dark':
        return 'bg-dark';
      case 'success':
        return 'bg-success-surface';
      case 'danger':
        return 'bg-danger-surface';
      case 'warning':
        return 'bg-warning-surface';
      case 'purple':
        return 'bg-purple-600';
      case 'indigo':
        return 'bg-indigo-600';
      default:
        return 'bg-brand';
    }
  });

  readonly label = input<string>('');
  readonly showProgress = input<boolean>(false);

  readonly hasLabel = computed(() => !!this.label() || this.showProgress());
}
