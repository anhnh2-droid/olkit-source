import {
  solar_book_2_bold_duotone,
  solar_buildings_2_bold_duotone,
  solar_clipboard_check_bold_duotone,
  solar_clock_circle_bold_duotone,
  solar_cursor_bold_duotone,
  solar_documents_bold_duotone,
  solar_download_minimalistic_linear,
  solar_gallery_bold_duotone,
  solar_lightbulb_bold_duotone,
  solar_magnifier_linear,
  solar_presentation_graph_bold_duotone,
  solar_refresh_linear,
} from '@edmicro/olkit-icons/solar';

/**
 * Icon của khu Báo cáo, thống kê (Phòng / Sở GD) — mục lục và các màn con.
 *
 * Nhập TỪNG hằng rồi đăng ký — không đăng ký thì `OlIconService` gặp một tên
 * `solar:…` lạ sẽ tải NGUYÊN bộ Solar 30 MB để tra, và cả màn hiện ra trước
 * rồi icon mới nhỏ giọt vào sau (xem `lms-report.icons.ts`).
 *
 * Sáu icon của BẢNG là sáu cột số, theo đúng thứ tự cột — xem
 * `MATERIAL_METRIC_COLUMNS`. Đổi cột thì đổi cả ở đây, nếu không thẻ số liệu
 * mang icon của cột bên cạnh.
 *
 * `report:sort-up` là mũi tên sắp xếp đầu cột, chép từ `lms-report.icons.ts`
 * để mọi bảng báo cáo trong khu dùng chung một mũi tên.
 *
 * Đăng ký ở route CHA `manager-reports`
 * (`features/manager-reports/manager-reports.routes.ts`), nên mục lục và mọi
 * màn báo cáo con dùng chung một lượt đăng ký.
 */
export const MANAGER_REPORT_ICONS: Record<string, string> = {
  // Thẻ trên mục lục — khoá khớp trường `icon` của `core/data/manager-reports.json`
  'solar:documents-bold-duotone': solar_documents_bold_duotone,
  // Sáu cột số của bảng
  'solar:presentation-graph-bold-duotone': solar_presentation_graph_bold_duotone,
  'solar:gallery-bold-duotone': solar_gallery_bold_duotone,
  'solar:cursor-bold-duotone': solar_cursor_bold_duotone,
  'solar:clipboard-check-bold-duotone': solar_clipboard_check_bold_duotone,
  'solar:lightbulb-bold-duotone': solar_lightbulb_bold_duotone,
  'solar:clock-circle-bold-duotone': solar_clock_circle_bold_duotone,
  // Phạm vi đang xem: số trường · số môn
  'solar:buildings-2-bold-duotone': solar_buildings_2_bold_duotone,
  'solar:book-2-bold-duotone': solar_book_2_bold_duotone,
  // Thanh công cụ
  'solar:magnifier-linear': solar_magnifier_linear,
  'solar:download-minimalistic-linear': solar_download_minimalistic_linear,
  'solar:refresh-linear': solar_refresh_linear,
  // Mũi tên sắp xếp của đầu cột — Figma `561:7698` (nét 2px), stroke → currentColor
  'report:sort-up':
    '<svg viewBox="0 0 11 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.13671 9.08201V2.91797M8.21873 5.99999L5.13671 2.91797L2.05469 5.99999" stroke="currentColor" stroke-width="2.05468" stroke-linecap="round"/></svg>',
};
