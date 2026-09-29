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
  check: 'lucide:check',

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
  close: 'lucide:x',
  x: 'lucide:x',

  minus: 'lucide:minus',

  /**
   * `plus` phải là DẤU CỘNG THUẦN, cặp với `minus` ngay trên — cùng lớp lỗi
   * với `check` và `close`.
   *
   * Registry KHÔNG có khoá `plus` trần (tra 13.241 khoá: chỉ `plus-minus`,
   * `user-plus`, `user-plus-rounded`, và `lucide:plus` / `mynaui:plus`). Tên
   * `plus` rơi vào một icon CÓ VÒNG TRÒN qua đường tra khác.
   *
   * Đo /forms 2026-09-17 trên `ol-input-counter`: nút `minus` render 1 path
   * trần, nút `plus` ngay cạnh render kèm `<circle>` — hai nút cùng cặp mà
   * một có vòng một không, lệch thấy rõ.
   */
  plus: 'lucide:plus',
  share: 'screen-share',
  'share-nodes': 'screen-share',
  print: 'printer',
  'file-copy': 'file',
  'file-copy-alt': 'file',
  'floppy-disk-alt': 'bookmark',
  'search-minimalistic': 'minimalistic-magnifer',
  'box-shadow': 'layers',
  'grid-ruler': 'widget',
  sparkles: 'star-shine',
  'avatar-user': 'user-circle',
  pattern: 'three-squares',
  illustration: 'photo',
  'logo-wave': 'onluyen-logo',
  list: 'reorder',
  palette: 'palette',
  sun: 'sun',
  moon: 'moon',
  code: 'code-file',
  bars: 'menu',
  hamburger: 'menu',
  'hamburger-menu': 'menu',
  'inbox-full': 'inbox',
  'academic-cap': 'square-academic-cap',
  'adjustments-horizontal': 'sort-horizontal',
  'adjustments-vertical': 'sort-vertical',
  'alert-circle': 'danger-circle',
  'alert-triangle': 'danger-triangle',
  'align-center': 'mynaui:text-align-center',
  'align-justify': 'lucide:text-align-justify',
  'angle-down': 'chevron-down',
  'angle-left': 'chevron-left',
  'angle-right': 'chevron-right',
  'arrow-right-to-bracket': 'lucide:arrow-right-to-line',
  'arrows-repeat': 'mynaui:repeat',
  'backward-step': 'lucide:step-back',
  caption: 'lucide:closed-caption',
  'cash-register': 'solar:cash-out-outline',
  'chevron-sort': 'sort',
  'code-branch': 'lucide:git-branch',
  'desktop-computer': 'lucide:computer',
  'dots-horizontal': 'menu-dots',
  envelope: 'letter',
  expand: 'lucide:expand',
  'file-circle-plus': 'mynaui:file-plus',
  'file-lines': 'file-text',
  'forward-step': 'lucide:step-forward',
  'insert-table-alt': 'mynaui:table',
  'letter-italic': 'lucide:italic',
  'letter-underline': 'lucide:underline',
  'life-saver': 'lucide:life-buoy',
  'list-music': 'lucide:list-music',
  'mail-box': 'lucide:mailbox',
  'message-square': 'lucide:message-square',
  messages: 'mynaui:chat-messages',
  'ordered-list': 'lucide:list-ordered',
  'phone-hangup': 'lucide:phone-off',
  photograph: 'photo',
  'share-2': 'lucide:share-2',
  'text-size': 'lucide:type',
  'text-slash': 'lucide:remove-formatting',
  'user-headset': 'lucide:headset',
  'video-camera': 'lucide:video',
  'volume-up': 'lucide:volume-2',
};
