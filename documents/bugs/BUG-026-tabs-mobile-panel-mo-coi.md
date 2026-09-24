# BUG-026 — `ol-tabs` chế độ `mobile`: `role="tabpanel"` mồ côi, `aria-labelledby` trỏ tab đã bị xoá

Trạng thái: ✅ **ĐÃ SỬA** (kiểm 2026-09-24) — Có spec `tabs-mobile-panel-role.spec.ts`, chạy 7/7 xanh — `role="tabpanel"` chỉ sinh khi hàng tab thật sự tồn tại.

> Dòng trạng thái cũ: _**CHƯA SỬA** — tài liệu nghiên cứu._
> Ngày ghi: 2026-09-21 · Đo ở **cổng 4200**, trang `/tabs`.
> **Lỗi trong thư viện**, cùng họ với [BUG-025].

|            |                                                                                                                                              |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| hiện tượng | `[mobile]="true"` → danh sách tab thành `<select>`, nhưng panel vẫn khai `role="tabpanel"` + `aria-labelledby` trỏ tab **không còn tồn tại** |
| hệ quả     | panel **mồ côi**: có `tabpanel` mà **0 `tablist`, 0 `tab`** — cấu trúc ARIA không hợp lệ                                                     |
| phạm vi    | 1/14 `ol-tabs` trên trang — đúng ô vừa bật `mobile` vừa có nội dung                                                                          |

---

## 1. Đo

### Tham chiếu ARIA hỏng

Quét mọi `aria-controls` / `aria-labelledby` / `aria-describedby` /
`aria-activedescendant` / `aria-owns` trên `/tabs`:

```
tổng tham chiếu : 14
trỏ id KHÔNG tồn tại : 1   → aria-labelledby="ol-tab-39" trên <div role=tabpanel>
```

Id `ol-tab-*` thật sự có trên trang nhảy **…36, 37, 43, 44…** — `ol-tab-39`
từng được cấp rồi **biến mất khỏi DOM**.

### Cấu trúc của chính ô đó

```
ol-tabs thứ 8 trên trang:
  role=tablist  : 0
  role=tab      : 0
  role=tabpanel : 1     ← mồ côi
  <select>      : 1     (aria-label "Chọn tab", 5 option, value "1")
```

Đối chứng dương: 13 ô `ol-tabs` còn lại đều **0 panel hỏng** — cơ chế nối
tab↔panel chạy đúng ở chế độ thường, nên đây không phải lỗi phép đo.

### Vì sao chỉ 1 ô dính

Quét cả 14 ô: chỉ những ô **vừa bật `mobile`, vừa có nội dung trong
`ol-tab-item`** mới lộ. Các ô `mobile` khác trên trang khai tab rỗng
(`<ol-tab-item label="…"></ol-tab-item>`) nên không dựng panel nào.

---

## 2. Nguyên nhân — hai template không biết nhau

[`tab-item.component.html`](../../projects/olkit/src/lib/tabs/tab-item.component.html) —
**luôn** khai panel, không quan tâm chế độ:

```html
@if (isActive()) {
<div role="tabpanel" [attr.aria-labelledby]="tabId()" …></div>
```

[`tabs.component.html`](../../projects/olkit/src/lib/tabs/tabs.component.html) —
ở chế độ mobile dựng `<select>` **thay cho** danh sách nút `role="tab"`:

```html
<select
  [ngModel]="currentIndex()"
  (ngModelChange)="selectTab(+$event)"
  aria-label="Chọn tab"
></select>
```

`tabId()` vẫn được cấp phát (nên bộ đếm nhảy số), nhưng **không phần tử nào
mang id đó** vì nút `role="tab"` không được dựng.

---

## 3. Cách sửa

Chọn một trong hai — **đừng nửa vời**, vì `role="tabpanel"` không có `tab` là
sai chuẩn WAI-ARIA dù id có trỏ đúng hay không.

**Hướng A — mobile thì bỏ hẳn vai trò tab** _(khuyến nghị)_

`<select>` + vùng nội dung là mẫu "ô chọn điều khiển vùng hiện", không phải
tabs. Nên ở chế độ mobile:

```html
<!-- tab-item.component.html -->
<div
  [attr.role]="mobile() ? null : 'tabpanel'"
  [attr.aria-labelledby]="mobile() ? null : tabId()"
  [attr.id]="panelId()"
></div>
```

và cho `<select>` một `aria-controls="panelId()"`. `ol-tab-item` cần biết chế
độ — lấy qua `inject(OlTabs)` (đã là cha trực tiếp) chứ không thêm input công
khai.

**Hướng B — giữ vai trò tab, đổi `<select>` thành tablist thật**

Dùng `role="tablist"` với các nút thật rồi ẩn/hiện bằng CSS thay vì đổi sang
`<select>`. Nặng hơn và mất lợi thế ô chọn gốc trên di động.

### Kiểm kèm

1. **13 ô còn lại phải giữ nguyên** — đang đúng, đừng làm hỏng.
2. Nếu theo hướng A, `<select>` phải có `aria-controls` trỏ **id panel có
   thật** — nhớ cấp `id` cho panel, hiện tại panel **không có id**.
3. Đừng bỏ `aria-label="Chọn tab"` của `<select>` — đó là tên duy nhất nó có.

---

## 4. Nghiệm thu

```js
console.log(location.port, location.pathname); // phải là /tabs

// (a) mọi tham chiếu ARIA phải trỏ id có thật
const attrs = [
  'aria-controls',
  'aria-labelledby',
  'aria-describedby',
  'aria-activedescendant',
  'aria-owns',
];
let tong = 0;
const hong = [];
for (const a of attrs)
  for (const el of document.querySelectorAll('[' + a + ']')) {
    const v = (el.getAttribute(a) || '').trim();
    if (!v) continue;
    for (const id of v.split(/\s+/)) {
      tong++;
      if (!document.getElementById(id)) hong.push(a + '=' + id);
    }
  }
console.log('tham chiếu:', tong, '| hỏng:', hong.length); // ĐỐI CHỨNG DƯƠNG: tong=0 nghĩa là quét hỏng
// PHẢI: hong.length = 0

// (b) không có panel mồ côi
const moCoi = [...document.querySelectorAll('ol-tabs')].filter(
  (h) =>
    h.querySelectorAll('[role=tabpanel]').length > 0 &&
    h.querySelectorAll('[role=tab]').length === 0,
);
console.log('ol-tabs có panel mồ côi:', moCoi.length); // PHẢI = 0
```

Chỉ kiểm (a) là **chưa đủ**: nếu sửa bằng cách gán bừa `aria-labelledby` sang
`<select>` thì (a) về 0 nhưng panel vẫn mồ côi. Phải đo **cả hai**.

---

## 5. Ghi chú về phép đo `/select` — 47/47 "hỏng" là ĐÚNG, không phải lỗi

Cùng lượt quét, `/select` báo **47/47** `aria-controls` trỏ id không tồn tại.
Nghe như thảm hoạ, nhưng đó là **hành vi đúng**: `ol-select` chỉ dựng
`…-listbox` khi panel **mở**. Lúc đóng, `aria-controls` trỏ phần tử chưa tồn
tại — điều WAI-ARIA cho phép với combobox.

Ghi lại để lần sau không ai "sửa" nó. Cách phân biệt: **mở panel rồi đo lại** —
nếu id xuất hiện thì không phải lỗi. Với `/tabs`, `ol-tab-39` **không bao giờ**
xuất hiện ở bất kỳ trạng thái nào.
