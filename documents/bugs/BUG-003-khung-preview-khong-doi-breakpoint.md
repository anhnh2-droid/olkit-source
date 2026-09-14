# BUG-003 — Nút Desktop/Tablet/Mobile không đổi breakpoint thật

Trạng thái: **ĐÃ SỬA** 2026-09-14 (phương án A) — xem "Kết quả" cuối file
Ngày ghi: 2026-09-14
Nguồn: mục 4 bản rà soát, đã đo xác nhận

---

## 1. Hiện tượng

`app-doc-example` có ba nút Desktop (100%) / Tablet (768px) / Mobile (375px).
Bấm "Mobile" thì khung hẹp lại, nhưng **component bên trong không đổi bố cục**.

Đo thật trên `/card` (1440px, chốt chặn theme `#101828`):

|                  | trước khi bấm | sau khi bấm Mobile    |
| ---------------- | ------------- | --------------------- |
| bề rộng khung    | 1006px        | **375px**             |
| bề rộng card     | 752px         | 325px                 |
| `flex-direction` | `row`         | **`row`** ← không đổi |

## 2. Nguyên nhân

`previewContainerClass()` dùng `@container max-w-[375px]`, nhưng **thư viện
không có file nào dùng container query** — grep `@md:`/`@container` trong
`projects/olkit/src/lib` ra **0 file**. Component olkit dùng media query
(`md:`, `lg:`), mà media query tính theo **bề rộng cửa sổ thật**, vẫn là 1440px.

Nên `ol-card [horizontal]` giữ `md:flex-row`, navbar giữ bố cục desktop.

## 3. Phương án B — đã GỠ

Bước trung gian: hiện dòng cảnh báo trong khung khi chọn Tablet/Mobile, nói rõ
khung chỉ thu hẹp bề rộng chứ breakpoint không đổi.

**Đã gỡ sau khi làm phương án A** — breakpoint nay đổi thật nên cảnh báo đó
thành sai. Đo xác nhận: **0 cảnh báo** ở cả ba chế độ.

## 4. Phương án A — ĐÃ LÀM

Render khung preview qua `<iframe>` có `width` thật (375 / 768 / 100%), nội dung
là chính ví dụ đó (`srcdoc` + stylesheet olkit). Media query khi đó chạy đúng.

**Không** đổi thư viện sang container query — consumer dùng media query, lib
phải giữ.

Chi tiết cách làm và ba lỗi gặp phải: xem "Kết quả" cuối file.

## 5. Ghi chú cho phép đo sau

Kiểm thử responsive **của cả trang** vẫn phải resize viewport thật (`emulate`
của Chrome DevTools) — ba nút này chỉ đổi bề rộng của KHUNG VÍ DỤ, không đổi
viewport trang. Đã đo ở 390px và 768px: **22/22 lượt trang
tràn ngang 0**, menu mobile mở được, rộng 288px, 60 mục, nằm trọn màn hình.

---

## Kết quả (2026-09-14) — làm phương án A

Khung preview nay render qua `<iframe>` có bề rộng thật (375 / 768px). Iframe có
**viewport riêng** nên media query `md:`/`lg:` của thư viện chạy đúng.

Cách làm: ở chế độ Tablet/Mobile, chụp `innerHTML` của khung nội dung rồi đổ vào
`srcdoc` kèm chính stylesheet của trang. Nội dung gốc vẫn ở trong DOM (ẩn bằng
`absolute + invisible`, **không** `display:none` — `display:none` thì component
con không render và `innerHTML` rỗng).

### Ba lỗi phải sửa, cả ba chỉ lộ khi đo

1. **Iframe có 0 stylesheet** — `cssCuaTrang()` chỉ lấy `<link rel=stylesheet>`,
   nhưng dev server nhúng thẳng `<style>`. Phải lấy cả hai dạng.
2. **Angular sanitize `[srcdoc]`** và lọc sạch cả `<link>` lẫn `<style>` — đo
   được srcdoc dài 1459 ký tự mà **0 thẻ link, 0 thẻ style**. Phải ghi thẳng vào
   thuộc tính DOM, không qua binding.
3. **Viền iframe ăn vào bề rộng** — `border-box` mặc định khiến viewport bên
   trong chỉ còn **766px**, thiếu 2px so với ngưỡng `md` (768px) nên breakpoint
   tablet không kích hoạt. Phải `box-content`.

### Và một lỗi THƯ VIỆN mà iframe phơi ra

`ol-card [horizontal]` sinh `flex md:flex-row` nhưng **thiếu `flex-col`** —
`flex` mặc định đã là `row`, nên thẻ ngang ở **mọi khổ**, kể cả điện thoại, và
`md:` thành thừa. Ý đồ rõ ràng là dọc trên điện thoại, ngang từ `md`.

Lỗi này tồn tại từ trước, không ai thấy vì khung preview cũ không đổi breakpoint
nên không có cách nào quan sát. Đã sửa: `[class.flex-col]="true"`.

### Nghiệm thu

| khổ                    | viewport iframe | `md:` | `flex-direction` |
| ---------------------- | --------------- | ----- | ---------------- |
| Mobile                 | **375px**       | tắt   | **column**       |
| Tablet                 | **768px**       | bật   | **row**          |
| Desktop (không iframe) | 1440px          | bật   | row              |
