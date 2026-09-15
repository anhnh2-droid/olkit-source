# BUG-012 — Rà soát 18 trang docs theo báo cáo người dùng

Trạng thái: **ĐANG SỬA** — cập nhật 2026-09-16.

| mục               | việc                             | trạng thái                                                                                 |
| ----------------- | -------------------------------- | ------------------------------------------------------------------------------------------ |
| 1                 | icon avatar không bám cỡ         | ✅ **ĐÃ SỬA** — tính px theo tỷ lệ 0,5; đo lại 6 cỡ đều 0,5 (trước: 6 tỷ lệ khác nhau)     |
| 2                 | avatar `top-right` dính mép trái | ✅ **ĐÃ SỬA** — `right-0` thành class tĩnh; đo lại 21 chấm, 0 lệch                         |
| 6                 | drawer hai nút X                 | ✅ **ĐÃ SỬA** — `contentChild(OlDrawerHeader)`, drawer nhường nút; đo lại 2 → 1            |
| 9, 13             | mã mẫu playground sinh thẻ rỗng  | ✅ **ĐÃ SỬA** — 6 trang thêm `slotContent`, bộ sinh mã thụt lề đều mọi dòng                |
| 7                 | icon đóng có viền                | ❌ **KHÔNG SỬA ĐƯỢC NHƯ ĐỀ XUẤT** — xem mục 7, icon `close` không tồn tại                  |
| 0.1               | "rounded xl không bo"            | ✅ **KHÔNG PHẢI LỖI** — đối chiếu Figma node `1149:31708` xác nhận nút giữa vuông là ĐÚNG  |
| 3                 | rating sao không bấm được        | ❌ **BÁC BỎ** — Figma ghi rõ chỉ `Radio input` mới bấm chọn; đã đổi SVG thô sang `ol-icon` |
| 4,5,8,10,11,12,14 | còn lại                          | chưa sửa                                                                                   |

Nghiệm thu sau đợt sửa (2026-09-16): `npx ng test olkit --watch=false` →
**102 file, 1356 test xanh** · docs **104** · **21/21 guard ĐẠT** · build lib
và docs 0 lỗi · prettier sạch toàn cây.

Hai guard mới trong đợt này: `check:gia-tri-union` (giá trị union không nhánh
nào xử lý, và ngược lại) và `check:dong-bo-lib` (đã gỡ hai nhóm sai dương A/C).
Ngày ghi: 2026-09-15 · Đo ở cổng **4201**, theme mặc định (`data-theme = null`,
không `.dark`) — chốt chặn in trong từng phép đo.
Công cụ: `agent-browser` (không phải Playwright — repo không cài Playwright).
Test nền trước khi rà: `npx ng test olkit --watch=false` → **102 file, 1343 xanh**.

Guard mới kèm theo: [`scripts/check-dong-bo-lib.js`](../../scripts/check-dong-bo-lib.js)
— ban đầu bắt 4 nhóm / 25 chỗ. Nhóm A (icon đóng) và C (icon cỡ hằng số) đã GỠ
vì là sai dương — xem mục 7 và chú thích trong chính script. Nay báo **0 chỗ**.

---

## 0. Hai báo cáo KHÔNG tái hiện được — đọc trước khi sửa

Ghi ra đây để lượt sau không mất công sửa thứ không hỏng.

### 0.1 "rounded xl đang không bo gì hết"

Đo `rounded-*` so với `borderRadius` thật trên **18 trang**:

|                                                |                        |
| ---------------------------------------------- | ---------------------- |
| phần tử mang class `rounded-*`                 | 148 – 606 mỗi trang    |
| phần tử bo góc **= 0** ngoài `ol-button-group` | **0 trên cả 18 trang** |
| phần tử bo góc = 0 **trong** `ol-button-group` | 2 – 23 mỗi trang       |

