import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { solar_fire_bold_duotone } from '@edmicro/olkit-icons/solar';
import { mynaui_chevron_right } from '@edmicro/olkit-icons/mynaui';
import type { StreakDay } from '../../../../shared/models/layout.types';

/**
 * Ruột bảng thả xuống của nút chuỗi ngày học ở header.
 *
 * ## Vì sao tách khỏi `headerbar`
 *
 * Header đã dài 148 dòng với bốn vùng; nhét thêm bảy ô và vòng lặp vào đó thì
 * không ai đọc nổi. Tách ra cũng cho phép viết spec riêng cho phần hiển thị mà
 * không phải dựng cả khung ứng dụng.
 *
 * ## Vì sao ở `layouts/main-layout/headerbar/` chứ không trong `features/home/`
 *
 * Từ 2026-09-25 chuỗi ngày học thuộc KHUNG — nó hiện ở header nên mọi màn đều
 * thấy, không còn là mảnh riêng của trang chủ.
 *
 * ## LỆCH FIGMA CÓ CHỦ Ý
 *
 * Ô đã học dùng `bg-brand` (`#5168ac`) thay vì `#155dfc` của Figma — cùng lý
 * do với toàn bộ onluyenv4: giữ MỘT sắc xanh cho cả ứng dụng. CÒN NỢ: hỏi
 * thiết kế hệ brand nào chuẩn. Đừng tự sửa thành `#155dfc`.
 */
@Component({
  selector: 'app-streak-menu',
  standalone: true,
  imports: [OlIcon, RouterLink],
  templateUrl: './streak-menu.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ mynaui_chevron_right, solar_fire_bold_duotone })],
})
export class StreakMenu {
  readonly days = input<StreakDay[]>([]);
  readonly streakCount = input<number>(0);

  /**
   * Dòng nhắc dưới số ngày.
   *
   * Hai câu khác nhau chứ không một câu chung: chuỗi đang chạy thì người dùng
   * cần biết mình sắp MẤT gì, chuỗi bằng 0 thì cần biết bắt đầu thế nào. Cùng
   * một câu cho cả hai thì câu đó luôn sai một nửa.
   */
  protected readonly hint = computed(() =>
    this.streakCount() > 0 ? 'Học ngay để giữ chuỗi' : 'Học hôm nay để bắt đầu chuỗi',
  );
}
