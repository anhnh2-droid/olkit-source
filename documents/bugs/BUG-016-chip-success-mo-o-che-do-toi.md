# BUG-016 — Chế độ tối: chip "Sự kiện" mờ · tổ hợp `quaternary` + chữ nhạt hỏng

Trạng thái: **ĐÃ SỬA HẾT** (mục 5 xong 2026-09-21) — 2 mục "còn lại" đã đóng ở BUG-013 §3b.

> **Cập nhật 2026-09-18** — đo lại bằng canvas + lần tổ tiên tìm nền ĐẶC
> (`getComputedStyle` trả `rgba(0,0,0,0)` khi nền nằm ở phần tử cha):
>
> | mục                    | kết quả đo lại                             | xử lý                                                         |
> | ---------------------- | ------------------------------------------ | ------------------------------------------------------------- |
> | 1. chip "Sự kiện"      | sáng 5.09 ĐẠT · **tối 4.16 HỎNG**          | ✅ thêm `dark:text-fg-success-strong` -> tối **9.97**         |
> | 2. bộ đếm avatar-group | sáng **7.56** · tối **7.74** — đều đạt     | ❌ **SAI DƯƠNG**, không sửa                                   |
> | 3. gợi ý phím navbar   | sáng **4.39** · tối **3.96** — hỏng CẢ HAI | ✅ `text-body-subtle` -> `text-heading`, nay **16.13 / 10.3** |
>
> Ở mục 3, `text-body` KHÔNG đủ (vẫn 3.96 ở chế độ tối) — chỉ `text-heading`
> đạt cả hai chế độ. Đo trước khi chọn, không suy từ tên token.
>
> `text-fg-success-strong` ở chế độ tối là `rgb(94,233,181)` — màu SÁNG, không
> phải đậm hơn: token tự đảo theo chế độ. Tên `-strong` không nói lên độ sáng.
>
> Mục 4 (thống nhất 3 chip) và 5 (guard tương phản hai chế độ) vẫn mở.
> Ngày ghi: 2026-09-17 · Đo ở cổng **4311**, viewport 1280×900.
> Rà **chế độ tối** — hướng chưa ai kiểm trong BUG-012…015 (các đợt trước chỉ đo
> chế độ sáng).

| lỗi                                                                      | phạm vi                        | mức | mục  |
| ------------------------------------------------------------------------ | ------------------------------ | --- | ---- |
| chip "Sự kiện" trong **bảng API docs** — `text-fg-success` không sáng đủ | **17 chỗ / 4 trang**           | 🔴  | §1-4 |
| tổ hợp **`bg-neutral-quaternary` + chữ nhạt** trong **lib**              | `ol-avatar-group`, `ol-navbar` | 🔴  | §5   |

Kết quả quét chung:

|                          | chế độ sáng | chế độ tối                            |
| ------------------------ | ----------- | ------------------------------------- |
| chip bảng API (14 trang) | ✅ 0 lỗi    | 🔴 17 chỗ / 4 trang                   |
| component lib (16 trang) | —           | 🔴 4 chỗ / 4 trang, **12 trang sạch** |

Thư viện **phần lớn đúng** — chỉ hai tổ hợp token lệch, và trong cùng thư viện
đã có tiền lệ dùng đúng (`ol-alert`).

---

## 1. Đo

### Lỗi chỉ xuất hiện ở chế độ tối

| trang         | lỗi (sáng) | lỗi (tối) | chip hỏng            |
| ------------- | ---------- | --------- | -------------------- |
| `/toast`      | 0          | **7**     | `show`, `hide`…      |
| `/modal`      | 0          | **4**     | `show()`, `close()`… |
| `/tabs`       | 0          | **3**     | `selectTab(index)`   |
| `/dropdown`   | 0          | **3**     | `open()`             |
| 10 trang khác | 0          | 0         | —                    |

Mười trang sạch: alerts · badge · forms · table · progress · avatar · stepper ·
timeline · toggle · rating · card · buttons · tree.

### Tỷ lệ tương phản — chỉ biến thể `success` hỏng

Bảng API có ba loại chip mã inline. Đo cùng lúc ở hai chế độ:

| chip                    | sáng | tối      | kết luận        |
| ----------------------- | ---- | -------- | --------------- |
| `brand` (thuộc tính)    | 9.06 | 11.02    | ✅              |
| `warning` (phương thức) | 5.32 | 9.94     | ✅              |
| **`success` (sự kiện)** | 5.09 | **4.16** | 🔴 **dưới 4.5** |

Chữ `rgb(0,153,102)` trên nền `rgb(0,44,34)` — xanh đậm trên xanh gần đen.

