# BUG-040 — Popup lịch của `ol-datepicker` / `ol-date-range-picker` neo vào host, không vào ô nhập

Trạng thái: **ĐÃ SỬA 2026-12-10**.
**Lỗi thư viện** (`@edmicro/olkit/datepicker`).

Cùng lỗi với [BUG-039](BUG-039-panel-neo-vao-host-thay-vi-o-nhap.md). Bản sửa
BUG-039 (commit `ad963437`) chỉ sửa `ol-select`, `ol-autocomplete`,
`ol-timepicker` và bỏ sót họ datepicker. `OlDatepickerDirective`
(`input[olDatepicker]`) không có nhãn hay chữ trợ giúp bọc quanh ô nên không
nằm trong phạm vi.

---

## 1. Hiện tượng

Giống BUG-039, áp cho popup lịch:

- Trong một hàng form (flex/grid, `align-items: stretch` mặc định), ô ngày bị
  kéo cao theo ô cao nhất trong hàng; mở ra thì popup nằm dưới đáy host, cách ô
  một khoảng trống, thay vì 6px ngay dưới ô.
- Có `helperText`: popup mở **dưới** dòng chữ trợ giúp, không sát ô.
- `labelPosition="left"`: popup bắt đầu ở mép trái của **nhãn**, không ở mép ô.

---

## 2. Đo

Chưa đo trên Chrome thật. Lỗi xác định bằng đọc mã (mục 3) và khoá bằng spec
jsdom giả toạ độ (mục 5) — các số dưới là kết quả của spec trên mã trước và sau
khi sửa, không phải số đo trình duyệt.

Host 400×200 ở (100, 100) (bị hàng flex kéo cao), ô 400×40 ở (100, 124),
`offset` 6:

|                                             | trước khi sửa             | sau khi sửa       |
| ------------------------------------------- | ------------------------- | ----------------- |
| `top` của popup                             | 306px (đáy host + 6)      | 170px (đáy ô + 6) |
| `top` có `helperText` (host 86)             | 192px (dưới chữ trợ giúp) | 170px             |
| `labelPosition="left"` `left` (ô ở x = 240) | 100px (mép nhãn)          | 240px (mép ô)     |
| `floatingLabel` filled `top` (ô 120–160)    | 306px                     | 166px (đáy ô + 6) |

Cùng số cho `ol-datepicker` và cả hai dạng `variant` của `ol-date-range-picker`
(với `dual-inputs`, ô neo là lưới hai cột — mục 4).

---

## 3. Nguyên nhân

`datepicker.component.ts` và `date-range-picker.component.ts` gọi
`trackPopupMaxHeight(this.hostEl.nativeElement, el)` (`utils/popup-height.ts`)
— ô neo là HOST. Host chứa `ol-field-label` (trên hoặc bên trái), khung ô và
chữ trợ giúp, và trong hàng flex/grid còn bị kéo cao. Floating UI đặt popup
`bottom-start` của ô neo, nên popup theo đáy và mép trái của host.

`trackPopupMaxHeight` là bản sao riêng của `trackOverlayPosition`
(`@edmicro/olkit/core`) — cùng `offset` 6, `padding` 12, cùng thứ tự
middleware, cùng ghi `data-placement` — chỉ khác tên biến trần chiều cao
(`--ol-dp-max-height`). Vì là bản sao nên nó không nhận tuỳ chọn `topEdgeEl` mà
BUG-039 thêm vào bản gốc.

---

## 4. Cách sửa

Bỏ `utils/popup-height.ts`, gọi thẳng `trackOverlayPosition` với
`{ maxHeightVar: '--ol-dp-max-height', topEdgeEl: <khung ngoài> }`. Mặc định
của nó trùng `trackPopupMaxHeight` nên ngoài ô neo không gì khác đổi; popup lịch
vẫn đọc `--ol-dp-max-height`. Không truyền `matchWidth` — popup lịch có bề rộng
riêng.

Ô neo, đọc qua `viewChild` trong `effect` lúc mở (đều nằm trong nhánh
không-`inline`, nên luôn có khi popup mở):

