# BUG-006 — Playground thiếu control · `iconOnly` vẫn hiện chữ · autocomplete phình chiều rộng

Trạng thái: **ĐÃ SỬA** — bốn mục 1-4 đều đóng, xem dấu ✅ ở từng mục.
Mục 5 không phải việc phải làm mà là bảng số liệu tham chiếu sang BUG-007 §3.

Kiểm lại ngày 2026-09-15 bằng mã thật, không đọc nhãn:
`sr-only` trong `button.component.html` (mục 1) · `host: block w-full` trong
`autocomplete.component.ts` (mục 2) · `check:playground` ĐẠT (mục 3) ·
`hienMacDinh` mặc định `true` (mục 4).
Ngày ghi: 2026-09-14 · Đo ở cổng **4202** (4311 đã tắt giữa lượt — luôn in `location.port`)
Nguồn: người dùng báo 4 việc trong một lượt; tách thành 4 mục dưới đây.

---

## 1. ✅ ĐÃ SỬA — `iconOnly` co nút lại nhưng KHÔNG ẩn chữ

### Đo trên `/buttons`, playground

|                | bề rộng × cao | chữ còn hiện               | code sinh ra                                           |
| -------------- | ------------- | -------------------------- | ------------------------------------------------------ |
| trước          | 111 × 40      | `Button text`              | `<ol-button>Button text</ol-button>`                   |
| bật `iconOnly` | **40 × 40**   | **`Button text` VẪN HIỆN** | `<ol-button [iconOnly]="true">Button text</ol-button>` |

Nút co thành ô vuông 40×40 nhưng chữ vẫn nằm đó, tràn ra ngoài khung.

### Nguyên nhân