---

## 2. Nguyên nhân: token `fg-success` đổi quá ít giữa hai chế độ

Đọc biến CSS ở cả hai chế độ:

| token                       | sáng      | tối           | mức sáng lên  |
| --------------------------- | --------- | ------------- | ------------- |
| `--color-fg-warning`        | `#8f5f00` | `#ffd666`     | rất nhiều ✅  |
| `--color-fg-brand`          | `#2b4182` | `#8c9ed4`     | nhiều ✅      |
| `--color-fg-success-strong` | `#004f3b` | `#5ee9b5`     | nhiều ✅      |
| **`--color-fg-success`**    | `#007a55` | **`#009966`** | **rất ít** 🔴 |

Mọi token **đều có** nhánh tối (không token nào đứng yên), nhưng `fg-success`
chỉ nhích từ `#007a55` sang `#009966` — vẫn là xanh đậm, trong khi nền
`success-soft` tối hẳn xuống `#002c22`.

### Lỗi nằm ở chỗ DÙNG, không phải ở token

Kiểm cách thư viện dùng cùng tổ hợp màu:

| nơi                                    | class                                            |
| -------------------------------------- | ------------------------------------------------ |
| `alert.component.ts:39`                | `bg-success-soft` + **`text-fg-success-strong`** |
| `toast.component.ts:25`                | `bg-success-soft` + **`text-fg-success-strong`** |
| `badge.component.ts:162`               | `bg-success-soft` + **`text-fg-success-strong`** |
| **`doc-api-table.component.html:143`** | `bg-success-soft` + **`text-fg-success`**        |

**Thư viện dùng đúng** (`-strong`), **docs app dùng thiếu**. Đây là lý do 10
trang kia sạch — chúng hiển thị component lib, không phải chip của bảng API.

Đếm trong docs app: **13 chỗ** dùng `bg-success-soft` kèm `text-fg-success`.

---

## 3. Cách sửa — đổi một class, đạt cả hai chế độ