- `ol-datepicker`: `#inputEl` — chính là `.ol-field-box`.
- `ol-date-range-picker` `joined`: khung `.ol-field-box` chứa hai ô (thêm
  `#fieldBox`).
- `ol-date-range-picker` `dual-inputs`: lưới `grid grid-cols-1 sm:grid-cols-2`
  bọc hai cột "Từ" / "Đến" (thêm `#dualInputs`). Đáy lưới là đáy hai ô trên
  desktop, đáy ô "Đến" trên mobile (hai ô xếp dọc) — popup luôn nằm dưới ô
  cuối. Mép trên lưới là mép trên nhãn "Từ"/"Đến", nên với lưới này `topEdgeEl`
  không đổi gì.

`topEdgeEl` = khung nhãn + ô + chữ trợ giúp (`<div [class]="stackClasses()">`,
thêm `#fieldRoot`), như BUG-039: khi hết chỗ dưới và popup lật lên, đáy popup =
mép trên khung − 6px, tức nằm TRÊN nhãn `top` / hàng nhãn nổi thay vì đè lên.
Khung này không bị kéo giãn (cha của nó là thẻ `inline-block` ngoài cùng).

### Còn lại

- `dual-inputs` + `labelPosition="left"`: mỗi cột là một lưới nhãn trái + ô,
  nên mép trái lưới hai cột vẫn là mép nhãn "Từ" — popup sát dưới ô nhưng bắt
  đầu ở mép nhãn. Chấp nhận: ô neo phải phủ cả hai cột để popup nằm dưới ô
  cuối khi hai ô xếp dọc trên mobile, mà cột nào cũng bắt đầu bằng nhãn riêng.
- Nhãn nổi kiểu `outlined` lật lên vẫn đè 4–6px phía trên nhãn, như BUG-039 mục
  4 — chưa làm.

---

## 5. Kiểm tra

- Spec mới `projects/olkit/datepicker/src/datepicker-overlay-anchor.spec.ts`
  (22 ca), giả `getBoundingClientRect` cho host, ô và khung ngoài rồi đọc
  `top`/`left`/`data-placement` Floating UI ghi vào popup:
  - `ol-datepicker`, `ol-date-range-picker` `joined`: host cao hơn ô, có
    `helperText`, `labelPosition="left"`, `floatingLabel` filled; hết chỗ dưới
    (giả `offsetHeight` popup 200px): lật lên trên nhãn `top`, trên hàng nhãn
    nổi, `labelPosition="left"` sát trên ô, đủ chỗ dưới thì không đổi.
  - `dual-inputs`: host cao hơn ô, `helperText`, mobile xếp dọc (dưới ô "Đến"),
    `labelPosition="left"` (sát dưới ô, mép trái là mép nhãn "Từ"),
    `floatingLabel` filled, lật lên trên nhãn.
  - `ol-datepicker` và `dual-inputs` kiểm thêm trần chiều cao vẫn ghi vào
    `--ol-dp-max-height`.
- Đối chứng trên mã trước khi sửa: 15/22 đỏ. 7 ca xanh là các ca lật lên nhãn
  `top` / nhãn nổi và ca đủ chỗ dưới — ở đó host trùng khung ngoài nên neo host
  cũng ra cùng số.
- Đối chứng bỏ `topEdgeEl` (giữ ô neo mới): 4/22 đỏ — các ca lật lên nhãn `top`
  / nhãn nổi của `ol-datepicker` và `joined`. Ca lật lên của `dual-inputs` vẫn
  xanh vì lưới hai cột đã gồm nhãn.
- Sau khi sửa: 22/22 xanh; toàn bộ spec `datepicker/` (10 file, 189 ca) xanh.
- Bỏ khối `trackPopupMaxHeight — hợp đồng dọn dẹp` trong
  `popup-responsive.spec.ts` cùng với hàm; `trackOverlayPosition` có spec riêng
  ở `projects/olkit/core/src/services/overlay-position.spec.ts`.
- **Chưa đo trên Chrome thật** — chỉ kiểm bằng spec jsdom.
