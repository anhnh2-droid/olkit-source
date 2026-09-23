# BUG-033 — Tương phản chữ dưới chuẩn AA: **93 lượt / 12 trang**

Trạng thái: **SỬA MỘT PHẦN 2026-09-23** — mục 4 việc 2 xong; việc 1 và 3 chờ quyết định.
Ngày ghi: 2026-09-23 · **cổng 4201**, viewport 1440×900, chế độ sáng.
Quét toàn bộ **64 route** docs.

---

## 1. Con số

| | lượt |
|---|---|
| Phát hiện thô | 164 |
| − phần tử `disabled` (WCAG **miễn trừ**) | −71 |
| **Còn lại đáng xem** | **93** |

Phân bố 12 trang (số thô, chưa trừ disabled):

```
 88  colors          35  buttons         16  datepicker
  9  pagination       6  breadcrumb       3  checkbox-radio
  2  bottom-nav       1  logo / card / floating-label / sidebar / timeline
```

---

## 2. Phép đo — bốn bẫy đã gặp, đã xử lý

Ba lượt đo đầu cho kết quả **sai**, ghi lại để không ai lặp lại:

### Bẫy 1 — `oklab()` làm hàm đọc màu bóc số sai

Token của dự án trả về dạng `oklab(0.999994 0.0000455678 … / 0.6)`. Regex
`\d+(\.\d+)?` bóc được `0.999994` rồi coi là kênh đỏ → chữ đen trên nền trắng
ra **1,18** thay vì 21.

**Cách đúng:** để chính trình duyệt chuyển màu, không tự phân tích chuỗi.

```js
const ctx = canvas.getContext('2d', { willReadFrequently: true });
const toRgb = (c) => { ctx.fillStyle = '#000'; ctx.fillStyle = c;
  ctx.fillRect(0,0,1,1); return ctx.getImageData(0,0,1,1).data; };
```

`ctx.fillStyle` nhận mọi cú pháp CSS và trả về rgb thật.

### Bẫy 2 — chữ trên ảnh cho tỷ lệ **đúng 1,00**

`/navbar`, `/carousel`: chữ trắng nằm trên ảnh nền. Hàm tìm nền leo lên tổ
tiên, bỏ qua ảnh, gặp `<body>` trắng → chữ trắng trên nền trắng = **1,00**.

Tỷ lệ tròn 1,00 là **dấu hiệu phép đo hỏng**, không phải bug. Đã loại mọi phần
tử có tổ tiên mang `background-image`, `<img>` con, hoặc nền mờ (alpha < 0,9).

### Bẫy 3 — `disabled` bị tính là lỗi

`text-fg-disabled` `#99A1AF` trên `bg-disabled` `#F3F4F6` ra **2,36**. Nhưng
WCAG 1.4.3 **miễn trừ** phần tử không tương tác được. 71/164 lượt rơi vào đây,
phần lớn ở `/buttons` — trang trưng bày trạng thái Disabled của mọi màu.

Lọc bằng `el.closest('button,input,select,textarea')?.disabled` **chưa đủ**:
`ol-checkbox`/`ol-radio` đặt `disabled` trên `<input class="sr-only">` còn chữ
nằm ở `<span>` **anh em**, nên `closest` không với tới. Phải lọc thêm theo
class `text-fg-disabled`. Bỏ sót vế này thì `/checkbox-radio` báo 3 lỗi giả.

### Bẫy 4 — đối chứng dương

Mọi lượt quét đều kiểm đen-trên-trắng phải ra **21**. Lượt nào lệch thì bỏ kết
quả, không ghi nhận.

---

## 3. Ba nhóm lỗi thật

### 3.1 `/colors` — 88 lượt, **phần lớn KHÔNG phải bug**

Trang bảng màu: mỗi ô tô đúng màu đang trưng bày, chữ trắng đè lên.

```
"400"     #FFFFFF trên #FFA000 → 2,04
"#ff8a4c" #FFFFFF trên #FF8A4C → 2,34
```

Đây là **bản chất của một bảng màu** — không thể vừa trưng màu vàng vừa bảo
đảm chữ trên đó đạt AA. Cách chuẩn: đổi màu chữ theo độ sáng của ô (chữ tối
trên ô sáng). Cần quyết định thiết kế, không phải sửa token.

### 3.2 `/datepicker` · `/pagination` · `/breadcrumb` — chữ phụ 4,1–4,4

```
"Tất cả học sinh"  #6B7280 trên #FFFFFF → 4,38   (cần 4,5)
```

Thiếu **0,12**. Đây là `--text-body-subtle` = `gray-500`. Sát ngưỡng, hỏng ở
cỡ chữ 14px.

Đã biết từ trước: cùng token này ở **chế độ tối** đang bằng hệt `--text-body`
(xem commit `8ef78cb`, sửa riêng breadcrumb bằng `dark:text-heading`). Nay lộ
thêm vế chế độ sáng.

**Chưa tự sửa** vì đổi `--text-body-subtle` chạm **50 file**. Phải đo lại
tương phản trên cả bốn nền × hai chế độ trước khi đổi.

### 3.3 `/breadcrumb` — dấu phân cách 2,60

```
"→"  #99A1AF trên #FFFFFF → 2,60   (cần 4,5)
```

Dấu ngăn dùng `text-fg-disabled`. Nó mang `aria-hidden="true"` nên **không phải
lỗi trợ năng** theo đúng chuẩn, nhưng người nhìn kém vẫn khó thấy ranh giới
giữa các cấp.

---

## 4. Đề xuất, theo thứ tự nên làm

| # | việc | phạm vi | rủi ro |
|---|---|---|---|
| 1 | `/colors`: chữ đổi theo độ sáng ô | 1 trang docs | thấp |
| 2 | ~~Dấu phân cách breadcrumb~~ **ĐÃ SỬA 2026-09-23**: `text-fg-disabled` → `text-body-subtle`, đo lại **2,60 → 4,83** | 1 component | thấp |
| 3 | `--text-body-subtle` `gray-500` → `gray-600` | **50 file** | **cao** — phải đo lại 4 nền × 2 chế độ |

Mục 3 là mục gốc, cũng là mục nguy hiểm nhất. Nên làm 1 và 2 trước.

---

## 5. Quét thêm — hai kết quả sạch

Cùng lượt quét 64 route:

| phép đo | kết quả |
|---|---|
| Ảnh thiếu `alt` | **0** ✅ |
| Tràn ngang ở 375px | **0 route** ✅ |

Ghi lại để lần sau khỏi quét lại.

Chế độ tối có 386 lượt nhưng 348 ở `/colors` (bản chất bảng màu) và 3 là sai
dương `disabled`; phần còn lại nằm ở `BUG-035`.

---

## 6. Cách chạy lại phép đo

Script đầy đủ nằm trong lịch sử phiên 2026-09-23. Ba điều bắt buộc:

1. `canvas` để chuyển màu, **không** regex chuỗi
2. Loại phần tử trên ảnh / nền mờ, và phần tử `disabled`
3. In đối chứng đen-trắng = 21 **trong chính phép đo**
