/**
 * Màn "Báo cáo thống kê" của Ban giám hiệu (`/onluyenv4/admin-reports`) — một
 * TRANG MỤC LỤC, không phải một báo cáo.
 *
 * Màn chỉ làm một việc: bày 12 loại báo cáo thành ba nhóm để người dùng chọn.
 * Vì vậy kiểu ở đây mô tả MỤC LỤC (nhóm · thẻ · đường dẫn), không mang theo
 * trường số liệu nào — số liệu thuộc về từng màn báo cáo con, mỗi màn một
 * nguồn riêng và chưa màn nào dựng.
 */

/** Một thẻ trên mục lục — tương ứng ĐÚNG MỘT màn báo cáo con. */
export interface AdminReportCard {
  /**
   * Mã thẻ, cũng là đoạn URL con: `/onluyenv4/admin-reports/<id>`.
   *
   * Dùng chung một chuỗi cho cả hai việc để không có đường nào lệch: spec
   * `admin-reports-data.spec.ts` đối chiếu tập `id` với tập `path` khai trong
   * `admin-reports.routes.ts`, nên thêm thẻ mà quên route (hoặc ngược lại) là
   * test đỏ chứ không phải một thẻ dẫn vào trang 404.
   */
  id: string;
  /** Tên hiện trên thẻ, ví dụ "Khảo sát chất lượng". */
  title: string;
  /**
   * Tên ĐỦ NGHĨA khi đứng một mình, dùng làm `data.title` của route con.
   *
   * Bốn thẻ nhóm "lớp học trực tuyến" mang tên rất ngắn ("Báo cáo tổng quan",
   * "Báo cáo lớp học"): trên mục lục chúng nằm dưới tiêu đề nhóm nên không
   * nhầm được, nhưng rời khỏi đó — trên thanh tiêu đề, trong đường dẫn, ở
   * lịch sử trình duyệt — thì "Báo cáo tổng quan" không còn nói là tổng quan
   * CÁI GÌ, mà màn này có tới ba thẻ "tổng quan" khác nhau.
   *
   * Bỏ trống khi `title` đã đủ nghĩa; lúc đó route lấy chính `title`.
   */
  pageTitle?: string;
  /**
   * Mô tả dưới tên thẻ.
   *
   * Bỏ trống là trạng thái HỢP LỆ, không phải dữ liệu thiếu: bốn thẻ nhóm
   * "Quản lý" chỉ có tên, đúng theo thiết kế — tên của chúng đã dài gần bằng
   * một câu mô tả ("Báo cáo kế hoạch giáo dục theo giáo viên"), thêm một dòng
   * diễn giải nữa chỉ là nói lại.
   */
  description?: string;
  /**
   * Tên icon, có tiền tố bộ (`solar:…`).
   *
   * Bộ Solar đã được khung nạp sẵn cho menu trái của mọi vai, nên 12 icon ở
   * đây không kéo thêm gói nào.
   */
  icon: string;
}

/** Một nhóm báo cáo — tiêu đề, một câu nói nhóm này dành cho ai, và các thẻ. */
export interface AdminReportGroup {
  /** Mã nhóm — khoá `track` của vòng lặp, không hiện ra giao diện. */
  id: string;
  /** Tiêu đề nhóm, hiện thành `<h2>`. */
  title: string;
  /** Một câu dưới tiêu đề: nhóm này dành cho ai, xem được gì. */
  description: string;
  /** Các thẻ trong nhóm, theo đúng thứ tự hiện. */
  cards: AdminReportCard[];
}
