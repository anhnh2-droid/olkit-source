/**
 * Bí danh tên icon → tên chuẩn trong registry.
 *
 * Tách khỏi `OlIconService` để `scripts/gen-core-icons.mjs` tra tên ĐÚNG như
 * service tra lúc chạy khi sinh bộ lõi (`core.icons.ts`). Hai nơi giữ hai bản
 * là hai bản sẽ lệch nhau.
 */
export const ICON_ALIASES: Readonly<Record<string, string>> = {
  /**
   * `check` phải là DẤU TÍCH THUẦN, không vòng tròn bao quanh.
   *
   * `solar.registry.ts` (file SINH TỰ ĐỘNG) ánh xạ `check` sang
   * `SOLAR_CHECK_CIRCLE_LINEAR` — icon có `<circle r="10">`. Đo
   * /checkbox-radio ngày 2026-09-16: 10/10 ô đã chọn render vòng tròn quanh
   * dấu tích, trong khi Figma `Checkbox input, Checked=True` (#1149:54710)
   * vẽ MỘT path đặc, không circle.
   *
   * Sửa ở đây chứ không sửa registry: registry do
   * `scripts/gen-registry-metadata.js` sinh lại, vá tay sẽ mất.
   * 19 chỗ trong repo dùng `name="check"` đều là ngữ cảnh dấu tích.
   */
  check: 'lucide_check',

  /**
   * `close` phải là DẤU X THUẦN, không vòng tròn bao quanh — cùng lớp lỗi
   * với `check` ngay trên.
   *
   * Registry KHÔNG có khoá `close` trần (tra cả 13.064 khoá: chỉ có
   * `close-circle`, `close-square`, và `lucide:x` / `mynaui:x`). Nên 17 chỗ
   * trong repo phải viết `name="close-circle"` — icon có `<circle r="10">`.
   *
   * Đọc Figma 2026-09-17: mọi node `close` trong `ol-select`, `ol-tag-input`,
   * `ol-autocomplete-menu`, `ol-autocomplete-item`, `ol-alert`,
   * `ol-modal-header`, `ol-modal-footer`, `ol-drawer-header` đều có
   * **ellipse = 0** và đúng **1 VECTOR** — dấu X trần, KHÔNG vòng tròn.
   * Code lệch Figma ở cả 7 component đo được.
   *
   * Sửa ở đây chứ không sửa registry: registry do
   * `scripts/gen-registry-metadata.js` sinh lại, vá tay sẽ mất.
   */
  close: 'lucide_x',
  x: 'lucide_x',

  minus: 'lucide_minus',

  /**
   * `plus` phải là DẤU CỘNG THUẦN, cặp với `minus` ngay trên — cùng lớp lỗi
   * với `check` và `close`.
   *
   * Registry KHÔNG có khoá `plus` trần (tra 13.241 khoá: chỉ `plus-minus`,
   * `user-plus`, `user-plus-rounded`, và `lucide_plus` / `mynaui_plus`). Tên
   * `plus` rơi vào một icon CÓ VÒNG TRÒN qua đường tra khác.
   *
   * Đo /forms 2026-09-17 trên `ol-input-counter`: nút `minus` render 1 path
   * trần, nút `plus` ngay cạnh render kèm `<circle>` — hai nút cùng cặp mà
   * một có vòng một không, lệch thấy rõ.
   */
  plus: 'lucide_plus',
  share: 'screen_share',
  share_nodes: 'screen_share',
  print: 'printer',
  file_copy: 'file',
  file_copy_alt: 'file',
  floppy_disk_alt: 'bookmark',
  search_minimalistic: 'minimalistic_magnifer',
  box_shadow: 'layers',
  grid_ruler: 'widget',
  sparkles: 'star_shine',
  avatar_user: 'user_circle',
  pattern: 'three_squares',
  illustration: 'photo',
  logo_wave: 'onluyen_logo',
  list: 'reorder',
  palette: 'palette',
  sun: 'sun',
  moon: 'solar_moon_linear',
  code: 'code_file',
  bars: 'menu',
  hamburger: 'menu',
  hamburger_menu: 'menu',
  inbox_full: 'inbox',
  academic_cap: 'square_academic_cap',
  adjustments_horizontal: 'sort_horizontal',
  adjustments_vertical: 'sort_vertical',
  alert_circle: 'danger_circle',
  alert_triangle: 'danger_triangle',
  align_center: 'mynaui_text_align_center',
  align_justify: 'lucide_text_align_justify',
  angle_down: 'chevron_down',
  angle_left: 'chevron_left',
  angle_right: 'chevron_right',
  arrow_right_to_bracket: 'lucide_arrow_right_to_line',
  arrows_repeat: 'mynaui_repeat',
  backward_step: 'lucide_step_back',
  caption: 'lucide_closed_caption',
  cash_register: 'solar_cash_out_outline',
  chevron_sort: 'sort',
  code_branch: 'lucide_git_branch',
  desktop_computer: 'lucide_computer',
  dots_horizontal: 'menu_dots',
  envelope: 'letter',
  expand: 'lucide_expand',
  file_circle_plus: 'mynaui_file_plus',
  file_lines: 'file_text',
  forward_step: 'lucide_step_forward',
  insert_table_alt: 'mynaui_table',
  letter_italic: 'lucide_italic',
  letter_underline: 'lucide_underline',
  life_saver: 'lucide_life_buoy',
  list_music: 'lucide_list_music',
  mail_box: 'lucide_mailbox',
  message_square: 'lucide_message_square',
  messages: 'mynaui_chat_messages',
  ordered_list: 'lucide_list_ordered',
  phone_hangup: 'lucide_phone_off',
  photograph: 'photo',
  share_2: 'lucide_share_2',
  text_size: 'lucide_type',
  text_slash: 'lucide_remove_formatting',
  user_headset: 'lucide_headset',
  video_camera: 'lucide_video',
  volume_up: 'lucide_volume_2',
  info: 'info_circle',
  help_circle: 'question_circle',
  lucide_help_circle: 'question_circle',
  rocket: 'lucide_rocket',
  chart_bar: 'lucide_chart_bar',
  document_text: 'lucide_file_text',
  book_open: 'lucide_book_open',
  'book-open': 'lucide_book_open',
  paint: 'palette',
  wallet: 'lucide_wallet',
  cog: 'lucide_settings',
  clock: 'clock_circle',
  phone: 'lucide_phone',
  microphone: 'lucide_mic',
  mic: 'lucide_mic',
  users: 'lucide_users',
  users_group: 'users_group_rounded',
  'users-group': 'users_group_rounded',
  shuffle: 'lucide_shuffle',
  chat: 'mynaui_chat',
  play: 'solar_play_linear',
  trash: 'solar_trash_bin_trash_bold',
  monitor: 'lucide_monitor',
  database: 'solar_database_linear',
  mail: 'letter',
  qr_code: 'qrcode',
  'qr-code': 'qrcode',
  shield_check: 'lucide_shield_check',
  'shield-check': 'lucide_shield_check',
  credit_card: 'lucide_credit_card',
  'credit-card': 'lucide_credit_card',
  chart_pie: 'lucide_chart_pie',
  'chart-pie': 'lucide_chart_pie',
  headphones: 'lucide_headphones',
  globe: 'lucide_globe',
  dots_vertical: 'menu_dots',
  'dots-vertical': 'menu_dots',
  letter_bold: 'lucide_bold',
  'letter-bold': 'lucide_bold',
  pencil: 'lucide_pencil',
  store: 'lucide_store',
  sort: 'sort_vertical',
  shopping_bag: 'lucide_shopping_bag',
  'shopping-bag': 'lucide_shopping_bag',
  printer: 'lucide_printer',
  filter: 'solar_filter_linear',
  edit: 'mynaui_edit',
  'solar:magnifer-linear': 'solar:magnifier-linear',
  'solar:magnifer_linear': 'solar_magnifier_linear',
  solar_magnifer_linear: 'solar_magnifier_linear',
  home: 'solar_home_2_linear',
  'home-2': 'solar_home_2_linear',
  home_2: 'solar_home_2_linear',
  book: 'solar_book_linear',
  document: 'document_text',
  add_circle: 'solar_add_circle_linear',
  'add-circle': 'solar_add_circle_linear',
  home_smile: 'solar_home_smile_linear',
  'home-smile': 'solar_home_smile_linear',
  notebook: 'solar_notebook_linear',
  'user-circle': 'user_circle',
  user_circle: 'user_circle',
  'screen-share': 'screen_share',
  screen_share: 'screen_share',
  bookmark: 'lucide_bookmark',
  settings: 'lucide_settings',
  'lucide:printer': 'lucide_printer',
  'lucide:settings': 'lucide_settings',
  'lucide:headphones': 'lucide_headphones',
  'lucide:wallet': 'lucide_wallet',
  'solar:screen-share-linear': 'solar_screen_share_linear',
  'solar:screen-share-bold': 'solar_screen_share_bold',
  'solar:bookmark-linear': 'solar_bookmark_linear',
  'mynaui:share': 'mynaui_share',
  chat_round: 'solar_chat_round_linear',
  'chat-round': 'solar_chat_round_linear',
};
