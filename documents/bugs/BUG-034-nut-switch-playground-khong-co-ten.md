# BUG-034 — Công tắc trong playground docs không có tên trợ năng: **133 nút / 50 trang**

Trạng thái: **ĐÃ SỬA 2026-09-23** — xem mục 6.
Ngày ghi: 2026-09-23 · **cổng 4201**, viewport 1440×900.
**Lỗi DOCS APP**, không phải lỗi thư viện. Một chỗ sửa, sửa hết cả 50 trang.

---

## 1. Đo

Quét 64 route: **133 nút không có tên đọc được** — không chữ, không
`aria-label`, không `aria-labelledby`, không `.sr-only`, không `title`.

```
 13  select        9  autocomplete    6  forms
  5  buttons       5  drawer          … và 45 trang khác
```

Toàn bộ là một loại: `<button role="switch">` của `app-doc-playground`, mỗi
control kiểu `boolean` sinh một nút.

---

## 2. Vì sao `<label for>` không cứu được

Mã hiện tại có nhãn ngay cạnh, nhưng nhãn **không gắn vào nút**:

```html
<label class="…" for="pg-ol-select-matchTriggerWidth"> matchTriggerWidth </label>
<button type="button" role="switch" [id]="'pg-' + tag() + '-' + control.name" …>
```

`<label for>` chỉ gắn được vào phần tử **labelable**: `input`, `select`,
`textarea`, `button`, `output`, `meter`, `progress`.

`<button>` **có** trong danh sách đó theo HTML spec — nhưng trình đọc màn hình
lấy tên nút theo thứ tự: nội dung → `aria-labelledby` → `aria-label` →
`title`. **`<label for>` không nằm trong chuỗi đó cho `<button>`**, nên nút vẫn
là "nút không tên".

Đo xác nhận trên `/select`: 13 nút `role="switch"`, tất cả nằm trong
`app-doc-playground`, tất cả có `<label for>` kề bên, tất cả **không có tên**.

---

## 3. Ảnh hưởng

Người dùng trình đọc màn hình nghe **"nút, công tắc, đang bật"** — không biết
công tắc gì. Playground có 10–20 control mỗi trang thì không dùng được.

Không ảnh hưởng người dùng thư viện `@edmicro/olkit`: `ol-toggle` của thư viện
dùng `<input type="checkbox">` bọc trong `<label>`, đúng chuẩn. Đây chỉ là
trang tài liệu.

---

## 4. Cách sửa — một dòng

[doc-playground.component.html:104](src/app/common/doc-playground/doc-playground.component.html)

```html
<button
  type="button"
  role="switch"
  [id]="'pg-' + tag() + '-' + control.name"
  [attr.aria-labelledby]="'pg-lb-' + tag() + '-' + control.name"   <!-- THÊM -->
  …
```

và cho `<label>` một `[id]` tương ứng. Hoặc gọn hơn:

```html
[attr.aria-label]="control.name"
```

Cách thứ hai đơn giản hơn nhưng bỏ mất phần `hint` nếu control có.

**Nên kèm guard:** `check-nut-khong-nhan.js` đã tồn tại và gác đúng loại lỗi
này.

*Đính chính khi sửa:* guard **đã** quét cả `src/app` — phỏng đoán "thiếu phạm
vi" ở trên là **sai**. Lỗ hổng thật nằm ở điều kiện: nó chỉ gác nút **có icon
bên trong** (`/<ol-icon|<svg|<img/`), mà công tắc playground dựng bằng hai
`<span>` trang trí nên lọt qua.

---

## 5. Hai nhóm nhỏ hơn, quét cùng lượt

### 5.1 Input không nhãn — 22 lượt

```
  7  datepicker     4  navbar      4  pagination
  2  blocks         2  table       … 3 trang khác
```

Chưa soi từng ca. Một phần có thể là ô nhập trong demo docs, cần kiểm trước
khi kết luận.

### 5.2 Heading nhảy bậc — 6 lượt

```
  3  device-mockup    1  alerts    1  stepper    1  chart
```

Ví dụ `h2` → `h4`, bỏ qua `h3`. Người dùng trình đọc màn hình duyệt theo cấu
trúc tiêu đề sẽ thấy mục lục hụt một tầng.

### 5.3 Ảnh thiếu `alt` — **0 lượt** ✅

Không có ảnh nào thiếu. Ghi lại để lần sau khỏi quét lại.

---

## 6. Đã sửa

### 6.1 Nút switch — thêm `aria-labelledby`

`<label>` nhận thêm `[id]="'pg-lb-' + tag() + '-' + control.name"`, nút trỏ
vào bằng `[attr.aria-labelledby]`. Đo lại 64 route: **133 → 0**.

### 6.2 Guard — đổi điều kiện, không phải đổi phạm vi

`chiCoIcon()` → `khongCoChu()`: chỉ hỏi "nút này có chữ để đọc không?", bỏ
đòi hỏi phải có icon.

Đổi xong guard bắt thêm **8 ca**, truy từng cái:

| ca | kết luận |
|---|---|
| `ol-dropdown`, `ol-popover` bọc `<ng-content>` | sai dương — chữ do nơi gọi truyền |
| `ol-bottom-nav` bọc `ngTemplateOutlet` | sai dương — cùng lý do |
| 4 ca ở docs | sai dương — **chú thích** nhắc chữ `<button>`, regex bắt nhầm |
| nút avatar `/dropdown` | **lỗi thật** — đã thêm `aria-label="Mở menu tài khoản"` |

Ba nhánh miễn trừ đều kèm mẫu thử nhúng. Chú thích bị thay bằng khoảng trắng
**cùng độ dài** trước khi quét, để số dòng báo lỗi không lệch.

Tiêm lại lỗi gốc (xoá `aria-labelledby`) thì guard đỏ — bản cũ thì không.
