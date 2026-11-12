import {
  solar_alt_arrow_down_linear,
  solar_alt_arrow_up_linear,
  solar_calendar_add_linear,
  solar_calendar_linear,
  solar_chart_2_linear,
  solar_chart_square_linear,
  solar_download_minimalistic_linear,
  solar_info_circle_linear,
  solar_menu_dots_bold,
  solar_pen_linear,
  solar_sort_vertical_linear,
  solar_users_group_rounded_bold_duotone,
  solar_clock_circle_linear,
  solar_refresh_linear,
  solar_translation_linear,
  solar_bell_linear,
  solar_document_text_linear,
  solar_trash_bin_minimalistic_linear,
  solar_magnifier_linear,
  solar_copy_linear,
  solar_arrow_right_linear,
  solar_sort_linear,
} from '@edmicro/olkit-icons/solar';

/**
 * Icon của màn Báo cáo thống kê bài tập (GVBM).
 *
 * - Icon Solar: nhập TỪNG hằng rồi đăng ký — không đăng ký thì `OlIconService` gặp
 *   tên `solar:…` lạ sẽ tải NGUYÊN bộ Solar 12 MB (xem `homeroom.icons.ts`).
 * - Icon nguồn bài (`report:*`): đúng icon của Figma G01 (bộ kiểu Flowbite trong DS
 *   Ôn Luyện: file-pdf, file-word, camera-photo, book, book-open — đọc từ component
 *   trong file `ke8FYL5EYYbjClVbQCwO2X` ngày 2026-11-11). `olkit-icons` chưa có các
 *   icon này nên chép SVG từ Figma, đổi `fill` cứng `#101828` thành `currentColor`
 *   để icon theo màu chữ của nhãn.
 *
 * Đăng ký ở route `assignments` và `assignments/:assignmentId` (`reports.routes.ts`).
 */
