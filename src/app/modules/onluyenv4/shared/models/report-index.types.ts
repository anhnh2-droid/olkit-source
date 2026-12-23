/**
 * Kiểu của một TRANG MỤC LỤC BÁO CÁO — màn chỉ bày các loại báo cáo thành
 * nhóm để người dùng chọn, bản thân nó không có số liệu nào.
 *
 * Hai màn đang dùng:
 *
 * - `/onluyenv4/admin-reports` — Ban giám hiệu, ba nhóm, 12 thẻ
 * - `/onluyenv4/manager-reports` — Phòng / Sở GD
 *
 * Kiểu nằm ở đây chứ không ở từng feature vì `shared/components/report-card/`
 * dùng chung cho cả hai (luật `docs/structure.md`: mảnh dùng ở ≥ 2 feature thì
 * lên `shared/`). Trước 2026-12-22 kiểu này tên là `AdminReportCard` và nằm
 * trong `admin-reports.types.ts`; đổi tên khi màn thứ hai dùng tới, vì "admin"
 * trong tên hoá ra chỉ là màn ĐẦU TIÊN cần nó, không phải một ràng buộc.
 */

/** Một thẻ trên mục lục — tương ứng ĐÚNG MỘT màn báo cáo con. */
export interface ReportIndexCard {
  /**
   * Mã thẻ, cũng là đoạn URL con: `<basePath>/<id>`.
   *
   * Dùng chung một chuỗi cho cả hai việc để không có đường nào lệch: spec của
   * từng mục lục đối chiếu tập `id` với tập `path` khai trong routes của
   * feature, nên thêm thẻ mà quên route (hoặc ngược lại) là test đỏ chứ không
   * phải một thẻ dẫn vào trang 404.
   */
  id: string;
  /** Tên hiện trên thẻ, ví dụ "Khảo sát chất lượng". */
  title: string;
  /**
   * Tên ĐỦ NGHĨA khi đứng một mình, dùng làm `data.title` của route con.
   *
   * Bốn thẻ nhóm "lớp học trực tuyến" của Ban giám hiệu mang tên rất ngắn
   * ("Báo cáo tổng quan", "Báo cáo lớp học"): trên mục lục chúng nằm dưới
   * tiêu đề nhóm nên không nhầm được, nhưng rời khỏi đó — trên thanh tiêu đề,
   * trong đường dẫn, ở lịch sử trình duyệt — thì "Báo cáo tổng quan" không
   * còn nói là tổng quan CÁI GÌ, mà màn đó có tới ba thẻ "tổng quan".
   *
   * Bỏ trống khi `title` đã đủ nghĩa; lúc đó route lấy chính `title`.
   */
  pageTitle?: string;
  /**
   * Mô tả dưới tên thẻ.
   *
   * Bỏ trống là trạng thái HỢP LỆ, không phải dữ liệu thiếu: bốn thẻ nhóm
   * "Quản lý" của Ban giám hiệu chỉ có tên, đúng theo thiết kế — tên của
   * chúng đã dài gần bằng một câu mô tả ("Báo cáo kế hoạch giáo dục theo giáo
   * viên"), thêm một dòng diễn giải nữa chỉ là nói lại.
   */
  description?: string;
  /**
   * Tên icon, có tiền tố bộ (`solar:…`).
   *
   * Icon phải được đăng ký ở route của feature (`provideEnvironmentInitializer`
   * + `OlIconService.register`), nếu không `OlIconService` gặp tên lạ sẽ tải
   * NGUYÊN bộ Solar 30 MB để tra.
   */
  icon: string;
}

/** Một nhóm báo cáo — tiêu đề, một câu nói nhóm này dành cho ai, và các thẻ. */
export interface ReportIndexGroup {
  /** Mã nhóm — khoá `track` của vòng lặp, không hiện ra giao diện. */
  id: string;
  /** Tiêu đề nhóm, hiện thành `<h2>`. */
  title: string;
  /** Một câu dưới tiêu đề: nhóm này dành cho ai, xem được gì. */
  description: string;
  /** Các thẻ trong nhóm, theo đúng thứ tự hiện. */
  cards: ReportIndexCard[];
}
