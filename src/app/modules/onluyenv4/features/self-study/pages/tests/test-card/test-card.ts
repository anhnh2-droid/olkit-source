import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlCard } from '@edmicro/olkit/card';
import { OlIcon } from '@edmicro/olkit-icons';
import type { TestItem } from '../../../../../shared/models/test.types';
import { testStatusView } from '../../../../../shared/utils/test-status';

/**
 * Màu nhãn thời lượng theo THỜI LƯỢNG — mỗi thời lượng một màu, dùng token
 * nền ngữ nghĩa (đổi theo theme và chế độ tối):
 * 45′ success · 60′ orange · 90′ purple · 120′ pink; ngoài 4 giá trị → dark.
 * `ol-badge` không làm được vì chỉ có 6 màu ngữ nghĩa, nên nhãn là span
 * riêng. Trước 2026-12-08 dùng bậc số 500 (emerald/orange/purple/pink/gray),
 * guard `check:tokens:docs` bắt; token không cùng bậc (success = emerald-700,
 * orange = orange-400, pink = pink-600) nên 45′ đậm hơn, 60′ nhạt hơn bản cũ.
 *
 * Kích thước đúng file SVG user gửi (nhãn "120'"): cao 21px, đệm 6px,
 * gap 6px, icon 14px (`ol-icon` xs), chữ 14px — tổng dài 58px.
 */
const DURATION_BADGE_CLASS: Readonly<Record<number, string>> = {
  45: 'bg-success',
  60: 'bg-orange',
  90: 'bg-purple',
  120: 'bg-pink',
};

/**
 * Một thẻ đề — Figma `458:38949`.
 *
 * Tiêu đề giữ đúng BA dòng (`line-clamp-3` + `min-h`): thẻ cùng hàng cao bằng
 * nhau và nút thẳng hàng, dù tên đề dài ngắn khác nhau.
 *
 * ## Đề ĐÃ LÀM có hai nút, chia 1/3 — 2/3
 *
 * Quyết 2026-12-15 (người dùng): thẻ ở trạng thái "Xem kết quả" mang thêm nút
 * "Làm lại" bên trái, rộng 1/3 hàng; "Xem kết quả" giữ 2/3 bên phải. Hai
 * trạng thái còn lại ("Làm ngay", "Tiếp tục") vẫn một nút chiếm trọn bề ngang
 * — chúng chỉ có MỘT việc làm tiếp.
 *
 * Thẻ KHÔNG tự làm lại mà phát `retry`: làm lại XOÁ kết quả lần trước
 * (`TestSessionStore.start()` dựng phiên mới khi đề không ở trạng thái "Đang
 * làm"), nên phải hỏi lại rồi mới đi — mà hộp xác nhận là việc của màn, không
 * phải của 20 cái thẻ trong lưới. Xem `Tests`.
 */
@Component({
  selector: 'app-test-card',
  standalone: true,
  imports: [OlCard, OlButton, OlIcon],
  templateUrl: './test-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestCard {
  readonly test = input.required<TestItem>();
  readonly open = output<TestItem>();

  /**
   * Người học muốn LÀM LẠI một đề đã làm.
   *
   * Tách khỏi `open` chứ không gộp làm một rồi để màn ngoài đoán theo trạng
   * thái: cùng một thẻ "Đã làm" giờ có hai nút, mà `open` vẫn phải nghĩa là
   * "xem kết quả". Gộp lại thì màn ngoài không phân biệt nổi người học vừa
   * bấm nút nào.
   */
  readonly retry = output<TestItem>();

  protected readonly view = computed(() => testStatusView(this.test().status));
  protected readonly durationClass = computed(
    () => DURATION_BADGE_CLASS[this.test().duration] ?? 'bg-dark',
  );
}
