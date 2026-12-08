import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OlAspectRatio } from '@edmicro/olkit/aspect-ratio';
import { OlCard } from '@edmicro/olkit/card';
import { OlIcon } from '@edmicro/olkit-icons';
import type { CourseItem } from '../../../../../shared/models/course.types';
import { subjectIconName } from '../../../../../shared/utils/subject-key';

/**
 * Một thẻ khoá học của màn Bài giảng: ảnh bìa 16:9 + tên khoá.
 *
 * ## Ảnh luôn chiếm đúng 16:9, kể cả khi hỏng
 *
 * Ảnh bìa do người soạn khoá học tải lên nên tỉ lệ không đoán trước được. Thả
 * `<img>` trần vào thẻ thì mỗi thẻ cao một kiểu và cả hàng so le. `ol-aspect-ratio`
 * giữ khung cố định, `object-cover` cắt phần thừa.
 *
 * Ô dự phòng (nền chuyển màu + icon môn) dùng CHUNG khung đó, nên thẻ thiếu
 * ảnh cao đúng bằng thẻ có ảnh — không có cú nhảy bố cục khi ảnh tải xong hay
 * tải hỏng.
 *
 * ## Hai lối rơi về ô dự phòng
 *
 * `thumbnailUrl` rỗng là một lối (khoá mới chưa có ảnh); ảnh 404 là lối thứ
 * hai và chỉ biết được lúc chạy, nên phải bắt `(error)`. Thiếu nhánh thứ hai
 * thì người học thấy biểu tượng ảnh vỡ của trình duyệt.
 *
 * ## Tên khoá giữ đúng hai dòng
 *
 * `line-clamp-2` + `min-h` để các thẻ cùng hàng cao bằng nhau dù tên dài ngắn
 * khác nhau. Tên đầy đủ nằm trong `title` để rê chuột đọc được.
 */
@Component({
  selector: 'app-course-card',
  standalone: true,
  imports: [RouterLink, OlAspectRatio, OlCard, OlIcon],
  templateUrl: './course-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CourseCard {
  readonly course = input.required<CourseItem>();

  /** Ảnh đã báo lỗi tải — một chiều, không tự thử lại. */
  private readonly imageFailed = signal<boolean>(false);

  /** Đường dẫn ảnh dùng được, `null` thì vẽ ô dự phòng. */
  protected readonly thumbnail = computed(() =>
    this.imageFailed() ? null : (this.course().thumbnailUrl ?? null),
  );

  protected readonly subjectIcon = computed(() => subjectIconName(this.course().subjectId));

  /**
   * Đích của thẻ — MỘT đường dẫn dùng chung cho mọi môn, không mang mã khoá
   * (quyết 2026-12-08, người dùng: màn chi tiết chỉ cần một khoá mẫu).
   *
   * Hằng chứ không `computed`: không còn gì phụ thuộc `course()` nữa.
   */
  protected readonly link = ['/onluyenv4/self-study/lessons', 'course-detail'];

  protected onImageError(): void {
    this.imageFailed.set(true);
  }
}
