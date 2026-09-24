# BUG-033 — Tương phản chữ dưới chuẩn AA: **93 lượt / 12 trang**

Trạng thái: **ĐÃ SỬA 2026-09-23** — cả ba việc xong. Xem mục 7.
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
| 1 | ~~`/colors`: chữ đổi theo độ sáng ô~~ **ĐÃ SỬA 2026-09-23**: bỏ 95 cờ tay, tính theo độ sáng — sáng **76 → 10**, tối **241 → 10** | 1 trang docs | thấp |
| 2 | ~~Dấu phân cách breadcrumb~~ **ĐÃ SỬA 2026-09-23**: `text-fg-disabled` → `text-body-subtle`, đo lại **2,60 → 4,83** | 1 component | thấp |
| 3 | ~~`--text-body-subtle` `gray-500` → `gray-600`~~ **KHÔNG ĐỔI TOKEN** — đo lại ra 5 lượt cục bộ, sửa tại chỗ. Xem mục 7.2 | 4 chỗ docs | thấp |

~~Mục 3 là mục gốc, cũng là mục nguy hiểm nhất.~~ Đo lại ngày 2026-09-23 cho
thấy **phỏng đoán này sai** — nó không phải mục gốc, và cũng không nguy hiểm
vì không cần đụng tới. Chi tiết ở mục 7.2.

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


---

## 7. Đã sửa — 2026-09-23

### 7.1 `/colors`: bỏ cờ tay, tính theo độ sáng

Trang dùng cờ `isDarkText` **gõ tay cho 95 bậc màu**. Đo trên cổng 4201:

| | trước | sau |
|---|---|---|
| chế độ sáng | 76/420 chuỗi chữ dưới chuẩn | **10** |
| chế độ tối | **241**/420 | **10** |

Hai nguyên nhân tách bạch:

1. **18 cờ tay sai** — toàn màu bão hoà rực (cam 400/500, vàng 600/700, xanh
   lá 600, teal 500/600, hồng 500). Mắt thấy "đậm" nên gán chữ trắng, nhưng độ
   sáng thật của chúng cao, phải chữ đen.
2. **Màu chữ dùng token** `text-heading`/`text-body`, mà token lật theo nền
   TRANG còn ô màu thì giữ nguyên ở cả hai chế độ. Nên ở chế độ tối chữ hoá
   sáng trên ô sáng — đó là chỗ 241 lượt đến từ. Cùng loại lỗi với BUG-035.

Nay tính bằng `isLightSwatch()`: đọc màu thật của ô rồi so độ sáng với ngưỡng
**L = 0,2**. Ngưỡng này **đo được chứ không chọn bừa** — trên 210 ô, chữ trắng
thắng khi L ≤ 0,1955 và chữ đen thắng khi L ≥ 0,2048, hai khoảng không chồng
lấn nên 0,2 cắt đúng giữa.

Màu chữ là **hex cố định** (`#1a1a1a` / `#ffffff`), không phải token — đây là
điểm then chốt, dùng token thì lỗi cũ quay lại ngay.

**Đường lùi khi không có canvas.** `getContext('2d')` trả `null` trong jsdom
(và có thể null trên trình duyệt khi bộ nhớ GPU cạn). Bản đầu trả cứng `1`,
tức CẢ TRANG lặng lẽ dùng chữ đen mà không ai biết — spec bắt được chỗ này và
nay có đường lùi đọc hex, cộng một ca khoá riêng.

### 7.2 Năm ô còn lại — giới hạn thật, không phải lỗi

`indigo-500` (4,42) · `violet-500` (4,49) · `purple-500` (4,40) ·
`fuchsia-500` (4,22) · `pink-500` (4,28). Màu bão hoà tầm trung: **cả chữ đen
lẫn chữ trắng đều thiếu**, tốt nhất chỉ 4,49/4,5.

Ba cách đã cân nhắc và **loại**, ghi lại để khỏi thử lại:

| cách | vì sao loại |
|---|---|
| `text-shadow` viền chữ | WCAG 1.4.3 **không tính bóng chữ** vào tỷ lệ. Đo ra 17,4 nhưng đó là chữ-vs-viền, không phải cái WCAG đo — dùng nó để báo "đã đạt" là tự lừa. |
| phóng chữ lên ngưỡng chữ-lớn (3,0 — cả 5 ô đều qua) | ô rộng **80,5px**, mã hex 7 ký tự ở 18,66px chiếm ~92px → **tràn ô** |
| đổi màu ô cho dễ đọc | thì không còn là bảng trưng màu nữa |

