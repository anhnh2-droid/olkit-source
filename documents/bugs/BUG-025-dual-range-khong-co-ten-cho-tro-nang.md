# BUG-025 — `ol-range` chế độ `dualRange`: hai tay trượt KHÔNG có tên cho trợ năng

Trạng thái: ✅ **ĐÃ SỬA** (kiểm 2026-09-24) — Hai thumb đã có `[attr.aria-label]` riêng (`minThumbLabel()` / `maxThumbLabel()`), và có spec `dual-range-a11y.spec.ts`.

> Dòng trạng thái cũ: _**CHƯA SỬA** — tài liệu nghiên cứu._
> Ngày ghi: 2026-09-21 · Đo ở **cổng 4200**, trang `/range-slider`.
> Đây là **lỗi trong thư viện**, không phải lỗi trang tài liệu.

|            |                                                                                       |
| ---------- | ------------------------------------------------------------------------------------- |
| hiện tượng | `dualRange=true` → nhãn trỏ `for="ol-range-4"` mà **không có phần tử nào mang id đó** |
| hệ quả     | **4/8** tay trượt trên trang không có tên — trình đọc màn hình đọc "slider" trống     |
| nặng thêm  | vẫn **tab tới được** → người dùng bàn phím dừng ở ô không biết là ô gì                |

---

## 1. Đo

### Nhãn trỏ vào hư không

```
label[for] trên /range-slider : 21
trỏ id KHÔNG tồn tại          : 2   → "ol-range-4", "ol-range-5"
```

Hai nhãn đó là _"Khoảng điểm mục tiêu thi Đ…"_ và _"Khoảng học phí khóa học (V…"_
— đúng hai ví dụ `dualRange`.

### Id thật của các `input[type=range]`

```
ol-range-0 · ol-range-1 · ol-range-2 · ol-range-3   ← đơn, CÓ id
(rỗng) · (rỗng) · (rỗng) · (rỗng)                   ← dual, KHÔNG id
```

6 thẻ `ol-range`, 8 thanh trượt: bốn ô đơn mỗi ô một thanh, hai ô dual mỗi ô
**hai** thanh.

### Tên cho trợ năng

|                                                                                                                   |    số |
| ----------------------------------------------------------------------------------------------------------------- | ----: |
| tổng thanh trượt                                                                                                  |     8 |
| **không có tên nào** (không `aria-label`, không `aria-labelledby`, không `label[for]`, không nằm trong `<label>`) | **4** |

Đối chứng dương: bốn thanh đơn đều có `coLabelFor: true` — cơ chế nhãn của
component **chạy đúng ở chế độ đơn**, nên đây không phải lỗi phép đo.

### Hai tay trượt không phân biệt được với nhau

```
thumb 1: min 0      max 10      value 6      aria-label null  title null
thumb 2: min 0      max 10      value 9      aria-label null  title null
thumb 3: min 100000 max 1000000 value 250000 aria-label null  title null
thumb 4: min 100000 max 1000000 value 750000 aria-label null  title null
```

Trình đọc màn hình gặp **hai thanh trượt giống hệt nhau, đều không tên** — không
có cách nào biết cái nào là "giá trị đầu" cái nào là "giá trị cuối".

Thêm: **8/8** thanh trượt thiếu `aria-valuetext`, nên ô học phí đọc ra
"250000" thay vì "250.000 đồng".

### Vẫn tab tới được — nên là tổ hợp tệ nhất

```
tabIndex 0 · disabled false · pointer-events none
focus() thành công: [true, true, true, true]
```

Không phải "ẩn khỏi trợ năng" (còn đỡ) — mà là **nhận được tiêu điểm nhưng
không tự giới thiệu**.

---

## 2. Nguyên nhân — nhãn nằm ngoài nhánh, `id` nằm trong nhánh

[`range.component.html`](../../projects/olkit/src/lib/forms/range/range.component.html):

```html
<!-- dòng 11 — NGOÀI mọi @if -->
<label [for]="inputId()" class="text-heading">{{ label() }}</label>
... @if (dualRange()) {
<input type="range" … /> ← KHÔNG có [id], KHÔNG có aria-label <input type="range" … /> ← KHÔNG có
[id], KHÔNG có aria-label } @else { <input [id]="inputId()" … /> ← dòng 87, CHỈ nhánh này có id }
```

