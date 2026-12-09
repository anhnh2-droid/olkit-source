/**
 * Secondary entry point: @edmicro/olkit/data-table
 * Bảng dữ liệu theo cột (phân trang, sắp xếp, tự ẩn cột) cho Ôn Luyện Design System
 */

export * from './data-table.types';
export * from './data-table-layout';
// Chỉ hai hàm app cần (tìm không dấu ở ô tìm riêng, sắp danh sách lựa chọn của
// bộ lọc phía máy chủ theo tiếng Việt); phần còn lại là chi tiết của bảng.
export { compareVietnamese, normalizeSearchText } from './data-table-client';
export * from './data-table-templates';
export * from './data-table-export';
// `ol-data-table-row-menu`, `ol-data-table-header-filter` là chi tiết bên trong
// `ol-data-table` (bảng tự dựng), không export: app không dùng riêng chúng.
export * from './data-table.component';
