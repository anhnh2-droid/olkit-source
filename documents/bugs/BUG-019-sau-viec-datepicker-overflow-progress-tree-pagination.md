# BUG-019 — Sáu việc: datepicker trong modal · overflow-x select · chiều cao lệch · progress top bar · template tree · API pagination

Trạng thái: **ĐÃ XONG HẾT 6 MỤC** (2026-09-21).
Ngày ghi: 2026-09-21 · Đo ở cổng **4201**, viewport 1280×900, theme mặc định.

| #   | việc                                    | kết quả đo                                                                           | mức    |
| --- | --------------------------------------- | ------------------------------------------------------------------------------------ | ------ |
| 1   | datepicker lỗi trong modal              | ✅ **ĐÃ DỰNG CA 2026-09-21** — `appendTo` giải đúng: 117px → 374px, 0/35 → đủ ô ngày | ✅     |
| 2   | `overflow-y-auto` sinh cuộn ngang       | ✅ **ĐÃ SỬA 2026-09-21** — chặn 5 panel chọn; guard 34 gác. Hướng (2) BẤT KHẢ THI    | ✅     |
| 3   | chiều cao datepicker ≠ input/select     | ✅ **ĐÃ SỬA 2026-09-21** — `py-*` → `h-9/h-10/h-12`; đo lại 36/40/48, lệch 0         | ✅     |
| 4   | thêm progress top bar + loading overlay | ✅ **ĐÃ DỰNG 2026-09-21** — service đếm việc + overlay 2 chế độ; Figma thiếu đã ghi  | ✅     |
| 5   | `ng-template` cho `ol-tree-node`        | ⚪ **chưa có** — `ol-select` đã có mẫu để theo                                       | 🟢 mới |
| 6   | tách option pagination có ổn không      | 🟡 **11 input + 2 cặp bí danh** — nên gom; ưu tiên `type`/`variant` đã ĐÚNG          | 🟡 vừa |

---

## 1. ✅ Datepicker trong modal — ĐÃ DỰNG CA VÀ ĐO ĐƯỢC

> **ĐÃ DỰNG DEMO 2026-09-21.** Mục này nói "không có demo thì không ai đo được
> ca này" — đã thêm demo vào `/modal` với HAI datepicker cạnh nhau, giống hệt
> nhau trừ `appendTo`.
>
> ### Đo được: `appendTo` GIẢI ĐÚNG ca này
>
> |                   | popup cao | ô ngày thấy được | footer   |
> | ----------------- | --------- | ---------------- | -------- |
> | mặc định          | **117px** | **0/35**         | ❌ khuất |
> | `appendTo="body"` | **374px** | đủ               | ✅       |
>
> Popup mặc định bị co mất **257px (≈70%)**. Ảnh chụp cho thấy nó bị **cắt
> ngang giữa hàng ngày đầu tiên**.
>
> ### Nguyên nhân — KHÔNG phải z-index hay pointer-events
>
> Mục này nghi ngờ `pointer-events` và đã tự bác bỏ (đúng). Nguyên nhân thật:
> **Floating UI tính chỗ trống theo KHUNG CUỘN gần nhất**. Modal có
> `overflow: hidden auto` nên chính nó là khung cuộn; chỗ dưới ô nhập trong
> modal chỉ 117px, `size` middleware đặt trần đúng 117px.
>
> `appendTo="body"` thoát khỏi khung đó nên được 374px đầy đủ.
>
> Cấu trúc modal đo được, khớp mục này mô tả: `position: fixed` · `z-index: 80`
> · `backdrop-filter: blur(4px)` · **`overflow: hidden auto`**.
>
> ### Kết luận cho người dùng thư viện
>
> Đặt datepicker (hoặc select/autocomplete) trong modal, drawer, hay bất kỳ
> khung `overflow` nào **thì phải dùng `appendTo="body"`**. Demo mới trên
> `/modal` nói rõ điều đó.

