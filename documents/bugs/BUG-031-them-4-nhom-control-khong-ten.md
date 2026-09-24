# BUG-031 — Thêm 4 nhóm control không có tên: `ol-timepicker` · `ol-checkbox-radio-form` · `ol-tree-node` · toggle

Trạng thái: ✅ **ĐÃ SỬA** (kiểm 2026-09-24) — Cùng spec với BUG-030; `ol-select` tự sinh id khi nơi gọi không truyền.

> Dòng trạng thái cũ: _**CHƯA SỬA** — tài liệu nghiên cứu._
> Ngày ghi: 2026-09-21 · Đo ở **cổng 4200** bằng **cây trợ năng**.
> Tiếp [BUG-030], cùng phương pháp, quét thêm 9 trang.

---

## 1. Quét cây trợ năng — 9 trang còn lại

| trang             | node | không tên | thuộc về           |
| ----------------- | ---: | --------: | ------------------ |
| `/timepicker`     |  277 |    **39** | 🔴 thư viện        |
| `/checkbox-radio` |  397 |    **29** | 🔴 thư viện        |
| `/tree`           |  205 |    **22** | 🔴 thư viện        |
| `/toggle`         |  168 |    **11** | cần soát           |
| `/range-slider`   |  167 |     **4** | đã ghi ở [BUG-025] |
| `/datepicker`     |  411 |     **1** | cần soát           |
| `/autocomplete`   |  255 |         0 | ✅                 |
| `/floating-label` |  235 |         0 | ✅                 |
| `/accordion`      |  205 |         0 | ✅                 |

---

## 2. 🔴 `ol-timepicker` — **cùng một lỗi với `ol-select`**

Cây trợ năng:

```
- combobox [expanded=false]: 00:00
- combobox [expanded=false]: 08:30 Xoá giờ đã chọn
```

Chỉ có giá trị, không có tên — **y hệt [BUG-030] §2**.

### Bảng đối chiếu 4 component có `role="combobox"`

Đây là bằng chứng gọn nhất cho quy tắc:

| component         | thẻ mang `role="combobox"` | `aria-labelledby` | node không tên |
| ----------------- | -------------------------- | ----------------- | -------------: |
| `ol-select`       | **`<div>`**                | 0                 |      **32/32** |
| `ol-timepicker`   | **`<div>`**                | 0                 |         **39** |
| `ol-autocomplete` | `<input>`                  | 0                 |          **0** |
| `ol-command`      | `<input>`                  | 0                 |          **0** |

Cả bốn **đều không có** `aria-labelledby`. Nhưng hai cái dùng `<input>` vẫn có
tên, vì `<label for>` **có tác dụng với form control gốc**; hai cái dùng `<div>`
thì không.

→ **Sửa `ol-select` và `ol-timepicker` cùng một cách** (xem BUG-030 §2):
cho `<label>` một `id`, trỏ `aria-labelledby`, thêm input `ariaLabel` cho ca
không có nhãn hiển thị.

→ **Đừng đụng** `ol-autocomplete` và `ol-command` — chúng đang đúng.

---

## 3. 🔴 `ol-checkbox-radio-form` — `inputId` mặc định rỗng, **29/31** mất tên

```
tổng ol-checkbox-radio-form trên trang : 31
input KHÔNG có id                      : 29
```

Mẫu đo:

| `inputId`        | `label[for]`     | nhãn hiển thị       |
| ---------------- | ---------------- | ------------------- |
| **(RỖNG)**       | **(rỗng)**       | "Lớp 12A1"          |
| `choice-news`    | `choice-news`    | "Bản tin hằng tuần" |
| `choice-product` | `choice-product` | "Sản phẩm mới"      |
| **(RỖNG)**       | **(rỗng)**       | "Giao tận nhà"      |

Hai ô chạy được là hai ô demo **truyền tay** `inputId`. 29 ô còn lại không
truyền → mất tên.

### Nguyên nhân

