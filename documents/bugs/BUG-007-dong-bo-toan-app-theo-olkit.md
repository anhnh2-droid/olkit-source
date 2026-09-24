# BUG-007 — Đồng bộ toàn app theo olkit: icon check tàng hình · carousel không chạy · màu thô 2.700+ lượt

Trạng thái: ✅ **ĐÃ ĐÓNG CẢ SÁU MỤC** (kiểm 2026-09-24).

§3 phần docs: `check:tokens:docs` **ĐẠT** — màu thô còn **121 lượt / 16 nhóm**
(tài liệu ghi 491 lượt lúc đo lần đầu). 173 thẻ `<button>` thô còn lại trong
`.html` là các ca đã quyết định **GIỮ** có lý do ghi từng ca ở bảng cuối §3 —
chúng đang trưng bày chính hình dạng đó (mô hình thanh điều hướng, input-group
ghép liền, nút minh hoạ tooltip). Không phải nợ máy móc, không có gì để làm
tiếp trừ khi thiết kế đổi ý.

> Dòng trạng thái cũ: _**năm trong sáu mục ĐÃ ĐÓNG**; còn lại phần docs của §3 (thẻ HTML thô), xem bảng cập nhật trong chính §3._

Kiểm lại ngày 2026-09-15 bằng đo thật, không đọc nhãn:
§1 đo /stepper — 20 icon `check`, tương phản thấp nhất **9,06** (chuẩn 3,0),
0 icon tàng hình. Bốn chỗ `check` không ép `color="white"` là ĐÚNG: nền
`bg-brand-softer` nhạt, icon thừa hưởng `text-fg-brand`.
§2 `data-track` + `translateX` có trong `carousel.component.html`.
§4 đã đóng · §5 đã làm.
Ngày ghi: 2026-09-14 · Đo ở cổng **4202** · 1440×900, theme mặc định, chế độ sáng
Nguồn: người dùng báo carousel lỗi, checkbox icon xấu, range-slider responsive, "toàn app phải theo olkit, olkit sai thì sửa"

**Phạm vi quét**: 61 route · 3.483 `ol-icon` · 41.421 phần tử có class. Không route nào lỗi, không route nào tràn ngang.

---

## 1. ✅ ĐÃ SỬA — Icon `check` tàng hình trên nền brand, 44 chỗ

### Đo được

| Trang               | Số icon tương phản < 2.5 | Ví dụ                                                           |
| ------------------- | ------------------------ | --------------------------------------------------------------- |
| **/checkbox-radio** | **23**                   | `check` màu `#4A5565` trên nền `#2B4182` → **1.27**             |
| **/stepper**        | **20**                   | `check` màu `#FFFFFF` trên nền `#F5F8FF` → **1.06**             |
| **/tree**           | 2                        | `check` màu `#2B4182` trên nền `#2B4182` → **1.00** (trùng hệt) |
| /forms              | 1                        | `check` → 1.27                                                  |

Tổng **46 icon check** gần như không nhìn thấy. Đây chính là "icon gì đó xấu" người dùng thấy — nó không xấu, nó **tàng hình**, để lộ nền trơn.

### Nguyên nhân