export const ASSIGNMENT_REPORT_ICONS: Record<string, string> = {
  'solar:clock-circle-linear': solar_clock_circle_linear,
  'solar:refresh-linear': solar_refresh_linear,
  'solar:translation-linear': solar_translation_linear,
  'solar:bell-linear': solar_bell_linear,
  'solar:document-text-linear': solar_document_text_linear,
  'solar:trash-bin-minimalistic-linear': solar_trash_bin_minimalistic_linear,
  'solar:magnifier-linear': solar_magnifier_linear,
  'solar:copy-linear': solar_copy_linear,
  'solar:arrow-right-linear': solar_arrow_right_linear,
  'solar:sort-linear': solar_sort_linear,
  'solar:alt-arrow-down-linear': solar_alt_arrow_down_linear,
  'solar:alt-arrow-up-linear': solar_alt_arrow_up_linear,
  'solar:calendar-add-linear': solar_calendar_add_linear,
  'solar:calendar-linear': solar_calendar_linear,
  'solar:chart-2-linear': solar_chart_2_linear,
  'solar:chart-square-linear': solar_chart_square_linear,
  'solar:download-minimalistic-linear': solar_download_minimalistic_linear,
  'solar:info-circle-linear': solar_info_circle_linear,
  'solar:menu-dots-bold': solar_menu_dots_bold,
  'solar:pen-linear': solar_pen_linear,
  'solar:sort-vertical-linear': solar_sort_vertical_linear,
  'solar:users-group-rounded-bold-duotone': solar_users_group_rounded_bold_duotone,
  'report:file-pdf':
    '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.5 2.58579C8.87507 2.21071 9.38378 2 9.91422 2H18C19.1046 2 20 2.89543 20 4V10C20 10.5523 19.5523 11 19 11C18.4477 11 18 10.5523 18 10V4H11V7C11 8.10457 10.1046 9 9 9H6V10C6 10.5523 5.55229 11 5 11C4.44772 11 4 10.5523 4 10V7.91421C4 7.38378 4.21072 6.87507 4.58579 6.5L8.5 2.58579ZM6.91421 7H9V4.91421L6.91421 7ZM6 16H6.5C7.16304 16 7.79893 15.7366 8.26777 15.2678C8.73661 14.7989 9 14.163 9 13.5C9 12.837 8.73661 12.2011 8.26777 11.7322C7.79893 11.2634 7.16304 11 6.5 11H5C4.44772 11 4 11.4477 4 12V17C4 17.5523 4.44772 18 5 18C4.44772 18 4 18.4477 4 19V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V19C20 18.4477 19.5523 18 19 18C18.4477 18 18 18.4477 18 19V20H6V19C6 18.4477 5.55229 18 5 18C5.55228 18 6 17.5523 6 17V16ZM6 14H6.5C6.63261 14 6.75979 13.9473 6.85355 13.8536C6.94732 13.7598 7 13.6326 7 13.5C7 13.3674 6.94732 13.2402 6.85355 13.1464C6.75979 13.0527 6.63261 13 6.5 13H6V14ZM18 13H19C19.5523 13 20 12.5523 20 12C20 11.4477 19.5523 11 19 11H17C16.4477 11 16 11.4477 16 12V17C16 17.5523 16.4477 18 17 18C17.5523 18 18 17.5523 18 17V16H19C19.5523 16 20 15.5523 20 15C20 14.4477 19.5523 14 19 14H18V13ZM10 12C10 11.4477 10.4477 11 11 11H12.375C13.0709 11.0004 13.7388 11.2771 14.2309 11.7691C14.7229 12.2612 14.9996 12.9285 15 13.6244V15.375C14.9996 16.0709 14.7229 16.7388 14.2309 17.2309C13.7388 17.7229 13.0715 17.9996 12.3756 18H11C10.4477 18 10 17.5523 10 17V12ZM12 13V16H12.3744C12.5403 15.9999 12.6993 15.934 12.8166 15.8166C12.934 15.6993 12.9999 15.5403 13 15.3744V13.6256C12.9999 13.4597 12.934 13.3007 12.8166 13.1834C12.6993 13.066 12.5403 13.0001 12.3744 13H12Z" fill="currentColor"/></svg>',
  'report:file-word':
    '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.5 2.58579C8.87507 2.21071 9.38378 2 9.91421 2H18C19.1046 2 20 2.89543 20 4V20C20 21.1046 19.1046 22 18 22H6C4.89543 22 4 21.1046 4 20V7.91421C4 7.38378 4.21071 6.87507 4.58579 6.5L8.5 2.58579ZM6 9V20H18V4H11V7C11 8.10457 10.1046 9 9 9H6ZM9 4.91421V7H6.91421L9 4.91421ZM8.80388 11.0194C9.34544 10.9111 9.87227 11.2623 9.98058 11.8039L10.4733 14.2675L11.1425 13.1522C11.3232 12.851 11.6487 12.6667 12 12.6667C12.3513 12.6667 12.6768 12.851 12.8575 13.1522L13.5267 14.2675L14.0194 11.8039C14.1277 11.2623 14.6546 10.9111 15.1961 11.0194C15.7377 11.1277 16.0889 11.6546 15.9806 12.1961L14.9806 17.1961C14.8996 17.6012 14.5777 17.9148 14.1707 17.9853C13.7636 18.0558 13.3551 17.8688 13.1425 17.5145L12 15.6103L10.8575 17.5145C10.6449 17.8688 10.2364 18.0558 9.82933 17.9853C9.42225 17.9148 9.10044 17.6012 9.01942 17.1961L8.01942 12.1961C7.91111 11.6546 8.26232 11.1277 8.80388 11.0194Z" fill="currentColor"/></svg>',
  'report:camera-photo':
    '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M7.5 4.58579C7.87507 4.21071 8.38378 4 8.91421 4H15.0858C15.6162 4 16.1249 4.21071 16.5 4.58579L17.9142 6H19C20.1046 6 21 6.89543 21 8V18C21 19.1046 20.1046 20 19 20H5C3.89543 20 3 19.1046 3 18V8C3 6.89543 3.89543 6 5 6H6.08579L7.5 4.58579L8.20711 5.29289L7.5 4.58579ZM15.0858 6L8.91421 6L7.20711 7.70711C7.01957 7.89464 6.76522 8 6.5 8H5V18H19V8H17.5C17.2348 8 16.9804 7.89464 16.7929 7.70711L15.0858 6ZM12 10C10.8954 10 10 10.8954 10 12C10 13.1046 10.8954 14 12 14C13.1046 14 14 13.1046 14 12C14 10.8954 13.1046 10 12 10ZM8 12C8 9.79086 9.79086 8 12 8C14.2091 8 16 9.79086 16 12C16 14.2091 14.2091 16 12 16C9.79086 16 8 14.2091 8 12Z" fill="currentColor"/></svg>',
  'report:book':
    '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 4C4 2.89543 4.89543 2 6 2H18C19.1046 2 20 2.89543 20 4V17C20 17.5523 19.5523 18 19 18H17V20H19C19.5523 20 20 20.4477 20 21C20 21.5523 19.5523 22 19 22H7C5.34315 22 4 20.6569 4 19V4ZM6 19C6 19.5523 6.44772 20 7 20H15V18H7C6.44772 18 6 18.4477 6 19ZM8 16H7C6.64936 16 6.31278 16.0602 6 16.1707V4H8V16ZM10 16H18V4H10V16Z" fill="currentColor"/></svg>',
  'report:book-open':
    '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 6.00666V16.9993C4 16.9993 4 16.9994 4 16.9994C4.00034 16.9999 4.00085 17.0005 4.00159 17.0012C4.0036 17.0032 4.00595 17.0046 4.00808 17.0055C4.00905 17.0059 4.01004 17.0062 4.01116 17.0064C4.01222 17.0066 4.01399 17.0069 4.01676 17.0068C6.7674 16.9695 8.6204 17.159 11 17.7367V6.78502C8.67184 6.15029 6.92393 5.96009 4 6.00666ZM13 6.78502V17.7367C15.3796 17.159 17.2326 16.9695 19.9832 17.0068C19.986 17.0069 19.9878 17.0066 19.9888 17.0064C19.99 17.0062 19.9909 17.0059 19.9919 17.0055C19.994 17.0046 19.9964 17.0032 19.9984 17.0012C19.9992 17.0005 19.9997 16.9999 20 16.9994C20 16.9994 20 16.9993 20 16.9993V6.00666C17.0761 5.96009 15.3282 6.15029 13 6.78502ZM12 4.98821C9.22536 4.19167 7.24807 3.95398 3.95528 4.00712C2.86063 4.02479 2 4.9218 2 6.0004V16.9993C2 18.1325 2.93408 19.0217 4.04387 19.0066C7.06965 18.9656 8.87162 19.2073 11.7351 19.9939C11.9085 20.0416 12.0915 20.0416 12.2649 19.9939C15.1284 19.2073 16.9303 18.9656 19.9561 19.0066C21.0659 19.0217 22 18.1325 22 16.9993V6.0004C22 4.9218 21.1394 4.02479 20.0447 4.00712C16.7519 3.95398 14.7746 4.19167 12 4.98821Z" fill="currentColor"/></svg>',
  // Mũi tên sắp xếp của đầu cột — Figma `561:7698` (nét 2px), stroke → currentColor
  'report:sort-up':
    '<svg viewBox="0 0 11 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.13671 9.08201V2.91797M8.21873 5.99999L5.13671 2.91797L2.05469 5.99999" stroke="currentColor" stroke-width="2.05468" stroke-linecap="round"/></svg>',
};
