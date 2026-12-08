import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { OlEmpty } from '@edmicro/olkit/empty';
import { COURSE_ITEMS } from '../../../../core/data/courses-data';
import { ProfileStore } from '../../../../core/services/profile.store';
import { CourseCard } from './course-card/course-card';
import { LessonsHero } from './lessons-hero/lessons-hero';

/**
 * Bài giảng — `/onluyenv4/self-study/lessons`. Danh sách khoá học theo môn:
 * mỗi môn ĐÚNG MỘT khoá (quyết 2026-12-01), nên màn là một lưới phẳng 12 thẻ.
 *
 * ## Không có tiêu đề nhóm theo môn
 *
 * Bản đầu gom thẻ thành 12 mục, mỗi mục một tiêu đề môn. Khi mỗi môn chỉ còn
 * một khoá thì mục nào cũng là "một dòng tiêu đề + một thẻ": phần tiêu đề
 * chiếm nhiều chỗ hơn phần nội dung nó giới thiệu, và lưới 4 cột tụt xuống
 * còn 1 thẻ mỗi hàng. Tên môn đã nằm trong tên khoá ("Toán 12") nên bỏ tiêu
 * đề nhóm không mất thông tin nào.
 *
 * HỆ QUẢ: không có trạng thái nào sống trên đường dẫn, màn này không đọc
 * `ActivatedRoute`.
 *
 * ## Đầu trang riêng, không dùng `app-page-header`
 *
 * Xem `app-lessons-hero` — đầu trang dùng chung còn hai màn báo cáo của giáo
 * viên đang xài, không làm nổi bật riêng cho màn này được.
 *
 * ## Khối lớp lấy từ hồ sơ
 *
 * `ProfileStore` là nơi DUY NHẤT giữ lớp hiện tại (`classLabel`), chung với
 * trang Hồ sơ cá nhân. Đổi lớp ở đó thì nhãn trên đầu màn này đổi theo ngay,
 * không phải đồng bộ tay.
 */
@Component({
  selector: 'app-lessons',
  standalone: true,
  imports: [CourseCard, LessonsHero, OlEmpty],
  templateUrl: './lessons.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Lessons {
  private readonly profile = inject(ProfileStore);

  /** Khoá học, xếp theo thứ tự môn — dữ liệu mẫu tĩnh, chưa có API. */
  readonly courses = COURSE_ITEMS;

  /** Khối lớp hiện tại, ví dụ "Lớp 12". */
  readonly gradeLabel = computed(() => this.profile.user().classLabel);
}
