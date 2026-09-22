# Nhật ký thay đổi

Mọi thay đổi đáng kể của `@edmicro/olkit`.

Bản này viết cho người dùng gói: chỉ kể thứ đi vào `dist/olkit`. Sửa ở docs app
(`src/`) không có trong đây vì gói publish không chứa nó.

---

## 1.1.2 — 2026-09-22

> ### ⚠ THAY ĐỔI PHÁ VỠ — đọc trước khi nâng cấp
>
> **`appendTo` mặc định đổi từ `null` sang `'body'`** ở bảy component:
> `ol-select`, `ol-datepicker`, `ol-date-range-picker`, `ol-timepicker`,
> `ol-autocomplete`, `ol-dropdown`, `ol-popover`.
>
> Lớp nổi của chúng nay treo thẳng vào `<body>` thay vì nằm trong cây DOM của
> component. Lợi: hết bị modal / drawer / bảng có `overflow: hidden` cắt, không
> phải tự biết mà bật nữa.
>
> **Ai bị ảnh hưởng:** CSS hoặc mã nhắm vào panel qua cây DOM —
> `.form-cua-toi ol-select .panel { … }` — sẽ không khớp nữa, và **hỏng im
> lặng**, không có lỗi nào báo.
>
> Mức độ: 30 spec của chính repo này vỡ ngay sau khi đổi.
>
> **Quay về hành vi cũ:** đặt `[appendTo]="null"` trên component đó.

Bản trợ năng và tương phản, cộng một thay đổi phá vỡ ở lớp nổi (khối trên).

Về **API**: không xoá thứ gì đã publish — mọi tên bị đổi đều giữ bí danh
`@deprecated`. Thứ phá vỡ là HÀNH VI MẶC ĐỊNH, không phải chữ ký hàm.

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

### Lớp nổi (`appendTo`)

- **Sửa lỗi nặng: click vào chính panel làm panel tự đóng.** Bảy component đều
  kiểm click-ra-ngoài bằng một phép duy nhất (`path.includes(host)` hoặc
  `host.contains(target)`), chỉ đúng khi panel là con của host. Với
  `appendTo="body"` panel đã ra `.ol-overlay-container` nên click vào nó bị coi
  là click ra ngoài.

  Hậu quả đo được: `ol-date-range-picker` trong modal — bấm ngày bắt đầu là
  popup đóng ngay, range cần hai ngày nên **không chọn nổi ngày kết thúc**.

- `OlOverlayContainer.getContainer()` nay tìm container đã có trong DOM trước
  khi tạo mới, thay vì mỗi injector một cái.

### Thanh cuộn ở chế độ tối

`color-scheme` chưa được khai ở đâu, nên trình duyệt không biết trang đang tối
và vẫn vẽ thanh cuộn **sáng** — vệt trắng chói trên nền tối. Nay `:root` khai
`light`, `.dark` khai `dark`, kèm kiểu dáng khớp thang màu (sáng `gray-200` ·
tối `gray-600`).

`color-scheme` cũng sửa luôn những thứ khác do trình duyệt vẽ: mũi tên
`<select>`, nút tăng giảm `<input type="number">`, lịch `<input type="date">`,
nền ô nhập tự điền.

### Sửa lỗi thêm

- **`ol-datepicker` popup hai tháng** — cột phím tắt và hai lịch không nằm
  ngang hàng: `w-full` buộc khối lịch xuống dòng dưới, popup cần 554px trong
  khi chỗ trống chỉ 358px nên bị cắt mất hàng ngày cuối và footer. Nay
  `md:w-auto`; nội dung cần giảm còn 402px.
- **Footer của popup** cuộn theo vùng lịch nên nút "Xác nhận" phải cuộn mới
  thấy. Nay footer ghim lại, chỉ vùng ngày cuộn.
- **`ol-date-range-picker variant="joined"` không nghe `[size]`** — khoá cứng
  `text-sm py-2` nên mọi cỡ đều ra 36px. Nay theo đúng thang họ form:
  `sm` 36 · `base` 40 · `lg` 48 · `xl` 52 (px).
- **`ol-sidebar-item` và `ol-navbar-item`** — di chuột vào mục đang mở thì nền
  đặc brand bị thay bằng xám nhạt, mục active trông như mất trạng thái.
  Nguyên nhân: `:hover` tính như một class nên thắng `bg-brand` bất kể thứ tự.
  Nay hover chỉ áp cho mục không active; mục active hover thì **đậm thêm**.

### Ghi chú cho người nâng cấp

Ngoài `appendTo` ở khối đầu, không có thay đổi phá vỡ nào khác. Các tên dưới
đây vẫn dùng được nhưng đã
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
