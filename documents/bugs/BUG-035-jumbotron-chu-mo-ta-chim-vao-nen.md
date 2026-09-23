# BUG-035 — `ol-jumbotron`: dòng mô tả **chìm vào nền** ở chế độ tối

Trạng thái: **ĐÃ SỬA 2026-09-23** — xem mục 6.
Ngày ghi: 2026-09-23 · **cổng 4201**, viewport 1000×700.
**Lỗi thư viện.** Thấy rõ bằng mắt, không cần máy đo.

---

## 1. Ảnh chụp

Chế độ tối, `/jumbotron`: tiêu đề "Học tốt hơn mỗi ngày" trắng rõ, nhưng dòng
mô tả ngay dưới **gần như biến mất** vào nền xanh đậm.

```
Học tốt hơn mỗi ngày          ← trắng, rõ
▁▁▁▁▁▁ câu hỏi bám sát chương trình.   ← chìm, chỉ đọc được nửa cuối
```

---

## 2. Đo

Dòng mô tả dùng class `text-fg-brand-soft`:

| chế độ | màu chữ | nền (gradient) | tỷ lệ | chuẩn |
|---|---|---|---|---|
| **tối** | `#152147` (brand-900) | xanh navy đậm | **1,29** | 4,5 ❌ |
| sáng | `#E3EAFF` (brand-100) | xanh brand | **1,20** | 4,5 ❌ |

**Hỏng ở CẢ HAI chế độ**, không riêng chế độ tối.

> Lưu ý phép đo: nền jumbotron là **gradient**, hàm đọc nền tự động trả về nền
> của tổ tiên (`#FFFFFF` / `#030712`) chứ không phải màu thật dưới chữ. Con số
> 1,20 và 1,29 vì thế chỉ là **ước lượng** — nhưng ảnh chụp xác nhận lỗi có
> thật, và cả hai đều xa ngưỡng 4,5 nên kết luận không đổi.

---

## 3. Nguyên nhân

`--text-brand-soft` lật theo chế độ, đúng thiết kế token:

```css
/* tokens.css */
:root       { --text-brand-soft: var(--color-brand-100); }  /* #E3EAFF nhạt */
.dark       { --text-brand-soft: var(--color-brand-900); }  /* #152147 đậm  */
```

Ý đồ của token: chữ **nhạt trên nền sáng**, **đậm trên nền tối**. Đúng cho
phần lớn trường hợp.

Nhưng `ol-jumbotron` có nền **xanh brand đậm ở CẢ HAI chế độ** — nó tự tô
gradient, không đi theo nền trang. Nên:

- chế độ sáng: chữ `brand-100` (nhạt) trên nền brand đậm → gần trùng tông
- chế độ tối: chữ `brand-900` (đậm) trên nền brand đậm → **chìm hẳn**

Token lật đúng, nhưng lật theo **nền trang** trong khi component này có nền
riêng. Cùng loại lỗi với `BUG-032` (`ol-banner` nút vàng trên nền vàng).

---

## 4. Cách sửa

Dòng mô tả nằm trên nền brand đậm cố định, nên phải dùng màu **không lật**:

```html
<!-- projects/olkit/src/lib/jumbotron/jumbotron.component.html -->
- class="text-sm md:text-base max-w-2xl text-fg-brand-soft"
+ class="text-sm md:text-base max-w-2xl text-fg-white/90"
```

Hoặc `text-brand-subtle` nếu muốn giữ tông xanh — cần đo lại trên chính
gradient, không đo trên nền tổ tiên.

**Phải đo bằng ảnh chụp**, không tin con số: nền gradient làm mọi phép đo tự
động sai.

---

## 5. Ba nhóm khác quét cùng lượt — KHÔNG phải bug

Ghi lại để lần sau khỏi điều tra lại.

### 5.1 `/colors` — 348 lượt ở chế độ tối → **ĐÃ SỬA 2026-09-23**

Kết luận "bản chất trang, không sửa được" ở đây **sai**. Đo lại cho thấy phần
lớn là lỗi thật, cùng loại với chính BUG-035 này: màu chữ dùng token lật theo
nền TRANG, trong khi ô màu giữ nguyên màu ở cả hai chế độ.

Sửa bằng cách tính màu chữ theo độ sáng thật của ô và dùng hex cố định:
chế độ tối **241 → 10**, chế độ sáng **76 → 10**. Chi tiết ở `BUG-033` mục 7.1.

Mười lượt còn lại là 5 ô bão hoà tầm trung, thiếu 0,01–0,28 — giới hạn thật,
đã ghi rõ trong mã kèm ba cách đã loại. Xem `BUG-033` mục 7.2.

### 5.2 `checkbox-radio` — 3 lượt: **sai dương**

Màu `rgb(74,85,101)` trông như token không lật, nhưng truy ra class thật là
`text-fg-disabled` — đó là ô **bị khoá**, WCAG miễn trừ.

Bộ lọc `disabled` ban đầu bỏ sót vì `ol-checkbox` đặt `disabled` trên
`<input class="sr-only">`, còn chữ nằm ở `<span>` anh em — `el.closest('button,
input')` không với tới. Lọc theo class `text-fg-disabled` mới bắt đúng.

### 5.3 Tràn ngang 375px — **0 route** ✅

Quét cả 64 trang ở viewport 375×812: không trang nào tràn. Responsive sạch.

---

## 6. Đã sửa

`[class.text-fg-brand-soft]` → `[class.text-fg-white]` + `[class.opacity-90]`
cho biến thể nền brand. Biến thể `light` giữ nguyên — nó đi theo nền trang nên
`dark:` ở đó là đúng.

Tách `opacity-90` khỏi màu chứ **không** viết `text-fg-white/90`: cú pháp
opacity kép không sinh CSS ở dự án này, class vẫn nằm trong `classList` mà
phần tử mất màu.

Xác nhận bằng ảnh chụp cả hai chế độ — dòng mô tả đọc rõ. Spec khoá ba điều:
chữ trắng · opacity tách riêng · biến thể `light` không bị sửa nhầm. Tiêm lại
token cũ thì spec đỏ.
