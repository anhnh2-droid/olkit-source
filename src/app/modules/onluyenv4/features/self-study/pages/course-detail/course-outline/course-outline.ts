import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { OlIcon } from '@edmicro/olkit-icons';

import { OlProgress } from '@edmicro/olkit/progress';
import type {
  CourseChapter,
  CourseDetail,
  CourseLesson,
} from '../../../../../shared/models/course-detail.types';
import { COURSE_LESSON_KIND_META } from '../../../../../shared/models/course-lesson-kind';
import { coursePercent, flattenLessons } from '../../../../../shared/utils/course-outline';
import { subjectIconName } from '../../../../../shared/utils/subject-key';

/**
 * Mục lục khoá học — cột phải của màn học
 * (`features/self-study/pages/course-detail/`).
 * Tài liệu: `docs/pages/self-study-course-detail.md`.
 *
 * Cả mục lục là MỘT thẻ: đầu thẻ (bìa · tên khoá · tiến độ) rồi vùng danh
 * sách chương → bài → mục gập mở được.
 *
 * ## Khung thẻ nằm ở `host`, không ở `<nav>`
 *
 * Trang cha phải chặn chiều cao và tắt tràn của thẻ theo bố cục (xem
 * `course-detail.html`), mà nó chỉ với tới được thẻ host. Để khung ở `<nav>`
 * bên trong thì hai thứ đó rơi vào phần tử khác với phần tử mang bo góc và
 * viền, và viền sẽ cuộn mất cùng nội dung.
 *
 * Vì `host` đã khai `flex`, trang cha KHÔNG được đặt `block` lên thẻ này nữa:
 * hai lớp cùng nhóm `display` chọi nhau và thứ tự CSS quyết định, không phải
 * thứ tự viết.
 *
 * ## Đầu thẻ đứng yên khi cuộn, bằng HAI cơ chế khác nhau
 *
 * Mục lục dài 31 mục; cuộn tới chương 3 mà mất tên khoá và tiến độ thì hai
 * thứ người học liếc nhiều nhất lại là hai thứ biến mất sớm nhất.
 *
 *   hai cột  thẻ cao cố định, DANH SÁCH cuộn bên trong → đầu thẻ là anh em
 *            của vùng cuộn nên đứng yên sẵn, `sticky` không làm gì cả
 *   một cột  thẻ dài ra, CẢ TRANG cuộn → `sticky` ăn, mốc dính lấy từ biến
 *            CSS `--outline-top` do trang cha đặt
 *
 * Một khai báo `sticky` phục vụ cả hai, không cần biết mình đang ở bố cục nào
 * — mà component cũng không biết được: ngưỡng `@container` của nó đo bề ngang
 * cột, trong khi cột một-cột lại RỘNG hơn cột hai-cột.
 *
 * ## Tiến độ nằm TRONG đầu thẻ
 *
 * Để ngoài thì nó cuộn mất ngay sau chương đầu, mà "còn bao nhiêu mục nữa"
 * là thứ người học cần thấy trong lúc dò mục lục chứ không phải lúc mới mở màn.
 *
 * ## Vùng danh sách giấu thanh cuộn
 *
 * Thẻ hẹp (352px) mà thanh cuộn chiếm 8–15px thì nhãn thời lượng bên phải bị
 * đẩy sát chữ. Giấu thanh KHÔNG làm mất khả năng cuộn: bánh xe, kéo chạm,
 * Page Up/Down và phím mũi tên vẫn chạy, và mỗi hàng là một nút nên Tab cũng
 * tự cuộn tới. `!` là bắt buộc — `isolation.css` của olkit nằm ngoài layer
 * nên thắng class Tailwind thường (xem `board-scrollbar.ts`).
 *
 * ## Gập được chương, KHÔNG gập bài
 *
 * Chương là đơn vị người học nhảy qua cả cụm ("mình đang ôn chương 3"); bài
 * thì chỉ 3–10 mục, gập thêm một tầng nữa là mỗi lần tìm một mục phải mở hai
 * lần. Trạng thái gập giữ trong component (không lên URL): nó là cách NHÌN
 * mục lục, không phải nội dung đang học — mục đang học mới nằm trên URL.
 *
 * Bài (`<h4>`) vẫn KHÔNG bấm được: nó chỉ gom nhóm, dựng thành nút là hứa một
 * hành động không có thật.
 *
 * ## Dấu tích "đã học" nằm trên icon, không thay icon
 *
 * Người học cần biết CẢ hai thứ ở mỗi hàng: đây là dạng gì trong bảy dạng
 * (icon, tra `COURSE_LESSON_KIND_META`), và đã học chưa (dấu tích). Đổi icon
 * theo trạng thái thì mất một trong hai.
 *
 * ## Các mục cùng một bài nối với nhau bằng đường dọc
 *
 * Một chương mở ra có tới 11 mục của ba bài xếp liền mạch. Thụt lề các hàng
 * mục và kéo một đường dọc từ huy hiệu của tên bài xuống (chi tiết ở
 * `course-outline.html`) là thứ DUY NHẤT nói "những mục này cùng một bài" khi
 * tên bài đã cuộn khuất lên trên.
 */
