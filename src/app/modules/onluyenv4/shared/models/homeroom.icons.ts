import {
  SOLAR_ALT_ARROW_RIGHT_LINEAR,
  SOLAR_ARROW_LEFT_LINEAR,
  SOLAR_CHART_2_BOLD_DUOTONE,
  SOLAR_CHART_SQUARE_BOLD_DUOTONE,
  SOLAR_CHAT_ROUND_DOTS_LINEAR,
  SOLAR_CLIPBOARD_LIST_BOLD_DUOTONE,
  SOLAR_COPY_LINEAR,
  SOLAR_DANGER_TRIANGLE_BOLD_DUOTONE,
  SOLAR_DOCUMENT_TEXT_BOLD_DUOTONE,
  SOLAR_DOWNLOAD_MINIMALISTIC_LINEAR,
  SOLAR_GRAPH_NEW_BOLD_DUOTONE,
  SOLAR_LOCK_KEYHOLE_MINIMALISTIC_LINEAR,
  SOLAR_MAGIC_WAND_2_BOLD_DUOTONE,
  SOLAR_MAGNIFIER_LINEAR,
  SOLAR_NOTEBOOK_BOOKMARK_BOLD_DUOTONE,
  SOLAR_REFRESH_LINEAR,
  SOLAR_USERS_GROUP_ROUNDED_BOLD_DUOTONE,
} from '@edmicro/olkit-icons/icons/solar';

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
  'solar:alt-arrow-right-linear': SOLAR_ALT_ARROW_RIGHT_LINEAR,
  'solar:arrow-left-linear': SOLAR_ARROW_LEFT_LINEAR,
  'solar:chart-2-bold-duotone': SOLAR_CHART_2_BOLD_DUOTONE,
  'solar:chart-square-bold-duotone': SOLAR_CHART_SQUARE_BOLD_DUOTONE,
  'solar:chat-round-dots-linear': SOLAR_CHAT_ROUND_DOTS_LINEAR,
  'solar:clipboard-list-bold-duotone': SOLAR_CLIPBOARD_LIST_BOLD_DUOTONE,
  'solar:copy-linear': SOLAR_COPY_LINEAR,
  'solar:danger-triangle-bold-duotone': SOLAR_DANGER_TRIANGLE_BOLD_DUOTONE,
  'solar:document-text-bold-duotone': SOLAR_DOCUMENT_TEXT_BOLD_DUOTONE,
  'solar:download-minimalistic-linear': SOLAR_DOWNLOAD_MINIMALISTIC_LINEAR,
  'solar:graph-new-bold-duotone': SOLAR_GRAPH_NEW_BOLD_DUOTONE,
  'solar:lock-keyhole-minimalistic-linear': SOLAR_LOCK_KEYHOLE_MINIMALISTIC_LINEAR,
  'solar:magic-wand-2-bold-duotone': SOLAR_MAGIC_WAND_2_BOLD_DUOTONE,
  'solar:magnifier-linear': SOLAR_MAGNIFIER_LINEAR,
  'solar:notebook-bookmark-bold-duotone': SOLAR_NOTEBOOK_BOOKMARK_BOLD_DUOTONE,
  'solar:refresh-linear': SOLAR_REFRESH_LINEAR,
  'solar:users-group-rounded-bold-duotone': SOLAR_USERS_GROUP_ROUNDED_BOLD_DUOTONE,
};
