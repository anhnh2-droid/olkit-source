/**
 * Khoá học của nhóm Tự học — màn "Bài giảng"
 * (`/onluyenv4/self-study/lessons`).
 *
 * Hình dạng khai ở đây CỐ Ý trùng hình dạng một bản ghi API sẽ trả về, nên khi
 * nối API thật chỉ phải thay nguồn trong `courses-data.ts`, không phải sửa
 * component nào.
 */

/** Một khoá học. Mỗi môn có ĐÚNG MỘT khoá (quyết 2026-12-01). */
export interface CourseItem {
  /** Mã khoá học. */
  id: string;
  /**
   * Mã môn — khoá ngoại sang `TestSubject.id`, và là thứ quyết định thứ tự
   * thẻ trên màn. Quan hệ một–một với khoá học, nhưng VẪN giữ hai trường
   * riêng: gộp lại thì ngày thêm khoá thứ hai cho một môn phải sửa cả kiểu
   * dữ liệu lẫn mọi nơi đọc nó.
   */
  subjectId: string;
  /** Tên khoá học, hiện trên thẻ — ví dụ "Toán 12". */
  name: string;
  /**
   * Ảnh bìa, đường dẫn tương đối gốc ứng dụng.
   *
   * `null` là trạng thái HỢP LỆ, không phải lỗi dữ liệu: khoá học mới tạo chưa
   * kịp có ảnh. Thẻ vẽ ô dự phòng (nền chuyển màu + icon môn) thay vì để ô
   * trắng hay vỡ ảnh.
   */
  thumbnailUrl: string | null;
  /**
   * Điểm đánh giá trung bình trên thang 5 sao, ví dụ `4.8`.
   *
   * `null` là trạng thái HỢP LỆ như `thumbnailUrl`: khoá mới mở chưa ai chấm.
   * Thẻ BỎ TRỐNG dòng sao thay vì vẽ 0 sao — 0 sao trông như "khoá bị chê",
   * còn sự thật là "chưa có ai đánh giá".
   */
  rating: number | null;
  /**
   * Người học đã có gói học tập mở khoá này chưa.
   *
   * `false` KHÔNG phải lỗi dữ liệu mà là trạng thái bình thường: gói học tập
   * bán theo nhóm môn nên học sinh nào cũng có vài môn chưa mở. Thẻ của khoá
   * ấy VẪN hiện trong lưới — giấu đi thì người học không biết có môn đó để mà
   * mua — nhưng vẽ nhạt màu, khoá ảnh bìa và chặn đường vào (xem `CourseCard`).
   *
   * Tên trường mang nghĩa KHẲNG ĐỊNH (`hasPackage`) chứ không phải `locked`:
   * API trả về QUYỀN của người học, còn "khoá" chỉ là cách màn hình vẽ việc
   * thiếu quyền. Trộn hai lớp nghĩa vào một tên thì ngày có lý do khoá thứ
   * hai (khoá chưa mở bán, gói hết hạn…) không còn chỗ mà đặt.
   */
  hasPackage: boolean;
  /**
   * Số mục học của khoá — con số dưới tên thẻ ("36 bài học").
   *
   * Đếm MỤC HỌC (`CourseLesson`, tầng nhỏ nhất) chứ không đếm BÀI
   * (`CourseUnit`): mục lục mẫu có 7 bài nhưng 36 mục, mà "7 bài học" thì
   * người học tưởng khoá chỉ dài bảy buổi. Người học gọi tầng nhỏ nhất là
   * "bài học" dù mô hình đặt tên là "mục học".
   *
   * `0` là trạng thái HỢP LỆ: khoá vừa tạo, chưa soạn mục nào. Thẻ giấu hẳn
   * dòng này thay vì ghi "0 bài học".
   */
  lessonCount: number;
}