Giữ nguyên, ghi nhận là giới hạn có chủ ý. Mã hex hiện ngay trong ô và bấm là
copy, nên thông tin không phụ thuộc vào việc đọc được chữ.

### 7.3 `--text-body-subtle`: KHÔNG đổi token

Mục 3.2 ở trên phỏng đoán đây là lỗi hệ thống cần đổi token, chạm 50 file.
**Đo lại cho thấy phỏng đoán đó sai.**

Quét cả 64 route, chỉ tính phần tử thật sự dùng `--text-body-subtle`:

| | SO ĐƯỢC | KHÔNG ĐẠT |
|---|---|---|
| chế độ sáng | 3108 | **5** |
| chế độ tối | 10290 | **0** |

Năm lượt đó đều cục bộ, và sửa tại chỗ:

| chỗ | lỗi | sửa |
|---|---|---|
| `/logo` | nhãn trên khung nền tối cố định, 3,67 | `text-fg-white` + `opacity-80` |
| `/bottom-nav` ×2 | nhánh không-hoạt-động trên nền `gray-100`, 4,39 | `text-body` |
| `/datepicker` | `<code>` thừa kế màu của thẻ cha nhưng nền `gray-100`, 4,39 | `text-body` riêng cho `<code>` |
| `/icon-shape` | chuỗi mã mẫu trên nền `gray-100`, 4,39 | `text-body` |

Đo lại sau khi sửa: **0 lượt ở cả hai chế độ.**

Ma trận 4 nền × 2 chế độ (vẫn nên giữ, vì nó lý giải vì sao KHÔNG đổi token):

```
SÁNG            primary secondary tertiary quaternary   min
body   #4a5565     7.56     7.23     6.87      6.10    6.10 ✓
subtle #6b7280     4.83     4.63     4.39      3.90    3.90 ✗
gray-600           7.56     7.23     6.87      6.10    6.10 ✓   (= body, "subtle" mất nghĩa)

TỐI             primary secondary tertiary quaternary   min
body   #d1d5db    13.66    13.66     9.96      6.99    6.99 ✓
gray-400           7.74     7.74     5.64      3.96    3.96 ✗
```

Không tồn tại bậc xám nào vừa đạt AA trên cả bốn nền vừa thật sự nhạt hơn
`--text-body`. Đổi sang `gray-600` thì đúng là đạt chuẩn, nhưng **bằng hệt
`--text-body`** — tức mắc lại đúng bệnh mà chú thích ở nhánh `.dark` đang than
phiền. Đổi 50 file để sửa 5 lượt, và đổi xong token mất nghĩa: sai tỷ lệ.

### 7.4 Ba bẫy phép đo gặp trong lượt này

Bổ sung cho mục 2, đều đã làm hỏng kết quả một lần trước khi phát hiện:

**Bẫy 5 — tên biến nền sai, mọi cột giống hệt nhau.** Đo `--bg-neutral-primary`
trong khi tên thật là `--bg-primary`. Biến rỗng → canvas coi là đen → bốn cột
ra số y hệt và `--text-body` cho 2,78 ở chế độ sáng. Dấu hiệu: **con số vô lý
cho thứ đang dùng khắp nơi**. Nay script tự dừng khi biến nền rỗng.

**Bẫy 6 — canvas không giữ alpha.** `toRgb('rgba(0,0,0,0)')` trả
`[0,0,0,255]`, tức "đen đặc". Hàm leo tổ tiên tìm nền đặc vì thế dừng ngay ở
phần tử trong suốt đầu tiên. Kết quả: **9976 lượt "hỏng"** — con số vô lý đã
lộ ra lỗi. Phải đọc alpha từ **chuỗi CSS** trước khi đưa vào canvas.

**Bẫy 7 — alpha ở cú pháp mới nằm sau dấu `/`.** Bộ lọc chỉ bắt
`rgba(r,g,b,a)` nên để lọt toàn bộ `oklab(L a b / 0.5)`. 40/47 lượt "hỏng" ở
lượt kế thực chất là chữ trên **nền mờ**, không so được. Nay lọc cả hai cú
pháp, và có chốt chặn tự dừng nếu nền mờ lọt vào kết quả.

Cả ba đều cho ra con số **trông hợp lệ**. Thứ cứu được là đối chứng dương và
việc thấy con số vô lý rồi truy tiếp, chứ không phải nhìn vào kết quả.
