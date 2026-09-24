# BUG-018 — Năm việc người dùng nêu: 2 cần làm, 3 không tái hiện

Trạng thái: **ĐÃ SỬA HẾT** — mục 3, 4 sửa xong; mục 1, 2, 5 không tái hiện.
Cập nhật 2026-09-24: hai mục "chưa rà" ở cuối tài liệu **đã rà xong**, và màu
active của mục 4 đã qua thêm hai đời nữa — đọc §3 và §6 trước khi dùng lại số
liệu trong bảng.
Ngày ghi: 2026-09-21 · Đo ở cổng **4201**, viewport 1280×900, theme mặc định.
Nguồn: năm việc người dùng nêu kèm ảnh chụp kết quả tìm kiếm `'lg'`.

| #   | việc người dùng nêu                               | kết quả đo                                                                                                                              | mức     |
| --- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| 1   | `appendTo="body"` datepicker chạy từ góc màn hình | ⚪ **KHÔNG tái hiện** — đo đúng popup: treo body, lệch 0, trong màn hình. Tôi đo nhầm lịch nhúng                                        | ⚪      |
| 2   | chọn tháng thì mất popup                          | ⚪ **không tái hiện** — popup vẫn mở, đổi đúng sang chế độ chọn ngày                                                                    | ⚪      |
| 3   | tooltip đã có ở mọi nơi chưa                      | ✅ **ĐÃ SỬA 2026-09-21** — `ol-button` tự gắn tooltip từ `ariaLabel` khi `iconOnly`                                                     | ✅      |
| 4   | màu active sidebar/navbar → nền đậm chữ sáng      | ✅ **ĐÃ SỬA** — 21/09 nền đặc; **23/09 sidebar sang nền nhạt `bg-brand-soft`, bỏ gạch mép; 24/09 navbar mới bám theo** (xem ghi chú §3) | ✅      |
| 5   | còn lẫn `'l'` và `'lg'`                           | ⚪ **KHÔNG phải lỗi** — Figma tự nó dùng cả hai; nhưng lộ **6 bí danh `md` chết**                                                       | 🟢 thấp |

---

## 1. ⚪ `appendTo="body"` của datepicker — CHẠY ĐÚNG, tôi đo nhầm

### Kết luận sau khi đo lại

Phép đo đầu báo "panel không treo vào body, lệch 164px, cách ô 2352px".
**Sai.** Trang `/datepicker` có **3 popup cùng hiển thị**, tôi bắt nhầm cái đầu
tiên trong DOM:

| #     | vị trí       | treo ở                 | thực chất là                            |
| ----- | ------------ | ---------------------- | --------------------------------------- |
| 0     | `top 2884`   | `ol-datepicker`        | lịch **nhúng** (`inline`) của demo khác |
| 1     | `top 3483`   | `ol-date-range-picker` | lịch nhúng khác                         |
| **2** | **`top 82`** | **`div < div < body`** | **popup thật của playground** ✅        |

Đo đúng popup #2 với `appendTo="body"`:

|                         | giá trị               | đánh giá           |
| ----------------------- | --------------------- | ------------------ |
| treo vào `body`         | ✅ `div < div < body` | đúng               |
| `position`              | `absolute`            | đúng               |
| `top` / `left` inline   | `81.5px` / `541px`    | do Floating UI đặt |
| `z-index`               | `1001`                | đúng               |
| lệch trái so với ô      | **0**                 | đúng               |
| nằm trọn trong màn hình | ✅                    | đúng               |

Popup **lật lên trên** (ô ở `top 491`, popup cao 374 — xuống dưới sẽ tràn đáy
viewport 900). Đó là hành vi **đúng** của bộ định vị, không phải lỗi.

Đối chứng `ol-dropdown` cùng cơ chế: treo body, lệch 0, dưới ô 8px, `absolute`.
Hai component nhất quán.

### Vậy hiện tượng người dùng thấy là gì?

Người dùng mô tả _"hiển thị chạy từ góc màn hình xuống"_ và _"chọn tháng thì
mất popup"_. Đo trên `/datepicker` **không tái hiện được** ở cấu hình mặc định
của trang.