Những chỗ radius = 0 đều là nút **giữa** trong `ol-button-group`, và đó là
**cố ý**: [button-group.component.ts:168](../../projects/olkit/src/lib/button-group/button-group.component.ts#L168)
khai `[&>*:not(:first-child):not(:last-child)]:rounded-none` để nhóm nút liền
thành một khối, đúng Figma `Tab button`.

Kiểm chứng riêng: dựng nút giả trong DOM, `rounded-md` → 12px, `rounded-lg` →
16px, `rounded-xl` → **24px**. Token `--radius-xl: 24px` khai đúng ở cả
`theme.css` lẫn `tokens.css`.

**Ngoại lệ duy nhất:** theme `minimal` đặt mọi `--radius-* : 0px`
([tokens.css:359](../../projects/olkit/src/styles/tokens.css#L359)). Nếu lúc
nhìn màn hình đang ở theme đó thì **mọi thứ** vuông, không riêng `xl`. Xem mục
7 — bốn theme phụ này sẽ xoá.

#### Đối chiếu Figma — đọc node thật 2026-09-16

Đọc `get_design_context` node `1149:31708` (`Size=base, Color=Gray`):

|            | Figma                                                             | code đo được  |     |
| ---------- | ----------------------------------------------------------------- | ------------- | --- |
| nút ĐẦU    | `rounded-tl/bl: rounded-base` (12px), hai góc phải **không khai** | `12/0/0/12`   | ✓   |
| nút GIỮA   | **không khai radius nào** → vuông                                 | `0/0/0/0`     | ✓   |
| nút CUỐI   | `rounded-tr/br: rounded-base`                                     | `0/12/12/0`   | ✓   |
| chồng viền | `mr-[-1px]`                                                       | `-space-x-px` | ✓   |

Ma trận 4 size cũng khớp từng con số (đo 42 nhóm trên `/button-group`):

| size | Figma cao | đo     | Figma đệm | đo       |
| ---- | --------- | ------ | --------- | -------- |
| xs   | 28        | 28     | —         | 12px     |
| sm   | 36        | 36     | —         | 12px     |
| base | **40**    | **40** | **16px**  | **16px** |
| l    | 48        | 48     | —         | 20px     |

**Kết luận: `ol-button-group` khớp Figma 100%.** Nút giữa vuông là thiết kế,
không phải lỗi.

Một khác biệt **về tên gọi, không về hình**: Figma đặt biến
`border/border-radius/rounded-base`, code dùng class `rounded-s-md`/`rounded-e-md`.
Hai token `--radius-base` và `--radius-md` **cùng bằng 12px**
([theme.css:54-55](../../projects/olkit/src/styles/theme.css#L54)) nên hiển thị
giống hệt. Ghi lại để đợt rà tên token sau không tưởng là lệch.

### 0.2 "bảng dropdown để sát các đối tượng, không padding gì hết"

Đo dropdown `ol-autocomplete` lúc mở thật:

|                     | đo được                               |
| ------------------- | ------------------------------------- |
| khung dropdown      | `padding: 6px`, `border-radius: 12px` |
| mỗi `[role=option]` | `padding: 8px 12px`, cao 52px         |
| số option           | 8                                     |

Có padding. Nếu ý là khoảng cách **chưa theo thang token** thì đó là việc khác
— cần chỉ rõ trang/ảnh, vì các trị 6/8/12px đều nằm trong thang 4px.

---

## 1. `ol-avatar` — icon không to theo cỡ avatar

### Đo `/avatar` (88 avatar, 17 cái có icon)

Icon giữ **nguyên 16px** ở mọi cỡ avatar, nên tỷ lệ icon/avatar chạy loạn:

| avatar | icon | tỷ lệ     |
| ------ | ---- | --------- |
| 18px   | 16px | **0,889** |
| 24px   | 16px | 0,667     |
| 32px   | 16px | 0,500     |
| 44px   | 16px | 0,364     |
| 56px   | 16px | 0,286     |
| 64px   | 16px | **0,250** |

Sáu tỷ lệ khác nhau cho cùng một thành phần.

### Nguyên nhân

[avatar.component.html:116](../../projects/olkit/src/lib/avatar/avatar.component.html#L116)

```html
<ol-icon name="user" size="sm" />
```

`size="sm"` là **hằng số** — không bám `size()` của avatar, dù component có
`readonly size = input(...)`.

### Sửa thế nào

Thêm `computed()` ánh xạ cỡ avatar → cỡ icon (đề xuất giữ tỷ lệ ~0,5 như cỡ
`base` hiện tại), rồi `[size]="iconSize()"`. Lấy tỷ lệ chuẩn từ Figma trước khi
chốt con số — **đừng** tự đặt thang mới.

### Nghiệm thu

```js
console.log(location.port, location.pathname); // 4201 /avatar
const ds = [...document.querySelectorAll('ol-avatar')]
  .map((a) => {
    const s = a.querySelector('svg');
    if (!s) return null;
    return +(s.getBoundingClientRect().width / a.getBoundingClientRect().width).toFixed(3);
  })
  .filter(Boolean);
console.log(
  'số avatar có icon:',
  ds.length, // đối chứng dương: phải > 0
  '| số tỷ lệ khác nhau:',
  new Set(ds).size,
); // phải = 1
```

---

## 2. `ol-avatar` — `statusPosition="top-right"` dính mép TRÁI

### Đo `/avatar`

Chấm trạng thái ở avatar 32px: `dx = 20`, `dy = -4`, tràn dưới `-26` — không
bám góc nào cả.

### Nguyên nhân

[avatar.component.html:133-135](../../projects/olkit/src/lib/avatar/avatar.component.html#L133)

```html
[class.bottom-0]="statusPosition() === 'bottom-right'" [class.right-0]="statusPosition() ===
'bottom-right'" [class.top-0]="statusPosition() === 'top-right'" ← THIẾU [class.right-0]
```

Nhánh `top-right` chỉ đặt `top-0`. Không có ràng buộc trục ngang nên chấm nằm
ở cạnh trái — `absolute` mặc định giữ vị trí tĩnh theo chiều ngang.

### Sửa thế nào

Gộp thành **một** binding cho mỗi cạnh, dùng `||` — không thêm
`[class.right-0]` thứ hai, vì Angular gộp binding trùng tên và cái sau thắng
(bẫy đã mắc nhiều lần trong repo này):

```html
[class.right-0]="statusPosition() === 'bottom-right' || statusPosition() === 'top-right'"
```

Guard `check-dong-bo-lib.js` nhóm D chặn tái phát.

---

## 3. `ol-rating` — không bấm chọn sao được

### Nguyên nhân

[rating.component.html:4-22](../../projects/olkit/src/lib/rating/rating.component.html#L4)
— `starList` vẽ SVG **thô**:

```html
<svg class="w-4 h-4" aria-hidden="true" ...>   ← không (click), không <button>,
  <path d="M20.924 …" />                        ← không tabindex, aria-hidden
</svg>
```

Chỉ biến thể `radio-input` có `(change)="select(v)"`
([dòng 58](../../projects/olkit/src/lib/rating/rating.component.html#L58)).
Mọi biến thể sao còn lại là **ảnh tĩnh**.

Hai lỗi cộng lại:

1. **Không tương tác** — `value` có `select()` trong `.ts` nhưng sao không gọi tới.
2. **Vi phạm quy ước lib** — SVG thô thay vì `ol-icon` (repo đã có đợt dọn SVG→`ol-icon`).

### Sửa thế nào

Thêm chế độ tương tác (đề xuất input `readonly`, mặc định `true` để không đổi
hành vi trang đang dùng):

- mỗi sao là `<button type="button">` khi `!readonly()`, giữ `<span>` khi readonly;
- `(click)="select(i + 1)"`, `(keydown)` cho ←/→, `role="radiogroup"` bọc ngoài;
- hover xem trước (`hoverValue` signal), rời chuột thì trả về `value()`;
- đổi SVG thô sang `<ol-icon name="star">` — có `star` trong registry.

Kèm test Vitest: click sao thứ 3 → `value` = 3; `readonly=true` → click không đổi.

---

## 4. `ol-rating` — nhóm `radio-input` tràn màn hình hẹp

### Đo

| viewport            | phần tử tràn | chi tiết                                   |
| ------------------- | ------------ | ------------------------------------------ |
| 360px (vw thật 345) | **4**        | `.inline-flex` rộng 386px, vượt phải 183px |
| 768px (vw thật 753) | **4**        | vượt phải 125px                            |

Nhóm 10 ô × 36px + nhãn hai đầu = 386px cứng, không co.

### Sửa thế nào

Cho nhóm `flex-wrap` hoặc `overflow-x-auto` như `ol-button-group` đã làm, và
`max-w-full`. Lưu ý bẫy đã ghi trong button-group: `-space-x-px` gặp
`flex-wrap` là hỏng bo góc — nếu nhóm rating cũng chồng viền thì chọn **cuộn
ngang**, đừng cho xuống dòng.

---

## 5. `ol-datepicker` — popup 2 tháng tràn, hơn nửa số ngày không bấm được

### Đo `/datepicker`

| viewport  | popup       | bề rộng   | vượt phải | ngày ngoài màn hình |
| --------- | ----------- | --------- | --------- | ------------------- |
| 360px     | 1 tháng     | 282px     | −36 (vừa) | 0/42                |
| 360px     | 2 tháng     | 291px     | −27 (vừa) | 0/84                |
| **768px** | 1 tháng     | 294px     | −82 (vừa) | 0/42                |
| **768px** | **2 tháng** | **716px** | **+340**  | **54/84**           |

Ở 768px popup hai tháng rộng 716px trong viewport 753px, đẩy sang phải 340px —
**54 trong 84 ngày nằm ngoài màn hình, không bấm tới**.

Đây là nội dung thật của báo cáo "mobile đang không chọn được": lỗi rơi vào
**tablet 768px**, không phải 360px.

### Nguyên nhân

Cha popup là `.relative.inline-block` — co theo nội dung, không `max-w`. Popup
hai tháng đặt hai lưới cạnh nhau nên bề rộng cố định 716px bất kể viewport.

### Sửa thế nào

1. `max-w-[calc(100vw-2rem)]` (hoặc token tương đương) cho popup.
2. Dưới `md`, popup hai tháng xếp **dọc** thay vì ngang — hoặc rơi về một tháng.
3. Lật cạnh khi chạm mép phải (popup đang luôn mở sang phải).

### Nghiệm thu

```js
console.log(location.port, location.pathname, document.documentElement.clientWidth);
const W = document.documentElement.clientWidth;
const p = [...document.querySelectorAll('ol-datepicker-popup')];
console.log(
  'số popup:',
  p.length, // đối chứng dương > 0
  '| tràn:',
  p.filter((x) => x.getBoundingClientRect().right > W + 1).length,
); // phải 0
```

Đo ở **cả 360 và 768** — ca hỏng chỉ lộ ở 768.

---

## 6. `ol-drawer` — hai nút X khi dùng kèm `ol-drawer-header`

### Nguyên nhân

Hai component cùng tự vẽ nút đóng:

| file                                                                                                   | dòng                                               |
| ------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| [drawer.component.html:21-26](../../projects/olkit/src/lib/drawer/drawer.component.html#L21)           | `(click)="close()"`, `aria-label="Đóng"`           |
| [drawer-header.component.ts:48-52](../../projects/olkit/src/lib/drawer/drawer-header.component.ts#L48) | `(click)="closeClick.emit()"`, `aria-label="Đóng"` |

Đặt `<ol-drawer-header>` vào trong `<ol-drawer>` là ra **hai** chữ X chồng nhau.

### Sửa thế nào

Chốt **một** chủ sở hữu nút đóng. Đề xuất: `ol-drawer` thêm input
`showClose` (mặc định `true`), và tự tắt khi phát hiện có `ol-drawer-header`
trong nội dung chiếu; hoặc đơn giản hơn — `ol-drawer-header` không vẽ nút, chỉ
`ol-drawer` vẽ. Chọn cách sau nếu Figma không tách hai vai trò.

Guard nhóm B chặn tái phát. `ol-modal` đã kiểm: **không** cùng bệnh.

---

## 7. Icon đóng dùng vòng tròn có viền — 14 chỗ toàn lib

### Đo

```
grep -rho 'name="close[a-z-]*"' projects/olkit/src/lib --include='*.html'
→ 14 lượt, TẤT CẢ là "close-circle". 0 lượt dùng "close" trần.
```

Guard nhóm A lọc riêng các chỗ nằm trong **nút đóng** (có `aria-label` nghĩa
đóng hoặc `(click)="close()"`) — còn **5 chỗ**:

| file                                             |     |
| ------------------------------------------------ | --- |
| `datepicker/date-range-picker.component.html`    | 2   |
| `datepicker/datepicker.component.html`           | 1   |
| `forms/autocomplete/autocomplete.component.html` | 1   |
| `forms/timepicker/timepicker.component.html`     | 1   |

Cộng `drawer` và `modal` ở mục 6 — cùng một việc.

### ❌ KHÔNG SỬA ĐƯỢC NHƯ ĐỀ XUẤT BAN ĐẦU — đã kiểm 2026-09-16

Đề xuất đầu tiên ở đây là "đổi sang icon `close` trần". **Sai.** Tra registry:

```
13.064 khoá trong 4 bộ (solar · mynaui · lucide · olkit)
khoá khớp 'close' trần: KHÔNG CÓ — chỉ có 'close-circle' trong bộ olkit
aliasMap có 'close'?    KHÔNG
```

Đổi theo là tạo **icon ma** — đúng thứ `check:icons` đang gác, và đúng bẫy đã
ghi trong memory (tra `registries/`, không phải `collections/`).

Nhóm A trong `check-dong-bo-lib.js` **đã gỡ** vì luật này sai từ gốc.

### Việc thật cần làm

Muốn nút đóng không có viền tròn thì phải **thêm icon mới** vào bộ `olkit`
(ví dụ `close` dạng hai nét chéo), không phải đổi tên gọi. Trình tự:

1. Lấy hình từ Figma (nút đóng của `ol-modal` / `ol-drawer` vẽ gì).
2. Thêm SVG vào `collections/olkit/*.icons.ts` + khai trong registry.
3. Đổi 14 chỗ dùng, chạy `npm run check:icons` đối chứng.

Chưa làm vì cần bạn xác nhận hình từ Figma trước.

---

## 8. `ol-autocomplete` — cụm điều khiển bên phải dồn 3 nút

### Đo `/autocomplete`, dropdown mở

Cụm phải rộng **44px**, chứa **5** phần tử con (spinner + nút xoá + chevron).

[autocomplete.component.html:91-125](../../projects/olkit/src/lib/forms/autocomplete/autocomplete.component.html#L91):
spinner, nút xoá (`close-circle`), và `chevron-down` **cùng hiện một lúc**.

Đây là ý "nút x và nút quay xuống là 1" trong báo cáo.

### Sửa thế nào (đề xuất, cần chốt với Figma)

Một ô icon duy nhất, đổi vai theo trạng thái:

| trạng thái               | hiện                              |
| ------------------------ | --------------------------------- |
| đang tải                 | spinner                           |
| có dữ liệu + hover/focus | nút xoá `close`                   |
| còn lại                  | `chevron-down` (xoay 180° khi mở) |

Ô đó `w-*` cố định để bề rộng khung không đổi khi icon đổi vai.

### 8b. Chế độ `multiple` phình chiều rộng

[autocomplete.component.html:86](../../projects/olkit/src/lib/forms/autocomplete/autocomplete.component.html#L86):
ô nhập mang `min-w-20` (80px) **cứng**, nằm cùng hàng `flex-wrap` với các chip.
Chip nhiều thì ô nhập vẫn đòi đủ 80px → đẩy hàng/khung.

Host đã `block w-full` (BUG-006 §2 đã sửa) nên khung ngoài không nở nữa; phần
còn lại là chiều cao nhảy và chip bị ép. Sửa: `min-w-0` + `flex-basis` nhỏ, cho
ô nhập xuống dòng riêng khi chip đã kín hàng.

---

## 9. `/carousel` — mã mẫu playground sinh ra carousel RỖNG

### Đo

Playground hiển thị 3 slide ("Trang 1/2/3") nhưng mã mẫu sinh ra:

```html
<ol-carousel [indicators]="true" [controls]="true" [activeIndex]="0" [slideCount]="0" />
```

Thẻ **tự đóng, không nội dung**, `[slideCount]="0"`. Người copy về được một
carousel trắng — mã mẫu **không khớp** thứ đang xem.

### ✅ ĐÃ SỬA — 2026-09-16

Cơ chế **đã có sẵn**: input `slotContent` của `doc-playground`. Lỗi là các trang
không truyền nó. Quét toàn bộ:

|                                                        |                                     |
| ------------------------------------------------------ | ----------------------------------- |
| component trong lib có `<ng-content>` không select     | 12                                  |
| trang playground ĐÃ truyền `slotContent` trước khi sửa | **4** (alert, badge, buttons, card) |
| trang playground THIẾU → sinh thẻ rỗng                 | **6**                               |

Sáu trang đã bù: `accordion` · `banner` · `button-group` · `carousel` ·
`chat-bubble` · `tooltip`.

Kèm một sửa ở bộ sinh mã: `slotContent` nhiều dòng (3 nút nhóm, 3 slide
carousel) trước đây chỉ được thêm hai dấu cách vào **đầu chuỗi**, nên từ dòng
thứ hai mã mẫu mất thụt lề. Nay thụt đều mọi dòng
([doc-playground.component.ts](../../src/app/common/doc-playground/doc-playground.component.ts)).

Đo lại cả 6 trang: **0 trang còn sinh thẻ tự đóng**, ví dụ `/button-group`:

```html
<ol-button-group orientation="horizontal" size="sm" color="white" …>
  <ol-button color="tertiary">Ngày</ol-button>
  <ol-button color="tertiary">Tuần</ol-button>
  <ol-button color="tertiary">Tháng</ol-button>
</ol-button-group>
```

Còn một việc nhỏ **chưa làm**: `/carousel` vẫn sinh `[slideCount]="0"`. Giá trị
đó **đúng** — `0` nghĩa là "tự đếm slide chiếu vào"
([carousel.component.ts:52](../../projects/olkit/src/lib/carousel/carousel.component.ts#L52))
— nhưng là mặc định nên đáng lẽ không cần in ra. Mô tả trong bảng API đã sửa
cho đúng nghĩa (trước ghi "Tổng số lượng slide", gây hiểu nhầm phải truyền tay).

### 9b. Carousel tràn ngang ở mọi viewport

| viewport | phần tử tràn | vượt phải      |
| -------- | ------------ | -------------- |
| 360px    | 2            | +505px, +234px |
| 768px    | 2            | +541px, +238px |

Các slide `div.flex.h-48` không nằm trong vùng cuộn hợp lệ. Track carousel cần
`overflow: hidden` ở khung cha — kiểm lại
[carousel.component.html](../../projects/olkit/src/lib/carousel/carousel.component.html)
(file này đang có sửa đổi chưa commit, đọc lại trước khi động vào).

---

## 10. `/bottom-nav` — tràn 14 phần tử ở 768px

Ở 360px: 0 tràn. Ở **768px: 14** phần tử vượt phải 132px — icon và nhãn trong
thanh điều hướng. Thanh dùng bề rộng cố định thay vì chia đều theo viewport.

Báo cáo còn đề nghị **bổ sung trường hợp có menu** — hiện trang thiếu ca đó.

---

## 11. `/datepicker` — không có playground

`document.querySelector('app-doc-playground')` → **null**. Đây là 1 trong 7
trang component thật còn thiếu playground (BUG-006 §3 đã liệt kê:
chart, collapse, datepicker, footer, kbd, range-slider, utilities).

---

## 12. `ol-checkbox` — icon dấu check

[checkbox.component.html](../../projects/olkit/src/lib/forms/checkbox/checkbox.component.html)
dùng `<ol-icon name="check" size="xs" color="white" />` (3 chỗ, cộng 3 chỗ
`minus` cho trạng thái nửa).

Tên `check` là icon **trần**, không phải `check-circle`. Cần đối chiếu Figma
xem hình vẽ mong muốn — báo cáo nói "đang dùng icon có viền", nhưng tên icon
không cho thấy điều đó. **Chưa kết luận được**: phải mở Figma node
`1149:54696` (Checkbox & Radio) so hình.

---

## 13. `/dropdown` — mã mẫu thiếu phần nội dung

`/dropdown` có 690 thẻ `ol-*`, trong đó **105 `ol-dropdown-item`** chưa render
(dropdown đóng — bình thường). Việc cần làm theo báo cáo là **mã mẫu hiển thị
thiếu phần trong dropdown** — cùng loại lỗi với mục 9: playground không chiếu
nội dung `ng-content` vào code sinh ra. Sửa một lần cho cả hai.

---

## 14. Các mục còn lại — chưa đo, cần chốt yêu cầu

Ghi để không rơi, nhưng **chưa có số liệu** nên chưa viết thành bug:

| trang             | báo cáo                               | ghi chú                                                   |
| ----------------- | ------------------------------------- | --------------------------------------------------------- |
| `/table`          | cải tiến lib table, hiển thị rõ code  | cần chốt "cải tiến" là gì — thêm sắp xếp? lọc? chọn dòng? |
| `/card`           | thêm dữ liệu mẫu cho đẹp              | việc docs, không phải lib                                 |
| `/tree`           | cải tiến chức năng, trạng thái active | cần chốt danh sách trạng thái mong muốn                   |
| `/list-group`     | thiếu icon                            | cần chỉ rõ mục nào thiếu                                  |
| `/button-group`   | playground hiển thị thiếu             | radius đã kiểm là ĐÚNG (mục 0.1); phần "thiếu" cần chỉ rõ |
| `/floating-label` | có icon thì chữ sát lề                | chưa tái hiện — cần ảnh hoặc ca cụ thể                    |
| `/modal`          | nút đóng đừng để viền                 | cùng mục 7                                                |
| `/accordion`      | (không nêu lỗi cụ thể)                | đo: 0 lỗi bo góc, 0 tràn                                  |

---

## 15. Thứ tự đề xuất

Nhóm theo chi phí sửa, không theo thứ tự báo cáo:

1. **Một dòng, rủi ro thấp** — mục 2 (avatar `right-0`), mục 6 (drawer 2 nút X).
2. **Đổi icon có guard** — mục 7 (5 chỗ nút đóng).
3. **Responsive** — mục 5 (datepicker 768px, hỏng nặng nhất), 4, 9b, 10.
4. **Tính năng** — mục 3 (rating tương tác), 8 (autocomplete gộp icon).
5. **Docs/playground** — mục 9, 11, 13.
6. **Cần chốt yêu cầu trước** — mục 12, 14.

Mỗi mục kèm test Vitest + phép đo DOM, chạy thật, báo số runner tìm thấy.
