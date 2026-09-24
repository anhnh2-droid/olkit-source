# BUG-030 — Control không có tên cho trợ năng: `ol-select` 32/32 · `ol-carousel` 9/16

Trạng thái: ✅ **ĐÃ SỬA** (kiểm 2026-09-24) — Có spec `form-family-a11y-name.spec.ts` gác tên trợ năng cho cả họ form.

> Dòng trạng thái cũ: _**CHƯA SỬA** — tài liệu nghiên cứu._
> Ngày ghi: 2026-09-21 · Đo ở **cổng 4200**, viewport 1280×900.
> **Lỗi thư viện.** Ảnh hưởng mọi consumer.

Phát hiện bằng **cây trợ năng** (`agent-browser snapshot -i`), không phải quét
thuộc tính — cách quét cũ bỏ sót vì `label[for]` _có mặt_ trong HTML.

---

## 1. Đo — quét cây trợ năng 12 trang

Đếm node điều khiển **không có tên** (dòng dạng `- button [ref=…]` thay vì
`- button "Tên" [ref=…]`):

| trang         | node | không tên |
| ------------- | ---: | --------: |
| `/select`     |  404 |    **32** |
| `/forms`      |  598 |    **13** |
| `/carousel`   |  142 |     **9** |
| `/table`      |  301 |     **7** |
| `/buttons`    |  609 |         0 |
| `/tabs`       |  293 |         0 |
| `/modal`      |  269 |         0 |
| `/drawer`     |  177 |         0 |
| `/navbar`     |  261 |         0 |
| `/sidebar`    |  240 |         0 |
| `/pagination` |  429 |         0 |
| `/rating`     |  164 |         0 |

8/12 trang sạch → phép đo **không** bị sai dương hệ thống.

---

## 2. 🔴 `ol-select` — **32/32** combobox không có tên

```
tổng [role=combobox] : 32
có aria-label/labelledby : 0
```

Cây trợ năng đọc ra:

```
- combobox [expanded=false]: Chọn...
- combobox [expanded=false]: Toán Xoá lựa chọn
```

Chỉ có **giá trị**, không có **tên**. Người dùng nghe "combobox, Chọn…" mà
không biết đang chọn cái gì.

### Nguyên nhân — `label[for]` KHÔNG đặt tên cho `<div>`