[`checkbox-radio-form.component.ts:119`](../../projects/olkit/src/lib/forms/checkbox-radio-form/checkbox-radio-form.component.ts#L119):

```ts
readonly inputId = input<string>('');      // ← mặc định RỖNG
```

Template: `[attr.id]="inputId() || null"` → không truyền thì input **không có
id**, và `<ol-label [for]="inputId()">` trỏ vào chuỗi rỗng.

### Cách sửa — đã có mẫu đúng ngay trong repo

**Đối chứng dương:** `ol-select` tự sinh id khi nơi gọi không truyền
([`select.component.ts:308-309`](../../projects/olkit/src/lib/forms/select/select.component.ts#L308)):

```ts
private readonly uid = `ol-select-${nextSelectId++}`;
readonly inputId = computed(() => this.id() || this.uid);
```

Áp đúng khuôn đó cho `ol-checkbox-radio-form`:

```ts
let nextChoiceId = 0;
private readonly uid = `ol-choice-${nextChoiceId++}`;
readonly resolvedId = computed(() => this.inputId() || this.uid);
```

rồi dùng `resolvedId()` ở cả `[attr.id]` và `<ol-label [for]>`.

> Giữ `inputId` là input công khai — nơi gọi vẫn cần ép id khi muốn.
> Kiểm kèm: **không được trùng id** khi có nhiều ô trên cùng trang.

---

## 4. 🔴 `ol-tree-node` — **18** nút gập/mở không tên

```
nút không tên trên /tree : 20
  trong OL-TREE-NODE     : 18
  ngoài (docs)           :  2
```

[`tree-node.component.html:27-31`](../../projects/olkit/src/lib/tree/tree-node.component.html#L27):

```html
<button type="button" (click)="handleToggle($event)" class="w-5 h-5 …">
  @if (toggleIcon() === 'plus-minus') { …chỉ có icon… }
</button>
```

`aria-label` trong file: **0**.

### Lưu ý: phần còn lại của `ol-tree` ĐANG RẤT ĐÚNG

Đã đo riêng, **đừng làm hỏng khi sửa**:

```
9 tree · 72 treeitem
aria-level     : 72/72
aria-selected  : 72/72
tabindex=0     : đúng 9 (roving tabindex chuẩn — mỗi cây một cái)
phím ↓↑        : di chuyển đúng
Home/End       : nhảy đúng đầu/cuối
← gập · → mở   : aria-expanded đổi true↔false đúng
Enter          : aria-selected → true
```

Nút gập là **thẻ lồng bên trong** `treeitem`, mà bản thân `treeitem` đã có
`aria-expanded`. Nên có hai hướng:

**Hướng A — đặt tên cho nút** _(rẻ)_

```html
<button [attr.aria-label]="(expanded() ? 'Thu gọn ' : 'Mở rộng ') + label()"></button>
```

**Hướng B — ẩn nút khỏi trợ năng** _(đúng chuẩn hơn)_

Vì `treeitem` cha đã có `aria-expanded` và phím ←→ đã hoạt động, nút chỉ là
tiện ích cho chuột. Đặt `aria-hidden="true"` + `tabindex="-1"` để **không tạo
điểm dừng tab thừa**.

Hướng B tốt hơn cho người dùng bàn phím: hiện tại họ phải tab qua **18 nút
không tên** rồi mới tới nội dung.

---

## 5. Hai trang còn treo — ĐÃ soát xong

### 5.1 🔴 `/toggle` 11 node — `ol-toggle` không có cách đặt tên khi nhãn ở ngoài

Đây là ca **phép đo thuộc tính nói NGƯỢC với cây trợ năng**, và cây trợ năng
đúng:

```
quét thuộc tính : 0 không tên   ← SAI
cây trợ năng    : 11 không tên  ← ĐÚNG
```

Lý do: cả 24 checkbox **đều nằm trong `<label>`**, nên script thấy
`x.closest('label')` rồi kết luận "có tên". Nhưng **11 cái có `<label>` bọc
RỖNG** — chữ mô tả nằm **bên ngoài**, là anh em chứ không phải nội dung nhãn:

| `<label>` bọc | chữ thật nằm ở đâu                        |
| ------------- | ----------------------------------------- |
| `""` (rỗng)   | anh em: "Xác thực 2 yếu tố (2FA)…"        |
| `""` (rỗng)   | anh em: "Nhận báo cáo tiến độ tuần qua…"  |
| `""` (rỗng)   | anh em: "Hiệu ứng âm thanh khi chọn đáp…" |

Nguồn — [`toggle-doc.component.html:186`](../../src/app/modules/docs/toggle-doc/toggle-doc.component.html#L186):

```html
<ol-toggle [(checked)]="setting2FA" /> ← không truyền label
```

trong khi demo khác làm đúng:

```html
<ol-toggle label="Bật âm thanh hiệu ứng làm bài" [(checked)]="toggleBasic1" />
```

**Nhưng không thể đổ hết cho demo.** Input của `ol-toggle`:

```
checked · label · description · disabled · size · color · justifyBetween · id
```

**Không có `ariaLabel`.** Bố cục "chữ bên trái, công tắc bên phải" là bố cục
hợp lệ và phổ biến (trang cài đặt) — nhưng lib **không cho nơi gọi đặt tên**
trong ca đó. Hai việc:

1. **lib**: thêm input `ariaLabel` cho `ol-toggle` _(và kiểm các component công
   tắc khác có cùng thiếu sót không)_;
2. **docs**: 3 chỗ ở `toggle-doc` dùng `ariaLabel` hoặc `label` + `justifyBetween`.

### 5.2 ✅ `/datepicker` 1 node — KHÔNG phải lỗi

Node đó là `- option [selected]`:

```
value: ""  ·  selected: true  ·  select cha: pg-ol-datepicker-appendTo  ·  2 option
```

Đây là **option rỗng làm chỗ giữ** cho ô chọn `appendTo` trong playground
("không đặt" vs "body"). Option rỗng là cách chuẩn để biểu thị "chưa chọn".
**Không sửa gì.**

---

## 5bis. 🔴 Phát hiện hệ thống: **0/8 component họ FORM có `ariaLabel`**

Đào từ mục 5.1 ra. Đếm input `ariaLabel` trên toàn thư viện:

| component họ form | có `ariaLabel`? |     | component khác       | có `ariaLabel`? |
| ----------------- | --------------- | --- | -------------------- | --------------- |
| `ol-input`        | ❌              |     | `ol-button`          | ✅              |
| `ol-textarea`     | ❌              |     | `ol-drawer`          | ✅              |
| `ol-select`       | ❌              |     | `ol-speed-dial`      | ✅              |
| `ol-timepicker`   | ❌              |     | `ol-spinner`         | ✅              |
| `ol-checkbox`     | ❌              |     | `ol-clipboard`       | ✅              |
| `ol-radio`        | ❌              |     | `ol-loading-overlay` | ✅              |
| `ol-toggle`       | ❌              |     | `ol-table-loading`   | ✅              |
| `ol-rating`       | ❌              |     |                      |                 |

**0/8 họ form · 7/7 nhóm khác.** Không phải "thư viện không biết `ariaLabel`" —
mà là họ form bị bỏ sót nguyên cụm.

Hệ quả: mọi bố cục đặt chữ **bên ngoài** component (trang cài đặt, bảng lọc,
thanh công cụ) đều không có cách đặt tên — đúng ca `/toggle` ở mục 5.1 và ca
`ol-input` ở [BUG-030] §4.

### Đề nghị làm một lượt

Thêm `readonly ariaLabel = input<string>('')` cho cả 8, đổ vào
`[attr.aria-label]="ariaLabel() || null"` trên **ô nhập thật** (không phải thẻ
bọc — xem chú thích của phiên trước ở `ol-button`: đặt `[attr.aria-*]` lên thẻ
bọc thì thuộc tính dừng ở đó, không tới `<input>`/`<button>` bên trong).

Với `ol-select` và `ol-timepicker`, việc này **đi kèm** bản sửa
`aria-labelledby` ở [BUG-030] §2 — cùng một lượt chạm file.

---

## 6. Nghiệm thu

```js
console.log(location.port, location.pathname);
// quy về một phép đo dùng được cho MỌI trang
const el = [...document.querySelectorAll('button,input,[role=combobox],[role=switch]')].filter(
  (x) => x.getBoundingClientRect().height > 0,
);
console.log('control hiện hình:', el.length); // ĐỐI CHỨNG DƯƠNG: 0 = selector hỏng
const khongTen = el.filter(
  (x) =>
    !(x.textContent || '').trim() &&
    !x.getAttribute('aria-label') &&
    !x.getAttribute('aria-labelledby') &&
    !x.getAttribute('title') &&
    !(x.id && document.querySelector(`label[for="${CSS.escape(x.id)}"]`)) &&
    !x.closest('label'),
);
// gom theo component để biết ai chịu trách nhiệm
const dem = {};
khongTen.forEach((x) => {
  let p = x.parentElement,
    t = '(thẻ thô trong docs)';
  while (p) {
    if (/^OL-/.test(p.tagName)) {
      t = p.tagName;
      break;
    }
    p = p.parentElement;
  }
  dem[t] = (dem[t] || 0) + 1;
});
console.log(dem); // PHẢI: không còn khoá nào bắt đầu bằng OL-
```

**Quan trọng:** phép đo thuộc tính này **vẫn sai** với `<div role="combobox">`
(nó thấy `label[for]` khớp id rồi tưởng có tên). Nên sau khi sửa phải kiểm lại
bằng `agent-browser snapshot -i` — không còn dòng `- combobox [` thiếu tên
trong nháy kép.

Đây chính là lý do BUG-030 và tài liệu này dùng cây trợ năng làm trọng tài.