@Component({
  selector: 'app-course-outline',
  standalone: true,
  imports: [OlIcon, OlProgress],
  templateUrl: './course-outline.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Khung thẻ — xem chú thích lớp. KHÔNG `overflow-hidden` ở đây: nó biến thẻ
  // thành vùng cuộn và `sticky` của đầu thẻ sẽ dính vào thẻ (không cuộn) thay
  // vì vào trang, tức là mất hẳn tác dụng ở bố cục một cột. Trang cha bật
  // `overflow-hidden` đúng lúc nó có chặn chiều cao.
  host: {
    class: 'flex flex-col rounded-lg border border-default bg-neutral-primary shadow-sm',
  },
})
export class CourseOutline {
  readonly detail = input.required<CourseDetail>();
  /** Mã mục đang học — hàng tương ứng được tô nền. */
  readonly activeLessonId = input<string>('');
  /** Bấm một mục học — trang cha đổi đường dẫn. */
  readonly selectLesson = output<string>();

  /**
   * Mã các chương ĐANG GẬP. Giữ chương gập (thay vì chương mở) để mặc định
   * "mở hết" không phải dựng sẵn một tập chứa mọi mã, và khoá đổi thì không
   * có chương nào vô tình gập theo.
   */
  private readonly collapsed = signal<ReadonlySet<string>>(new Set());

  private readonly lessons = computed(() => flattenLessons(this.detail()));

  protected readonly percent = computed(() => coursePercent(this.lessons()));
  protected readonly lessonCount = computed(() => this.lessons().length);
  protected readonly doneCount = computed(
    () => this.lessons().filter((ref) => ref.lesson.completed).length,
  );

  /**
   * Dòng số liệu của đầu thẻ: ĐÚNG MỘT con số, "12/31 mục đã học".
   *
   * Vế thứ hai đổi theo chặng ("· còn 19 mục nữa", "· bắt đầu thôi!", "· xong
   * cả khoá rồi!") đã gỡ 2026-12-08 (người dùng): nó suy ra được từ chính con
   * số bên trái, mà lại là phần dài nhất của dòng — ở cột 352px nó hay đẩy
   * dòng xuống hai hàng và làm đầu thẻ cao lên.
   *
   * Khoá rỗng vẫn phải có câu riêng: "0/0 mục đã học" đọc như một lỗi.
   */
  protected readonly progressLabel = computed(() => {
    const total = this.lessonCount();
    if (total === 0) return 'Khoá học chưa có bài giảng nào';
    return `${this.doneCount()}/${total} mục đã học`;
  });

  protected readonly subjectIcon = computed(() => subjectIconName(this.detail().subjectId));