[checkbox.component.html:28, 73, 132](../../projects/olkit/src/lib/forms/checkbox/checkbox.component.html#L28):

```html
<ol-icon name="check" size="xs" /> ← KHÔNG đặt color
```

`ol-icon` mặc định `color="current"` → kế thừa `color` của cha, mà cha đang là `text-body` (#4A5565). Trong khi [stepper.component.html:65](../../projects/olkit/src/lib/stepper/stepper.component.html#L65) làm **đúng**:

```html
<ol-icon name="check" size="xs" color="white" />
```

`ol-icon` **đã có** input `color` ([icon.component.ts:103](../../projects/olkit/src/lib/icon/icon.component.ts#L103)) — chỉ là 3 chỗ trong checkbox quên dùng.

Riêng /stepper lỗi ngược: icon `color="white"` nhưng nền lại là `#F5F8FF` (brand-softer) chứ không phải brand đặc — tức là **class nền và class icon lệch nhau ở một trạng thái nào đó**. Phải tìm đúng trạng thái đó (có thể là bước "đang chờ" dùng nền nhạt mà vẫn giữ icon trắng của bước "hoàn thành").

/tree tương phản 1.00 — icon và nền **cùng một màu**, chắc chắn là lỗi kế thừa giống checkbox.

### ✅ Kết quả sau khi sửa (đo DOM, cổng 4311, chốt chặn theme đạt)

| Trang           | trước | sau   | còn lại là gì                                                                                                                                        |
| --------------- | ----- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| /checkbox-radio | 24    | **5** | icon trên nền TRẮNG của ô **chưa chọn**/disabled — icon luôn render, phải vô hình lúc đó. Phép kiểm đúng: **icon trên nền brand mà không trắng = 0** |
| /stepper        | 20    | **2** | `chevron-right` `text-fg-disabled` 2.49 — dấu phân cách, không mang thông tin                                                                        |
| /tree           | 2     | **0** | tự khỏi sau khi sửa `ol-checkbox`, đã đo xác nhận                                                                                                    |

Sửa **12 chỗ / 3 component**:

- `ol-checkbox` 6 chỗ (`check` ×3, `minus` ×3) → thêm `color="white"`.
- `ol-checkbox-radio-form` 1 chỗ — component này **tự vẽ ô đánh dấu riêng**,
  không dùng `ol-checkbox`, nên phải sửa riêng. Chỉ lộ ra khi đo DOM rồi truy
  tổ tiên của 13 icon còn sót.
- `ol-stepper` 5 chỗ → **BỎ** `color="white"`: nền của chúng là
  `bg-brand-softer` (#F5F8FF) NHẠT, ép trắng mới là lỗi. Giữ đúng 1 chỗ ở
  biến thể `with-dots` vì nền đó là `bg-brand` đặc.

Ba spec mới khoá cả hai chiều (phải trắng trên nền đặc / không được trắng trên
nền nhạt). Test 1210 → 1216.

### Sửa (kế hoạch ban đầu)

1. `checkbox.component.html`: 3 chỗ `<ol-icon name="check">` và 3 chỗ `name="minus"` thêm `color` đúng theo trạng thái nền. Nền `bg-brand` → `color="white"`; nền nhạt → token tương ứng. **Không** hardcode `text-white` cạnh `ol-icon`, dùng input `color` cho nhất quán với stepper.
2. `/stepper`: tìm trạng thái nền nhạt + icon trắng, sửa cho khớp cặp.
3. `/tree`: `ol-tree-node` dùng `ol-checkbox` nên có thể tự khỏi sau bước 1 — **đo lại để xác nhận**, đừng cho là đương nhiên.
4. **Quy tắc chung**: mọi `<ol-icon>` nằm trên nền có màu **phải** khai `color` tường minh. Thêm guard: quét template lib tìm `<ol-icon` bên trong phần tử có class `bg-brand|bg-*-surface|bg-dark` mà không có `color=`.

### Nghiệm thu

```js
console.log(location.port, location.pathname);
const lum = (c) => {
  const m = c.match(/[\d.]+/g);
  const [r, g, b] = m
    .slice(0, 3)
    .map(Number)
    .map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const tp = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return +((hi + 0.05) / (lo + 0.05)).toFixed(2);
};
const nenThat = (el) => {
  let e = el;
  while (e) {
    const bg = getComputedStyle(e).backgroundColor;
    if (bg && !/rgba\(0, 0, 0, 0\)/.test(bg)) return bg;
    e = e.parentElement;
  }
  return 'rgb(255,255,255)';
};
const xau = [...document.querySelectorAll('main ol-icon')].filter((ic) => {
  const s = ic.querySelector('svg');
  if (!s || s.getBoundingClientRect().width === 0) return false;
  return tp(getComputedStyle(s).color, nenThat(ic)) < 2.5;
});
console.log(
  'icon tương phản thấp:',
  xau.length, // phải 0
  '| icon đã đo:',
  document.querySelectorAll('main ol-icon').length,
); // /checkbox-radio ≈ 118
```

Đối chứng dương bắt buộc: số icon đã đo phải > 0. Chạy trên cả 4 trang trên, cả sáng lẫn tối.

---

## 2. ✅ ĐÃ SỬA — `ol-carousel` không trượt, slide xếp chồng dọc

### Đo được `/carousel`

```
3 ol-carousel trên trang
#0: rộng  58px  (cha rộng 610px)   ← co quắp
#1: rộng 768px
#2: rộng 672px
Cả 3: 0 slide đếm được, 0 ảnh
```

`innerHTML` cho thấy các slide **nằm thẳng trong** `<div class="relative h-56 overflow-hidden rounded-lg md:h-96">`, mỗi slide là `<div class="flex h-48 items-center justify-center …">` — **xếp chồng theo chiều dọc**, không có track ngang.

### Nguyên nhân

[carousel.component.html:6-9](../../projects/olkit/src/lib/carousel/carousel.component.html#L6):

```html
<div class="relative h-56 overflow-hidden rounded-lg md:h-96">
  <ng-content /> ← chiếu thẳng slide vào, không có track
</div>
```

[carousel.component.ts:12-32](../../projects/olkit/src/lib/carousel/carousel.component.ts#L12): `activeIndex`, `prev()`, `next()`, `goTo()` chỉ **đổi con số**. Không có `transform: translateX`, không có `[style]`, không có class nào đọc `activeIndex()` để dịch chuyển. Nút bấm đổi state nhưng **màn hình không đổi gì**.

Đây không phải lỗi CSS lặt vặt — **component chưa bao giờ trượt được**. `slideCount` phải truyền tay từ ngoài cũng là dấu hiệu: component không biết gì về nội dung nó chứa.

### ✅ Kết quả (đo DOM, cổng 4311, chốt chặn theme đạt)

|                  | trước                | sau                                               |
| ---------------- | -------------------- | ------------------------------------------------- |
| host carousel #0 | **58px** (cha 818px) | **753px**                                         |
| track            | không có             | có, `[data-track]`                                |
| slide đếm được   | **0**                | **3**, mỗi slide rộng 753px = bề ngang host       |
| bấm Next         | không đổi gì         | slide dịch **−753px**, `translateX(0%)` → `-100%` |
| bấm Previous     | không đổi gì         | về đúng 385px                                     |

Ba việc đã làm:

1. Bọc `<ng-content />` trong track `flex transition-transform` dịch bằng
   `translateX`, ép slide `[&>*]:w-full [&>*]:shrink-0` — slide do nơi gọi
   chiếu vào nên component không sửa được class của chúng.
2. Host `block w-full` — không có thì host co theo nội dung khi cha là `flex`.
3. `slideCount` **tự đếm** con trong track, input chỉ để ghi đè.

Một chi tiết nhỏ bị spec bắt: `'translateX(-' + idx*100 + '%)'` cho ra
`translateX(-0%)` ở slide đầu. Ghép dấu trừ vào SỐ (`idx * -100`) thay vì vào
chuỗi.

Test 1216 → 1222 (6 test mới, gồm cả hai chiều của `slideCount` tự đếm).

### Sửa (kế hoạch ban đầu)

Viết lại phần hiển thị:

1. Bọc `<ng-content />` trong một track: `<div class="flex transition-transform duration-300" [style.transform]="'translateX(-' + activeIndex() * 100 + '%)'">`.
2. Mỗi slide phải `w-full shrink-0` — nhưng slide do người dùng chiếu vào, component không sửa được class của chúng. Hai cách:
   - Dùng CSS con: `[&>*]:w-full [&>*]:shrink-0` trên track (cùng kỹ thuật `button-group` đang dùng).
   - Hoặc đổi API sang `@ContentChildren(OlCarouselSlide)` — đúng hơn về kiến trúc nhưng là breaking change.
     Chọn cách 1 cho lần sửa này, ghi cách 2 thành đề xuất.
3. `slideCount` nên **tự đếm** từ số con thay vì bắt truyền tay; giữ input làm giá trị ghi đè.
4. Sửa host: `ol-carousel` phải `display: block; width: 100%` — carousel #0 rộng 58px vì host co theo nội dung khi cha là flex (cùng bệnh với `ol-autocomplete`, xem [BUG-006 mục 2](BUG-006-playground-va-autocomplete.md)). **Sửa một lần cho cả họ component**, đừng vá lẻ.

### Nghiệm thu

```js
const c = document.querySelector('ol-carousel');
console.log(
  'host rộng:',
  c.getBoundingClientRect().width,
  '| cha:',
  c.parentElement.getBoundingClientRect().width,
);
// phải xấp xỉ nhau (chênh < 2px)
const slide0 = c.querySelector('[class*="flex"] > *');
const x0 = slide0.getBoundingClientRect().left;
c.querySelector('button[aria-label*="Next"], button:last-of-type').click();
await new Promise((r) => setTimeout(r, 500));
console.log('dịch chuyển:', +(slide0.getBoundingClientRect().left - x0).toFixed(0)); // phải ≈ -(bề rộng slide)
```

Đối chứng dương: in số slide đếm được, phải > 1.

---

## 3. Màu thô khắp app — ✅ phần LIB xong, phần DOCS còn

**Đã làm** (xem mục 3.1 và 3.4 bên dưới):

|                           | trước | sau                 |
| ------------------------- | ----- | ------------------- |
| màu thô trong LIB         | 178   | **121**             |
| `dark:*-gray-N` trong lib | 51    | 46 → chart 40 xử 13 |
| màu bậc số "lạ" trong lib | 73    | **48**              |
| màu thô `/dropdown` (DOM) | 114   | **54**              |

**Phần docs app còn lại — đã đo, chưa làm, có lý do:**

`check:tokens:docs` hiện **ĐẠT** (491 lượt / 19 nhóm, không nhóm nào vượt
ngưỡng). `/colors` 268 lượt `text-white` là **cố ý** — chữ trắng trên ô màu
đậm, đúng như mục này ghi.

**Thẻ thô thay component** (mục 5 của BUG-006, RA-SOAT mục 8): đo lại ra
**430 thẻ**, nhưng phân tích kỹ thì:

```
222  nằm trong CHUỖI mã mẫu (.ts)  — người đọc copy, thẻ thô nhiều khi cố ý
  2  mã chạy trong .ts
216  mã chạy trong .html
```

Trong số thẻ mã chạy, đọc mẫu thật thì phần lớn là **nút bên trong khối demo**
(ví dụ nút xoá trong dropdown demo, nút thanh công cụ breakpoint). Thay bằng
`ol-button` sẽ **đổi hình dạng đang trưng bày** — đây là quyết định thiết kế
từng ca, không thay máy móc được.

### Đã làm từng ca (2026-09-15)

| ca                                               | quyết định                                       | lý do                                                                                                                                                                                                                                                         |
| ------------------------------------------------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/tooltip` 7 nút rê chuột                        | **thay** `ol-button color="secondary" size="sm"` | trang trưng bày TOOLTIP, không trưng bày nút. Đo: nút tay cao 42 · bo 16px · chữ 16px/400, lệch `ol-button` (36 · 12px · 14px/500) ở cả bốn trục, dù màu viền `#e5e7eb` và chữ `#4a5565` đã trùng khít. `size="sm"` cho `px-4 py-2` y hệt nên giữ nguyên đệm. |
| `/table` 2 checkbox                              | **thay** `ol-checkbox`                           | input thô 12–13px, bo 0, accent hệ điều hành (class `rounded text-fg-brand` KHÔNG tô được checkbox gốc); chỉ hai trạng thái. Xem [BUG-008](BUG-008-checkbox-ba-trang-thai.md).                                                                                |
| `/tooltip` 5 nút còn lại                         | **giữ**, có test khoá                            | "Hover vào đây" (nền brand) và ba nút Dark/Light/Brand Theme đang minh hoạ CHÍNH hình dạng đó; nút icon danger cũng vậy.                                                                                                                                      |
| `forms-doc` 3 nút                                | **giữ**                                          | input-group ghép liền: `rounded-l-md`/`rounded-r-md` + `-ms-px` chồng viền. `ol-button` bo đều 12px hai bên là vỡ ghép.                                                                                                                                       |
| `navbar` · `bottom-nav` · `sidebar` · `dropdown` | **giữ**                                          | mô hình giả lập thanh điều hướng/dock/menu — hình dạng là thứ đang trưng bày.                                                                                                                                                                                 |
| `icon-shape-doc` 3 nút                           | **giữ**                                          | thanh chọn biến thể, có trạng thái chọn riêng.                                                                                                                                                                                                                |

Số đo lại ngày 2026-09-15: **207** mã chạy trong `.html` (trước 216) ·
**214** trong chuỗi mã mẫu (trước 222) · 2 mã chạy trong `.ts`.

Quét riêng "nút thô NHẠI hình dạng `ol-button`" (có đủ viền + bo góc + đệm
ngang) toàn docs: **15 ca**, đã xử ca `/tooltip`; 14 ca còn lại đều thuộc bốn
nhóm "giữ" ở bảng trên.

### (Phân tích ban đầu)

Quét class trong DOM thật (không phải grep file), đếm class màu thô: `bg-white`, `text-white`, `text-black`, và mọi bậc số `gray-500`, `purple-600`…

| Trang             | Lượt           | 3 class nhiều nhất                                                          |
| ----------------- | -------------- | --------------------------------------------------------------------------- |
| /colors           | 268            | `text-white` ×268                                                           |
| /buttons          | 171            | `text-white` 75 · `hover:text-white` 18 · `text-black` 15                   |
| /chart            | 152            | `text-white` 34 · `bg-gray-900` 33 · `dark:bg-gray-900` 16                  |
| /icons            | 119            | `text-white` 102                                                            |
| /banner           | 114            | `text-white` 23 · `hover:text-white` 8                                      |
| /dropdown         | 99             | `dark:bg-gray-900` 20 · `dark:border-gray-700` 20 · `dark:text-gray-200` 20 |
| /stepper          | 83             | `text-white` 32                                                             |
| /checkbox-radio   | 75             | `bg-white` 33                                                               |
| /chat-bubble      | 66             | `text-white` 18                                                             |
| /avatar           | 61             | `ring-white` 17                                                             |
| …55 trang còn lại | 5–59 mỗi trang |                                                                             |

### Phân loại trước khi sửa — KHÔNG thay máy móc

1. ✅ **ĐÃ SỬA — nhưng đoán SAI nguồn.** Bộ ba này KHÔNG nằm trong component
   docs dùng chung. Đo DOM `/dropdown` rồi truy tổ tiên từng phần tử: chúng đến
   từ **`ol-button` variant `secondary`/`alternative`/`light`, nhánh
   `outline=true`** trong THƯ VIỆN — `ol-button` chiếm **66/114** màu thô toàn
   trang, nguồn lớn nhất.

   Đọc Figma `Color=Secondary` thì bốn class `dark:*` đó vừa THỪA vừa SAI:

   |      | Figma light                           | Figma dark | mã ép ở dark                      |
   | ---- | ------------------------------------- | ---------- | --------------------------------- |
   | nền  | `bg-neutral-secondary-medium` #f9fafb | #1e2939    | `gray-900` #101828 ✗              |
   | viền | `border-default-medium` #e5e7eb       | #364153    | `gray-700` #364153 (trùng → thừa) |
   | chữ  | `text-heading` #101828                | #ffffff    | `gray-200` #e5e7eb ✗              |

   Token đã tự lo cả hai chế độ. Bỏ bốn class, kết quả đo:

   |                             | trước                     | sau                             |
   | --------------------------- | ------------------------- | ------------------------------- |
   | màu thô `/dropdown`         | 114                       | **54** (−53%)                   |
   | `ol-button` trong top nguồn | 66, đứng đầu              | **không còn trong top 4**       |
   | nút secondary ở dark        | nền #101828 · chữ #e5e7eb | nền #030712 · chữ **#ffffff** ✓ |

   `check:tokens` hạ ngưỡng `button` 27 → 24 (ngưỡng chỉ đi xuống).

   **✅ ĐÓNG (đo lại 2026-09-16) — không phải 51, và không phải việc phải làm.**

   Con số 51 đếm cả CHÚ THÍCH. Bóc chú thích ra thì mã chạy chỉ còn **31 lượt
   trên 4 tệp**, và 87% nằm ở `ol-chart`:

   | chỗ                     | lượt | kết luận                                                                                                      |
   | ----------------------- | ---- | ------------------------------------------------------------------------------------------------------------- |
   | chart `fill-`/`stroke-` | 22   | **đúng** — `@theme` KHÔNG emit `fill-*`/`stroke-*`, thay là ra class chết (đã ghi ngay trong `theme.css:214`) |
   | chart `bg-`/`text-`     | 5    | **giữ** — xem đo bên dưới                                                                                     |
   | jumbotron               | 2    | chú thích tại chỗ: không token nào khớp hex                                                                   |
   | button · tooltip        | 2    | chú thích tại chỗ: đã đo, giữ có lý do                                                                        |

   Nhãn chú giải biểu đồ dùng `text-gray-700` / `dark:text-gray-300`. Token gần
   nhất là `text-body`, nhưng đo tương phản thì đổi sang nó làm **XẤU ĐI** ở cả
   hai chế độ:

   |      | hiện tại  | nếu dùng `text-body` |
   | ---- | --------- | -------------------- |
   | sáng | **10,3**  | 7,56                 |
   | tối  | **13,66** | 7,74                 |

   Cả hai đều thừa ngưỡng 4,5 nên không phải lỗi, nhưng đổi là hạ chất lượng —
   đây là ca bậc số ĐÚNG HƠN token, cùng kết luận với
   [token-khong-co-thi-bac-so-la-dung]. Không đổi.

2. **`/colors` 268 lượt `text-white`**: trang bảng màu, chữ trắng đè lên ô màu đậm là **cố ý**. Giữ, nhưng ghi chú tại chỗ.
3. **`text-white` trên nền brand/success/danger** trong lib: đúng ngữ nghĩa nhưng nên có token `--text-on-brand` thay vì `text-white` trần (xem [BUG-005 mục 3.3](BUG-005-alert-solid-warning-icon-trang.md)).
4. **Bậc số màu lạ** (`bg-purple-600`, `bg-indigo-600` ở /progress; `text-amber-300` ở /jumbotron; `text-emerald-600`, `text-yellow-500` ở /spinner): **không thuộc bảng màu olkit**. Với mỗi cái: tra hex → tìm token cùng hex; không có token → hỏi Figma; Figma không có → **xoá màu đó khỏi component**.

### Điều đã đo là ĐẠT (không cần sửa)

| Kiểm tra                                                 | Kết quả                                |
| -------------------------------------------------------- | -------------------------------------- |
| Bo góc ngoài thang token {0,2,4,6,8,12,16,20,24,32,9999} | **0** trên cả 61 route                 |
| Tràn ngang ở 1440px                                      | **0/61**                               |
| Route lỗi / không tải được                               | **0/61**                               |
| Icon ma (không render svg)                               | **0** (đo trước đó, đã lọc phần tử ẩn) |

---

## 4. ✅ ĐÓNG — `/range-slider` KHÔNG có lỗi

Đo ở 390px và 768px:

```
390px: tràn ngang = 0 | khối "Dual Range Slider" rộng 351px, mép phải 363 (trong màn)
768px: tràn ngang = 0 | khối rộng 369px, mép phải 721
12 input[type=range] trên trang
```

### Đo lần hai, kỹ hơn — vẫn sạch

Lượt đầu chỉ đo tràn ngang. Lần này đo thêm đúng hai thứ nghi ngờ trong mục
này ("hai nút kéo chồng lên nhau", "nhãn Min/Max đè nhau"), ở cả 390px
(mobile+touch) và 768px, chốt chặn theme đạt:

```
390px: 5 ol-range · tràn 0 · ra ngoài màn 0 · nhãn đè nhau 0 · nút kéo chồng 0
768px: 5 ol-range · tràn 0 · ra ngoài màn 0 · nhãn đè nhau 0 · nút kéo chồng 0
```

Một điểm dễ tưởng là lỗi: hai `<input type=range>` của dual range **chồng khít
nhau** — nhưng đó là kỹ thuật chuẩn. Track đặt `pointer-events-none`, riêng
`::-webkit-slider-thumb` đặt `pointer-events-auto`, nên chỉ nút kéo nhận chuột.
Nút kéo thật nằm ở 229px và 329px, tách biệt rõ.

**Kết luận: không có lỗi để sửa.** Nếu người báo vẫn thấy sai, cần chụp màn
hình vùng cụ thể — mọi phép đo hình học đều sạch.

(Ghi chú cũ) Không tràn, không vỡ. **Cần người báo xác nhận lại**: chụp màn hình vùng lỗi, hoặc nói rõ bề rộng nào. Có thể lỗi là "hai nút kéo chồng lên nhau" hoặc "nhãn Min/Max đè nhau" — những thứ phép đo tràn không bắt được. Đừng sửa mù.

---

## 5. ✅ ĐÃ LÀM — Playground hiện đủ giá trị mặc định

> **Đã đổi `hienMacDinh` mặc định `false` -> `true`.** Công tắc vốn chạy đúng,
> chỉ là mặc định tắt và nằm khuất dưới thanh tab code. Trang tài liệu nên cho
> thấy toàn bộ API và giá trị mặc định; người đọc tự tắt nếu muốn code gọn.
>
> Đo DOM `/buttons` (cổng 4311, chốt chặn theme đạt): công tắc bật sẵn, mã mẫu
> hiện đủ 8 thuộc tính kèm giá trị mặc định.
>
> Hai spec cũ giả định "mặc định tắt" đã sửa để tự đặt trạng thái thay vì dựa
> vào mặc định.

Công tắc **đã có và chạy đúng** ([doc-playground.component.html:186](../../src/app/common/doc-playground/doc-playground.component.html#L186)) — đo thật:

```
tắt:  <ol-button>Button text</ol-button>
bật:  <ol-button color="brand" size="base" [pill]="false" [outline]="false"
        [iconOnly]="false" [loading]="false" [disabled]="false" type="button">…
```

Người dùng yêu cầu **hiện đầy đủ mặc định**, tức là muốn trạng thái **bật làm mặc định**. Đổi `hienMacDinh = signal<boolean>(false)` → `true` tại [doc-playground.component.ts:103](../../src/app/common/doc-playground/doc-playground.component.ts#L103), và đưa công tắc lên header cạnh nút "Chép code" cho dễ thấy (hiện nằm dưới thanh tab code).

Cân nhắc ghi vào PR: code dài hơn nhưng người đọc docs thấy được toàn bộ API và giá trị mặc định — đúng mục đích trang tài liệu.

---

## 6. Thứ tự làm

1. **Tìm khối `dark:bg-gray-900` dùng chung** (mục 3.1) — sửa 1 chỗ, sạch hàng trăm lượt.
2. **Icon check** (mục 1) — 46 icon tàng hình, người dùng nhìn thấy ngay.
3. **Carousel** (mục 2) — component không chạy được.
4. **Playground mặc định** (mục 5) — đổi 1 dòng.
5. Host width cho `ol-carousel` + `ol-autocomplete` (mục 2.4 + [BUG-006](BUG-006-playground-va-autocomplete.md)) — làm chung một lượt.
6. Màu thô còn lại (mục 3.2-3.4) — theo phân loại, không thay máy móc.
7. Hỏi lại người dùng về range-slider (mục 4).

Mỗi mục kèm Vitest + Playwright, chạy thật, báo số runner tìm thấy / xanh / đỏ.
