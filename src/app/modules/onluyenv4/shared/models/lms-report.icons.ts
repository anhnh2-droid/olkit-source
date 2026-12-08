import {
  solar_check_circle_bold,
  solar_clock_circle_linear,
  solar_diploma_linear,
  solar_document_add_linear,
  solar_document_text_bold_duotone,
  solar_download_minimalistic_linear,
  solar_eye_linear,
  solar_magnifier_linear,
  solar_menu_dots_bold,
  solar_tag_linear,
  solar_users_group_rounded_bold_duotone,
  solar_verified_check_linear,
} from '@edmicro/olkit-icons/solar';

/**
 * Icon của màn Báo cáo học liệu số.
 *
 * Nhập TỪNG hằng rồi đăng ký — không đăng ký thì `OlIconService` gặp tên
 * `solar:…` lạ sẽ tải NGUYÊN bộ Solar 12 MB (xem `homeroom.icons.ts`).
 *
 * `report:sort-up` là mũi tên sắp xếp của đầu cột, chép từ
 * `assignment-report.icons.ts` để hai bảng có cùng một mũi tên. Đăng ký ở
 * route `lms-report` (`features/lms-report/lms-report.routes.ts`).
 */
export const LMS_REPORT_ICONS: Record<string, string> = {
  'solar:check-circle-bold': solar_check_circle_bold,
  'solar:clock-circle-linear': solar_clock_circle_linear,
  'solar:diploma-linear': solar_diploma_linear,
  'solar:document-add-linear': solar_document_add_linear,
  'solar:document-text-bold-duotone': solar_document_text_bold_duotone,
  'solar:download-minimalistic-linear': solar_download_minimalistic_linear,
  'solar:eye-linear': solar_eye_linear,
  'solar:magnifier-linear': solar_magnifier_linear,
  'solar:menu-dots-bold': solar_menu_dots_bold,
  'solar:tag-linear': solar_tag_linear,
  'solar:users-group-rounded-bold-duotone': solar_users_group_rounded_bold_duotone,
  'solar:verified-check-linear': solar_verified_check_linear,
  // Mũi tên sắp xếp của đầu cột — Figma `561:7698` (nét 2px), stroke → currentColor
  'report:sort-up':
    '<svg viewBox="0 0 11 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.13671 9.08201V2.91797M8.21873 5.99999L5.13671 2.91797L2.05469 5.99999" stroke="currentColor" stroke-width="2.05468" stroke-linecap="round"/></svg>',
};