### Đã đo thêm ba cỡ màn hình — đều đúng

| viewport         | popup                 | lệch trái | tràn P/D/T        | trong màn hình |
| ---------------- | --------------------- | --------- | ----------------- | -------------- |
| 360px (vw 345)   | 297×361 tại `36,427`  | −25       | −12 / −12 / −427  | ✅             |
| 768px (vw 753)   | 309×361 tại `426,427` | 0         | −18 / −12 / −427  | ✅             |
| 1280px (vw 1265) | 309×361 tại `541,427` | 0         | −415 / −12 / −426 | ✅             |

Ở 360px popup **tự dịch trái 25px** để vừa màn hình — đúng hành vi của bộ định
vị. Không cỡ nào tràn.

### Còn hai ngữ cảnh chưa dựng được

1. **Trong modal / drawer / bảng có `overflow:hidden`** — đúng ca mà `appendTo`
   sinh ra để giải. Trang `/datepicker` không có demo nào đặt datepicker trong
   modal, nên chưa đo được.
2. **Trang cuộn dài** — popup `absolute` neo theo `document`; khi cuộn, bộ định
   vị phải cập nhật. Chưa thử cuộn sau khi mở.

**Chưa kết luận là lỗi.** Cần bạn chỉ rõ **màn hình nào / thao tác nào** để
dựng lại — hoặc nói rõ đang dùng datepicker trong modal thì tôi dựng ca đó.

### Việc #2 (chọn tháng mất popup) — không tái hiện

Bấm "Thg 5" ở chế độ chọn tháng:

|              | trước      | sau              |
| ------------ | ---------- | ---------------- |
| popup còn mở | ✅         | ✅ **vẫn mở**    |
| trạng thái   | chọn tháng | chọn ngày (đúng) |

Popup đổi chế độ đúng, không biến mất.

### 🚨 Bẫy đo phải ghi lại

| bẫy                                                             | hậu quả                                                                                                                                                                         |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Nhiều popup cùng loại trên một trang**                        | `querySelector` lấy cái đầu tiên — là lịch **nhúng** của demo khác, không phải popup đang mở. Phải lọc theo **cha là `body`** hoặc theo `ol-datepicker` cụ thể trong playground |
| **`#panel` là `<div>` bọc**, không phải `<ol-datepicker-popup>` | đo nhầm thẻ trong ra `position: static`                                                                                                                                         |
| **Control playground dùng `id`**, không có `name`               | `[name=pg-…]` không khớp gì                                                                                                                                                     |
| `agent-browser select` làm **reload trang**                     | mất trạng thái vừa đặt; phải đặt `value` + `dispatchEvent` trong cùng một script                                                                                                |

---

## 2. ✅ 343 nút chỉ-icon chưa có tooltip — ĐÃ SỬA (phương án A)

> **ĐÃ SỬA 2026-09-21 — chọn phương án A như mục này khuyên.**
>
> `ol-button` tự gắn `olTooltip` từ `ariaLabel` khi `iconOnly` bật. Không thêm
> API mới — `ariaLabel` sẵn có là cùng một thông tin.
>
> **Nút CÓ CHỮ không gắn**: nó đã tự hiện nghĩa, thêm tooltip lặp lại đúng
> dòng chữ đang nhìn là nhiễu.
>
> **Rủi ro mục này nêu — "chồng lên tooltip người dùng tự gắn" — ĐÃ ĐO LÀ
> KHÔNG XẢY RA.** Dựng hai directive lồng nhau, hover phần tử trong: chỉ **1**
> tooltip hiện, vì `mouseenter` KHÔNG nổi bọt nên chỉ directive trên chính
> phần tử được hover kích hoạt. Khoá bằng `tooltip-long-nhau.spec.ts`.
>
> **Rủi ro thứ hai — bundle**: docs app sau khi sửa là **551,60 kB** initial.
>
> Không cần `@if` bọc ngoài: `olTooltip` là `input.required` nhưng directive tự
> bỏ qua chuỗi rỗng (`if (!content || content.trim() === '') return;`, đã đọc
> mã xác nhận), nên truyền `''` cho nút có chữ là an toàn. `@if` sẽ nhân đôi cả
> khối template.
>
> Đo trên Chrome `/buttons`: **89 nút chỉ-icon**, 5/5 mẫu thử hiện tooltip đúng
> nội dung `ariaLabel`, đối chứng dương ĐẠT.
>
> ### 🚨 Bẫy đo phải ghi lại
>
> Tôi tốn **bốn lượt đo hỏng** vì tìm sai selector: đoán `ol-tooltip-internal`
> (đúng là tên selector của component) trong khi tooltip render ra thẻ mang
> `[role="tooltip"]`. Cả bốn lượt đều trả 0 và trông như "tooltip không chạy".
>
> Đối chứng dương trong mỗi phép đo là thứ đã chặn tôi kết luận sai — nó báo
> "HỎNG" thay vì để tôi tin vào số 0. **Cách đúng**: đọc spec sẵn có
> (`tooltip.directive.spec.ts`) xem nó khẳng định bằng selector gì.

