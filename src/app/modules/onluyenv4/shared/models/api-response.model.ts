/**
 * Vỏ chung của phản hồi API.
 *
 * Chưa có backend nên đây là hình dạng giả định — khi nối API thật, sửa kiểu
 * cho khớp hợp đồng thật rồi mới dùng ở màn.
 */
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

/** Phản hồi có phân trang. */
export interface PagedResponse<T> extends ApiResponse<T[]> {
  page: number;
  pageSize: number;
  total: number;
}
