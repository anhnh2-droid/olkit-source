import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { OlEmpty } from '@edmicro/olkit/empty';
import { PRACTICE_COURSES } from '../../../../core/data/practice-data';
import { ProfileStore } from '../../../../core/services/profile.store';
import type { PracticeCourse } from '../../../../shared/models/practice.types';
import { PracticeCard } from './practice-card/practice-card';
import { PracticeHero } from './practice-hero/practice-hero';
import { PracticeLockedModal } from './practice-locked-modal/practice-locked-modal';

/**
 * Tự luyện — `/onluyenv4/self-study/practice`. Danh sách gói tự luyện theo
 * môn: mỗi môn ĐÚNG MỘT gói, nên màn là một danh sách phẳng 12 thẻ.
 *
 * ## Cùng MOTIP với màn Bài giảng, khác THIẾT KẾ
 *
 * Yêu cầu người dùng 2026-12-16. Giữ nguyên bộ khung của nhóm Tự học — đầu
 * trang riêng + danh sách khoá, mỗi khoá có tiêu đề, ảnh bìa và một CTA — còn
 * phần nhìn thì đi hướng khác:
 *
 * - đầu trang NỀN SÁNG + ba ô số liệu, không phải khối chuyển màu tối với chip
 *   khối lớp (xem `PracticeHero`);
 * - thẻ NGANG, ảnh vuông bên trái, có thanh tiến độ và chữ nút đổi theo tiến
 *   độ, không phải thẻ dọc ảnh 16:9 với dãy sao (xem `PracticeCard`);
 * - lưới tối đa HAI cột, không phải ba.
 *
 * ## Không có tiêu đề nhóm theo môn
 *
 * Cùng lý do với màn Bài giảng: mỗi môn một gói thì mục nào cũng là "một dòng
 * tiêu đề + một thẻ", phần tiêu đề chiếm nhiều chỗ hơn phần nội dung nó giới
 * thiệu. Tên môn đã nằm trong tên gói ("Toán 12") nên bỏ tiêu đề nhóm không
 * mất thông tin nào.
 *
 * HỆ QUẢ: không có trạng thái nào sống trên đường dẫn, màn này không đọc
 * `ActivatedRoute`.
 *
 * ## Khối lớp lấy từ hồ sơ
 *
 * `ProfileStore` là nơi DUY NHẤT giữ lớp hiện tại (`classLabel`), chung với
 * trang Hồ sơ cá nhân và màn Bài giảng. Đổi lớp ở đó thì nhãn trên đầu màn
 * này đổi theo ngay, không phải đồng bộ tay.
 *
 * ## Hộp "chưa có gói" sống ở ĐÂY, không ở trong thẻ
 *
 * Cùng cách làm với màn Bài giảng. Môn người học chưa mua gói vẫn hiện thẻ
 * (nhạt màu, có ổ khoá — xem `PracticeCard`); bấm vào thì thẻ phát
 * `lockedClick` và màn này mở MỘT hộp `app-practice-locked-modal` dùng chung.
 *
 * Một hộp cho cả danh sách chứ không phải mỗi thẻ một hộp: 12 hộp nằm sẵn
 * trong cây DOM là 12 lớp phủ toàn màn và 12 bẫy tiêu điểm chờ bật, mà "mỗi
 * lúc chỉ một hộp mở" lại không ai gác — mỗi thẻ chỉ biết trạng thái của
 * chính nó.
 *
 * `lockedCourse` giữ GÓI vừa bấm chứ không chỉ một cờ `true/false`: hộp cần
 * tên môn để gọi đúng thứ người học vừa chạm vào.
 */
@Component({
  selector: 'app-practice',
  standalone: true,
  imports: [PracticeCard, PracticeHero, PracticeLockedModal, OlEmpty],
  templateUrl: './practice.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Practice {
  private readonly profile = inject(ProfileStore);
  private readonly router = inject(Router);

  /** Gói tự luyện, xếp theo thứ tự môn — dữ liệu mẫu tĩnh, chưa có API. */
  readonly courses = PRACTICE_COURSES;

  /** Khối lớp hiện tại, ví dụ "Lớp 12". */
  readonly gradeLabel = computed(() => this.profile.user().classLabel);

  /** Gói chưa có trong gói học tập mà người học vừa bấm; `null` là hộp đóng. */
  protected readonly lockedCourse = signal<PracticeCourse | null>(null);

  /**
   * Trạng thái mở của hộp, suy từ `lockedCourse`.
   *
   * KHÔNG nuôi thêm một signal boolean song song: hai nguồn sự thật cho cùng
   * một việc thì chỉ cần một lối đóng hộp quên cập nhật nguồn kia là hộp đóng
   * rồi mà vẫn "đang mở" — và lần bấm sau không mở lại được.
   */
  protected readonly lockedModalOpen = computed(() => this.lockedCourse() !== null);

  protected onLockedClick(course: PracticeCourse): void {
    this.lockedCourse.set(course);
  }

  /**
   * `ol-modal` đóng theo nhiều lối (nút Đóng, nút X, phím Esc, bấm ra ngoài)
   * và lối nào cũng đẩy `false` ngược lên qua hai chiều của `isOpen`. Gom hết
   * về một chỗ: hộp báo đóng thì xoá gói đang giữ.
   */
  protected onLockedModalOpenChange(open: boolean): void {
    if (!open) this.lockedCourse.set(null);
  }

  /**
   * Đóng hộp RỒI mới đi: để hộp mở lúc chuyển route thì nó biến mất cùng màn
   * cũ, nhưng `lockedCourse` vẫn giữ gói — quay lại bằng nút Back là thấy hộp
   * tự bật lên dù người học chưa bấm gì.
   *
   * Nơi đến là trang Hồ sơ: mục "Gói học tập" của người học nằm ở đó. Chỗ
   * đúng nghĩa hơn là màn bán gói `/onluyenv4/plus`, nhưng màn đó mới chỉ là
   * `PlaceholderPage` — gửi người học tới một trang trống thì tệ hơn là gửi
   * tới chỗ họ xem được mình đang có gói nào. Cùng đích với màn Bài giảng;
   * đổi lại khi màn Plus dựng xong.
   */
  protected onViewPackages(): void {
    this.lockedCourse.set(null);
    void this.router.navigate(['/onluyenv4/profile']);
  }
}
