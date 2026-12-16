/** Một môn có đề, kèm số đề — cột "MÔN HỌC" của nhóm Tự học. */
export interface TestSubject {
  /** Mã môn, ví dụ `TOANTHPT`. */
  id: string;
  name: string;
  gradeId: string;
  count: number;
  order: number;
  /**
   * Người học có gói học tập mở môn này chưa.
   *
   * `false` KHÔNG phải lỗi dữ liệu mà là trạng thái bình thường: gói bán theo
   * nhóm môn nên học sinh nào cũng có vài môn chưa mở. Môn ấy VẪN đứng nguyên
   * chỗ trong cột "Môn học" — giấu đi thì người học không biết có môn đó để mà
   * mua — nhưng vẽ tên nhạt đi một bậc, kèm ổ khoá, và bấm vào thì mở hộp báo
   * thay vì đi tới danh sách đề (xem `SubjectList`).
   *
   * Tên trường mang nghĩa KHẲNG ĐỊNH (quyền của người học) chứ không phải
   * `locked`: "khoá" chỉ là cách màn hình vẽ việc thiếu quyền. Cùng một quy
   * ước với `CourseItem.hasPackage` của màn Bài giảng — hai màn đọc cùng một
   * sự thật "người học có gói hay chưa", nên bốn môn khoá ở màn này đúng bằng
   * bốn khoá học khoá ở màn kia.
   */
  isAccess: boolean;
}
