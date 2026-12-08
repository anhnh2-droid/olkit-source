/**
 * Bản đồ trang docs -> component thư viện, dùng CHUNG cho mọi guard đối chiếu
 * docs với mã (`check-bang-api.js`, `check-mac-dinh.js`).
 *
 * Để mỗi guard tự giữ một bản sao là chắc chắn lệch: thêm trang gộp vào guard
 * này mà quên guard kia thì guard kia lặng lẽ bỏ qua cả trang, đúng kiểu nợ đã
 * tích 17 bảng trên 4 trang trước đây.
 */

/**
 * Trang tài liệu hoá thêm component ở THƯ MỤC KHÁC — trang: [selector, ...].
 * Chỉ thêm khi trang thật sự có bảng riêng cho component đó.
 */
const KEO_THEM = {
  'modal-doc': ['ol-alert-dialog'],
  // /sidebar có thêm bảng cho `ol-app-nav` — component RIÊNG của sản phẩm,
  // nằm ở thư mục `app-nav/`. Không khai thì 5 dòng bảng bị báo oan là
  // "không ứng với input nào" vì guard chỉ gom họ theo tên trang.
  'sidebar-doc': ['ol-app-nav'],
  // `ol-segmented` ở /toggle: cùng họ "chọn chế độ" với công tắc, không đủ lớn
  // để có trang riêng.
  'toggle-doc': ['ol-segmented'],
};

/**
 * Trang GỘP nhiều component, tên thư mục docs KHÔNG phải một selector nào.
 * Không khai ở đây thì guard lặng lẽ bỏ qua cả trang.
 * Selector đầu danh sách đóng vai component "chính" khi in lỗi.
 */
const TRANG_GOP = {
  'checkbox-radio-doc': [
    'ol-checkbox',
    'ol-radio',
    'ol-checkbox-radio-form',
    'ol-checkbox-radio-group',
  ],
  // `ol-select` ĐÃ RỜI khỏi đây (2026-09-18): nó có trang riêng `/select` với
  // bảng API đủ 43 mục. Để lại trong nhóm này thì mọi input mới của nó bị báo
  // là "forms-doc thiếu công bố", trong khi trang /select đã công bố đủ.
  //
  // `ol-toggle` ĐÃ RỜI khỏi đây (2026-09-21), cùng lý do: trang `/toggle` có
  // bảng đủ 8 mục. Trước đó `forms-doc` "công bố" nó bằng cách nhét `color`,
  // `justifyBetween`, `description` vào bảng **`ol-toggle-input`** — chiều B
  // đạt nhưng người đọc bị dạy sai thẻ để đặt thuộc tính. Chiều C bắt ra.
  'forms-doc': [
    'ol-input',
    'ol-input-counter',
    'ol-toggle-input',
    'ol-textarea',
    'ol-label',
    'ol-helper',
    'ol-toggle-group',
  ],
  // `ol-item` tài liệu hoá ở /list-group: cùng cách xếp, chỉ khác thẻ bọc.
  'list-group-doc': ['ol-list-group', 'ol-list-group-item', 'ol-item'],
  // `ol-icon-stack` cùng trang với `ol-icon-shape`: hai cách trình bày icon.
  'icon-shape-doc': ['ol-icon-shape', 'ol-icon-stack'],
  'range-slider-doc': ['ol-range'],
  'menubar-doc': ['ol-menubar'],
  'resizable-doc': ['ol-resizable'],
  // Cả họ tải tệp một chỗ. `ol-file-input` vẫn có mẫu ở /forms, nhưng bảng API
  // và đủ biến thể (dropzone, maxSize, state) nằm ở đây.
  'file-upload-doc': [
    'ol-file-upload',
    'ol-file-item',
    'ol-file-dropzone',
    'ol-file-input',
    // Trình xem ảnh: ra đời cùng chế độ image/images của khung tải tệp.
    'ol-image-preview',
  ],
  'utilities-doc': [
    'ol-command',
    'ol-scroll-area',
    'ol-separator',
    'ol-aspect-ratio',
    'ol-empty',
    'ol-scrollspy',
    'ol-frame',
  ],
};

/**
 * Bảng mô tả TRƯỜNG CỦA INTERFACE chứ không phải input của component.
 * `toastConfigProperties` liệt kê `ToastConfig` — thứ truyền vào
 * `OlToastService.show()`, không có `input()` nào mang tên đó.
 */
const BANG_INTERFACE = new Set([
  'toastConfigProperties',
  // `OlMenubarMenu` / `OlMenubarItem` — hình dạng phần tử trong mảng `[menus]`.
  // Không có `input()` nào tên `label` hay `separatorBefore`; bỏ hai bảng này đi
  // thì người đọc không biết đặt gì vào mảng.
  //
  // CHÚ Ý: tập này khớp theo TÊN TRẦN của biến, không theo trang. Khai
  // `itemProperties` ở đây là miễn trừ bảng đó trên MỌI trang — lần đầu viết
  // đúng như vậy và 21 thuộc tính của `ol-accordion-item`, `ol-dropdown-item`,
  // `ol-tab` lập tức thành "không bảng nào công bố". Tên bảng interface phải
  // MANG TÊN COMPONENT.
  'menubarMenuProperties',
  'menubarItemProperties',
  // `SegmentedOption` — phần tử của `[options]` trong `ol-segmented`.
  'segmentedOptionProperties',
  // `ol-data-table`: trường của `DataTableColumn` (mảng `[columns]`),
  // `DataTableMenuItem` (menu dòng / "⋯") và các `ng-template[olDataTable…]`.
  'dataTableColumnFields',
  'dataTableMenuItemFields',
  'dataTableTemplateProperties',
]);

/**
 * Selector NỘI BỘ: component con chỉ do component chính tự dựng, entry không
 * export, app không viết thẻ đó bao giờ — input của chúng không thuộc API
 * công bố (check-bang-api) và lớp của chúng không cần xuất từ gói
 * (check-goi). Thêm vào đây phải đúng là KHÔNG export ở `index.ts` của entry.
 */
const SELECTOR_NOI_BO = new Set([
  'ol-data-table-row-menu', // menu dòng do ol-data-table mở (chuột phải, nút ⋯)
  'ol-data-table-header-filter', // ô lọc ở đầu cột do ol-data-table dựng
]);

module.exports = { KEO_THEM, TRANG_GOP, BANG_INTERFACE, SELECTOR_NOI_BO };
