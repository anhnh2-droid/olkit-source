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
  'forms-doc': [
    'ol-input',
    'ol-input-counter',
    'ol-toggle-input',
    'ol-select',
    'ol-textarea',
    'ol-label',
    'ol-helper',
    'ol-toggle',
    'ol-toggle-group',
  ],
  'range-slider-doc': ['ol-range'],
  'utilities-doc': ['ol-command', 'ol-scroll-area', 'ol-separator', 'ol-aspect-ratio', 'ol-empty'],
};

/**
 * Bảng mô tả TRƯỜNG CỦA INTERFACE chứ không phải input của component.
 * `toastConfigProperties` liệt kê `ToastConfig` — thứ truyền vào
 * `OlToastService.show()`, không có `input()` nào mang tên đó.
 */
const BANG_INTERFACE = new Set(['toastConfigProperties']);

module.exports = { KEO_THEM, TRANG_GOP, BANG_INTERFACE };