[`select.component.html:4-5`](../../projects/olkit/src/lib/forms/select/select.component.html#L4):

```html
<label [for]="inputId()" class="…"><span>{{ label() }}</span></label>
```

[`select.component.html:38-44`](../../projects/olkit/src/lib/forms/select/select.component.html#L38):

```html
<div
  [id]="inputId()"
  role="combobox"
  tabindex="0"
  [attr.aria-expanded]="isOpen()"
  [attr.aria-controls]="listboxId()"
  [attr.aria-activedescendant]="activeOptionId()"
>
  ← KHÔNG có aria-labelledby
</div>
```

Id khớp nhau, nhưng combobox là **`<div>`**, mà `<label for>` chỉ đặt tên cho
**form control gốc** (`input`, `select`, `textarea`, `button`…), **không** cho
`<div>` dù có `role`. Nên nhãn hiển thị đẹp trên màn hình nhưng trợ năng không
thấy.

Đo xác nhận: `theCuaCombobox: "div"`, `chuLabel: "Chọn môn học"`,
`labelFor: "ol-select-0"`, `idCombobox: "ol-select-0"` — khớp hoàn toàn mà vẫn
không có tên.

Thêm nữa: `ol-select` **không có input `ariaLabel`** (`grep ariaLabel` → 0), nên
nơi gọi cũng không tự vá được.

### Cách sửa

Cho `<label>` một `id` rồi trỏ bằng `aria-labelledby`:

```html
<label [id]="inputId() + '-label'" [for]="inputId()">…</label>
…
<div
  [id]="inputId()"
  role="combobox"
  [attr.aria-labelledby]="label() ? inputId() + '-label' : null"
  [attr.aria-label]="!label() ? (ariaLabel() || null) : null"
></div>
```

Và thêm input `ariaLabel` cho ca **không có nhãn hiển thị** (ô tìm kiếm trong
thanh công cụ chẳng hạn).

> Giữ `[for]` trên `<label>`: bấm nhãn vẫn nên focus vào combobox. Đo lại sau
> khi sửa xem hành vi bấm nhãn còn chạy không — `for` trỏ `<div>` có thể vốn
> đã không có tác dụng, lúc đó cần `(click)` thủ công.

---

## 3. 🔴 `ol-carousel` — **9/16** nút không có tên

```
nút trong ol-carousel : 16
không có tên          : 9
```

[`carousel.component.html`](../../projects/olkit/src/lib/carousel/carousel.component.html) —
ba loại nút, **không loại nào** có `aria-label`:

| dòng | nút                           | có `aria-label`? |
| ---: | ----------------------------- | ---------------- |
|   28 | chấm chỉ báo (`goTo($index)`) | ❌               |
|   40 | lùi (`prev()`)                | ❌               |
|   52 | tiến (`next()`)               | ❌               |

Nút chỉ báo có `[attr.aria-current]` — tức **đã nghĩ tới trợ năng** nhưng thiếu
tên. Người dùng nghe "nút, nút, nút" không biết là gì.

### Cách sửa

```html
<!-- chấm chỉ báo -->
<button
  [attr.aria-label]="'Tới slide ' + ($index + 1)"
  [attr.aria-current]="activeIndex() === $index"
>
  <!-- lùi / tiến -->
  <button aria-label="Slide trước">
    <button aria-label="Slide sau"></button>
  </button>
</button>
```

Chuỗi hiển thị tiếng Việt — khớp quy ước repo.

---

## 4. `/forms` 13 node — `ol-input` không có nhãn trong demo

15 ô `input` trong `ol-input` không có tên. Khác hai ca trên: `ol-input` dùng
`<input>` **thật**, nên `label[for]` **có** tác dụng — vấn đề là **demo không
truyền `label`**.

Cần xem từng chỗ: demo cố ý khoe ô không nhãn (hợp lệ nếu có `placeholder` +
`aria-label`) hay quên. Nếu `ol-input` cho phép không nhãn thì nên có input
`ariaLabel` để nơi gọi vá — **kiểm trước khi sửa**, đừng thêm nhãn bừa vào demo.

---

## 5. `/table` 7 node — checkbox chọn hàng

Checkbox trong bảng (`table-doc.component.html:176`, `:215`) không có tên. Mỗi
hàng cần `aria-label` kiểu `"Chọn hàng Nguyễn Văn A"`, và ô ở đầu bảng cần
`"Chọn tất cả"`. Đây là **lỗi demo**, vì `ol-checkbox` có `label`.

---

## 6. Nghiệm thu

```js
console.log(location.port, location.pathname);
// Cách CHẮC CHẮN nhất: đọc cây trợ năng, đếm node không tên.
// Quét thuộc tính KHÔNG đủ — label[for] có mặt trong HTML nhưng vô tác dụng với <div>.
const cbs = [...document.querySelectorAll('[role=combobox]')];
console.log('combobox:', cbs.length); // ĐỐI CHỨNG DƯƠNG: 0 = selector hỏng
console.log(
  'không tên:',
  cbs.filter((x) => !x.getAttribute('aria-label') && !x.getAttribute('aria-labelledby')).length,
); // PHẢI = 0

const b = [...document.querySelectorAll('ol-carousel button')].filter(
  (x) => x.getBoundingClientRect().height > 0,
);
console.log(
  'nút carousel không tên:',
  b.filter((x) => !(x.textContent || '').trim() && !x.getAttribute('aria-label')).length,
); // PHẢI = 0
```

Rồi kiểm lại bằng `agent-browser snapshot -i`: không còn dòng
`- combobox [` / `- button [` (thiếu chuỗi tên trong nháy kép).

---

## 7. Một nghi vấn đã BÁC BỎ trong cùng lượt

Quét thuộc tính báo **2 nút `role="switch"` không tên** trong playground
(`doc-playground.component.html:104-110`). Nhưng cây trợ năng đọc ra:

```
- switch "linear" [checked=false]
- switch "clickable" [checked=true]
```

**Có tên.** `label[for]` **CÓ** tác dụng với `<button role="switch">` vì
`<button>` là form control gốc — khác hẳn ca `<div role="combobox">` ở mục 2.

Bài học: `label[for]` đặt tên được cho `<button>` nhưng **không** cho `<div>`.
Đây đúng là lý do phải dùng **cây trợ năng** làm trọng tài, không phải quét
thuộc tính.