  protected isOpen(chapter: CourseChapter): boolean {
    return !this.collapsed().has(chapter.id);
  }

  protected toggleChapter(chapter: CourseChapter): void {
    const next = new Set(this.collapsed());
    if (!next.delete(chapter.id)) next.add(chapter.id);
    this.collapsed.set(next);
  }

  /**
   * Chương này có chứa mục đang học không.
   *
   * Gập chương chứa mục đang học thì hàng đang tô nền biến mất — không có dấu
   * gì thì người học tưởng mình vừa tắt mất bài đang xem. Vòng tròn số chương
   * vì vậy đeo một CHẤM ở góc khi gập (kèm chữ "Đang học" dạng `sr-only`).
   *
   * Chấm chứ không phải viên thuốc chữ như bản trước (người dùng 2026-12-08):
   * viên thuốc là một dòng thật nên gập/mở chương làm hàng cao lên thấp xuống
   * ~22px, cả cột mục lục xô lệch. Chấm `absolute` thì không chiếm ô nào.
   */
  protected hasActiveLesson(chapter: CourseChapter): boolean {
    const active = this.activeLessonId();
    return chapter.units.some((unit) => unit.lessons.some((lesson) => lesson.id === active));
  }

  /** Mũi tên gập: quay 180° khi chương đang mở. */
  protected chevronClass(chapter: CourseChapter): string {
    return this.isOpen(chapter) ? 'rotate-180' : 'rotate-0';
  }

  /**
   * Icon loại mục — tra bảng bảy loại, KHÔNG viết `if` ở đây.
   *
   * Từ lúc gỡ chip loại mục ở mép phải hàng (người dùng 2026-12-02), icon là
   * dấu hiệu DUY NHẤT nói mục này là video, tự luyện, kiểm tra hay tài liệu.
   */
  protected lessonIcon(lesson: CourseLesson): string {
    return COURSE_LESSON_KIND_META[lesson.kind].icon;
  }

  /** Nhãn loại mục cho trình đọc màn hình — icon không tự đọc ra được. */
  protected lessonKindLabel(lesson: CourseLesson): string {
    return COURSE_LESSON_KIND_META[lesson.kind].label;
  }

  /**
   * Màu nền + màu chữ của một hàng. Gom cả hai trạng thái vào MỘT chuỗi thay
   * vì để `hover:bg-…` tĩnh trên thẻ: hàng đang học đã có nền xanh, thêm nền
   * hover xám lên trên thì rê chuột vào hàng đó nó nhạt đi như vừa bị bỏ chọn.
   */
  protected rowClass(lesson: CourseLesson): string {
    return lesson.id === this.activeLessonId()
      ? 'bg-brand-soft font-bold text-fg-brand-strong'
      : 'text-heading hover:bg-neutral-secondary';
  }

  /**
   * Nền của vòng tròn bọc icon — BA trạng thái, xếp theo thứ tự ưu tiên:
   *
   *   đang học   nền brand đặc, icon trắng  (mục đang mở thắng mọi thứ khác)
   *   đã học     nền xanh lá nhạt           (quét mắt một lượt là thấy mình
   *                                          học tới đâu, không phải dò dấu tích)
   *   chưa học   nền trung tính
   *
   * Màu KHÔNG phải tín hiệu duy nhất: mục đã học vẫn đeo dấu tích ở góc.
   */
  protected iconWrapClass(lesson: CourseLesson): string {
    if (lesson.id === this.activeLessonId()) return 'bg-brand text-white';
    // `success-medium` (emerald-100 sáng / emerald-900 tối) chứ KHÔNG
    // `success-surface`: trong bộ token này `*-surface` là mặt ĐẶC (emerald-700),
    // icon đặt lên đó chìm hẳn — đo 2026-12-02, vòng tròn ra một chấm xanh đặc
    // không còn thấy hình loại mục.
    return lesson.completed
      ? 'bg-success-medium text-fg-success'
      : 'bg-neutral-secondary text-fg-brand';
  }
}
