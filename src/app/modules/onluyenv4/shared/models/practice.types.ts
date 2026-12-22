/**
 * Gói tự luyện của nhóm Tự học — màn "Tự luyện"
 * (`/onluyenv4/self-study/practice`).
 *
 * Hình dạng khai ở đây CỐ Ý trùng hình dạng một bản ghi API sẽ trả về, nên khi
 * nối API thật chỉ phải thay nguồn trong `practice-data.ts`, không phải sửa
 * component nào. Cùng quy ước với `CourseItem` của màn Bài giảng.
 */

/**
 * Một gói tự luyện. Mỗi môn có ĐÚNG MỘT gói — cùng quy ước với khoá học của
 * màn Bài giảng, nên hai màn con của nhóm Tự học đếm ra cùng một số thẻ.
 *
 * KHÔNG dùng lại `CourseItem`: hai màn đo hai thứ khác nhau. Bài giảng đo
 * VIDEO đã quay (`lessonCount`, `rating` của người xem), Tự luyện đo CÂU HỎI
 * trong ngân hàng và phần người học đã làm. Gộp thành một kiểu thì mỗi màn
 * phải mang theo nửa số trường mình không dùng, và ngày API tách đôi (chắc
 * chắn tách: hai bảng khác nhau) phải gỡ ra giữa lúc đang chạy.
 */
export interface PracticeCourse {
  /** Mã gói tự luyện. */
  id: string;
  /**
   * Mã môn — khoá ngoại sang `TestSubject.id`, và là thứ quyết định thứ tự
   * thẻ trên màn. Giữ riêng khỏi `id` vì cùng lý do với `CourseItem`: ngày
   * một môn có gói thứ hai thì không phải sửa kiểu dữ liệu.
   */
  subjectId: string;
  /** Tên gói, hiện trên thẻ — ví dụ "Toán 12". */
  name: string;
  /**
   * Ảnh bìa, đường dẫn tương đối gốc ứng dụng.
   *
   * `null` là trạng thái HỢP LỆ, không phải lỗi dữ liệu: gói mới mở chưa kịp
   * có ảnh. Thẻ vẽ ô dự phòng (nền chuyển màu + icon) thay vì để ô trắng.
   */
  thumbnailUrl: string | null;
  /**
   * Người học đã có gói học tập mở môn này chưa.
   *
   * Cùng một sự thật với `CourseItem.hasPackage` và `TestSubject.isAccess`:
   * ba màn con của nhóm Tự học đọc chung quyền của người học, nên bốn môn
   * khoá ở màn này đúng bằng bốn môn khoá ở hai màn kia. Lệch nhau thì người
   * học tưởng gói của mình mở được môn này mà không mở được môn kia.
   *
   * `false` KHÔNG phải lỗi dữ liệu: gói bán theo nhóm môn nên học sinh nào
   * cũng có vài môn chưa mở. Thẻ của môn ấy VẪN hiện — giấu đi thì người học
   * không biết có môn đó để mà mua — nhưng vẽ nhạt và chặn đường vào.
   */
  hasPackage: boolean;
  /**
   * Số CHƯƠNG của gói — con số thứ nhất trên dòng thông tin.
   *
   * Thay cho `topicCount` ("chuyên đề") của bản đầu: người dùng đổi dòng thông
   * tin sang đếm chương và bài (2026-12-16), vì đó là cách người học nhìn
   * chương trình — "chuyên đề" là cách ngân hàng câu hỏi gom câu, một thứ
   * người học không thấy ở đâu khác trong sản phẩm.
   *
   * `0` là trạng thái HỢP LỆ (gói vừa mở, chưa soạn chương nào): thẻ giấu hẳn
   * con số thay vì ghi "0 chương".
   */
  chapterCount: number;
  /**
   * Số BÀI của gói — con số thứ hai trên dòng thông tin.
   *
   * Cùng đơn vị và cùng cây chương trình với `CourseItem.lessonCount` của màn
   * Bài giảng, nên một môn phải ra CÙNG con số ở hai màn; lệch nhau thì người
   * học tưởng phần luyện tập thiếu bài so với phần bài giảng.
   *
   * `0` hợp lệ như `chapterCount`.
   */
  lessonCount: number;
  /**
   * Tổng số câu hỏi trong ngân hàng của gói — MẪU SỐ của thanh tiến độ.
   *
   * KHÔNG hiện thành chữ trên thẻ nữa kể từ 2026-12-16 (dòng thông tin đổi
   * sang chương/bài), nhưng vẫn phải có: bỏ đi thì không tính được phần trăm.
   *
   * `0` hợp lệ như `chapterCount`, và khi đó thanh tiến độ KHÔNG vẽ: chia cho
   * 0 ra `Infinity`/`NaN`, mà "0%" cũng nói sai — người học không bỏ bê gì cả,
   * gói đơn giản là chưa có câu nào.
   */
  questionCount: number;
  /**
   * Số câu người học đã luyện — TỬ SỐ của thanh tiến độ.
   *
   * `0` là trạng thái thường gặp nhất (gói chưa đụng tới): thẻ vẽ thanh rỗng
   * và nút ghi "Luyện ngay" thay cho "Luyện tiếp".
   *
   * Lớn hơn `questionCount` là dữ liệu BẨN chứ không phải trạng thái: ngân
   * hàng câu hỏi bị rút bớt sau khi người học đã làm. Màn kẹp lại ở 100% chứ
   * không vẽ thanh tràn ra ngoài — xem `PracticeCard`.
   */
  practicedCount: number;
}
