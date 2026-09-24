# BUG-032 — `ol-banner`: nút "Gia hạn ngay" tương phản **1.67** ở chế độ tối

Trạng thái: ✅ **ĐÃ SỬA** (kiểm 2026-09-24) — Banner `type="warning"` đã đổi sang token ngữ nghĩa — xem chú thích trong `banner.component.spec.ts` dòng 407-413.

> Dòng trạng thái cũ: _**CHƯA SỬA** — tài liệu nghiên cứu._
> Ngày ghi: 2026-09-21 · **cổng 4200**, viewport 1280×900, theme mặc định.
> **Lỗi thư viện.** Chỉ hỏng ở **chế độ tối**; sáng vẫn đúng.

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
| 4   | `/banner` 4 lỗi `(docs)` 3,96                        | **3 lỗi THẬT** (xem §5)         | đoán nhầm là khối mã mẫu; thật ra là `<span>` chip 110×24px          |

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

## 5. ĐÃ chốt — 3 chip `bg-neutral-quaternary` cũng hỏng ở chế độ tối

Ba node còn treo ở lần đo trước **không phải** khối mã mẫu. Chúng là
`<span>` thật, **110×24px**, nhìn thấy rõ:

```html
<span class="font-mono text-xs bg-neutral-quaternary px-2 py-1 rounded">role="banner"</span>
```

([`banner-doc.component.html:253`](../../src/app/modules/docs/banner-doc/banner-doc.component.html#L253))

| chế độ  | màu chữ            | nền                | tỷ lệ    | chuẩn  |
| ------- | ------------------ | ------------------ | -------- | ------ |
| **tối** | `rgb(153,161,175)` | `rgb(54,65,83)`    | **3,96** | 4,5 ❌ |
| sáng    | `rgb(74,85,101)`   | `rgb(229,231,235)` | **6,10** | 4,5 ✅ |

**Cùng một kiểu lỗi với mục 1**: cặp màu chỉ được kiểm ở chế độ sáng.

### Phạm vi rộng hơn docs

```
bg-neutral-quaternary trong docs : 7 lượt / 2 trang
bg-neutral-quaternary trong lib  : 17 lượt
```

17 lượt trong thư viện **chưa đo từng chỗ** — nhưng vì lỗi nằm ở **cặp token**
(`--bg-neutral-quaternary` + màu chữ kế thừa `text-body-subtle`) chứ không ở
một component cụ thể, mọi chỗ dùng cặp này trên nền tối đều cho **3,96**.

> Khớp với [BUG-016] đã ghi trước đó: cặp `quaternary + body-subtle` được báo
> **3,90/3,96**. Tài liệu này **xác nhận lại bằng phép đo mới** và bổ sung: chế
> độ **sáng vẫn đạt** (6,10), nên chỉ cần sửa nhánh tối.

### Cách sửa

Sửa ở **token**, không sửa từng chỗ dùng:

- hoặc làm `--bg-neutral-quaternary` **tối hơn** ở nhánh `.dark`,
- hoặc làm màu chữ mặc định trên nền đó **sáng hơn**.

Cần **4,5** cho chữ 12px. Hiện thiếu `0,54`.

**Kiểm kèm:** đổi token là đổi **17 chỗ trong lib + 7 chỗ trong docs** cùng
lúc. Sau khi sửa phải quét lại **cả hai** chế độ — nâng nhánh tối có thể kéo
nhánh sáng xuống dưới ngưỡng.

---

## 6. Tổng kết quét tương phản chế độ tối

| trang       | phần tử đo |                               lỗi thật |
| ----------- | ---------: | -------------------------------------: |
| `/banner`   |        307 | **4** (1 nút vàng + 3 chip quaternary) |
| `/alerts`   |        345 |                                      0 |
| `/table`    |        400 |                                      0 |
| `/skeleton` |        285 |                                      0 |
| `/badge`    |        449 |                                      0 |
| `/toast`    |        283 |                                      0 |
| `/card`     |        451 |                                      0 |
| `/forms`    |        738 |                                      0 |
| `/select`   |        619 |                                      0 |

**4 lỗi / 3.877 phần tử đo** trên 9 trang. Cả 4 đều ở `/banner`, và cả 4 đều
**chỉ hỏng ở chế độ tối**.
