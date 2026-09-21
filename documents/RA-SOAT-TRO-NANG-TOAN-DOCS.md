# Rà soát trợ năng toàn bộ docs — quét 47 trang bằng cây trợ năng

Ngày đo: 2026-09-21 · **cổng 4200**, viewport 1280×900.
Công cụ: `agent-browser snapshot -i` (cây trợ năng), **không** phải quét thuộc tính.

> Đây là bản tổng hợp. Chi tiết từng lỗi ở [BUG-030] và [BUG-031].

---

## 1. Vì sao phải dùng cây trợ năng

Quét thuộc tính (`aria-label`, `label[for]`, `closest('label')`) **sai cả hai
chiều**, đã bắt được trong cùng phiên:

| ca                                              | quét thuộc tính | cây trợ năng  | ai đúng |
| ----------------------------------------------- | --------------- | ------------- | ------- |
| `<div role="combobox">` + `<label for>` khớp id | "có tên"        | **không tên** | cây     |
| `<button role="switch">` + `<label for>`        | "không tên"     | **có tên**    | cây     |
| `ol-toggle` có `<label>` bọc **rỗng**           | "có tên"        | **không tên** | cây     |

Lý do: `<label for>` đặt tên cho **form control gốc** (`input`, `button`,
`select`, `textarea`) nhưng **không** cho `<div>` dù có `role`. Và
`closest('label')` không biết nhãn đó **rỗng chữ**.

---

## 2. Kết quả toàn bộ — 47 trang

### 🔴 Có control không tên (9 trang)

| trang             | node | không tên | thuộc về                                   |
| ----------------- | ---: | --------: | ------------------------------------------ |
| `/timepicker`     |  277 |    **39** | 🔴 lib — `<div role=combobox>`             |
| `/select`         |  404 |    **32** | 🔴 lib — `<div role=combobox>`             |
| `/checkbox-radio` |  397 |    **29** | 🔴 lib — `inputId` mặc định rỗng           |
| `/tree`           |  205 |    **22** | 🔴 lib — nút gập/mở                        |
| `/forms`          |  598 |    **13** | lib+docs — thiếu `ariaLabel`               |
| `/toggle`         |  168 |    **11** | lib+docs — thiếu `ariaLabel`               |
| `/carousel`       |  142 |     **9** | 🔴 lib — chỉ báo/prev/next                 |
| `/table`          |  301 |     **7** | docs — checkbox chọn hàng                  |
| `/list-group`     |  157 |     **4** | lib+docs — `ol-checkbox` thiếu `ariaLabel` |
| `/range-slider`   |  167 |     **4** | 🔴 lib — xem [BUG-025]                     |
| `/blocks`         |  206 |     **2** | lib+docs — ô tìm kiếm/email                |

### ✅ Sạch (34 trang)

```
/buttons /tabs /modal /drawer /navbar /sidebar /pagination /rating
/autocomplete /floating-label /accordion /bottom-nav /breadcrumb /popover
/speed-dial /gallery /timeline /chat-bubble /command /colors /typography
/patterns /dashboard /bat-dau /utilities /alerts /banner /avatar /badge
/card /jumbotron /skeleton /spinner /stepper
```

Đặc biệt `/buttons` **609 node, 0 không tên** — trang nhiều control nhất mà
sạch, chứng tỏ phép đo không sai dương hệ thống.

### ⚪ KHÔNG phải lỗi — đã xác minh

| trang         | node | là gì                                                 |
| ------------- | ---- | ----------------------------------------------------- |
| `/datepicker` | 1    | `<option value="">` làm chỗ giữ cho ô chọn `appendTo` |
| `/dropdown`   | 1    | cùng loại — option rỗng của playground                |

Option rỗng là cách chuẩn biểu thị "chưa chọn". **Không sửa.**

---

## 3. Bốn nguyên nhân gốc

Gom 172 node không tên về **4** nguyên nhân, không phải 11 lỗi rời rạc:

### 3.1 `<div role="combobox">` không có `aria-labelledby` → 71 node

`ol-select` (32) + `ol-timepicker` (39). Sửa cùng một cách.
**Đối chứng:** `ol-autocomplete` và `ol-command` dùng `<input role="combobox">`
→ 0 node. Đừng đụng hai cái đó.

### 3.2 **0/8 component họ form có input `ariaLabel`** → ~30 node

`ol-input` · `ol-textarea` · `ol-select` · `ol-timepicker` · `ol-checkbox` ·
`ol-radio` · `ol-toggle` · `ol-rating` — **không cái nào** có.
Trong khi `ol-button`, `ol-drawer`, `ol-speed-dial`, `ol-spinner`,
`ol-clipboard`, `ol-loading-overlay`, `ol-table-loading` **đều có**.

Hệ quả: bố cục đặt chữ **bên ngoài** component (trang cài đặt, thanh công cụ,
bảng lọc) không có cách đặt tên. Đây là gốc của `/toggle`, `/forms`,
`/list-group`, `/blocks`.

### 3.3 `inputId` mặc định rỗng → 29 node

`ol-checkbox-radio-form`: `input<string>('')` → input không có `id` → `<ol-label
[for]>` trỏ chuỗi rỗng. Mẫu đúng có sẵn: `ol-select` tự sinh `uid`.

### 3.4 Nút chỉ-icon trong lib thiếu `aria-label` → 27 node

`ol-tree-node` nút gập/mở (18) + `ol-carousel` chỉ báo/prev/next (9).

---

## 4. Thứ tự sửa đề nghị

1. **`ariaLabel` cho 8 component họ form** — một lượt, gỡ được 4 trang cùng lúc
2. **`aria-labelledby` cho `ol-select` + `ol-timepicker`** — cùng lượt chạm file với (1)
3. **`inputId` tự sinh cho `ol-checkbox-radio-form`** — chép khuôn `ol-select`
4. **`aria-label` cho nút `ol-carousel`** — 3 chỗ
5. **`ol-tree-node`**: ẩn nút gập khỏi trợ năng (`aria-hidden` + `tabindex=-1`)
   thay vì đặt tên — vì `treeitem` cha đã có `aria-expanded` và phím ←→ đã chạy
6. **docs**: checkbox chọn hàng ở `/table`, 3 `ol-toggle` ở `/toggle`

---

## 5. Nghiệm thu toàn cục

```bash
# chạy lại đúng vòng quét này sau khi sửa
for p in timepicker select checkbox-radio tree forms toggle carousel table list-group range-slider blocks; do
  agent-browser open "http://localhost:4200/$p" >/dev/null
  agent-browser snapshot -i | grep -cE "^\s*-\s+(button|link|switch|checkbox|combobox|textbox|slider|tab|option|menuitem|radio|spinbutton)\s*(\[|$)"
done
```

Mỗi dòng **phải về 0** (trừ trang có `<option>` rỗng hợp lệ — kiểm tay).

**Luôn in tổng số node** cạnh số không tên: ra `0 / 0` nghĩa là trang chưa tải
xong hoặc lệnh hỏng, không phải "sạch".