Đổi `text-fg-success` → `text-fg-success-strong` tại
[doc-api-table.component.html:143](../../src/app/common/doc-api-table/doc-api-table.component.html#L143):

|             | hiện tại    | sau khi đổi |
| ----------- | ----------- | ----------- |
| chế độ sáng | 5.09        | **9.14** ✅ |
| chế độ tối  | **4.16** 🔴 | **9.97** ✅ |

Cải thiện cả hai chế độ, và **thống nhất với cách lib đã làm** ở alert/toast/badge.

### Kiểm luôn hai chip còn lại

Dòng 94 (chip `warning`) cũng **không có nhánh `dark:`** như dòng 43 (chip
`brand` có `dark:bg-brand-soft/60 dark:text-fg-brand-strong`). Đo ra 9.94 nên
**không hỏng**, nhưng nó đạt là nhờ token `fg-warning` tự sáng lên mạnh — may
mắn chứ không phải thiết kế.

Nên xử lý cả ba chip cùng cách để nhất quán: hoặc cả ba đều `-strong`, hoặc cả
ba đều có nhánh `dark:` tường minh.

---

## 4. Nghiệm thu

```js
console.log(location.port, location.pathname);
const cv = document.createElement('canvas').getContext('2d');
const rgb = (c) => {
  cv.fillStyle = c;
  const m = cv.fillStyle;
  return m.startsWith('#')
    ? [parseInt(m.slice(1, 3), 16), parseInt(m.slice(3, 5), 16), parseInt(m.slice(5, 7), 16)]
    : (m.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
};
const lum = ([r, g, b]) => {
  const f = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
document.documentElement.classList.add('dark');
await new Promise((r) => setTimeout(r, 800)); // PHẢI chờ transition
const chip = [...document.querySelectorAll('main span')].filter((e) =>
  /font-mono/.test(e.className || ''),
);
const hong = chip.filter((e) => {
  const cs = getComputedStyle(e);
  let p = e,
    nen = null;
  while (p && p !== document.documentElement) {
    const c = getComputedStyle(p).backgroundColor;
    if (c !== 'rgba(0, 0, 0, 0)') {
      nen = c;
      break;
    }
    p = p.parentElement;
  }
  const a = lum(rgb(cs.color)),
    b = lum(rgb(nen || '#000'));
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < 4.5;
});
document.documentElement.classList.remove('dark');
console.log('chip mã:', chip.length, '| dưới ngưỡng:', hong.length);
// đối chứng dương: chip.length phải > 0 — ra 0 nghĩa là selector hỏng
// PHẢI: hong.length = 0
```

Đo ở `/toast` (7 lỗi — ca xấu nhất). **Bắt buộc chờ 800ms** sau khi bật `.dark`:
đọc ngay sẽ trả màu cũ vì transition chưa chạy xong.

---

## 5. ✅ Tổ hợp `bg-neutral-quaternary` + chữ nhạt — ĐÃ SỬA

> **ĐÃ SỬA 2026-09-21.**
>
> | chỗ                            | trước                    | sau                                                                          |
> | ------------------------------ | ------------------------ | ---------------------------------------------------------------------------- |
> | `ol-avatar-group` bộ đếm `+10` | 6.10 sáng / **3.96 tối** | **14.33 / 10.30** ✅                                                         |
> | `ol-navbar` gợi ý `Ctrl K`     | 3.96                     | **đã sửa từ trước** — nay dùng `text-heading` + `bg-neutral-tertiary-medium` |
>
> Chỉ còn một chỗ phải sửa. Theo đúng tiền lệ `ol-alert`
> (`alert.component.ts:211`) như mục này chỉ ra.
>
> Hai chỗ ở bảng "Hai chỗ còn lại" cũng đã đóng: `/banner` (2.04) và `/chart`
> (2.66) sửa trong [BUG-013 §3b](BUG-013-nut-cam-va-chuoi-tieng-anh.md) ngày
> 2026-09-21.
>
> ### 🚨 Sai dương của phép đo — ghi lại
>
> Phép quét đầu báo thêm **2 bộ đếm trượt (2.60)**. Đo lại kỹ: đó là `div` bọc
> (`flex items-center -space-x-4`), nền trong suốt — **không phải bộ đếm**.
> Bộ lọc `/^\+\d+$/` chạy trên `textContent` nên gộp cả chữ của phần tử con.
>
> **Cách đúng**: chỉ xét chữ TRỰC TIẾP (`childNodes` kiểu text), và hợp thành
> alpha lên tổ tiên khi nền trong suốt (bẫy 4). Sau khi sửa: **3 bộ đếm thật,
> cả 3 đạt 10.30, 0 trượt**.

### Nội dung nghiên cứu gốc

Rà tiếp **bên trong component lib** (không phải chip docs) ở chế độ tối:
12/16 trang sạch, 4 chỗ lỗi — và hai trong số đó cùng một nguyên nhân.

| trang     | component                      | chữ                | nền                     | tỷ lệ (tối) |
| --------- | ------------------------------ | ------------------ | ----------------------- | ----------- |
| `/avatar` | `ol-avatar-group` bộ đếm `+10` | `text-body`        | `bg-neutral-quaternary` | **3.96**    |
| `/navbar` | `ol-navbar` gợi ý `Ctrl K`     | `text-body-subtle` | `bg-neutral-quaternary` | **3.96**    |

### Ma trận đầy đủ — đo 9 tổ hợp × 2 chế độ

| nền          | chữ               | sáng        | tối         |
| ------------ | ----------------- | ----------- | ----------- |
| `quaternary` | `body`            | 6.10        | **3.96** 🔴 |
| `quaternary` | **`body-subtle`** | **3.90** 🔴 | **3.96** 🔴 |
| `quaternary` | `heading`         | 14.33       | 10.30 ✅    |
| `tertiary`   | `body`            | 6.87        | 5.64 ✅     |
| `tertiary`   | `body-subtle`     | 4.39 ⚠️     | 5.64 ✅     |
| `tertiary`   | `heading`         | 16.13       | 14.67 ✅    |
| `secondary`  | `body`            | 7.23        | 7.74 ✅     |
| `secondary`  | `body-subtle`     | 4.63        | 7.74 ✅     |
| `secondary`  | `heading`         | 16.98       | 20.13 ✅    |

Ba kết luận:

1. **`quaternary` + `body-subtle` hỏng ở CẢ HAI chế độ** (3.90 / 3.96) — không
   phải lỗi riêng chế độ tối. Đây là tổ hợp `ol-navbar` đang dùng.
2. **`quaternary` + `body`** đạt ở sáng (6.10) nhưng hỏng ở tối (3.96) — tổ hợp
   `ol-avatar-group` đang dùng.
3. `tertiary` + `body-subtle` = **4.39**, dưới ngưỡng 4.5 một chút ở chế độ
   sáng. Chưa thấy chỗ nào dùng, nhưng là mìn chờ.

### Cách sửa: dùng `text-heading`

`bg-neutral-quaternary` + `text-heading` đạt cả hai chế độ (14.33 / 10.30), và
**`ol-alert` đã làm đúng cách này**
([alert.component.ts:211](../../projects/olkit/src/lib/alert/alert.component.ts#L211)):

```ts
return `${base} bg-neutral-quaternary text-heading`;
```

Vậy trong cùng thư viện đã có tiền lệ đúng — hai chỗ kia chỉ là chưa theo.

> **Bẫy khi chọn token thay thế:** `text-body-strong` nghe mạnh hơn `text-body`
> nhưng đo ra **2.04 ở chế độ tối** — tệ hơn hẳn. Tên token **không** cho biết
> độ tương phản; phải đo từng tổ hợp ở **cả hai** chế độ.

### Hai chỗ còn lại

| trang     | chỗ                                 | tỷ lệ | ghi chú                                                                           |
| --------- | ----------------------------------- | ----- | --------------------------------------------------------------------------------- |
| `/banner` | `Gia hạn ngay` trên `bg-yellow-600` | 2.04  | đã ghi ở [BUG-013 §3b](BUG-013-nut-cam-va-chuoi-tieng-anh.md)                     |
| `/chart`  | nhãn `Nhiều`, 10px                  | 2.66  | thuộc 56 lượt màu thô của chart ([FIGMA-CAN-VE-THEM](../FIGMA-CAN-VE-THEM.md) §1) |

---

## 6. Ghi chú phương pháp

### Vì sao đợt rà trước không bắt được

BUG-013 §3b đo tương phản trên 48 trang nhưng **chỉ ở chế độ sáng**. Chế độ
sáng sạch hoàn toàn (0/14 trang trong đợt này), nên lỗi chỉ lộ khi bật `.dark`.

**Mọi phép đo màu từ nay phải chạy hai lần** — sáng và tối. Chi phí gấp đôi
nhưng đây là lớp lỗi mà một chiều không thấy được.

### Bốn bộ lọc phải có, nếu không sẽ báo oan

Giữ nguyên từ BUG-013 §3b, đã dùng trong đợt này:

| bỏ qua                                         | lý do                                               |
| ---------------------------------------------- | --------------------------------------------------- |
| `.sr-only`                                     | chữ chỉ cho trình đọc, không hiển thị               |
| `text-fg-disabled`, `opacity-50`, `[disabled]` | WCAG miễn trừ phần tử vô hiệu                       |
| phần tử có tổ tiên mang `background-image`     | gradient → `backgroundColor` trong suốt → tỷ lệ giả |
| `pre`, `code`                                  | khối mã có bảng màu riêng                           |

Thiếu bộ lọc đầu làm `/spinner` báo 15 lỗi giả; thiếu bộ lọc thứ ba làm
`/navbar` báo 4 lỗi giả (BUG-013 §3b).

---

## 7. Thứ tự đề xuất

| #   | việc                                                                      | file                               | mức                            |
| --- | ------------------------------------------------------------------------- | ---------------------------------- | ------------------------------ |
| 1   | `text-fg-success` → `text-fg-success-strong` ở chip "Sự kiện"             | `doc-api-table.component.html:143` | 🔴 17 chỗ, sửa **1 dòng**      |
| 2   | `text-body` → `text-heading` ở bộ đếm avatar-group                        | `avatar-group.component.html:11`   | 🔴 lib, hỏng ở tối             |
| 3   | `text-body-subtle` → `text-heading` ở gợi ý phím navbar                   | `navbar.component.html`            | 🔴 lib, hỏng **cả hai** chế độ |
| 4   | Thống nhất 3 chip bảng API (cả ba `-strong`, hoặc cả ba có nhánh `dark:`) | `doc-api-table.component.html`     | 🟡 nhất quán                   |
| 5   | Guard tương phản chạy **hai chế độ**                                      | script mới                         | 🟡 chặn tái phát               |

Việc (1)(2)(3) đều **đổi một class**, không đổi cấu trúc. Mỗi việc kèm test
Vitest khẳng định class mới có mặt, và đo DOM ở **cả hai** chế độ.

### Ghi chú cho guard (5)

Guard phải:

1. Chạy **hai lần** — `.dark` bật và tắt, chờ **800ms** sau khi đổi.
2. Có đủ **bốn bộ lọc** ở §6, nếu không sẽ báo oan hàng chục chỗ.
3. Đối chứng dương: in **tổng số phần tử có chữ** đo được; ra 0 nghĩa là
   selector hỏng, không phải "trang sạch".
4. Kiểm cả **tổ hợp token** (dựng thử `bg-X text-Y` trong DOM), không chỉ đo
   phần tử đang hiển thị — ma trận ở §5 tìm ra `tertiary + body-subtle` = 4.39
   là mìn chờ mà **chưa chỗ nào dùng**, đo DOM thuần không thấy được.
