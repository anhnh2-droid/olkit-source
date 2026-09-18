import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlIcon } from '../../icon/icon.component';
import { OlProgress } from '../../progress/progress.component';

/**
 * Trạng thái màu của chữ gợi ý — theo cách `ol-input` đang dùng
 * (`text-body` mặc định, `text-fg-danger` khi lỗi, `text-fg-success` khi đạt).
 */
export type HelperState = 'default' | 'error' | 'success';

/** Trục cỡ chữ — `sm` là 12px của biểu mẫu, `base` là 14px của nhãn lựa chọn. */
export type HelperSize = 'sm' | 'base';

/**
 * Một dòng điều kiện trong variant `strength` (Figma: "Ít nhất 10 ký tự").
 * `met` quyết định icon và màu chữ.
 */
export interface HelperRule {
  text: string;
  met: boolean;
}

/** Một mục trong variant `features` (Figma: "1.456+ đánh giá"). */
export interface HelperFeature {
  icon: string;
  text: string;
  /** Mục đầu Figma tô `text-heading`, các mục sau `text-body`. */
  strong?: boolean;
}

/**
 * Chữ gợi ý dưới ô nhập — khớp Figma `ol-helper` (#1149:94741), trục
 * `Type=[Default | Left & Right text | Progress bar | Tags | features]`.
 *
 * Năm variant Figma là năm bố cục khác hẳn nhau chứ không phải năm biến thể của
 * một khối, nên `type` chọn bố cục, còn dữ liệu đi theo input riêng của từng
 * kiểu. Hai kiểu cuối Figma dựng bằng `ol-badge` và `ol-avatar`; ở đây chiếu
 * nội dung qua slot để nơi gọi tự đặt badge, tránh nhân bản API của badge.
 *
 * Đo từ Figma: chữ gợi ý 12px Regular `colors/text/text-body`; chữ hành động
 * bên phải 12px Medium `colors/text/text-fg-brand` kèm icon 12px; thanh tiến
 * trình cao 6px (`ol-progress size="sm"`); tiêu đề danh sách 14px Medium
 * `text-heading`, mỗi dòng điều kiện 14px Regular, icon 14px, cách nhau 6px.
 *
 * Figma có component set thứ hai `ol-helper-choice` (#1149:55133) dùng cạnh
 * checkbox/radio/toggle: đúng một variant, chữ trơn, cùng token `text-body`,
 * khác mỗi cỡ chữ (14px thay vì 12px). Phủ bằng trục `size` chứ không dựng
 * component riêng.
 *
 * Icon: Figma dùng `close` cho điều kiện chưa đạt, nhưng registry KHÔNG có tên
 * đó (cả ba bộ đều 0, aliasMap cũng không) — dùng `close-circle` thay.
 */
export type OlHelperType = 'default' | 'action' | 'strength' | 'tags' | 'features';

@Component({
  selector: 'ol-helper',
  standalone: true,
  imports: [OlIcon, OlProgress],
  templateUrl: './helper.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlHelper {
  readonly type = input<OlHelperType>('default');

  /** Chữ gợi ý chính — dùng ở `default`, `action`. */
  readonly text = input<string>('');
  readonly state = input<HelperState>('default');

  /**
   * Cỡ chữ. Hai component set Figma lệch nhau thật: `ol-helper` (#1149:94741)
   * dùng ở biểu mẫu là 12px, còn `ol-helper-choice` (#1149:55133) dùng cạnh
   * checkbox/radio/toggle là 14px — cùng token `text-body`, chỉ khác cỡ. Một
   * trục `size` phủ được cả hai, khỏi dựng component thứ hai.
   */
  readonly size = input<HelperSize>('sm');

  /** Id để ô nhập trỏ tới bằng `aria-describedby`. */
  readonly helperId = input<string>('');

  /** Chữ và icon của hành động bên phải — variant `action`. */
  readonly actionText = input<string>('');
  readonly actionIcon = input<string>('refresh');

  /** Variant `strength`: phần trăm và danh sách điều kiện. */
  readonly progress = input<number>(0);
  readonly heading = input<string>('');
  readonly rules = input<HelperRule[]>([]);

  /** Variant `features`. */
  readonly features = input<HelperFeature[]>([]);

  readonly action = output<MouseEvent>();

  /** 12px cho biểu mẫu, 14px cho nhãn lựa chọn. */
  readonly textSizeClass = computed(() => (this.size() === 'base' ? 'text-sm' : 'text-xs'));

  /** Màu chữ theo trạng thái — cùng bảng với `ol-input`. */
  readonly textClass = computed(() => {
    switch (this.state()) {
      case 'error':
        return 'text-fg-danger';
      case 'success':
        return 'text-fg-success';
      default:
        return 'text-body';
    }
  });

  /** Thanh tiến trình đổi màu theo số điều kiện đã đạt. */
  readonly progressColor = computed(() => {
    const p = this.progress();
    if (p >= 100) return 'success';
    if (p >= 50) return 'warning';
    return 'danger';
  });

  onAction(event: MouseEvent): void {
    this.action.emit(event);
  }
}
