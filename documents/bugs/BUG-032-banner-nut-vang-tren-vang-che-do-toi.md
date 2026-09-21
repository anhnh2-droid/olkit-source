# BUG-032 — `ol-banner`: nút "Gia hạn ngay" tương phản **1.67** ở chế độ tối

Trạng thái: **CHƯA SỬA** — tài liệu nghiên cứu.
Ngày ghi: 2026-09-21 · **cổng 4200**, viewport 1280×900, theme mặc định.
**Lỗi thư viện.** Chỉ hỏng ở **chế độ tối**; sáng vẫn đúng.

---

## 1. Đo

Nút hành động trong `ol-banner` (`/banner`), kích thước thật **120×32px** —
nhìn thấy rõ, không phải `sr-only`:

| chế độ  | màu chữ               | nền nút              | tỷ lệ    | chuẩn  |
| ------- | --------------------- | -------------------- | -------- | ------ |
| **tối** | `#FFE79A` (vàng nhạt) | `#FFA000` (hổ phách) | **1,67** | 4,5 ❌ |
| sáng    | `#3D2900` (nâu sẫm)   | `#FFA000`            | **6,78** | 4,5 ✅ |

Class: `px-4 py-1.5 bg-yellow-600 text-fg-warning-strong rounded-lg`

Chữ vàng nhạt trên nền hổ phách — gần như **không đọc được**.

### Vì sao chỉ hỏng ở chế độ tối

`bg-yellow-600` là **màu thô cố định** (`#FFA000`), **không đổi** theo chế độ.
Nhưng `text-fg-warning-strong` là **token ngữ nghĩa**, lật theo `.dark`:

```
sáng : #3D2900  (nâu sẫm)  → trên #FFA000 = 6,78  ✅
tối  : #FFE79A  (vàng nhạt) → trên #FFA000 = 1,67  ❌
```

Token lật đúng như thiết kế — để đọc được trên **nền tối**. Nhưng nút này
**không dùng nền tối**, nó ghim `bg-yellow-600` cố định. Cặp màu chưa bao giờ
được kiểm lại sau khi lật.

Đây đúng bẫy đã ghi ở `dark-ghim-mau-de-len-token`: **ghim màu thô cạnh token
ngữ nghĩa** thì một trong hai chế độ sẽ sai, và sáng vẫn đúng nên không ai thấy.

---

## 2. Cách sửa

Chọn một, **đừng trộn**:

**Hướng A — dùng token cho cả hai vế** _(khuyến nghị)_

```html
class="px-4 py-1.5 bg-warning-surface text-fg-on-warning rounded-lg"
```

Nền và chữ cùng lật theo chế độ, tỷ lệ giữ nguyên ở cả hai.
**Kiểm trước:** `bg-warning-surface` và `text-fg-on-warning` phải **thật sự
được `@theme` emit** — nếu không sẽ ra class chết (xem
`token-khong-co-thi-bac-so-la-dung`).

**Hướng B — ghim cả hai vế**

```html
class="… bg-yellow-600 text-yellow-950"
```

Nút giữ nguyên hình thức ở cả hai chế độ. Đơn giản hơn nhưng đi ngược quy ước
"dùng token ngữ nghĩa" của repo.

### Kiểm kèm

1. Đo **cả hai** chế độ sau khi sửa — hướng A có thể làm hỏng chế độ sáng.
2. Rà các nút khác trong `ol-banner` và `ol-alert` xem có cặp
   `bg-<màu thô>` + `text-fg-*` nào nữa không. Quét nhanh:
   `grep -rn "bg-\(yellow\|red\|green\|blue\|orange\)-[0-9]" projects/olkit/src/lib`

---

## 3. Nghiệm thu

```js
document.documentElement.classList.add('dark');
await new Promise((r) => setTimeout(r, 800)); // PHẢI chờ transition
console.log(
  location.port,
  location.pathname,
  'dark=',
  document.documentElement.classList.contains('dark'),
);

const el = [...document.querySelectorAll('ol-banner button')].find((x) =>
  /Gia hạn/.test(x.textContent || ''),
);
console.log('tìm thấy nút:', !!el); // ĐỐI CHỨNG DƯƠNG: false = selector hỏng
const s = getComputedStyle(el);
// PHẢI so với nền CỦA CHÍNH NÚT, không phải nền tổ tiên
console.log('chữ:', s.color, '| nền nút:', s.backgroundColor); // tỷ lệ PHẢI ≥ 4.5
```

**Bẫy:** so màu chữ với nền **tổ tiên** (`bg-warning-soft` = `#3D2900`) cho ra
**11,32** — "đạt". Phải lấy `backgroundColor` của **chính nút** vì nó có nền
đặc riêng.

---

## 4. Bốn phép đo SAI trước khi ra được kết quả này

Quét tương phản chế độ tối lần đầu báo **36 lỗi** trên 4 trang. Sau khi vá công
cụ còn **1**. Ghi lại vì đều là bẫy thật:

| lần | báo                                                  | sự thật                         | vì sao sai                                                           |
| --- | ---------------------------------------------------- | ------------------------------- | -------------------------------------------------------------------- |
| 1   | `/table` + `/skeleton` **30 lỗi** "Đang tải…" 3,96   | **0**                           | chữ nằm trong `<span class="sr-only">` 1×1px — người dùng không thấy |
| 2   | `/alerts` **1 lỗi** nút "Đóng" 4,16                  | **0**                           | cũng là `sr-only`; nút chỉ hiện icon                                 |
| 3   | `/banner` "Gia hạn ngay" **1,67** so với nền **cha** | đúng 1,67 nhưng **so nhầm nền** | nút có `bg-yellow-600` riêng; so với nền cha ra 11,32                |
| 4   | `/banner` 4 lỗi `(docs)` 3,96                        | chưa kết luận                   | chữ trong khối mã mẫu — cần soát riêng                               |

### Bản vá công cụ

```js
const rr = el.getBoundingClientRect();
if (rr.width <= 4 || rr.height <= 4) continue;     // loại sr-only 1×1
if (/\bsr-only\b/.test(el.className || '')) continue;
```

**Bài học:** đo tương phản phải loại `sr-only` **trước**, nếu không mọi
component có nhãn cho trình đọc màn hình đều thành "lỗi tương phản" giả. Bộ
`ol-skeleton` một mình sinh **30** sai dương.

Bổ sung cho `do-tuong-phan-bon-bay` — đây là **bẫy thứ năm và thứ sáu**:
`sr-only`, và **nền của chính phần tử** thay vì nền tổ tiên.

---

## 5. Còn treo — 4 node `(docs)` trên `/banner`

Ba chuỗi `role="banner"`, `aria-live="polite"`, `focus:ring-2` đo được **3,96**.
Chúng nằm trong **khối mã mẫu** (chữ đơn sắc trên nền code). Cần xem đó là
`<code>` trang trí hay chữ thật người dùng phải đọc — **tôi chưa kết luận**,
người sửa chạy lại script ở mục 3 trên `/banner` rồi quyết.