`<label [for]>` luôn được dựng, nhưng `[id]="inputId()"` **chỉ tồn tại ở nhánh
đơn**. Ở nhánh dual, `for` trỏ tới một id chưa bao giờ được gán.

---

## 3. Cách sửa

Nhãn của nhóm hai thanh trượt **không nên** dùng `for` (một `for` không thể trỏ
hai ô). Hai hướng:

**Hướng A — bọc nhóm, đặt tên cho từng thanh** _(khuyến nghị)_

```html
@if (dualRange()) {
<input
  type="range"
  [id]="inputId() + '-min'"
  [attr.aria-label]="(label() || 'Giá trị') + ' — cận dưới'"
  [attr.aria-valuetext]="valueText(minValue())"
  …
/>
<input
  type="range"
  [id]="inputId() + '-max'"
  [attr.aria-label]="(label() || 'Giá trị') + ' — cận trên'"
  [attr.aria-valuetext]="valueText(maxValue())"
  …
/>
}
```

và đổi nhãn thành `<span [id]="inputId() + '-label'">` + `aria-labelledby` trên
nhóm, hoặc giữ `<label>` nhưng bỏ `for` ở chế độ dual:

```html
<label [attr.for]="dualRange() ? null : inputId()"></label>
```

**Hướng B — `role="group"`**

Bọc hai thanh trong `<div role="group" [attr.aria-label]="label()">`, vẫn phải
đặt `aria-label` riêng cho từng thanh.

### Kiểm kèm

1. **Chế độ đơn phải giữ nguyên** — `label[for]` đang chạy đúng, đừng làm hỏng.
2. `aria-valuetext` nên áp cho **cả hai chế độ** (8/8 đang thiếu), để đọc
   "250.000 đồng" thay vì "250000". Nếu component có input định dạng sẵn thì
   dùng lại, đừng thêm input mới.
3. Sau khi thêm `id`, kiểm **không có hai `ol-range` nào trùng id** khi đặt
   nhiều ô dual trên cùng trang.

---

## 4. Nghiệm thu

```js
console.log(location.port, location.pathname); // phải là /range-slider
const all = [...document.querySelectorAll('ol-range input[type=range]')];
console.log('tổng thanh trượt:', all.length); // ĐỐI CHỨNG DƯƠNG: ra 0 = selector hỏng

const khongTen = all.filter((x) => {
  const lb = x.id ? document.querySelector(`label[for="${x.id}"]`) : null;
  return (
    !x.getAttribute('aria-label') &&
    !x.getAttribute('aria-labelledby') &&
    !lb &&
    !x.closest('label')
  );
});
console.log('không có tên:', khongTen.length); // PHẢI = 0

const hong = [...document.querySelectorAll('label[for]')].filter(
  (l) => !document.getElementById(l.getAttribute('for')),
);
console.log('label trỏ id không tồn tại:', hong.length); // PHẢI = 0
```

Chỉ kiểm `label[for]` là **không đủ**: ở chế độ dual, cách sửa đúng có thể là
**bỏ hẳn `for`** — lúc đó phép đo "label hỏng" về 0 nhưng thanh trượt vẫn có
thể chưa có tên. Phải đo **cả hai**.

---

## 5. Đã rà chỗ khác

| nơi                                                                                                             | kết quả                                                                                   |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `/select` · `/datepicker` · `/checkbox-radio` · `/floating-label` · `/timepicker` · `/autocomplete` · `/toggle` | **0** nhãn hỏng (tổng 260 nhãn)                                                           |
| `/forms`                                                                                                        | 2 nhãn hỏng — nhưng là **demo `ol-label` đứng một mình**, không có ô nhập thật (xem dưới) |
| `/range-slider`                                                                                                 | **2 nhãn hỏng + 4 thanh trượt không tên** ← lỗi thư viện                                  |

### `/forms` là ca khác, nhẹ hơn

Ví dụ _"7. Nhãn ô nhập (ol-label)"_ dựng ba `<ol-label for="demo-ho-ten…">`
**không kèm ô nhập nào** — chỉ để khoe ba biến thể nhãn. `ol-label` tự nó
**chạy đúng** (`[attr.for]="for() || null"`).

Nhưng trang tài liệu đang **làm mẫu một thói quen sai**: `for` trỏ id không tồn
tại. Nên hoặc thêm `<ol-input id="demo-ho-ten">` thật vào demo, hoặc bỏ `for`.
Nhẹ hơn nhiều so với lỗi `ol-range` vì không có ô nhập nào bị mất tên.
