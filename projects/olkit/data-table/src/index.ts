/**
 * Secondary entry point: @edmicro/olkit/data-table
 * Bảng dữ liệu theo cột (phân trang, sắp xếp, tự ẩn cột) cho Ôn Luyện Design System
 */

export * from './data-table.types';
export * from './data-table-layout';
export * from './data-table-prefs';
// Chỉ hai hàm app cần (tìm không dấu ở ô tìm riêng, sắp danh sách lựa chọn của
// bộ lọc phía máy chủ theo tiếng Việt); phần còn lại là chi tiết của bảng.
export { compareVietnamese, normalizeSearchText } from './data-table-client';
export * from './data-table-templates';
export * from './data-table-export';
export * from './data-table-row-menu.component';
export * from './data-table-header-filter.component';
export * from './data-table.component';
