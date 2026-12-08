/**
 * Chi tiết một khoá học của nhóm Tự học — màn
 * `/onluyenv4/self-study/lessons/course-detail`.
 *
 * Cây nội dung có BA tầng, đúng như mục lục bên phải màn học:
 *
 *   Chương  →  Bài  →  mục học (video / tự luyện)
 *
 * Tách ba kiểu thay vì một cây đệ quy `{ title, children }`: mỗi tầng vẽ KHÁC
 * hẳn nhau (chương có số thứ tự trong vòng tròn, bài là dòng tiêu đề, mục học
 * là hàng bấm được có icon và trạng thái học xong), nên cây đệ quy sẽ bắt mỗi
 * chỗ vẽ phải tự đoán mình đang ở tầng mấy.
 *
 * Hình dạng CỐ Ý trùng hình dạng một bản ghi API sẽ trả về — nối API thật chỉ
 * phải thay nguồn trong `core/data/course-detail-data.ts`.
 */

/**
 * Loại một mục học — BẢY loại, đúng các dạng học liệu của Ôn Luyện.
 *
 *   video        bài giảng quay sẵn — loại DUY NHẤT có đồng hồ và trình phát
 *   practice     Tự luyện — bộ câu hỏi luyện tập, làm bao nhiêu lần cũng được
 *   quiz         Kiểm tra — bài có tính điểm, thường chốt một bài hoặc một chương
 *   document     Tài liệu — bản đọc (sơ đồ tư duy, đề cương, file đính kèm)
 *   interactive  Tương tác — mục kéo thả, ghép đôi, mô phỏng
 *   speaking     Speaking — luyện nói, chấm bằng micro
 *   media        Media — tư liệu hình ảnh / âm thanh đi kèm bài
 *
 * Nhãn và icon của từng loại ở `course-lesson-kind.ts` — ĐỪNG viết lại chuỗi
 * "Tự luyện"/"Kiểm tra" ở chỗ vẽ, bảy loại mà mỗi nơi tự đặt tên thì mục lục
 * và trình phát sẽ gọi cùng một loại bằng hai tên khác nhau.
 */
export type CourseLessonKind =
  'video' | 'practice' | 'quiz' | 'document' | 'interactive' | 'speaking' | 'media';

/** Một mục học — đơn vị nhỏ nhất, cũng là thứ bấm được trong mục lục. */
export interface CourseLesson {
  id: string;
  title: string;
  kind: CourseLessonKind;
  /**
   * Thời lượng video, tính bằng GIÂY. Sáu loại còn lại là `0` — chỉ `video`
   * có đồng hồ (xem `hasPlayer` ở `course-lesson-kind.ts`); với mục tự luyện
   * hay kiểm tra thì SỐ CÂU mới là thứ đo được (chưa có trong dữ liệu mẫu).
   *
   * Giây chứ không phải chuỗi "16:43": màn còn phải tính phần trăm đã xem,
   * mà cộng trừ trên chuỗi thì mỗi nơi tự tách lại một kiểu.
   */
  durationSeconds: number;
  /** Đã học xong — mục lục vẽ dấu tích xanh ở góc icon. */
  completed: boolean;
}

/** Một bài (tầng giữa), ví dụ "Bài 1. Tính đơn điệu và cực trị của hàm số". */
export interface CourseUnit {
  id: string;
  title: string;
  lessons: CourseLesson[];
}

/** Một chương (tầng ngoài cùng). */
export interface CourseChapter {
  id: string;
  /** Số hiện trong vòng tròn ở mục lục — 1, 2, 3… */
  order: number;
  title: string;
  units: CourseUnit[];
}

/**
 * Một mục học kèm chỗ đứng của nó trong cây — kết quả của phép duỗi mục lục
 * thành danh sách phẳng (`shared/utils/course-outline.ts`).
 *
 * Trình phát cần cả ba: tên mục cho thanh tiêu đề, tên bài và tên chương cho
 * dòng phụ. Trả riêng `lesson` rồi bắt nơi gọi tự dò ngược lên chương chứa nó
 * thì phép dò đó lặp lại ở mọi chỗ dùng.
 */
export interface CourseLessonRef {
  lesson: CourseLesson;
  unit: CourseUnit;
  chapter: CourseChapter;
  /** Vị trí trong danh sách phẳng, đếm từ 0 — dùng cho nút bài trước / sau. */
  index: number;
}

/** Một bộ sách giáo khoa chọn được ở đầu mục lục. */
export interface CourseBookSeries {
  id: string;
  /** Tên đầy đủ, ví dụ "Kết nối tri thức với cuộc sống". */
  name: string;
  /** Tên viết tắt dùng trong tiêu đề khoá, ví dụ "KNTT". */
  shortName: string;
}

/** Chi tiết một khoá học. */
export interface CourseDetail {
  /** Trùng `CourseItem.id` — một khoá chỉ có một trang chi tiết. */
  id: string;
  subjectId: string;
  /** Tên môn, ví dụ "Toán" — dùng dựng tiêu đề và nhãn trợ năng. */
  subjectName: string;
  /** Tiêu đề thẻ sách ở đầu mục lục, ví dụ "Toán - Lớp 12 - KNTT". */
  title: string;
  /**
   * Ảnh bìa sách. `null` là trạng thái HỢP LỆ (khoá mới chưa có ảnh) — mục lục
   * vẽ ô dự phòng có icon môn, giống thẻ ở màn danh sách.
   */
  coverUrl: string | null;
  /** Bộ sách đang chọn — khoá ngoại sang `bookSeries[].id`. */
  bookSeriesId: string;
  /** Các bộ sách chọn được. */
  bookSeries: CourseBookSeries[];
  chapters: CourseChapter[];
}