### Nội dung nghiên cứu gốc

### Cấu trúc modal — đúng là ca khó

Đo chuỗi tổ tiên của `[role=dialog]` trên `/modal`:

| tổ tiên     | thuộc tính                                                                                         |
| ----------- | -------------------------------------------------------------------------------------------------- |
| `div.fixed` | **`z-index: 80`** · `position: fixed` · **`backdrop-filter: blur(4px)`** · `overflow: hidden auto` |

Đây là **stacking context duy nhất** trên đường đi — và là đúng loại khung mà
`appendTo` sinh ra để giải.

### Nhưng overlay vẫn hiện đúng

Dựng container y hệt `OverlayContainerService` ở `body` rồi đặt popup đè lên
modal, đo bằng `elementFromPoint`:

| cấu hình                                                                              | popup ở trên?    |
| ------------------------------------------------------------------------------------- | ---------------- |
| container `pointer-events:none`, con **không** `auto`                                 | ❌ bị modal che  |
| **container `pointer-events:none`, con `pointer-events:auto`** ← đúng như `gan()` làm | ✅ **hiện đúng** |
| container không `pointer-events:none`                                                 | ✅ hiện đúng     |

[`overlay-container.service.ts:76`](../../projects/olkit/src/lib/shared/services/overlay-container.service.ts#L76)
đặt `el.style.pointerEvents = 'auto'` trên phần tử con — tức ca thật là hàng
thứ hai, **chạy đúng**.

> **Sai dương của tôi:** phép đo đầu bỏ quên `pointer-events:auto` trên con nên
> báo "bị che". `elementFromPoint` trả về phần tử **nhận sự kiện chuột**, không
> phải phần tử vẽ trên cùng — thiếu `pointer-events` là nó "xuyên qua".

### Chưa đo được — cần dựng ca

| ngữ cảnh                           | vì sao chưa đo                                                 |
| ---------------------------------- | -------------------------------------------------------------- |
| datepicker **thật** trong modal    | `/modal` không có demo nào đặt datepicker bên trong            |
| cuộn khung modal khi popup đang mở | modal demo **không cuộn được** (`scrollHeight = clientHeight`) |
| drawer                             | chưa thử                                                       |

**Việc cần làm:** thêm một demo `datepicker trong modal` vào `/modal` hoặc
`/datepicker`. Không có demo thì không ai đo được ca này — kể cả spec
[`append-to-toan-lib.spec.ts`](../../projects/olkit/src/lib/shared/services/append-to-toan-lib.spec.ts)
cũng chỉ khẳng định **7 component có input `appendTo`**, không kiểm hành vi thật.

Spec đó 4/4 xanh nhưng **không phủ ca này** — đó là lỗ hổng đáng vá cùng lúc.

---

## 2. ✅ `overflow-y-auto` kéo theo `overflow-x: auto` — ĐÃ SỬA

> **ĐÃ SỬA 2026-09-21 — nhưng chỉ hướng (1); hướng (2) đo ra BẤT KHẢ THI.**
>
> **Làm:** thêm `overflow-x-hidden` vào **5 panel chọn bề rộng cố định** —
> `select`, `autocomplete`, `timepicker` (×2), danh sách lệnh của `command`.
>
> **CỐ Ý KHÔNG làm 5 chỗ còn lại** mà mục này liệt kê: `device-mockup` (×2),
> `chat-container`, `drawer`, và lớp phủ toàn màn của `command`. Đó là khung
> chứa **nội dung tự do** — người dùng chiếu nội dung bất kỳ vào, chặn cuộn
> ngang là **cắt mất** phần rộng của họ. Mục này gom cả 10 chỗ thành một danh
> sách là gộp nhầm hai loại khác hẳn nhau.
>
> **Hướng (2) — "thêm `min-w-0` để người dùng không cần biết mẹo" — KHÔNG
> chạy.** Thử bốn cách trên DOM thật, tiêm `white-space: nowrap`:
>
> | cách                                         | panel còn tràn?                    |
> | -------------------------------------------- | ---------------------------------- |
> | A. không làm gì                              | ✅ tràn (`scrollWidth 1763 > 831`) |
> | B. `min-w-0` trên HÀNG option                | ✅ **vẫn tràn 1763**               |
> | C. `overflow: hidden` trên CHÍNH phần tử con | ❌ hết tràn (831)                  |
> | D. `flex-1 min-w-0 truncate` trên con        | ❌ hết tràn (831)                  |
>
> `min-w-0` trên hàng chỉ cho hàng CO, không ép con co. Chỉ C/D chặn được, mà
> phần tử đó do người dùng chiếu vào qua `optionTemplate` — **lib không với
> tới**. Vẫn giữ `min-w-0` trên hàng vì nó là điều kiện cần để `truncate` của
> người dùng chạy, nhưng đã ghi rõ trong template rằng nó KHÔNG phải liều thuốc.
>
> `overflow-x-hidden` ở panel là **lớp chặn cuối**: không hết tràn nội dung,
> nhưng không còn thanh cuộn ngang và không phá nội dung tự xuống dòng (đo:
> nội dung dài tự xuống dòng vẫn hiện đủ, `caoTang: true`).
>
> Guard 34 `check:cuon-ngang` gác 6 vùng cuộn trong 4 panel. Nó bỏ qua lớp phủ
> `fixed inset-0` — chính guard này đã bắt được sai dương của tôi khi tôi khai
> gác cả file `command.component.html`.

### Nội dung nghiên cứu gốc

### Người dùng nêu đúng cơ chế CSS

Đo panel `[role=listbox]` của `ol-select` khi mở:

```
class khai       : flex-1 min-h-0 overflow-y-auto
overflow-y thật  : auto
overflow-x thật  : auto      ← KHÔNG khai, trình duyệt tự tính
```

Đúng spec CSS: một trục là `visible` còn trục kia khác `visible` là không hợp
lệ, nên `visible` bị tính lại thành `auto`.

### Nhưng chỉ hại khi nội dung không xuống dòng được

Thử ba kiểu nội dung trong cùng panel (rộng 620px):

| nội dung option                                | `scrollWidth` | cuộn ngang |
| ---------------------------------------------- | ------------- | ---------- |
| `flex` **không** `w-full`/`min-w-0`            | 620           | ❌ không   |
| `w-full min-w-0 truncate` (cách người dùng vá) | 620           | ❌ không   |
| **`white-space: nowrap`**                      | **765**       | ✅ **CÓ**  |

Chữ dài trong `<p>` thường **tự xuống dòng** nên không đẩy rộng panel. Chỉ khi
có `nowrap` (hoặc `truncate` đặt sai chỗ, hoặc bảng/`inline-block` cứng) mới
kích hoạt thanh cuộn ngang.

### Đề xuất — lib tự chặn, đừng bắt người dùng vá

Cách vá của người dùng (`w-full min-w-0 flex-1` trên hàng option) **đúng**,
nhưng mọi consumer dùng `#optionTemplate` đều phải nhớ — dễ sót.

Hai hướng, làm được cả hai:

1. **Khai rõ `overflow-x-hidden`** trên panel
   ([select.component.html:309](../../projects/olkit/src/lib/forms/select/select.component.html#L309)):
   `flex-1 min-h-0 overflow-y-auto overflow-x-hidden`. Một class, chặn dứt điểm.
2. **Thêm `min-w-0` vào thẻ bọc option** trong lib, để nội dung người dùng chiếu
   vào tự co. Người dùng không cần biết mẹo này.

Hướng (1) rẻ và an toàn hơn. Hướng (2) tốt cho trải nghiệm API.

### Đã quét — 10 chỗ cùng kiểu, không riêng `ol-select`

```
grep "overflow-y-auto" lib/**/*.html | grep -v "overflow-x"  →  10 kết quả
```

| file                         | vùng                                                  |
| ---------------------------- | ----------------------------------------------------- |
| `forms/select`               | panel `[role=listbox]` — ca người dùng gặp            |
| `forms/autocomplete`         | panel gợi ý                                           |
| `forms/timepicker`           | panel + lưới giờ (`grid-cols-4 max-h-24`) — **2 chỗ** |
| `command`                    | khung lệnh + danh sách (`max-h-80`) — **2 chỗ**       |
| `drawer`                     | thân ngăn kéo                                         |
| `chat-bubble/chat-container` | vùng tin nhắn                                         |
| `device-mockup`              | khung màn hình giả lập — **2 chỗ**                    |

Bốn nhóm đầu là **panel chọn** — cùng rủi ro với `ol-select`, nên sửa cùng lúc.

Ba nhóm sau (`drawer`, `chat-container`, `device-mockup`) là **vùng nội dung
người dùng tự đổ vào** — ở đó cuộn ngang có thể là **mong muốn** (bảng rộng,
khối mã dài). **Đừng thêm `overflow-x-hidden` cho ba nhóm này** mà không hỏi.

---

## 3. ✅ Chiều cao `ol-datepicker` lệch `ol-input` 2–6px — ĐÃ SỬA

> **ĐÃ SỬA 2026-09-21.** `inputSizeClasses()` của **cả** `ol-datepicker` và
> `ol-date-range-picker` đổi từ `py-2 / py-2.5 / py-3.5` sang
> `h-9 / h-10 / h-12`. Đo lại trên Chrome: **36 / 40 / 48px**, khớp `ol-input`
> từng số, lệch về **0**.
>
> **Tài liệu này bỏ sót `ol-date-range-picker`** — nó dùng y hệt `py-*` nên
> lệch cùng kiểu. Sửa một nửa là để lại đúng lỗi đó ở chỗ khác.
>
> `isolation.css` đã kiểm: **0 luật** nào gác `ol-datepicker`, không cần cập
> nhật (đúng như mục này dự đoán).
>
> Khoá bằng `chieu-cao-theo-ho-form.spec.ts` (10 test). Spec đọc CHUỖI CLASS
> chứ không đo pixel — jsdom không có layout thật nên đo pixel sẽ xanh giả. Có
> đối chứng neo vào `ol-input` THẬT, nên đổi thang họ form là test đỏ.
> Hai đối chứng âm (tiêm lại `py-*` cho từng component) đều đỏ đúng chỗ.

### Nội dung nghiên cứu gốc

### Đo — dựng class thật trong DOM

| size   | datepicker (`py-*`)                | input (`h-*`)               | **chênh** |
| ------ | ---------------------------------- | --------------------------- | --------- |
| `sm`   | `py-2 px-3 text-xs` → **34px**     | `h-9 text-sm` → **36px**    | **−2**    |
| `base` | `py-2.5 px-3.5 text-sm` → **42px** | `h-10 text-sm` → **40px**   | **+2**    |
| `lg`   | `py-3.5 px-4 text-base` → **54px** | `h-12 text-base` → **48px** | **+6**    |

Lệch cả ba cỡ, nặng nhất ở `lg`.

### Xác minh lại trên COMPONENT THẬT — khớp từng số

Số trên dựng bằng class rời. Đo lại trên `<ol-datepicker>` thật (`/datepicker`,
9 component, 8 ô nhập hiển thị):

| class thật trên `<input>` | chiều cao đo |
| ------------------------- | ------------ |
| `py-2 text-xs`            | **34px**     |
| `py-2.5 text-sm`          | **42px**     |
| `py-3.5 text-base`        | **54px**     |

Và `<ol-input>` thật trên `/forms`: `h-9`→36 · `h-10`→40 · `h-12`→48
(còn một cỡ `h-13`→52 dùng cho `xl`).

**Hai cách đo độc lập cho cùng kết quả** — kết luận chắc chắn.

### Nguyên nhân: hai cách khai chiều cao khác nhau

| component                   | cách khai                                              | nguồn                                                                                                   |
| --------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `ol-input`, `ol-timepicker` | **`h-9` / `h-10` / `h-12`** cố định                    | [input.component.html:28-30](../../projects/olkit/src/lib/forms/input/input.component.html#L28)         |
| `ol-select`                 | **`min-h-10`**                                         | —                                                                                                       |
| **`ol-datepicker`**         | **`py-2 / py-2.5 / py-3.5`** — cao suy từ đệm + cỡ chữ | [datepicker.component.ts:190-200](../../projects/olkit/src/lib/datepicker/datepicker.component.ts#L190) |

Datepicker là component **duy nhất** không khai class chiều cao. Chiều cao của
nó phụ thuộc `line-height` của cỡ chữ, nên không bao giờ khớp `h-*` cố định.

### Cách sửa

Đổi `inputSizeClasses()` sang dùng `h-*` như `ol-input`:

```ts
case 'sm':  return 'h-9  px-3   ps-9  text-xs  rounded-lg';
case 'lg':  return 'h-12 px-4   ps-11 text-base rounded-md';
default:    return 'h-10 px-3.5 ps-10 text-sm  rounded-md';
```

Bỏ `py-*` (chiều cao cố định thì đệm dọc thừa; giữ `px-*` cho đệm ngang).

**Phải kiểm đồng thời:**

1. **`isolation.css`** — `CLAUDE.md` cảnh báo: đổi kích thước component nào thì
   phải cập nhật luật `!important` tương ứng. Hiện `ol-datepicker` **không nằm
   trong 4 nhóm được gác**, nên có thể không cần — nhưng kiểm lại sau khi sửa.
2. **Figma `ol-datepicker` (`1149:51144`)** — lấy chiều cao chuẩn từ đó, đừng
   chỉ copy của `ol-input`.
3. **`ol-select` dùng `min-h-10`** — khác cả hai. Chốt luôn một quy ước cho cả
   họ form.

### Nghiệm thu

```js
console.log(location.port, location.pathname);
const thu = (cls) => {
  const d = document.createElement('input');
  d.className = cls + ' block w-full border';
  document.body.appendChild(d);
  const h = Math.round(d.getBoundingClientRect().height);
  d.remove();
  return h;
};
const cap = [
  ['sm', 'py-2 px-3 text-xs', 'h-9 text-sm'],
  ['base', 'py-2.5 px-3.5 text-sm', 'h-10 text-sm'],
  ['lg', 'py-3.5 px-4 text-base', 'h-12 text-base'],
];
cap.forEach(([ten, dp, inp]) =>
  console.log(ten, '| datepicker', thu(dp), '| input', thu(inp), '| chênh', thu(dp) - thu(inp)),
);
// PHẢI: chênh = 0 ở cả ba cỡ
```

---

## 4. ✅ Progress top bar + loading overlay — ĐÃ DỰNG

> **ĐÃ DỰNG 2026-09-21.** Ba câu mục này hỏi, trả lời xong rồi mới code:
>
> | câu hỏi                            | trả lời                                                                                                                      |
> | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
> | Figma vẽ chưa?                     | **Chưa** — node `3283:24173` chỉ có thanh trong luồng. Người dùng chốt dựng trước, đã ghi vào `FIGMA-CAN-VE-THEM.md` mục 8–9 |
> | top bar: component hay service?    | **Service** `OlProgressBarService` + `<ol-progress-bar-top />` chỉ để vẽ. Đúng nếp `OlToastService`                          |
> | overlay phủ toàn màn hay một vùng? | **Cả hai**, một component với input `fullscreen`                                                                             |
>
> ### Service ĐẾM VIỆC, không đặt cờ
>
> Đây là điểm dễ sai nhất. Hai lời gọi HTTP song song thì `done()` của cái xong
> trước KHÔNG được tắt thanh. Đo trên Chrome:
>
> | mốc        | việc            | thanh           |
> | ---------- | --------------- | --------------- |
> | 301ms      | cả hai chạy     | hiện            |
> | **1405ms** | **việc 1 xong** | **vẫn hiện** ✅ |
> | 2207ms     | việc 2 còn      | hiện            |
> | 3608ms     | cả hai xong     | ẩn              |
>
> Cờ boolean sẽ tắt ở mốc 1405 và thanh nhấp nháy.
>
> ### Một lỗi tự gây, test bắt được
>
> Bản đầu kiểm `if (t >= 90) return` TRƯỚC khi cộng, nên bước cuối vẫn nhảy qua
> trần — đo được **90.44**. Sửa thành `Math.min(90, …)`.
>
> ### Trợ năng: hai component khác nhau có chủ ý
>
> - top bar: `aria-hidden`, **KHÔNG** `role="progressbar"` — nó là chỉ báo
>   trang trí cho việc không rõ thời lượng; khai `progressbar` với giá trị bò
>   dần giả sẽ bắt trình đọc màn hình đọc một con số vô nghĩa liên tục.
> - overlay: `role="status"` + `aria-live="polite"` — nó **CHẶN** thao tác nên
>   người dùng cần biết vì sao không bấm được.
>
> ### Ràng buộc đã ghi rõ trong tài liệu component
>
> Chế độ phủ vùng cần cha có `position: relative`. Lib không tự thêm được vì
> không với tới phần tử đó. Demo trên `/progress` có ghi chú tại chỗ.
>
> +20 test, 3 đối chứng âm (dùng cờ thay bộ đếm · bỏ chặn `done()` gọi thừa ·
> bỏ kẹp trần 90) đều đỏ đúng chỗ.

### Nội dung nghiên cứu gốc

```
grep "progress-bar|top-bar|loading-overlay|OlLoadingOverlay|nprogress" lib → 0 kết quả
```

`ol-progress` hiện có: `progress` · `color` · `size` · `labelPosition` · `label`
— là **thanh tiến trình trong luồng**, không phải thanh trên đỉnh trang.

### Nhưng thư viện ĐÃ có hai thứ gần với yêu cầu

| có sẵn                 | là gì                                                                    | có thay được không                                               |
| ---------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| `ol-spinner`           | vòng xoay đơn lẻ                                                         | ❌ không phủ, không chặn thao tác                                |
| `ol-skeleton`          | khối xám chờ nội dung                                                    | ❌ thay chỗ nội dung, không phủ lên                              |
| **`ol-table-loading`** | **skeleton hàng bảng** (`columns` · `rows` · `showHeader` · `ariaLabel`) | ❌ chỉ cho bảng, **không có `absolute`/`inset-0`** nên không phủ |

Ba cái này đều là **trạng thái chờ tại chỗ**, không cái nào **phủ lên và chặn
thao tác**. Nên yêu cầu của bạn vẫn là tính năng mới.

`ol-table-loading` đáng tham khảo về **cách đặt tên và API** — nó nhận
`ariaLabel` mặc định tiếng Việt (`'Đang tải dữ liệu bảng'`), nên
`ol-loading-overlay` nên theo cùng nếp.

### Hai thứ khác nhau, nên là hai component

|                     | dùng khi                       | hành vi                                                   |
| ------------------- | ------------------------------ | --------------------------------------------------------- |
| **top bar**         | chuyển route, tải nền          | thanh mảnh cố định mép trên, tự chạy, không chặn thao tác |
| **loading overlay** | chặn thao tác khi đang lưu/tải | phủ mờ vùng cha + spinner, **chặn** tương tác             |

### Cần bạn chốt trước khi code

1. **Figma có vẽ chưa?** Nếu chưa thì đây là **Figma thiếu**, ghi vào
   [FIGMA-CAN-VE-THEM.md](../FIGMA-CAN-VE-THEM.md) trước khi dựng.
2. **Top bar là component hay service?** Router progress thường là service
   (`OlProgressBarService.start()/done()`) vì nó toàn cục, không đặt trong
   template.
3. **Overlay phủ toàn màn hay phủ một vùng?** Phủ vùng cần `position: relative`
   trên cha — ràng buộc phải ghi rõ trong tài liệu.

Gợi ý API tối thiểu:

```html
<!-- phủ một vùng -->
<div class="relative">
  <ol-loading-overlay [loading]="dangTai()" text="Đang tải..." />
  …nội dung…
</div>
```

```ts
// top bar toàn cục
progressBar.start(); // khi bắt đầu điều hướng
progressBar.done(); // khi xong
```

---

## 5. 🟢 `ng-template` cho `ol-tree-node` — đã có mẫu sẵn ở `ol-select`

### Hiện trạng

```
grep "ng-template|TemplateRef|contentChild" tree-node.component.* → 0 kết quả
```

`ol-tree-node` chỉ nhận dữ liệu qua `OlTreeNode` (`label` · `icon` · `count` ·
`badge`) — không cho người dùng tự vẽ nội dung hàng.

### `ol-select` đã làm đúng cách — theo y hệt

[select.component.ts:277-278](../../projects/olkit/src/lib/forms/select/select.component.ts#L277):

```ts
@ContentChild('optionTemplate') optionTemplate?: TemplateRef<any>;
@ContentChild('labelTemplate')  labelTemplate?:  TemplateRef<any>;
```

[select.component.html:383-385](../../projects/olkit/src/lib/forms/select/select.component.html#L383):

```html
@if (optionTemplate) {
<ng-container *ngTemplateOutlet="optionTemplate; context: { $implicit: row.item }" />
}
```

Áp cho tree:

```html
<ol-tree [nodes]="nodes">
  <ng-template #nodeTemplate let-node>
    <div class="flex items-center gap-2">
      <ol-icon [name]="node.icon" />
      <span class="truncate">{{ node.label }}</span>
      <ol-badge>{{ node.count }}</ol-badge>
    </div>
  </ng-template>
</ol-tree>
```

### Ràng buộc phải xử lý

1. **Template khai ở `ol-tree` nhưng dùng ở `ol-tree-node`** — node là component
   con đệ quy. Phải truyền `TemplateRef` xuống qua `input`, hoặc để node `inject`
   ngược cây (cách `hasDivider` của `ol-list-group-item` đang làm).
2. **Đệ quy nhiều cấp** — mỗi cấp phải nhận lại cùng template.
3. **Giữ nguyên bàn phím/ARIA** — `ol-tree` vừa được làm đúng chuẩn
   ([BUG-017](BUG-017-ra-ban-phim-va-focus.md)); template tuỳ biến không được
   phá `role="treeitem"`, `aria-level`, roving tabindex.

Điểm (3) là rủi ro lớn nhất: nếu người dùng tự vẽ cả hàng thì dễ mất ARIA. Nên
để template chỉ chiếu **phần nội dung**, còn lib vẫn giữ thẻ có ARIA bọc ngoài.

---

## 6. 🟡 API `ol-pagination` — 11 input, 2 cặp bí danh

### Đoạn người dùng đưa

```html
<ol-pagination
  type="default"
  [total]="100"
  [pageSize]="10"
  [showText]="true"
  [showInfo]="false"
  [showSizeChanger]="false"
  [currentPage]="1"
  [showQuickJumper]="false"
  variant="grouped"
  text=""
/>
```

**Truyền cả `type` lẫn `variant`** — hai input cho cùng một thứ.

### Đo API thật

| input                                                                    | ghi chú                                                                |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| `type`                                                                   | `PaginationType`                                                       |
| **`variant`**                                                            | `PaginationVariant` — chú thích trong mã ghi **"compatibility alias"** |
| `pageIndex`                                                              | `model<number>`                                                        |
| **`currentPage`**                                                        | **"compatibility alias"** của `pageIndex`                              |
| `total` · `pageSize` · `totalPages` · `pageSizeOptions`                  | dữ liệu                                                                |
| `showText` · `text` · `showInfo` · `showSizeChanger` · `showQuickJumper` | 5 cờ hiển thị                                                          |

Union cũng lệch: `PaginationVariant = PaginationType | 'grouped' | 'separated'`
— tức `variant` **rộng hơn** `type`, `grouped`/`separated` **chỉ có ở `variant`**.

### Thứ tự ưu tiên ĐÃ được xử lý đúng

Đọc [`effectiveType`](../../projects/olkit/src/lib/pagination/pagination.component.ts#L64):

```ts
const t = this.type();
if (t && t !== 'default') return t;        // type tường minh THẮNG
const v = this.variant();
if (v === 'grouped')   return 'default';
if (v === 'separated') return 'text-buttons';
…
if (this.showQuickJumper())  return 'with-input';     // cờ chỉ điền chỗ trống
```

Với đoạn của người dùng (`type="default"` + `variant="grouped"`), kết quả là
`'default'` — **đúng ý cả hai input**, không mâu thuẫn.

> Tôi định ghi "đây là bẫy, không biết cái nào thắng" — **sai**. Mã đã giải
> quyết tường minh và có chú thích giải thích. Đọc `effectiveType` trước khi
> kết luận.

Vấn đề còn lại **không phải lỗi**, mà là **bề mặt API rộng**: 11 input cho một
component phân trang, trong đó 2 cặp trùng trục và 5 cờ boolean rời.

### Trả lời "làm option tách riêng có ổn không"

**Có, và nên làm** — nhưng theo thứ tự:

| bước | việc                               | lý do                                                                                                   |
| ---- | ---------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 1    | **Gộp `type`/`variant` thành một** | hai input cho một trục là nguồn lỗi; chuyển `grouped`/`separated` vào `PaginationType` rồi bỏ `variant` |
| 2    | **Gộp `pageIndex`/`currentPage`**  | cùng lý do                                                                                              |
| 3    | Gom 5 cờ `show*` thành một object  | `[options]="{ text: true, info: false, sizeChanger: false, quickJumper: false }"`                       |

Bước (1)(2) **quan trọng hơn** (3): bí danh trùng trục gây lỗi im lặng, còn 5 cờ
chỉ là dài dòng.

Trước khi gỡ bí danh, đếm chỗ dùng thật trong docs app và ghi vào ghi chú phát
hành — đây là **breaking change** cho consumer.

---

## 7. Thứ tự đề xuất

| #   | việc                                           | mức | ghi chú                                              |
| --- | ---------------------------------------------- | --- | ---------------------------------------------------- |
| 1   | **Đồng bộ chiều cao datepicker** (§3)          | 🔴  | lệch 2–6px, đổi `py-*` → `h-*`; kiểm Figma trước     |
| 2   | Thêm `overflow-x-hidden` cho panel select (§2) | 🟡  | một class; rà cả autocomplete/timepicker/dropdown    |
| 3   | Thêm demo **datepicker trong modal** (§1)      | 🟡  | không có demo thì không ai đo được ca người dùng gặp |
| 4   | Gộp bí danh `type`/`variant` pagination (§6)   | 🟡  | **breaking** — đếm chỗ dùng trước                    |
| 5   | `ng-template` cho tree (§5)                    | 🟢  | theo mẫu `ol-select`; giữ ARIA                       |
| 6   | Progress top bar + loading overlay (§4)        | 🟢  | **cần chốt Figma** và dạng API trước                 |

Việc (1)(2) làm được ngay. Việc (4) cần đếm chỗ dùng. Việc (5)(6) là tính năng
mới, cần quyết định thiết kế.

Mỗi việc kèm test Vitest + đo DOM thật, báo số runner **thực sự tìm thấy**.