### Nội dung nghiên cứu gốc

### Đo 10 trang

| trang      | nút chỉ icon | **không tên + không tooltip** | có `aria-label`, **chưa tooltip** |
| ---------- | ------------ | ----------------------------- | --------------------------------- |
| buttons    | 103          | **0**                         | 89                                |
| forms      | 98           | **0**                         | 69                                |
| pagination | 50           | **0**                         | 41                                |
| datepicker | 42           | **0**                         | 35                                |
| table      | 34           | **0**                         | 18                                |
| navbar     | 30           | **0**                         | 23                                |
| alerts     | 30           | **0**                         | 23                                |
| sidebar    | 29           | **0**                         | 12                                |
| card       | 24           | **0**                         | 18                                |
| toast      | 20           | **0**                         | 15                                |
| **tổng**   | **460**      | **0** ✅                      | **343**                           |

> ### ✅ Con số 343 ĐÃ XÁC MINH BA CHIỀU (2026-09-21)
>
> Bản đầu của mục này ghi cảnh báo _"Angular xoá attribute directive nên có thể
> đếm thừa"_. Đã kiểm kỹ — **con số đúng**, nhưng lý do phức tạp hơn tưởng.
>
> **Chiều 1 — nút CÓ tooltip, khai TĨNH** (`/tooltip`): focus lần lượt 25 nút,
> tìm ra nút "Hover vào đây" hiện tooltip. Thuộc tính DOM của nó:
>
> ```
> attrs: ["type", "oltooltip", "class"]
> ```
>
> Angular **giữ nguyên** `oltooltip` khi khai tĩnh (`olTooltip="..."`). Phép đếm
> nhận ra đúng: `biDemNham: false`.
>
> **Chiều 2 — nút CÓ tooltip, khai BẰNG BINDING** (`/speed-dial`): mở speed-dial
> rồi focus item → tooltip _"In đề thi ra PDF"_ hiện đúng. Nhưng:
>
> ```
> itemCoAttrTooltip: false      ← KHÔNG có attribute!
> ```
>
> [`speed-dial.component.html:46`](../../projects/olkit/src/lib/speed-dial/speed-dial.component.html#L46)
> dùng `[olTooltip]="action.tooltip || action.label"` — **binding thì Angular
> KHÔNG để lại attribute**. Đây đúng là ca phép đếm thuộc tính sẽ đếm thừa.
>
> **Chiều 3 — đếm lại bằng HÀNH VI THẬT**: focus từng nút chỉ-icon trên 6 trang,
> xem `ol-tooltip-internal` có xuất hiện không.
>
> | trang      | nút chỉ-icon | đã thử  | **có tooltip thật** |
> | ---------- | ------------ | ------- | ------------------- |
> | buttons    | 103          | 40      | **0**               |
> | pagination | 50           | 40      | **0**               |
> | table      | 34           | 34      | **0**               |
> | navbar     | 30           | 30      | **0**               |
> | alerts     | 28           | 28      | **0**               |
> | toast      | 20           | 20      | **0**               |
> | **tổng**   |              | **192** | **0**               |
>
> **Kết luận: 343 đúng.** Phép đếm thuộc tính trùng khớp phép đếm hành vi, vì
> trong các trang đó **không component nào dùng `[olTooltip]` dạng binding** —
> chỉ `ol-speed-dial` dùng, và nó không xuất hiện trên 6 trang này.
>
> **Cảnh báo cho lượt sau:** nếu thêm tooltip bằng **binding** thì phép đếm
> thuộc tính sẽ sai. Dùng phép đếm hành vi (`focus()` + tìm
> `ol-tooltip-internal`) làm chuẩn — nó đúng cho cả hai cách khai.
>
> Ghi chú: directive nghe `mouseenter` (có `tooltipDelay`) và `focus` (hiện
> **ngay**). Phải dùng `focus()`; `dispatchEvent('mouseenter')` không kích hoạt
> vì delay — đó là lý do phép thử hover đầu tiên trả rỗng ở **cả** nút có lẫn
> không có tooltip.

**Trợ năng đã đủ** — 0 nút nào câm với trình đọc màn hình (khớp
[BUG-013](BUG-013-nut-cam-va-chuoi-tieng-anh.md) sau khi sửa). Cái thiếu là
**tooltip cho người dùng chuột**: 343 nút có tên đọc được nhưng rê chuột không
hiện gì.

### Tooltip hiện dùng ở đâu

| nơi      | số file                                                             |
| -------- | ------------------------------------------------------------------- |
| lib      | **2** — `speed-dial.component.html`, `speed-dial-item.component.ts` |
| docs app | 5 file / 41 lượt                                                    |

Chỉ `ol-speed-dial` tự gắn tooltip. Các component khác để người dùng tự thêm.

### Đề xuất — cần bạn chốt phạm vi

Ba mức, chi phí rất khác nhau:

| mức                         | việc                                                               | ảnh hưởng                                            |
| --------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------- |
| **A. Tự động trong lib**    | component có `iconOnly`/nút icon tự gắn `olTooltip` từ `ariaLabel` | sửa ~6 component; mọi consumer được tooltip miễn phí |
| **B. Thêm input `tooltip`** | khai `tooltip` cho các component có nút icon, mặc định rỗng        | không đổi hành vi cũ, người dùng tự bật              |
| **C. Chỉ sửa docs**         | thêm `olTooltip` vào 343 chỗ trong docs app                        | lib không đổi, chỉ đẹp trang docs                    |

**Khuyên A** cho nút chỉ-icon: chuẩn WAI-ARIA nói nút chỉ-icon **phải** có nhãn
nhìn thấy được khi hover. Hiện `ol-button` đã có `ariaLabel` — dùng luôn làm
nội dung tooltip là hợp lý và không cần API mới.

Rủi ro cần đo nếu chọn A: tooltip tự động có thể chồng lên tooltip người dùng
tự gắn, và tăng kích thước mọi nút icon trong bundle.

---

## 3. ✅ Màu active sidebar — ĐÃ SỬA (nền đặc theo yêu cầu người dùng)

> **ĐÃ SỬA 2026-09-21, rồi ĐỔI TIẾP hai lần — đọc hết trước khi dùng lại.**
>
> | ngày  | commit    | màu active                                                                                                                                     |
> | ----- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
> | 21/09 | `89b2e49` | nền đặc `bg-brand` + chữ trắng + gạch mép trái, **cả** sidebar lẫn navbar                                                                      |
> | 23/09 | `c978f10` | sidebar sang nền nhạt `bg-brand-soft` + `text-fg-brand` — nền đặc "rõ nhưng nặng, một hàng đặc màu giữa danh sách nền trắng"                   |
> | 23/09 | `224d048` | sidebar gỡ gạch mép trái 4px — nền đã đánh dấu đủ rõ, và gạch ăn 4px đệm trái làm chữ lệch                                                     |
> | 24/09 | `6c422f5` | **navbar mới bám theo** — nó kẹt ở đời 2 suốt ba ngày vì chú thích trong mã ghi "cùng luật với ol-sidebar-item" nên hai đợt sửa sau đều bỏ qua |
>
> Đoạn dưới đây là nội dung gốc ngày 21/09, giữ nguyên để tra cứu — **số liệu
> trong đó là của đời 2, không còn đúng với mã hiện tại**.
>
> ### Tra Figma trước — và nó có spec
>
> Mục này hỏi "Figma có vẽ trạng thái active không?". **Có**, ở
> [dieu-huong.md](../dieu-huong.md) dòng 231:
>
> > Khi Active: Nền `#F5F8FF`, Chữ `#2B4182 font-semibold`, Icon `#2B4182`,
> > Thanh gạch mép trái `border-l-4 border-brand-700`.
>
> Hai điều lộ ra:
>
> 1. Nền chuẩn là `#F5F8FF` (= `bg-brand-softer`), code đang dùng `#F9FAFB`
>    (`bg-neutral-secondary-medium`) — **xám trung tính, sai họ màu**.
> 2. Figma có **thanh gạch mép trái** mà code **thiếu hẳn** (`border-left: 0px`).
>
> **LỆCH FIGMA CÓ CHỦ Ý**: người dùng muốn đậm hơn spec. Nền đặc nổi bật
> **9.63** so với nền trang, trong khi `#F5F8FF` chỉ 1.06 — gần như không
> phân biệt được. Cần cập nhật Figma sau.
>
> ### Gạch mép trái: không dùng màu Figma ghi
>
> `border-brand-700` trên nền đặc là **cùng đúng màu nền** — đo nổi bật `1.0`,
> tức VÔ HÌNH. Đã thử `border-brand-subtle`: nổi 7.04 ở chế độ sáng nhưng chỉ
> **2.32** ở chế độ tối vì token lật màu theo nền. Chốt `border-white` — ổn
> định cả hai: **9.63 / 5.35**.
>
> ### Đo cả hai chế độ như mục này dặn
>
> |      | nền     | chữ   | tương phản  |
> | ---- | ------- | ----- | ----------- |
> | sáng | #2B4182 | trắng | **9.63** ✅ |
> | tối  | #5168AC | trắng | **5.35** ✅ |
>
> (sentinel `.text-heading` ra trắng, xác nhận chế độ tối bật thật)
>
> `ol-navbar-item` dùng **cùng bộ class** với sidebar nên sửa song song — đã
> kiểm như mục này dặn.
>
> Đo DOM sau khi sửa: 21 mục active, nền #2B4182, chữ 9.63, gạch 4px #FFFFFF.

### Nội dung nghiên cứu gốc

### Hiện trạng

[sidebar-item.component.ts:33-35](../../projects/olkit/src/lib/sidebar/sidebar-item.component.ts#L33):

```ts
'[&.active]:text-fg-brand [&.active]:bg-neutral-secondary-medium [&.active]:font-semibold',
this.active() ? 'text-fg-brand bg-neutral-secondary-medium font-semibold' : '',
```

Đo: chữ `rgb(43,65,130)` trên nền `rgb(249,250,251)` — **nền xám rất nhạt**,
tương phản 9.21.

### Ba phương án đo sẵn

| phương án                                | chữ       | nền              | tương phản   |
| ---------------------------------------- | --------- | ---------------- | ------------ |
| **hiện tại**                             | `#2b4182` | `#f9fafb`        | 9.21         |
| `bg-brand` + `text-white`                | trắng     | `rgb(43,65,130)` | **9.63** ✅  |
| `bg-brand-strong` + `text-white`         | trắng     | `rgb(32,49,101)` | **12.44** ✅ |
| `bg-brand-soft` + `text-fg-brand-strong` | `#152147` | `#e3eaff`        | 13.04 ✅     |

Hai phương án đầu đúng yêu cầu **"nền đậm chữ sáng"**. `bg-brand-strong` tương
phản cao hơn nhưng đậm hơn hẳn — chọn theo Figma.

### Phải kiểm trước khi sửa

1. **Figma có vẽ trạng thái active của sidebar không?** Nếu có thì lấy màu từ
   đó, đừng tự chọn. Node `ol-sidebar` = `3279:34616`.
2. **Chế độ tối** — `bg-brand` ở chế độ tối là màu khác; phải đo cả hai
   ([BUG-016](BUG-016-chip-success-mo-o-che-do-toi.md) cho thấy token đổi rất
   khác nhau giữa hai chế độ).
3. `ol-navbar` dùng cách khác hay cùng token — sửa **cả hai** cho nhất quán.

---

## 4. ⚪ Thang cỡ `l` / `lg` — KHÔNG phải lỗi, nhưng lộ 6 bí danh chết

### Ảnh người dùng gửi cho thấy `'lg'` rải rác — đo lại thì đúng cả

| nhóm                | giá trị           | component                              |
| ------------------- | ----------------- | -------------------------------------- |
| **nút**             | `xs sm base l xl` | `ol-button`, `ol-button-group` (**2**) |
| **form + hiển thị** | `sm base lg xl` … | 21 component                           |

**Figma dùng cả hai, tuỳ nhóm** — đã kiểm 3 node:

| node Figma                         | trục Size                     |
| ---------------------------------- | ----------------------------- |
| `ol-button` (`1146:24616`)         | `xs · sm · base · **l** · xl` |
| `ol-button-group` (`1149:31694`)   | `xs · sm · base · **l**`      |
| `ol-floating-label` (`1149:50453`) | `sm · base · **lg** · xl`     |

Code **khớp Figma ở cả ba**. Đây là quy ước của design system, không phải lệch.

> Nếu muốn thống nhất một chữ cho cả thư viện thì đó là **đổi Figma trước**,
> không phải sửa code — và ảnh hưởng tới mọi consumer đang truyền `size="l"`.

### Phát hiện thật: 6 bí danh `md` chết

Quét union chứa `'md'`: **12 union**, chia hai nhóm:

| nhóm               | union                                                                                                   | `md` là gì                           |
| ------------------ | ------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| **kích thước** (6) | `AutocompleteSize` · `CheckboxSize` · `FileInputSize` · `InputCounterSize` · `RadioSize` · `SelectSize` | **bí danh tương thích** của `base`   |
| **bậc đo** (6)     | `AlertRounded` · `CardPadding` · `CardShadow` · `CardRadius` · `OlGalleryGap` · `OlSkeletonRounded`     | **bậc chính thức** (không có `base`) |

Sáu union nhóm đầu khai `'sm' \| 'base' \| 'lg' \| 'md'` với chú thích:

> _"`'md'` là BÍ DANH của `'base'`, giữ cho mã cũ chạy tiếp và **sẽ bỏ ở bản
> sau** — dùng `'base'` cho mã mới."_

Đo chỗ dùng thật:

```
docs app truyền size="md"     → 0 chỗ
lib tự dùng size="md"         → 0 chỗ
```

**Không ai dùng.** Gỡ được ngay, và việc gỡ đúng ý "đồng bộ với nhau" mà người
dùng nêu — sau khi gỡ, mọi union kích thước đều là `sm | base | lg [| xl]`.

Sáu union nhóm sau **giữ nguyên** — `md` ở đó là bậc thật (`rounded-md`,
`p-5`, `gap-4`), không phải bí danh.

---

## 5. Thứ tự đề xuất

| #   | việc                              | mức | ghi chú                                                      |
| --- | --------------------------------- | --- | ------------------------------------------------------------ |
| 1   | Gỡ 6 bí danh `md`                 | 🟢  | 0 chỗ dùng, an toàn; đổi `sm\|base\|lg\|md` → `sm\|base\|lg` |
| 2   | Đổi màu active sidebar + navbar   | 🟡  | **kiểm Figma `3279:34616` trước**, đo cả chế độ tối          |
| 3   | Chốt phạm vi tooltip (A/B/C ở §2) | 🟡  | **cần bạn quyết** trước khi code                             |
| 4   | Dựng lại ca datepicker hỏng (§1)  | ⚪  | **cần bạn cho ngữ cảnh** — trong modal? trang cuộn? cỡ nào?  |

Việc (1) làm được ngay. Việc (2)(3) cần quyết định thiết kế. Việc (4) cần bạn
mô tả rõ hơn màn hình/thao tác, vì cấu hình mặc định của `/datepicker` đo ra
đúng.

### Chưa rà — ĐÃ RÀ XONG 2026-09-24

- ~~`appendTo` của `ol-timepicker` và `ol-autocomplete`~~ — xem §6.
- ~~Datepicker ở **360 / 768px** và **trong modal/drawer**~~ — đã rà, xem §7.

Mỗi việc kèm test Vitest + đo DOM thật, báo số runner **thực sự tìm thấy**.

---

## 6. ✅ `appendTo` của timepicker + autocomplete — CHẠY ĐÚNG, thiếu MẪU

Hai component **có** input `appendTo` và có mô tả trong bảng API, nhưng không
có khối `doc-example` nào dùng nó — trong khi `ol-select` cạnh đó có khối
"6. Đặt trong modal — appendTo". Người đọc thấy tên input mà không thấy nó
giải quyết vấn đề gì.

### Đo trước khi viết mẫu (2026-09-24, cổng 4201)

Dựng ca thử: bọc component trong `div` có `overflow:hidden` + `position:relative`

- `z-index:1` + `backdrop-filter` — đúng bộ thuộc tính khiến modal cắt lớp nổi.

| component         | panel vào đâu                     | kích thước                    | trong khung cắt | bấm được |
| ----------------- | --------------------------------- | ----------------------------- | --------------- | -------- |
| `ol-timepicker`   | `div.ol-overlay-container` ở body | 280×287px, y hệt lúc chưa bọc | không           | có       |
| `ol-autocomplete` | `div.ol-overlay-container` ở body | 248×62px                      | không           | có       |

**Cả hai chạy đúng** — `appendTo` mặc định `'body'` từ trước, không phải sửa
thư viện. Chỉ thiếu mẫu.

### Bẫy đo phải ghi lại

Lần đo đầu báo `ol-timepicker` "panel KHÔNG vào overlay-container" — **sai**.
Script đọc `ct.firstElementChild` ngay sau khi bấm, lúc container chưa nhận
con. Đo lại bằng cách đếm `ol-scroll-area` và tra `closest()` thì ra 2/2 cột
giờ đều nằm trong container, 0 cột nằm trong khung cắt. Suýt báo lỗi không có
thật vào thư viện.

### Đã thêm

Khối "Đặt trong modal — appendTo" vào `/timepicker` và `/autocomplete`, dùng
`ol-modal` thật (không phải khung giả). Đo trong modal thật: bảng giờ 280×287px
và danh sách gợi ý 422×54px, cả hai `closest('ol-modal')` = null, bấm được,
nằm trọn trong viewport.

---

## 7. ✅ Datepicker ở 360/768px và trong modal — CHẠY ĐÚNG

Ba ngữ cảnh nghi ngờ ở §1, đo ngày 2026-09-24 (cổng 4201). Tiêu chí "bấm
được": tâm phần tử nằm trong viewport **và** `elementFromPoint` trúng chính nó
— không dùng `rect.right` vì nó cho sai dương.

### Trên trang `/datepicker`

| bề rộng | popup   | vị trí     | bấm được    | tràn  |
| ------- | ------- | ---------- | ----------- | ----- |
| 360px   | 282×362 | (37, 172)  | có (BUTTON) | không |
| 768px   | 294×374 | (385, 162) | có (BUTTON) | không |
| 1200px  | 294×374 | (385, 227) | có (BUTTON) | không |

### Trong modal (khối sẵn có ở `/modal`)

| bề rộng | popup   | `closest('ol-modal')` | bấm được | tràn  |
| ------- | ------- | --------------------- | -------- | ----- |
| 360px   | 282×362 | null                  | có       | không |
| 768px   | 294×374 | null                  | có       | không |
| 1200px  | 294×374 | null                  | có       | không |

Popup thoát ra `div.ol-overlay-container` ở cả ba bề rộng, không phần tử nào
còn nằm trong `ol-modal`. **Không tái hiện được lỗi người dùng mô tả** — giống
kết luận §1. Nếu còn gặp, cần thêm: trang nào, thao tác trước đó, cỡ màn hình.

Ngữ cảnh **drawer** vẫn chưa dựng được — chưa có khối demo nào đặt datepicker
trong `ol-drawer`.
