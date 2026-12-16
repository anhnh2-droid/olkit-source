import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { OlEmpty } from '@edmicro/olkit/empty';
import { COURSE_ITEMS } from '../../../../core/data/courses-data';
import { ProfileStore } from '../../../../core/services/profile.store';
import type { CourseItem } from '../../../../shared/models/course.types';
import { CourseCard } from './course-card/course-card';
import { CourseLockedModal } from './course-locked-modal/course-locked-modal';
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
 *
 * ## Hộp "chưa có gói" sống ở ĐÂY, không ở trong thẻ
 *
 * Khoá người học chưa mua gói vẫn hiện thẻ (nhạt màu, có ổ khoá — xem
 * `CourseCard`); bấm vào thì thẻ phát `lockedClick` và màn này mở MỘT hộp
 * `app-course-locked-modal` dùng chung.
 *
 * Một hộp cho cả lưới chứ không phải mỗi thẻ một hộp: 12 hộp nằm sẵn trong
 * cây DOM là 12 lớp phủ toàn màn và 12 bẫy tiêu điểm chờ bật, mà "mỗi lúc chỉ
 * một hộp mở" lại không ai gác — mỗi thẻ chỉ biết trạng thái của chính nó.
 *
 * `lockedCourse` giữ KHOÁ vừa bấm chứ không chỉ một cờ `true/false`: hộp cần
 * tên khoá để gọi đúng môn người học vừa chạm vào.
 */
@Component({
  selector: 'app-lessons',
  standalone: true,
  imports: [CourseCard, CourseLockedModal, LessonsHero, OlEmpty],
  templateUrl: './lessons.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Lessons {
  private readonly profile = inject(ProfileStore);
  private readonly router = inject(Router);

  /** Khoá học, xếp theo thứ tự môn — dữ liệu mẫu tĩnh, chưa có API. */
  readonly courses = COURSE_ITEMS;

  /** Khối lớp hiện tại, ví dụ "Lớp 12". */
  readonly gradeLabel = computed(() => this.profile.user().classLabel);

  /** Khoá chưa có gói mà người học vừa bấm; `null` là hộp đang đóng. */
  protected readonly lockedCourse = signal<CourseItem | null>(null);

  /**
   * Trạng thái mở của hộp, suy từ `lockedCourse`.
   *
   * KHÔNG nuôi thêm một signal boolean song song: hai nguồn sự thật cho cùng
   * một việc thì chỉ cần một lối đóng hộp quên cập nhật nguồn kia là hộp đóng
   * rồi mà vẫn "đang mở" — và lần bấm sau không mở lại được.
   */
  protected readonly lockedModalOpen = computed(() => this.lockedCourse() !== null);

  protected onLockedClick(course: CourseItem): void {
    this.lockedCourse.set(course);
  }

  /**
   * `ol-modal` đóng theo nhiều lối (nút Đóng, nút X, phím Esc, bấm ra ngoài)
   * và lối nào cũng đẩy `false` ngược lên qua hai chiều của `isOpen`. Gom hết
   * về một chỗ: hộp báo đóng thì xoá khoá đang giữ.
   */
  protected onLockedModalOpenChange(open: boolean): void {
    if (!open) this.lockedCourse.set(null);
  }

  /**
   * Đóng hộp RỒI mới đi: để hộp mở lúc chuyển route thì nó biến mất cùng màn
   * cũ, nhưng `lockedCourse` vẫn giữ khoá — quay lại bằng nút Back là thấy hộp
   * tự bật lên dù người học chưa bấm gì.
   *
   * Nơi đến là trang Hồ sơ: mục "Gói học tập" của người học nằm ở đó. Chỗ
   * đúng nghĩa hơn là màn bán gói `/onluyenv4/plus`, nhưng màn đó mới chỉ là
   * `PlaceholderPage` — gửi người học tới một trang trống thì tệ hơn là gửi
   * tới chỗ họ xem được mình đang có gói nào. Đổi lại khi màn Plus dựng xong.
   */
  protected onViewPackages(): void {
    this.lockedCourse.set(null);
    void this.router.navigate(['/onluyenv4/profile']);
  }
}
