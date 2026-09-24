import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { OlIcon } from '@edmicro/olkit';

/** Một ngày trong chuỗi bảy ngày gần nhất. */
export interface StreakDay {
  /** Nhãn hiện dưới ô: "T3".."CN", riêng hôm nay là "Nay". */
  label: string;
  /** Hôm đó có học không. */
  done: boolean;
  /** Đúng một ngày trong bảy ngày là hôm nay. */
  today: boolean;
}

/**
 * Thanh chuỗi ngày học — "Chuỗi N ngày" + bảy ô tròn.
 *
 * Figma node `286:28392`. Số đo: khung bo tròn hoàn toàn, viền 1px, đệm
 * 15px/11px; icon lửa 36px; bảy ô tròn 20px cách nhau 15px.
 *
 * ## Vì sao nhận `days` thay vì tự tính từ ngày tháng
 *
 * Bảy ô là dữ liệu máy chủ trả về, không suy được từ đồng hồ máy khách: học
 * sinh đổi múi giờ hoặc chỉnh giờ máy thì chuỗi phải giữ nguyên. Component chỉ
 * vẽ thứ được trao.
 *
 * ## LỆCH FIGMA CÓ CHỦ Ý (2026-09-23)
 *
 * Ô đã học dùng `bg-brand` của olkit (`#5168ac`), Figma vẽ `#155dfc`. Anh Vinh
 * chốt giữ một sắc xanh cho toàn ứng dụng nên các ô này xỉn hơn ảnh Figma.
 * CÒN NỢ: hỏi thiết kế hệ brand nào chuẩn. Đừng tự sửa thành `#155dfc`.
 */
@Component({
  selector: 'app-streak-bar',
  standalone: true,
  imports: [OlIcon],
  templateUrl: './streak-bar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StreakBarComponent {
  /** Bảy ngày gần nhất, cũ nhất trước. */
  readonly days = input<StreakDay[]>([]);

  /** Số ngày liên tiếp tính tới hôm nay. */
  readonly streakCount = input<number>(0);

  /**
   * Chuỗi còn sống hay đã đứt.
   *
   * Dùng để đổi câu nhắc: chuỗi đang chạy thì "Học ngay để giữ chuỗi", chuỗi
   * bằng 0 thì câu đó vô nghĩa — không có gì để giữ.
   */
  protected readonly hint = computed(() =>
    this.streakCount() > 0 ? 'Học ngay để giữ chuỗi' : 'Học hôm nay để bắt đầu chuỗi',
  );
}