[button.component.html:33-36](../../projects/olkit/src/lib/button/button.component.html#L33)

```html
<ng-content select="[leftIcon]" />
<ng-content select="[logo]" />
<ng-content /> ← chiếu nội dung ra vô điều kiện <ng-content select="[rightIcon]" />
```

`iconOnly` chỉ đổi **class** (`buttonClasses` dòng 121, `iconPx` dòng 104) — kích thước và padding. Template không hề biết tới `iconOnly`, nên `<ng-content />` vẫn chiếu chữ ra.

### ✅ Kết quả (đo DOM `/buttons`, cổng 4311, chốt chặn theme đạt)

|                 | nút         | chữ còn hiện              | tên đọc được    |
| --------------- | ----------- | ------------------------- | --------------- |
| tắt `iconOnly`  | 111×40      | 1                         | `Button text`   |
| bật (trước sửa) | 40×40       | **1 — chữ tràn ra ngoài** | `Button text`   |
| bật (sau sửa)   | 40×40 vuông | **0**                     | `Button text` ✓ |

Chọn **cách A**: bọc `<ng-content />` trong `<span data-noi-dung
[class.sr-only]="iconOnly()">`. Chữ biến mất khỏi mắt nhưng còn trong DOM cho
trình đọc màn hình — nút chỉ-icon phải có tên đọc được.

Không dùng `@if`: Angular chiếu nội dung đúng một lần, đặt `<ng-content />`
trong nhánh loại trừ là mất ruột ở mọi nhánh (bẫy đã mắc 4 lần trong repo).

Quét `iconOnly|icon-only` toàn lib: **chỉ `ol-button` có cờ này**, không
component nào khác cùng bệnh. Test 1222 → 1225.

### Sửa thế nào (kế hoạch ban đầu)

**Không** bọc `<ng-content />` trong `@if (!iconOnly())` một cách ngây thơ — Angular chỉ chiếu nội dung **một lần**; nhiều `ng-content` không `select` trong các nhánh loại trừ nhau sẽ làm mất nội dung (bẫy đã mắc trong repo này). Hai cách an toàn:

- **Cách A (khuyên dùng):** giữ nguyên `<ng-content />` một chỗ, bọc nó trong `<span [class.sr-only]="iconOnly()">`. Chữ biến mất khỏi mắt nhưng vẫn còn cho trình đọc màn hình — đúng ra đây mới là hành vi đúng: nút chỉ-icon **phải** có tên đọc được (repo đã có đợt sửa "48 nút không tên đọc được → 0", đừng phá lại).
- **Cách B:** `@if (!iconOnly()) { <span><ng-content /></span> }` — nhưng phải bảo đảm `ng-content` đó chỉ xuất hiện đúng một lần trong cả template, và khi ẩn thì `ariaLabel` bắt buộc phải có, nếu không nút thành nút câm.

Chọn A trừ khi Figma nói khác. Kèm cảnh báo dev-mode khi `iconOnly=true` mà không có `ariaLabel` **và** không có nội dung chiếu.

### Nghiệm thu

```js
console.log(location.port, location.pathname);
// bật iconOnly trong playground rồi:
const b = document.querySelector('app-doc-playground ol-button');
const r = b.querySelector('button').getBoundingClientRect();
const chuHien = [...b.querySelectorAll('*')].filter(
  (e) =>
    e.children.length === 0 &&
    e.textContent.trim() &&
    !/sr-only/.test(e.className) &&
    e.getBoundingClientRect().width > 0,
);
console.log(
  'vuông?',
  Math.abs(r.width - r.height) < 3, // phải true
  '| chữ còn hiện:',
  chuHien.length, // phải 0
  '| tên đọc được:',
  b.querySelector('button').textContent.trim() ||
    b.querySelector('button').getAttribute('aria-label'),
); // phải KHÁC rỗng
```

Đối chứng dương: khi **tắt** `iconOnly`, `chuHien.length` phải > 0. Chỉ đo lúc bật thì selector gõ sai cũng ra 0.

### Rà chỗ khác cùng bệnh

`grep -rn "iconOnly\|icon-only" projects/olkit/src/lib` — mọi component có cờ "chỉ icon" đều phải kiểm cùng cách. Ưu tiên `ol-badge` (có `type: 'icon'` đang chết, xem [RA-SOAT mục 12](RA-SOAT-TOAN-BO-DOCS.md)), `ol-speed-dial-item`, `ol-bottom-nav-item`.

---

## 2. ✅ ĐÃ SỬA — `ol-autocomplete` phình chiều rộng khi có giá trị

### Đo trên `/autocomplete`

| Tình huống                     | Bề rộng host | Chênh   |
| ------------------------------ | ------------ | ------- |
| rỗng                           | **233px**    | —       |
| gõ `To`                        | **261px**    | **+28** |
| bật `loading` trong playground | **255px**    | **+22** |

`input` bên trong **không** đổi (159px cả trước lẫn sau). Phần tử phình là **cụm icon bên phải**: 16px → 44px.

### Nguyên nhân

[autocomplete.component.html:110-127](../../projects/olkit/src/lib/forms/autocomplete/autocomplete.component.html#L110): khi có nội dung, component **chèn thêm** nút xoá (`close-circle`) vào cạnh `chevron-down`; khi loading thì chèn spinner. Cụm phải không có bề rộng dành sẵn, nên mọi thứ chèn vào đều đẩy khung rộng ra.

Host `ol-autocomplete` là `display: block` nhưng **không** có `w-full` ở cấp host — chỉ `<div class="relative w-full">` bên trong. Khi cha là `inline`/`flex` co giãn theo nội dung (trường hợp #0 trên trang), host lấy bề rộng theo nội dung → nội dung dài ra thì host rộng ra.

### ✅ Kết quả (đo DOM `/autocomplete`, cổng 4311, chốt chặn theme đạt)

Đo **cả 13** autocomplete trên trang, không chỉ cái đầu:

|                   |                                                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| trước             | host 240 → **268px (+28)** khi gõ chữ                                                                             |
| sau               | **4/4 autocomplete NGOÀI `<table>`: 0 phình**                                                                     |
| 9 cái còn "phình" | đều nằm trong `<table>`, ô `table-cell` **tự co giãn theo nội dung** — hành vi của bảng, không phải lỗi component |

Nguyên nhân thật: **11 component form KHÔNG cái nào khai `host`**. Thẻ tuỳ biến
mặc định `display: inline`, bề rộng chạy theo nội dung. Autocomplete lộ ra
trước chỉ vì nó chèn thêm nút xoá / spinner vào cụm icon phải; `ol-select`,
`ol-file-input`, `ol-textarea` đo ra cũng `display: inline`.

Chốt **một quy ước cho cả họ** như đề xuất: thêm `host: { class: 'block w-full' }`
cho **11 component** (input · select · timepicker · autocomplete · file-input ·
textarea · tag-input · otp-input · range · floating-label · input-counter).
Spec chung `forms/host-w-full.spec.ts` khoá quy ước, đối chứng dương là
"host phải có class, rỗng nghĩa là chưa khai host".

Việc (1) của kế hoạch — dành sẵn chỗ cho cụm icon phải — **không cần nữa**: khi
host đã `w-full` thì bề rộng do cha quyết định, chèn bao nhiêu icon cũng không
đẩy khung. Đã đo xác nhận.

`ol-carousel` cùng bệnh, sửa ở [BUG-007 mục 2](BUG-007-dong-bo-toan-app-theo-olkit.md).

### Sửa thế nào (kế hoạch ban đầu)

Hai việc, làm cả hai:

1. **Dành sẵn chỗ cho cụm icon phải.** Cho cụm đó `min-width` cố định đủ chứa trường hợp nhiều icon nhất (spinner + nút xoá + chevron), hoặc `position: absolute` ra khỏi luồng và chừa `padding-right` tương ứng trên input. Cách sau ổn định hơn: bề rộng không đổi dù chèn bao nhiêu icon.
2. **Host phải chiếm trọn bề rộng cha**, như `ol-input` đang làm. Thêm `w-full` (hoặc `display: block; width: 100%`) ở cấp host qua `host: { class: ... }`, không chỉ ở div con. Kiểm `ol-input`, `ol-select`, `ol-timepicker` xem chúng khai thế nào rồi làm giống — **một quy ước cho cả họ form**, đừng vá riêng autocomplete.

Cả hai đều phải qua token: `min-w-*` lấy theo thang spacing có sẵn, không `min-w-[44px]` chế tay.

### Nghiệm thu

```js
const a = document.querySelector('ol-autocomplete');
const w0 = a.getBoundingClientRect().width;
a.querySelector('input').value = 'Toán học nâng cao lớp 12';
a.querySelector('input').dispatchEvent(new Event('input', { bubbles: true }));
await new Promise((r) => setTimeout(r, 600));
console.log(
  'trước',
  w0,
  'sau',
  a.getBoundingClientRect().width,
  '| chênh:',
  +(a.getBoundingClientRect().width - w0).toFixed(1),
); // phải = 0
```

Làm cho **cả 13** `ol-autocomplete` trên trang, cả khi bật `loading`, cả `multiple` (chip nhiều dòng). Đối chứng dương: in `document.querySelectorAll('ol-autocomplete').length` phải = 13.

---

## 3. ✅ ĐÃ LÀM — Playground thiếu control

Bù **19 control / 15 trang**, nối binding cho 7 trang chưa có.
Thiếu **32 -> 19**, trang đủ control **29 -> 36/44**.

Thêm input `importThem` cho `doc-playground` để giải đúng ca `/tooltip` mà mục
này nêu: trang đặt `tag="ol-button"` vì playground dựng một nút để rê chuột
vào, nhưng thứ nó điều khiển là directive `[olTooltip]`. Mã mẫu trước chỉ
`import { OlButton }` — người copy về THIẾU directive nên tooltip không chạy mà
build vẫn xanh. Nay sinh đủ `import { OlButton, OlTooltipDirective }`.

19 input còn thiếu đều có lý do, **không bù bừa**: `/tooltip` so nhầm đối
tượng (8, đúng như mục này cảnh báo), `forms` leftIcon/rightIcon/addOnIcon đi
qua `ng-content` (3), mảng dữ liệu `config`/`actions`/`nodes`/`pageSizeOptions`,
thuộc tính kỹ thuật `id`/`customClass`/`autocomplete`, và
`slideCountInput`/`totalPagesInput` nay component tự suy.

Gỡ control `headingLevel` khỏi `toast-doc`: trang đó bắn toast qua service,
không có thẻ `<ol-toast>` nào để nối.

### (Bảng khảo sát ban đầu)

Script `pg-du-control.js` so `input()`/`model()` public của component với `name:` khai trong playground. Đối chứng dương: biết 105 selector, `ol-button` đọc ra 9 input.

| Trang          | tag                 | số input | thiếu | Danh sách thiếu                                               |
| -------------- | ------------------- | -------- | ----- | ------------------------------------------------------------- |
| **tooltip**    | `ol-button`         | 9        | **8** | color, size, pill, outline, iconOnly, loading, disabled, type |
| floating-label | `ol-floating-label` | 17       | 3     | autocomplete, prefixVariant, suffixVariant                    |
| forms          | `ol-input`          | 20       | 3     | addOnIcon, leftIcon, rightIcon                                |
| pagination     | `ol-pagination`     | 13       | 3     | variant, totalPagesInput, text                                |
| avatar         | `ol-avatar`         | 13       | 2     | helper, showHelper                                            |
| badge          | `ol-badge`          | 15       | 2     | color, avatar                                                 |
| rating         | `ol-rating`         | 9        | 2     | name, value                                                   |
| toast          | `ol-toast`          | 2        | 2     | config, headingLevel                                          |
| alert          | `ol-alert`          | 9        | 1     | headingLevel                                                  |
| autocomplete   | `ol-autocomplete`   | 20       | 1     | groupBy                                                       |
| chat-bubble    | `ol-chat-bubble`    | 6        | 1     | avatar                                                        |
| icons          | `ol-icon`           | 5        | 1     | strokeWidth                                                   |
| speed-dial     | `ol-speed-dial`     | 14       | 1     | customClass                                                   |
| timepicker     | `ol-timepicker`     | 18       | 1     | addonIcon                                                     |

**Đủ control: 30/44 trang.**

Lưu ý khi sửa:

- `/tooltip` và `/toast` dùng `tag="ol-button"` — playground đang điều khiển cái nút kích hoạt chứ không phải chính tooltip/toast. Phải quyết: hoặc đổi `tag` sang `ol-tooltip`/`ol-toast` và điều khiển đúng component, hoặc giữ nguyên nhưng ghi rõ trong mô tả playground. Con số "thiếu 8" ở tooltip là hệ quả của việc so nhầm đối tượng, **không phải 8 lỗi riêng**.
- `forms` thiếu `leftIcon`/`rightIcon`/`addOnIcon` — trùng với [RA-SOAT mục 3.1](RA-SOAT-TOAN-BO-DOCS.md), làm một lần.
- Input kỹ thuật (`config`, `customClass`, `labelKey`, `valueKey`) có thể **cố ý** không đưa vào playground. Với mỗi dòng, ghi kết luận: thêm control / bỏ qua vì lý do X. Không im lặng bỏ.

### 17 trang chưa có playground

`/blocks /bat-dau /colors /typography /spacing /radius-shadow /grid /patterns /illustrations /logo /chart /collapse /datepicker /footer /kbd /range-slider /utilities`

Trong đó **7 trang là component thật, phải có**: chart, collapse, datepicker, footer, kbd, range-slider, utilities. 10 trang còn lại là nền tảng, không cần.

---

## 4. ✅ ĐÃ LÀM — "Chưa hiển thị giá trị mặc định"

> **Đã đổi `hienMacDinh` mặc định `false` -> `true`.** Công tắc vốn chạy đúng,
> chỉ là mặc định tắt và nằm khuất dưới thanh tab code. Trang tài liệu nên cho
> thấy toàn bộ API và giá trị mặc định; người đọc tự tắt nếu muốn code gọn.
>
> Đo DOM `/buttons` (cổng 4311, chốt chặn theme đạt): công tắc bật sẵn, mã mẫu
> hiện đủ 8 thuộc tính kèm giá trị mặc định.
>
> Hai spec cũ giả định "mặc định tắt" đã sửa để tự đặt trạng thái thay vì dựa
> vào mặc định.

Playground **đã có** công tắc "Hiện cả giá trị mặc định" ([doc-playground.component.html:186](../../src/app/common/doc-playground/doc-playground.component.html#L186)). Đo thật:

```
tắt:  <ol-button>Button text</ol-button>
bật:  <ol-button color="brand" size="base" [pill]="false" [outline]="false"
        [iconOnly]="false" [loading]="false" [disabled]="false" type="button">
        Button text</ol-button>
```

Chạy đúng. Nhưng công tắc nằm ở **thanh tab code phía dưới cùng**, dễ không thấy. Đề xuất: đưa lên cạnh nút "Chép code" ở header, hoặc thêm nhãn rõ hơn. Đây là việc **trải nghiệm**, không phải lỗi chức năng — xác nhận với người dùng xem có phải ý họ là chỗ này không, trước khi đổi.

---

## 5. "Follow theo bộ olkit chưa" — kết quả quét

- **Icon**: đã đo trước đó, 0 icon ma trên 60 route (đã lọc phần tử ẩn).
- **Thẻ thô thay component**: 506 thẻ `<button>/<input>/<select>/<textarea>` trên 18 trang docs — bảng đầy đủ ở [RA-SOAT mục 8](RA-SOAT-TOAN-BO-DOCS.md).
- **Màu thô**: 227 lượt `bg-white` trong `src/app`, 34 trong lib; màu bậc số 24 file lib — [RA-SOAT mục 16, 17](RA-SOAT-TOAN-BO-DOCS.md).

Ba việc này đã có kế hoạch riêng, không lặp ở đây.

---

## 6. Thứ tự làm

1 (iconOnly — ảnh hưởng mọi nút chỉ-icon) → 2 (autocomplete) → 3 (bổ sung control, bắt đầu bằng việc chốt `tag` cho tooltip/toast) → 4 (hỏi lại người dùng) .

Mỗi mục kèm test Vitest + Playwright, chạy thật, báo số runner tìm thấy / xanh / đỏ.
