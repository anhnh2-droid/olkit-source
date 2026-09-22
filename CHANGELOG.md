# Nhật ký thay đổi

Mọi thay đổi đáng kể của `@edmicro/olkit`.

Bản này viết cho người dùng gói: chỉ kể thứ đi vào `dist/olkit`. Sửa ở docs app
(`src/`) không có trong đây vì gói publish không chứa nó.

---

## 1.1.2 — 2026-09-22

Bản trợ năng và tương phản. **Tương thích ngược hoàn toàn** — mọi tên bị đổi
đều giữ bí danh `@deprecated`, không xoá thứ gì đã publish.

28 commit chạm mã nguồn thư viện, 44 component.

### Thêm

- **`ProgressBarService`** cùng hai component `ol-progress-bar-top` và
  `ol-loading-overlay` — thanh tiến trình neo mép trên màn hình và lớp phủ chặn
  thao tác trong lúc chờ. Ba export mới trong `public-api.ts`.
- **`nodeTemplate` cho `ol-tree`** — cho phép thay cách vẽ từng nút bằng
  template riêng.
- **Nút chỉ có icon tự sinh tooltip** từ `ariaLabel`. Trước đây phải tự đặt
  `tooltipText` trùng lặp; nay `ol-button` lấy luôn từ `ariaLabel` khi
  `iconOnly` bật.

### Trợ năng

- **`ariaLabel` cho cả 8 component họ form** (`ol-input`, `ol-textarea`,
  `ol-select`, `ol-checkbox`, `ol-radio`, `ol-toggle`, `ol-range`,
  `ol-timepicker`). Đo trước khi sửa: **0/8** component có cách đặt tên trợ
  năng khi không dùng `label` nhìn thấy được. `ol-select` và `ol-timepicker`
  thêm `aria-labelledby`.
- **43 nút chỉ có icon** trước đây câm với trình đọc màn hình — nay đều có tên.
  Thêm ở `ol-carousel` và `ol-tree`.
- **`ol-collapse` ẩn khỏi cây trợ năng khi gập**, và `ol-button` chuyển tiếp
  thuộc tính `aria-*` xuống thẻ `<button>` thật bên trong.
- **`ol-dual-range` có tên cho từng tay cầm**; panel mobile của `ol-tabs` không
  còn mồ côi (trước đây `aria-controls` trỏ tới id không tồn tại).

### Tương phản màu

Đo bằng Chrome trên 14 trang, **5.547 phần tử**, cả chế độ sáng và tối: **0
lỗi** WCAG AA sau khi sửa.

- **`ol-banner`** — chip nhãn dùng `bg-white/20` làm sáng nền lên 20%, nên chữ
  trắng tụt xuống **3,56** ở chế độ tối. Đổi sang `bg-black/20`, lên **6,78**.
  Biến thể `dark` giữ nguyên `bg-white/10` vì nền nó vốn tối.
- **`ol-checkbox`/`ol-radio` biến thể `card`** — nền thẻ ghim `bg-white` cạnh
  nhãn dùng token, nên ở chế độ tối là **chữ trắng trên nền trắng: tỷ lệ
  1,00**, biến mất hoàn toàn. Đổi sang token `bg-neutral-primary`. Ô vuông và ô
  tròn bên trong **vẫn giữ** `bg-white` — đó là mặt trong của ô đánh dấu, phải
  trắng ở cả hai chế độ.
- **Bộ đếm của `ol-avatar-group`** trượt tương phản ở chế độ tối.
- **`ol-spinner` màu `danger`** dùng màu thô, đổi sang token.
- Token `--text-body` và `--text-body-subtle` ở nhánh tối đổi từ `gray-400`
  sang `gray-300`.

### Sửa lỗi

**`ol-datepicker`** — 8 commit, nhóm lỗi lớn nhất của bản này:

- Bỏ hàng ngày thừa, Việt hoá nhãn nút, sửa hiển thị ở màn hình nhỏ.
- Popup **tự lật lên trên** khi ô nhập nằm sát đáy màn hình. Áp dụng luôn cho
  `ol-select`, `ol-autocomplete` và `ol-timepicker`.
- Hai lịch cạnh nhau cao bằng nhau; lịch nhúng không còn ăn theo trần chiều cao
  của popup nổi.
- Chiều cao ô nhập về đúng thang cỡ của họ form, bo góc khớp hoàn toàn
  `ol-input`.
- Dải ngày đã chọn dùng màu `brand` theo Figma, không phải xám.

**Overlay và panel:**

- `FocusTrapService` **khoá cuộn trang nền** khi overlay mở, và bù đúng chiều
  rộng thanh cuộn nên nội dung không giật ngang. Đếm số overlay đang mở nên
  hai overlay lồng nhau không mở khoá sớm.
- Panel chọn không còn cuộn ngang.

**Khác:**

- **`ol-select`** — chưa chọn gì thì không tô sẵn mục đầu tiên nữa.
- **`ol-toast-container`** thêm `OnPush`.
- **Màu trạng thái active** của `ol-sidebar` và `ol-navbar` sang nền đặc kèm
  gạch mép trái.
- **`ol-pagination`** gộp bí danh: `type` thay `variant`, `pageIndex` thay
  `currentPage` — cả hai tên cũ vẫn chạy, đánh `@deprecated`.

### Theme

**Bốn theme phụ `minimal`, `enterprise`, `playful`, `mono` đã gỡ.** Chúng là
661 dòng trong `tokens.css` không ứng với bất kỳ thiết kế Figma nào. Cơ chế
`data-theme` giữ nguyên.

> Nếu mã của bạn đặt `data-theme="minimal"` (hoặc ba tên còn lại), phần tử đó
> nay rơi về token mặc định Ôn Luyện. Không lỗi, nhưng màu sẽ khác.

Thay vào đó có khung `[data-theme="tieu-hoc"]`, **hiện còn rỗng** — đặt vào
chưa có tác dụng gì.

### Ghi chú cho người nâng cấp

Không có thay đổi phá vỡ. Các tên dưới đây vẫn dùng được nhưng đã
`@deprecated`, sẽ bỏ ở bản major sau:

| tên cũ                           | dùng thay              |
| -------------------------------- | ---------------------- |
| `boDau()`                        | `stripDiacritics()`    |
| `OlSelect.mo()` / `.dong()`      | `.open()` / `.close()` |
| `OlOverlayContainer.capZIndex()` | `.nextZIndex()`        |
| `OlOverlayContainer.gan()`       | `.attach()`            |
| `OlPagination.variant`           | `.type`                |
| `OlPagination.currentPage`       | `.pageIndex`           |
| `size="md"`                      | `size="base"`          |

---

## 1.1.1 và trước đó

Chưa ghi nhật ký. Xem lịch sử git.
