import {
  solar_alt_arrow_right_linear,
  solar_arrow_left_linear,
  solar_chart_2_bold_duotone,
  solar_chart_square_bold_duotone,
  solar_chat_round_dots_linear,
  solar_clipboard_list_bold_duotone,
  solar_copy_linear,
  solar_danger_triangle_bold_duotone,
  solar_document_text_bold_duotone,
  solar_download_minimalistic_linear,
  solar_graph_new_bold_duotone,
  solar_lock_keyhole_minimalistic_linear,
  solar_magic_wand_2_bold_duotone,
  solar_magnifier_linear,
  solar_notebook_bookmark_bold_duotone,
  solar_refresh_linear,
  solar_users_group_rounded_bold_duotone,
} from '@edmicro/olkit-icons/solar';

/**
 * Icon Solar màn Lớp chủ nhiệm dùng mà bộ lõi của olkit không có.
 *
 * Không đăng ký thì `OlIconService` gặp tên `solar:…` lạ sẽ tải NGUYÊN bộ
 * Solar (12 MB) — đo 2026-10-02: bấm mở trang một học sinh chờ 10,6 giây trên
 * dev server. Nhập đúng từng hằng, bundler bỏ phần còn lại.
 *
 * Đăng ký bằng `provideEnvironmentInitializer` ở `homeroom.routes.ts` (cùng lối
 * `self-study.routes.ts`). Thêm icon mới vào màn thì thêm vào bảng này.
 */
export const HOMEROOM_ICONS: Record<string, string> = {
  'solar:alt-arrow-right-linear': solar_alt_arrow_right_linear,
  'solar:arrow-left-linear': solar_arrow_left_linear,
  'solar:chart-2-bold-duotone': solar_chart_2_bold_duotone,
  'solar:chart-square-bold-duotone': solar_chart_square_bold_duotone,
  'solar:chat-round-dots-linear': solar_chat_round_dots_linear,
  'solar:clipboard-list-bold-duotone': solar_clipboard_list_bold_duotone,
  'solar:copy-linear': solar_copy_linear,
  'solar:danger-triangle-bold-duotone': solar_danger_triangle_bold_duotone,
  'solar:document-text-bold-duotone': solar_document_text_bold_duotone,
  'solar:download-minimalistic-linear': solar_download_minimalistic_linear,
  'solar:graph-new-bold-duotone': solar_graph_new_bold_duotone,
  'solar:lock-keyhole-minimalistic-linear': solar_lock_keyhole_minimalistic_linear,
  'solar:magic-wand-2-bold-duotone': solar_magic_wand_2_bold_duotone,
  'solar:magnifier-linear': solar_magnifier_linear,
  'solar:notebook-bookmark-bold-duotone': solar_notebook_bookmark_bold_duotone,
  'solar:refresh-linear': solar_refresh_linear,
  'solar:users-group-rounded-bold-duotone': solar_users_group_rounded_bold_duotone,
};
