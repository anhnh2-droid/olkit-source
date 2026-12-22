import {
  solar_book_bookmark_bold_duotone,
  solar_card_search_bold_duotone,
  solar_chart_2_bold_duotone,
  solar_clipboard_check_bold_duotone,
  solar_home_smile_angle_bold_duotone,
  solar_lightbulb_bold_duotone,
  solar_medal_ribbon_star_bold_duotone,
  solar_presentation_graph_bold_duotone,
  solar_square_academic_cap_bold_duotone,
  solar_user_id_bold_duotone,
  solar_videocamera_record_bold_duotone,
} from '@edmicro/olkit-icons/solar';

/**
 * Icon 12 thẻ của màn mục lục Báo cáo thống kê (Ban giám hiệu).
 *
 * Nhập TỪNG hằng rồi đăng ký, như `assignment-report.icons.ts`: `OlIconService`
 * gặp một tên `solar:…` chưa đăng ký sẽ tải NGUYÊN bộ Solar (30 MB) để tra —
 * mục lục này có 12 icon, tức 12 lần đi tìm cùng một gói, và cả màn hiện ra
 * trước rồi icon mới nhỏ giọt vào sau.
 *
 * Khoá dùng dạng `solar:…-…` khớp từng ký tự với trường `icon` trong
 * `core/data/admin-reports.json` — `OlIconService.register` còn lưu thêm bản
 * snake_case và bản không tiền tố, nhưng khớp sẵn thì không phải dựa vào đó.
 *
 * Đăng ký ở route `admin-reports` (`features/admin-reports/admin-reports.routes.ts`),
 * không ở từng component: 12 màn báo cáo con sẽ dựng sau cũng dùng chung bộ
 * này cho đầu trang của chúng.
 *
 * `solar:user-id-bold-duotone` cố ý dùng cho HAI thẻ ("Bài giảng số" và "Báo
 * cáo chi tiết bài giảng số") — hai thẻ ở hai nhóm khác nhau, cùng nói về bài
 * giảng số nhìn theo người học, nên trùng icon là đúng chứ không phải sót.
 */
export const ADMIN_REPORT_ICONS: Record<string, string> = {
  'solar:clipboard-check-bold-duotone': solar_clipboard_check_bold_duotone,
  'solar:chart-2-bold-duotone': solar_chart_2_bold_duotone,
  'solar:book-bookmark-bold-duotone': solar_book_bookmark_bold_duotone,
  'solar:user-id-bold-duotone': solar_user_id_bold_duotone,
  'solar:videocamera-record-bold-duotone': solar_videocamera_record_bold_duotone,
  'solar:lightbulb-bold-duotone': solar_lightbulb_bold_duotone,
  'solar:presentation-graph-bold-duotone': solar_presentation_graph_bold_duotone,
  'solar:card-search-bold-duotone': solar_card_search_bold_duotone,
  'solar:home-smile-angle-bold-duotone': solar_home_smile_angle_bold_duotone,
  'solar:square-academic-cap-bold-duotone': solar_square_academic_cap_bold_duotone,
  'solar:medal-ribbon-star-bold-duotone': solar_medal_ribbon_star_bold_duotone,
};
