# BUG-012 — Rà soát 18 trang docs theo báo cáo người dùng

Trạng thái: ✅ **ĐÃ XỬ LÝ HẾT** (kiểm 2026-09-24) — 25 mục ✅ đã sửa, 5 mục ❌ bác bỏ có lý do đo được kèm trong tài liệu.

> Dòng trạng thái cũ: _**ĐANG SỬA** — cập nhật 2026-09-16._

| mục   | việc                               | trạng thái                                                                                                               |
| ----- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 1     | icon avatar không bám cỡ           | ✅ **ĐÃ SỬA** — tính px theo tỷ lệ 0,5; đo lại 6 cỡ đều 0,5 (trước: 6 tỷ lệ khác nhau)                                   |
| 2     | avatar `top-right` dính mép trái   | ✅ **ĐÃ SỬA** — `right-0` thành class tĩnh; đo lại 21 chấm, 0 lệch                                                       |
| 6     | drawer hai nút X                   | ✅ **ĐÃ SỬA** — `contentChild(OlDrawerHeader)`, drawer nhường nút; đo lại 2 → 1                                          |
| 9, 13 | mã mẫu playground sinh thẻ rỗng    | ✅ **ĐÃ SỬA HẾT** — thêm `slotContent` cho 17 trang; guard `check:pg-slot` gác 43 playground                             |
| 7     | icon đóng có viền                  | ❌ **KHÔNG SỬA ĐƯỢC NHƯ ĐỀ XUẤT** — xem mục 7, icon `close` không tồn tại                                                |
| 0.1   | "rounded xl không bo"              | ✅ **KHÔNG PHẢI LỖI** — đối chiếu Figma node `1149:31708` xác nhận nút giữa vuông là ĐÚNG                                |
| 3     | rating sao không bấm được          | ❌ **BÁC BỎ** — Figma ghi rõ chỉ `Radio input` mới bấm chọn; đã đổi SVG thô sang `ol-icon`                               |
| 9b    | carousel tràn ngang                | ❌ **BÁC BỎ** — 42 phần tử vượt mép nhưng **42/42 bị cắt** bởi `overflow:hidden`; 0 lỗi thật                             |
| 10    | bottom-nav tràn 14 phần tử         | ❌ **BÁC BỎ** — đo lại theo tiêu chí bấm được: **0 mục** không bấm được ở cả 360 và 768px                                |
| 5     | datepicker popup 2 tháng           | ✅ **ĐÃ SỬA** — cha nay `w-full max-w-xl` nên `max-w-full` của popup có hiệu lực; đo lại 84 ngày, **0 ngoài màn hình**   |
| 4     | rating thang 0-10                  | ✅ **ĐÃ SỬA** — kiểm lại 360px bằng cách cuộn tới từng ô: **0/11 không tới được** (§4.1b)                                |
| 12    | checkbox dấu check có vòng tròn    | ✅ **ĐÃ SỬA** — alias `check`/`minus` sang `lucide:*`, và alias nay THẮNG khoá registry; đo lại 10/10 ô, **0 vòng tròn** |
| 14    | floating-label nhãn đè icon        | ❌ **BÁC BỎ** — Figma `State=Filled` đặt nhãn ở y=0 (viền trên), icon y=32; đo lại **0/3 ô đè**                          |
| 8     | autocomplete gộp nút x + chevron   | ✅ **ĐÃ SỬA** — một ô `w-7` đổi vai spinner/xoá/chevron; đo lại **1 con** ở mọi trạng thái                               |
| 11    | datepicker thiếu playground        | ✅ ĐÃ SỬA                                                                                                                |
| 14c   | list-group-item thiếu trục `Type`  | ✅ ĐÃ SỬA — Figma **11 Type × 3 State**, code **3 input**                                                                |
| 14d   | tree không điều hướng bàn phím     | ✅ **ĐÃ SỬA** — role tree/treeitem/group, roving tabindex, 8 phím, focus viền 2px theo Figma                             |
| 14e   | table thiếu 3/4 component          | ✅ ĐÃ SỬA — **phạm vi ĐÃ CHỐT**: khung + tự đặt `<tr>`, làm 3 mảnh rời, không data-grid                                  |
| 14b   | card · button-group · accordion…   | cần bạn chốt yêu cầu — xem 14b                                                                                           |
| 14f   | 43 khai `input()` thiếu `readonly` | ✅ ĐÃ SỬA — số thật **43** (bản cũ gộp cả `.spec.ts`); guard `check:readonly`                                            |
| 14g   | rà rộng 4 hướng                    | ✅ 3/4 hướng SẠCH — 19/19 guard ĐẠT, 106/106 component vào gói publish, luật D sạch ở `src/app`                          |

> **Đọc §4.0 trước khi sửa bất kỳ lỗi responsive nào.** Phép đo "vượt mép
> viewport" cho **2 sai dương** (9b, 10) và **1 sai âm** (5) trong đúng đợt rà
> này. Tiêu chí dùng được là _người dùng có bấm tới phần tử không_.

Nghiệm thu sau đợt sửa (2026-09-16): `npx ng test olkit --watch=false` →
**102 file, 1373 test xanh** · docs **104** · **22/22 guard ĐẠT** · build lib
và docs 0 lỗi · prettier sạch toàn cây.

Hai guard mới trong đợt này: `check:gia-tri-union` (giá trị union không nhánh
nào xử lý, và ngược lại) và `check:dong-bo-lib` (đã gỡ hai nhóm sai dương A/C).

**Điều kiện đo** (lượt rà lại 2026-09-16): cổng **4201** · theme mặc định
(`data-theme = null`, không `.dark`) · viewport đặt bằng
`agent-browser set viewport <w> <h>` — **không phải** `resize`, lệnh đó không
tồn tại và không dừng script, làm cả loạt phép đo chạy sai cỡ mà vẫn ra kết quả
đẹp. Mọi script đo đều in `clientWidth` trong **từng dòng** kết quả.

Công cụ: `agent-browser` (repo không cài Playwright/Puppeteer).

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

## 4. `ol-rating` — thang 0-10 mất 5 ô ở màn hình hẹp

> **Đo lại 2026-09-16 bằng tiêu chí đúng.** Con số "4 phần tử tràn" ghi lần đầu
> ở đây là **sai dương** — xem §4.0. Số liệu dưới đây mới là số dùng được.

### 4.0 Vì sao phép đo đầu tiên sai

Phép đo cũ coi "phần tử vượt mép phải viewport" là tràn. Sai ở hai đầu:

- **Sai dương:** phần tử nằm trong khung `overflow:hidden` **hẹp hơn nó** thì bị
  xén, không đẩy trang. Khung xem trước của `doc-example` mô phỏng mobile chính
  là loại này — `/bottom-nav` báo 14 "tràn" hoá ra **0 lỗi thật**.
- **Sai âm:** lọc "có tổ tiên overflow" một cách thô thì bỏ sót popup
  `position:absolute` — `/datepicker` báo 0 trong khi thật sự hỏng nặng (mục 5).

Tiêu chí đúng cho lớp lỗi này: **người dùng có bấm tới phần tử không**.
`document.scrollWidth` **không** dùng được làm đối chứng: popup `absolute`
không tính vào chiều rộng cuộn, nên trang vẫn báo "không cuộn ngang" dù nửa
lịch nằm ngoài màn hình.

#### Bảng tổng: bốn công thức đã thử, ba cái sai

| công thức                                | hỏng ở đâu                                                                                        |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `rect.right > clientWidth`               | **sai dương** — carousel, bottom-nav: phần tử bị `overflow:hidden` xén, không đẩy trang           |
| lọc "có tổ tiên overflow"                | **sai âm** — bỏ sót datepicker popup `absolute` đang hỏng thật                                    |
| `scrollWidth > clientWidth`              | **sai âm** — popup `absolute` không tính vào chiều rộng cuộn                                      |
| tâm phần tử trong viewport               | **sai dương khi có vùng cuộn** — rating báo 5/11 hỏng, thực tế cuộn tới được cả 11 (§4.1b)        |
| `offsetLeft + offsetWidth > scrollWidth` | **sai** — `offsetLeft` theo phần tử định vị gần nhất; `label` có `position:relative` làm mốc lệch |

**Chọn công thức theo ngữ cảnh, không có công thức vạn năng:**

1. Dò chuỗi tổ tiên xem phần tử có nằm trong **vùng cuộn ngang** không.
2. **Có** → `scrollIntoView` từng phần tử rồi kiểm nó vào viewport (§4.1b).
3. **Không** → so toạ độ với viewport là đủ (mục 5 dùng cách này, đã kiểm).

Mọi công thức tính từ toạ độ tĩnh đều có ca phản ví dụ; chỉ **mô phỏng hành vi
thật** mới đáng tin ở ca có cuộn.

### 4.1 Số đo thật

`/rating` ở 360px (vw thật 345), **2 nhóm `[role=radiogroup]`**:

| nhóm           | số ô | bề rộng nhóm | ô KHÔNG bấm được |
| -------------- | ---- | ------------ | ---------------- |
| 0 (thang 1-5)  | 6    | 291px        | **0**            |
| 1 (thang 0-10) | 11   | 291px        | **5**            |

Khung xén là `<main>` (`overflow-x: hidden`, rộng 321px). Năm ô cuối của thang
0-10 bị cắt hẳn — **không cuộn tới được**, không bấm được.

Nhóm 6 ô vừa khít nên không lỗi; chỉ thang dài mới hỏng.

### 4.1b ✅ ĐO LẠI SAU KHI SỬA (2026-09-16, cổng 4311) — ĐÃ ĐÓNG

Bản sửa thêm `overflow-x-auto max-w-full min-w-0`. **Đo bằng cách cuộn tới từng
ô: 0/11 ô không tới được.** Mục này đóng.

#### Nhưng hai phép đo đầu của tôi đều SAI — ghi lại để không lặp

Lượt rà lại tôi chạy hai công thức, **cả hai đều báo lỗi giả**:

| công thức                                | kết quả ở 360px | vì sao sai                                                                                                   |
| ---------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------ |
| tâm ô nằm ngoài viewport                 | "5/11 hỏng"     | ô ngoài màn hình nhưng **cuộn tới được** — có `overflow-x-auto` hợp lệ                                       |
| `offsetLeft + offsetWidth > scrollWidth` | "4/11 hỏng"     | `offsetLeft` tính theo phần tử định vị gần nhất; `label` mang `position: relative` nên mốc khác, số vô nghĩa |

Dấu hiệu lộ công thức hai sai: nó trả **3-4 ô hỏng ở MỌI cỡ**, kể cả 768px
rộng rãi. Lỗi thật phải giảm khi màn hình rộng ra.

**Phép đo đúng — cuộn tới từng ô rồi hỏi nó có vào viewport không:**

```js
console.log(location.port, location.pathname, document.documentElement.clientWidth);
const W = document.documentElement.clientWidth;
const o = [...document.querySelectorAll('[role=radiogroup]')[1].querySelectorAll('label')];
const kq = [];
for (const l of o) {
  l.scrollIntoView({ block: 'nearest', inline: 'center' });
  await new Promise((r) => setTimeout(r, 120));
  const r = l.getBoundingClientRect();
  kq.push({ o: l.textContent.trim(), toiDuoc: r.left >= -1 && r.right <= W + 1 });
}
console.log('số ô:', o.length, '| KHÔNG tới được:', kq.filter((x) => !x.toiDuoc).length);
// đối chứng dương: o.length phải = 11 (0 nghĩa là selector hỏng)
// PHẢI: 0
```

Đây là **lần thứ ba** trong cùng đợt rà mà phép đo responsive cho kết quả giả
(xem §4.0 cho hai lần trước). Kết luận chung: với bất kỳ vùng cuộn nào, chỉ có
**mô phỏng hành vi thật của người dùng** mới đáng tin — mọi công thức tính từ
toạ độ tĩnh đều có ca phản ví dụ.

#### Ghi chú cấu trúc (vẫn đúng, hữu ích cho lần sau)

Ở 360px, ba con của `[role=radiogroup]`:

| con                       | class                          | bề rộng  |
| ------------------------- | ------------------------------ | -------- |
| `<span>` "Không hài lòng" | `shrink-0`                     | 99px     |
| `<div>` vùng cuộn         | `flex min-w-0 overflow-x-auto` | **83px** |
| `<span>` "Rất hài lòng"   | `shrink-0`                     | 78px     |

Hai nhãn `shrink-0` ăn 177px trong nhóm 291px, nên vùng cuộn chỉ còn 83px chứa
386px nội dung. **Chạy đúng** vì cuộn bù được, nhưng trải nghiệm ở 360px là
kéo qua một khe hẹp. Nếu muốn dễ dùng hơn thì cho hai nhãn `truncate min-w-0`
(bỏ `shrink-0`), hoặc dưới `sm` xếp nhãn xuống dòng — **việc trải nghiệm, không
phải lỗi**, cần chốt với Figma `1149:82443` trước.

### 4.2 Bản sửa đã chọn

Ba hướng từng cân nhắc — chọn (1):

1. ✅ **Cuộn ngang** — `overflow-x-auto max-w-full min-w-0` trên cụm ô.
   Lưu ý bẫy của `ol-button-group`: `-space-x-px` gặp `flex-wrap` là hỏng bo
   góc, nên nhóm rating chồng viền **bắt buộc** chọn cuộn, không cho xuống dòng.
2. Thu nhỏ ô dưới `sm` (36px → 28px) — không dùng.
3. Xuống dòng — không dùng được, xem bẫy ở (1).

### 4.3 Nghiệm thu — dùng bản ở §4.1b

Script nghiệm thu nằm ở **§4.1b**, không phải ở đây. Bản cũ từng đặt ở mục này
dùng công thức "tâm ô trong viewport" — đã chứng minh là **sai dương** với mọi
component có vùng cuộn, vì ô ngoài màn hình vẫn cuộn tới được.

Đo ở **360px và 768px**.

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

### Nguyên nhân — truy vết tổ tiên 2026-09-16

Popup **đã có `max-w-full`**
([datepicker-popup.component.html:2](../../projects/olkit/src/lib/datepicker/components/datepicker-popup/datepicker-popup.component.html#L2))
nhưng nó **vô hiệu**: `max-width: 100%` tính theo cha, mà cha là
`.relative.inline-block`
([date-range-picker.component.html:2](../../projects/olkit/src/lib/datepicker/date-range-picker.component.html#L2))
— `inline-block` **co theo nội dung**, nên 100% của nó chính là 716px.

Đo chuỗi 6 tổ tiên đầu tiên, **tất cả `overflow: visible`**:

| tổ tiên                             | bề rộng | mép phải |
| ----------------------------------- | ------- | -------- |
| `div.relative.inline-block`         | **716** | 1093     |
| `ol-date-range-picker`              | 319     | 696      |
| `div.flex.flex-col.items-start`     | 319     | 696      |
| `div.transition-opacity.@container` | 319     | 696      |
| `div.relative.p-3.5`                | 367     | 720      |
| `div.border.rounded-base`           | 369     | 721      |

Cha trực tiếp (716px) **rộng gấp đôi** ông của nó (319px) — đó là chỗ hỏng.

`document.scrollWidth = 753` = đúng viewport, nên **trang không cuộn ngang**:
popup `absolute` không tính vào chiều rộng cuộn. Đừng dùng `scrollWidth` làm
đối chứng cho lỗi này (xem §4.0).

### Sửa thế nào

Việc (1) là bắt buộc, (2) và (3) tuỳ Figma:

1. **Chặn bề rộng ở đúng chỗ.** `max-w-full` trên popup không ăn vì cha
   `inline-block` tự do; phải giới hạn ở **cha** — hoặc đổi cha sang `block`,
   hoặc đặt `max-w-[calc(100vw-2rem)]` lên chính popup (đơn vị viewport không
   phụ thuộc cha). Lấy trị từ thang spacing, đừng chế `[716px]`.
2. **Dưới `md`, hai tháng xếp dọc** thay vì ngang — template đã có sẵn nếp
   `flex-col md:flex-row`, áp cùng cách cho cụm hai lưới tháng.
3. **Lật cạnh khi chạm mép phải** — popup hiện luôn mở sang phải.

### Nghiệm thu

```js
console.log(location.port, location.pathname, document.documentElement.clientWidth);
const W = document.documentElement.clientWidth;
const pops = [...document.querySelectorAll('ol-datepicker-popup')];
const kq = pops.map((p) => {
  const ngay = [...p.querySelectorAll('button')].filter((b) =>
    /^\d+$/.test((b.textContent || '').trim()),
  );
  return {
    w: Math.round(p.getBoundingClientRect().width),
    soNgay: ngay.length,
    // bấm được = tâm ô nằm trong viewport
    khongBam: ngay.filter((b) => {
      const r = b.getBoundingClientRect();
      return r.left + r.width / 2 > W || r.right < 0;
    }).length,
  };
});
console.log('số popup:', pops.length, kq); // đối chứng dương: phải = 2
// PHẢI: mọi popup có khongBam = 0
```

Đo ở **768px** — ca hỏng chỉ lộ ở đó. Ở 360px popup tự rơi về một tháng (282px,
0/42 ngày mất), nên đo 360 thôi sẽ báo "đã sửa" nhầm.

> **Vì sao ở ĐÂY công thức "tâm trong viewport" dùng được**, trong khi §4.1b
> nói nó sai với rating: đã kiểm chuỗi tổ tiên của popup — **không có vùng cuộn
> ngang nào** (`overflowX` đều `visible`). Không cuộn được thì "ngoài viewport"
> đúng bằng "không bấm tới". Rating thì ngược lại: cụm ô nằm trong
> `overflow-x-auto`, nên phải cuộn thử mới biết.
>
> Quy tắc chung: **trước khi chọn công thức, dò tổ tiên xem có vùng cuộn
> không.** Có thì phải `scrollIntoView` từng phần tử; không thì so toạ độ là đủ.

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

### Đo `/autocomplete` khi có dữ liệu (2026-09-16)

Cụm phải rộng **44px**, **2 phần tử cùng hiện**:

| thứ tự | thẻ         | icon           | bề rộng |
| ------ | ----------- | -------------- | ------- |
| 1      | `<button>`  | `close-circle` | 22px    |
| 2      | `<ol-icon>` | `chevron-down` | 16px    |

Cộng thêm spinner khi `loading` → 3 thứ chen trong cùng một cụm.
Đây là ý "nút x và nút quay xuống là 1" trong báo cáo.

### Sửa thế nào (đề xuất, cần chốt với Figma `1149:53107`)

Một ô icon duy nhất, đổi vai theo trạng thái:

| trạng thái | hiện                              |
| ---------- | --------------------------------- |
| đang tải   | spinner                           |
| có dữ liệu | nút xoá                           |
| còn lại    | `chevron-down` (xoay 180° khi mở) |

Ô đó đặt bề rộng cố định (lấy từ thang spacing) để khung không đổi khi icon
đổi vai. Lưu ý mục 12: icon nút xoá hiện là `close-circle` — **đừng** đổi sang
`close` trần, tên đó không tồn tại trong registry (mục 7).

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

### ⚠️ SỬA MỘT PHẦN — 6/20 trang. Còn **14 trang** chưa bù

Cơ chế **đã có sẵn**: input `slotContent` của `doc-playground`. Lỗi là các trang
không truyền nó.

> **Quét lần đầu của tôi SAI SỐ.** Nó báo "12 component có `ng-content`, 6 trang
> thiếu". Quét lại 2026-09-16 bằng regex đúng (`tag="…"`, lần trước dùng
> `\[?tag\]?=` nên bắt hụt): **59 component** có `<ng-content>` không select, và
> **18 trang** playground không truyền `slotContent`.

Trong 18 trang đó, phân loại bằng cách đọc **thẻ preview thật** — trang mà
preview cũng tự đóng thì mã mẫu rỗng là **đúng**, không phải lỗi:

|                                                        | số     |
| ------------------------------------------------------ | ------ |
| trang playground ĐÃ truyền `slotContent` (sau đợt sửa) | 10     |
| **trang CẦN bù** — preview có ruột, mã mẫu rỗng        | **14** |
| trang KHÔNG cần — preview vốn rỗng, mã mẫu đúng        | 4      |

**Đã bù 6:** `accordion` · `banner` · `button-group` · `carousel` ·
`chat-bubble` · `tooltip`.

**Còn thiếu 14** (đã xác minh preview có ruột):

| trang         | tag                  | ruột preview             |
| ------------- | -------------------- | ------------------------ |
| bottom-nav    | `ol-bottom-nav`      | `<ol-bottom-nav-item …>` |
| breadcrumb    | `ol-breadcrumb`      | `<ol-breadcrumb-item …>` |
| device-mockup | `ol-device-mockup`   | `<div class="p-6 …">`    |
| drawer        | `ol-drawer`          | `<ol-drawer-header …>`   |
| dropdown      | `ol-dropdown`        | `<ol-dropdown-item …>`   |
| list-group    | `ol-list-group-item` | `Toán 12 — Chương 1`     |
| modal         | `ol-modal`           | `<p class="text-sm …">`  |
| popover       | `ol-popover`         | `<ol-button trigger …>`  |
| sidebar       | `ol-sidebar`         | `<ol-sidebar-item …>`    |
| speed-dial    | `ol-speed-dial`      | `<ol-speed-dial-item …>` |
| stepper       | `ol-stepper`         | `<ol-step-item …>`       |
| table         | `ol-table`           | `<thead><tr><th …>`      |
| tabs          | `ol-tabs`            | `<ol-tab-item …>`        |
| timeline      | `ol-timeline-item`   | `Bài đã được chấm…`      |

**4 trang KHÔNG cần đụng:** `avatar` · `checkbox-radio` · `icon-shape` ·
`jumbotron` — preview của chúng cũng là thẻ tự đóng, mã mẫu đang đúng.

Đo DOM xác nhận trên 5 trang mẫu (list-group · avatar · tabs · modal ·
dropdown): **5/5 sinh thẻ tự đóng**, 4/5 có ruột trong preview.

> Đây chính là lý do guard "playground phải có `slotContent`" (plan mục D3)
> đáng làm **trước** khi bù tay 14 trang: sửa tay xong vẫn không có gì chặn
> trang thứ 21 tái phạm, và chính tôi đã đếm sót ngay lần đầu.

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

**❌ BÁC BỎ (2026-09-16)** — không phải việc phải làm. `/carousel` sinh
`[slideCount]="0"` là vì ô **"Hiện cả giá trị mặc định"** BẬT sẵn, mà đó là
hành vi anh đã YÊU CẦU và chốt ở [BUG-006 mục 4](BUG-006-playground-va-autocomplete.md)
/ BUG-007 mục 5: _"code mẫu hiện đủ giá trị mặc định"_. Có spec khoá lại
(`doc-playground.component.spec.ts` → `hienMacDinh mặc định BẬT`).

Đã thử đổi sang tắt sẵn rồi HOÀN TÁC khi spec đỏ — spec ghi đúng lý do, mã
không sai. Tắt ô đi thì mã gọn còn `<ol-carousel>` trần, cơ chế chạy đúng cả
hai chiều (đo /carousel · /badge · /buttons · /table · /datepicker).

Giá trị `0` bản thân nó **đúng** — `0` nghĩa là "tự đếm slide chiếu vào"
([carousel.component.ts:52](../../projects/olkit/src/lib/carousel/carousel.component.ts#L52))
— nhưng là mặc định nên đáng lẽ không cần in ra. Mô tả trong bảng API đã sửa
cho đúng nghĩa (trước ghi "Tổng số lượng slide", gây hiểu nhầm phải truyền tay).

### 9b. ❌ BÁC BỎ — "Carousel tràn ngang ở mọi viewport"

Ghi lần đầu: "360px tràn 2 phần tử (+505px), 768px tràn 2 (+541px)".
**Sai dương.** Đo lại 2026-09-16:

|                                                   |        |
| ------------------------------------------------- | ------ |
| phần tử vượt mép phải viewport                    | 42     |
| trong đó **bị cắt** bởi tổ tiên `overflow:hidden` | **42** |
| tràn THẬT                                         | **0**  |

Khung track đã có `overflow: hidden` (đo `getComputedStyle`), và slide 2-3 nằm
ngoài khung chính là **cơ chế của băng chuyền** — chúng phải ở đó để trượt vào.

Bài học: "vượt mép viewport" không đồng nghĩa "tràn". Xem §4.0.

---

## 10. ❌ BÁC BỎ — "/bottom-nav tràn 14 phần tử ở 768px"

Ghi lần đầu: "768px tràn 14 phần tử, vượt phải 132px". **Sai dương** cùng loại
với 9b. Đo lại bằng tiêu chí bấm được:

| viewport | mục trong nav | mục KHÔNG bấm được |
| -------- | ------------- | ------------------ |
| 360px    | mọi mục       | **0**              |
| 768px    | mọi mục       | **0**              |

Phần tử "vượt mép" đều bị xén bởi khung xem trước hẹp của `doc-example` — khung
đó mô phỏng màn hình mobile, không phải lỗi của `ol-bottom-nav`.

### Việc thật còn lại

**✅ ĐÃ CÓ SẴN (đo lại 2026-09-16)** — trang đã phủ **đủ 5 Style** của Figma
`ol-bottom-nav` #1146:27386 (`Default · Bordered · Action button · Pagination ·
Segment controls`), khai ngay ở `description` của demo 1. Báo cáo lạc hậu.

Nhưng đo kỹ thì lộ một việc THẬT khác, nặng hơn: demo 1 dựng bằng **markup thô**
— 0 lần `<ol-bottom-nav>` và **27 `<button>`** trong khoảng dòng 126–486. Người
đọc thấy 5 biến thể đẹp nhưng mã đó không dùng component của thư viện.

Đọc Figma thì 5 Style khác nhau ở NỘI DUNG nhét vào, không ở vỏ: bốn cái đầu
cùng `380×64`, `HORIZONTAL`, nền trắng; chỉ `Segment controls` khác thật
(`VERTICAL`, cao 116, kèm `ol-toggle-input`). Nên vỏ `ol-bottom-nav` hiện tại
đủ dùng cho 4/5 và `ng-content` dựng được nội dung — KHÔNG cần thêm trục
`Style` vào component.

---

## 11. `/datepicker` — không có playground

`document.querySelector('app-doc-playground')` → **null**. Đây là 1 trong 7
trang component thật còn thiếu playground (BUG-006 §3 đã liệt kê:
chart, collapse, datepicker, footer, kbd, range-slider, utilities).

---

## 12. ✅ XÁC NHẬN LÀ LỖI — `ol-checkbox` render dấu check CÓ VÒNG TRÒN

Đây đúng là báo cáo "checkbox đang dùng icon có viền". Đã truy tới tận SVG.

### Bằng chứng — SVG thật trong DOM `/checkbox-radio`

```html
<svg viewBox="0 0 24 24">
  <g fill="none" stroke="currentColor" stroke-width="1.5">
    <circle cx="12" cy="12" r="10"></circle>
    <!-- ← VÒNG TRÒN -->
    <path d="M8.5 12.5L10.5 14.5L15.5 9.5"></path>
    <!-- dấu check -->
  </g>
</svg>
```

Dò ngược path `M8.5 12.5L10.5 14.5L15.5 9.5` trong `collections/`: nó thuộc
hằng **`OLKIT_CHECK_CIRCLE`** (`olkit/essentional-ui.icons.ts`).

Đo 6 ô đầu trang: **6/6 ô đã chọn** đều có `circle = 1` trong SVG.

### So với Figma node `1149:54710` (`Checkbox input, Checked=True`)

Tải SVG thật Figma trỏ tới:

```html
<svg viewBox="0 0 16 16">
  <path fill-rule="evenodd" d="M13.1451 4.53577C13.4015 4.80002 …" fill="white" />
</svg>
```

**Một path duy nhất, tô đặc trắng, KHÔNG có `<circle>`.**

|                     | Figma       | code đang render  |
| ------------------- | ----------- | ----------------- |
| vòng tròn bao quanh | **không**   | **có** (`r=10`)   |
| số path             | 1           | 1 path + 1 circle |
| kiểu vẽ             | `fill` đặc  | `stroke` nét 1.5  |
| viewBox             | `0 0 16 16` | `0 0 24 24`       |

Phần **ô vuông** thì đúng: 16px, radius 4px, nền `#2b4182`, viền `#2b4182` —
khớp `rounded-xs` và `bg-brand` của Figma.

### Nguyên nhân: `check` là tên KHÔNG tồn tại, bị giải nhầm

Template gọi `<ol-icon name="check" />`
([checkbox.component.html:38](../../projects/olkit/src/lib/forms/checkbox/checkbox.component.html#L38)),
nhưng tra 4 registry (13.064 khoá):

| bộ     | có khoá `check` trần?                                        |
| ------ | ------------------------------------------------------------ |
| olkit  | **KHÔNG** (chỉ `check-circle`, `check-read`, `check-square`) |
| solar  | **KHÔNG**                                                    |
| mynaui | KHÔNG — có `mynaui:check` (kèm tiền tố)                      |
| lucide | KHÔNG — có `lucide:check` (kèm tiền tố)                      |

`aliasMap` cũng **không** có `check`.

Icon vẫn hiện vì `getIconFromAllCollections` duyệt lần lượt olkit → solar →
mynaui → lucide ([icon.service.ts:126](../../projects/olkit/src/lib/icon/icon.service.ts#L126)),
và bộ **olkit đứng đầu** khớp một khoá gần đúng → trả về `check-circle`.

> Cùng một lớp lỗi với mục 7 (`close`): **tên icon trần nghe hợp lý nhưng
> không tồn tại**. Khác nhau ở hậu quả — `close` không khớp gì nên hiện đúng
> `close-circle` được gọi tường minh; `check` khớp nhầm nên **render sai hình
> mà không báo lỗi**. `check:icons` không bắt vì icon _có_ render.

### Sửa thế nào

1. **Đổi tên gọi cho đúng.** Hai lựa chọn, đều cần kiểm registry trước:
   - `name="lucide:check"` hoặc `name="mynaui:check"` — dấu check trần, có sẵn.
   - hoặc thêm hằng `OLKIT_CHECK` mới vẽ theo đúng path Figma ở trên
     (`fill` đặc, viewBox 16) rồi khai khoá `check` trong `olkit.registry.ts`.

   Hướng 2 sát Figma hơn (nét đặc, không phải nét mảnh 1.5).

2. **Kiểm `minus`** cùng cách — trạng thái nửa chọn có thể dính lỗi tương tự.
   Đo cho thấy `minus` cũng ra SVG có `circle = 1`.

3. **Chặn tái phát.** Lỗi gốc là tên trần khớp nhầm khoá khác bộ. Đáng thêm một
   guard: mọi `<ol-icon name="X">` trong lib phải có khoá **chính xác** `X`
   trong ít nhất một registry; khớp nhờ duyệt vòng là cảnh báo.

### 12b. Quét rộng — 13/32 tên icon trong lib không có khoá chính xác

Quét mọi `<ol-icon name="…">` tĩnh trong `projects/olkit/src/lib`, đối chiếu
khoá thật của 4 registry **và** `aliasMap`:

|                                   | số     |
| --------------------------------- | ------ |
| tên icon tĩnh dùng trong lib      | **32** |
| có khoá chính xác (hoặc alias)    | 19     |
| **không có — dựa vào duyệt vòng** | **13** |

Mười ba tên đó: `calendar` · `check` · `download` · `link` · `list` ·
`magnifer` · `menu` · `minus` · `photo` · `plus` · `search` · `star` · `user`.

**Cả 13 đều render** (đo `/icons`: 228 icon, những tên này đều có SVG) — nên
`check:icons` không bắt. Nhưng chúng phụ thuộc vào **thứ tự duyệt registry**
olkit → solar → mynaui → lucide. Đổi thứ tự, thêm khoá mới vào bộ đứng trước,
hay lazy-load bộ khác trước là **hình icon đổi mà không ai biết**.

Đó chính xác là cách `check` hỏng: bộ `olkit` đứng đầu, không có `check` trần
nhưng có `check-circle`, và vòng duyệt trả về cái gần đúng.

**Chưa xác minh từng cái.** Chỉ `check` được đối chiếu Figma và kết luận sai
hình. Mười hai tên còn lại cần soi từng cái: `magnifer` ra SVG có `circle` là
**đúng** (kính lúp vốn tròn), nên đừng lấy "có circle" làm tiêu chí máy móc.

Việc cần làm, theo thứ tự:

1. Sửa `check` (và kiểm `minus`) — đã có bằng chứng.
2. Viết guard "tên icon phải khớp khoá chính xác", chạy để lấy danh sách đầy đủ.
3. Với từng tên còn lại: so hình với Figma, rồi hoặc đổi sang tên có tiền tố
   bộ (`lucide:check`), hoặc thêm alias tường minh vào `aliasMap`.

Cách 2 (alias tường minh) đáng cân nhắc cho cả 13: nó biến "may mà khớp" thành
"khai báo rõ", không phải đổi 13 chỗ gọi.

### Nghiệm thu

```js
console.log(location.port, location.pathname);
// bật vài ô trước
document.querySelectorAll('ol-checkbox input[type=checkbox]').forEach((c, i) => {
  if (i < 5 && !c.checked) c.click();
});
setTimeout(() => {
  const ico = [...document.querySelectorAll('ol-checkbox ol-icon')];
  const coVong = ico.filter((i) => i.querySelector('svg circle'));
  console.log('số icon trong checkbox:', ico.length, '| có vòng tròn:', coVong.length);
  // đối chứng dương: ico.length phải > 0 (0 nghĩa là chưa bật ô nào, không phải "đã sửa")
  // PHẢI: coVong.length = 0
}, 600);
```

---

## 13. `/dropdown` — mã mẫu thiếu phần nội dung

`/dropdown` có 690 thẻ `ol-*`, trong đó **105 `ol-dropdown-item`** chưa render
(dropdown đóng — bình thường). Việc cần làm theo báo cáo là **mã mẫu hiển thị
thiếu phần trong dropdown** — cùng loại lỗi với mục 9: playground không chiếu
nội dung `ng-content` vào code sinh ra. Sửa một lần cho cả hai.

---

## 14. `ol-floating-label` — nhãn NỔI đè lên icon tiền tố

> Báo cáo gốc: "khi có icon thì chữ bị sát ra ngoài lề". **Tái hiện được**
> 2026-09-16, và mô tả trên chính trang docs xác nhận đây là lỗi chứ không
> phải thiết kế: _"Khi ở trạng thái nghỉ, nhãn tự động dạt sang phải sau icon
> và nổi lên vị trí viền trên khi focus."_

### Đo `/floating-label` — 27 ô, 3 ô có icon tiền tố

| ô   | class nhãn   | nhãn lệch | icon kết thúc ở | nhãn đè icon? |
| --- | ------------ | --------- | --------------- | ------------- |
| 10  | `inset-s-5`  | 20px      | 34px            | **CÓ**        |
| 11  | `inset-s-11` | 44px      | 34px            | không         |
| 12  | `inset-s-5`  | 20px      | 34px            | **CÓ**        |

**2/3 ô hỏng.** Input đúng (`ps-11`, `padding-left: 44px`) ở cả ba — chỉ nhãn sai.

### Nguyên nhân

[floating-label.component.html:55-60](../../projects/olkit/src/lib/forms/floating-label/floating-label.component.html#L55):

```html
[class.inset-s-5]="size() === 'base' && (isFloated() || !hasPrefix())" ← 20px
[class.inset-s-11]="!isFloated() && hasPrefix() && size() === 'base'" ← 44px
```

Điều kiện nhánh 20px là `isFloated() || !hasPrefix()`. Khi nhãn **đang nổi**,
`isFloated()` đúng nên nó thắng **bất kể có icon hay không** → nhãn về 20px,
chồng lên icon đang nằm ở 12–34px.

Ô 11 không lộ lỗi chỉ vì lúc đo nó chưa nổi. Đo ô 10 qua cả ba trạng thái
(rỗng / focus / blur) đều `noi: true`, `inset-s-5`, đè icon — ô có sẵn giá trị
thì **nổi vĩnh viễn**, nên lỗi luôn nhìn thấy.

### Sửa thế nào

Khi nổi, nhãn dịch lên viền trên và thu nhỏ (`scale-75`) — lúc đó nó **không
còn nằm cùng hàng với icon**, nên câu hỏi là Figma muốn nhãn nổi căn theo mép
khung hay theo icon.

Đọc Figma `ol-floating-label` (`1149:50453`) trục `Prefix icon` để chốt, rồi:

- **nếu căn theo mép khung** (nhãn nổi lên viền trên, thoát khỏi icon): giữ
  20px nhưng phải kiểm nhãn nổi **cao hơn** icon, không chồng theo trục dọc —
  đo hiện tại cho thấy chúng vẫn chồng.
- **nếu căn sau icon**: bỏ `isFloated()` khỏi điều kiện nhánh 20px, thành
  `!hasPrefix()`; và nhánh 44px bỏ `!isFloated()`.

Cách sau đúng với mô tả trên trang docs hơn.

### Phạm vi — cả BA biến thể cùng bệnh, đã kiểm

Không chỉ biến thể đầu. Quét cả file:

| biến thể | dòng nhãn | điều kiện nhánh "sát mép"       |
| -------- | --------- | ------------------------------- |
| outlined | 55-57     | `isFloated() \|\| !hasPrefix()` |
| filled   | 149-151   | `isFloated() \|\| !hasPrefix()` |
| standard | 232       | `!hasPrefix() \|\| isFloated()` |

Cùng một sai lầm viết ba lần. Mỗi biến thể lại có 3 bậc cỡ (`sm` / `base` /
`lg,xl`) trừ `standard` chỉ có một → **7 cặp nhánh** phải sửa.

Sửa xong nhớ đo **cả ba biến thể**, không chỉ cái đầu trang.

### Nghiệm thu

```js
console.log(location.port, location.pathname);
const ds = [...document.querySelectorAll('ol-floating-label')]
  .map((f) => {
    const inp = f.querySelector('input'),
      lbl = f.querySelector('label'),
      ico = f.querySelector('ol-icon');
    if (!inp || !lbl || !ico) return null;
    const lr = lbl.getBoundingClientRect(),
      ir = ico.getBoundingClientRect();
    // đè = chồng nhau trên CẢ hai trục
    return lr.left < ir.right && lr.right > ir.left && lr.top < ir.bottom && lr.bottom > ir.top;
  })
  .filter((x) => x !== null);
console.log('ô có icon:', ds.length, '| nhãn đè icon:', ds.filter(Boolean).length);
// đối chứng dương: ds.length phải = 3 (0 nghĩa là selector hỏng)
// PHẢI: số đè = 0
```

---

## 14b. Các mục còn lại — cần bạn chốt yêu cầu

Đã đo, **không tìm thấy lỗi kỹ thuật**; phần còn lại là yêu cầu sản phẩm nên
cần bạn nói rõ mong muốn:

| trang           | báo cáo                               | đã đo được gì                                                                  |
| --------------- | ------------------------------------- | ------------------------------------------------------------------------------ |
| `/table`        | cải tiến lib table, hiển thị rõ code  | **đã đo — xem 14e**: Figma có 4 component, lib export 1                        |
| `/card`         | thêm dữ liệu mẫu cho đẹp              | việc docs, không phải lib                                                      |
| `/tree`         | cải tiến chức năng, trạng thái active | **đã đo — xem 14d**: 5 trạng thái ĐỦ, nhưng thiếu bàn phím và ARIA             |
| `/list-group`   | thiếu icon                            | **đã đo — xem 14c**, lỗ hổng lớn hơn "thiếu icon"                              |
| `/button-group` | playground hiển thị thiếu             | radius **đã kiểm là ĐÚNG** (mục 0.1); mã mẫu **đã sửa** (mục 9). Còn thiếu gì? |
| `/modal`        | nút đóng đừng để viền                 | cùng mục 7 — icon `close` trần không tồn tại, phải thêm SVG mới                |
| `/accordion`    | (không nêu lỗi cụ thể)                | đo sạch: 0 lỗi bo góc, 0 tràn                                                  |
| `/bottom-nav`   | thêm trường hợp có menu               | trang chưa có ca đó — việc docs                                                |

---

## 14g. Rà rộng 2026-09-16 — bốn hướng kiểm, ba hướng SẠCH

Ghi lại cả hướng không tìm thấy gì, để lượt sau khỏi quét lại.

| hướng kiểm                                          | kết quả                                                         |
| --------------------------------------------------- | --------------------------------------------------------------- |
| **19 guard hiện có**                                | **19/19 ĐẠT**                                                   |
| Component không vào gói publish                     | **0/106** — build thật rồi dò `.d.ts`: 106/106 class đều có mặt |
| Luật D (binding vị trí thiếu trục) áp cho `src/app` | **0 vi phạm** trên 71 template                                  |
| Khai `input()` thiếu `readonly`                     | **47 chỗ / 7 file** — xem 14f                                   |

### Hai sai dương của chính tôi trong lượt này

Ghi ra vì chúng tốn thời gian và dễ lặp:

1. **"21 component không re-export"** — sai. Script chỉ theo **một tầng**
   barrel, trong khi `public-api.ts` export `./lib/alert` (index.ts) và
   `./lib/shared` → `overlay/index.ts` → `backdrop.component` (**hai tầng**).
   Kiểm đúng: `ng build olkit` rồi dò tên class trong `.d.ts` của gói —
   **106/106 có mặt**, không lỗ hổng nào.
2. **"ol-skeleton/ol-spinner 0 input"** — sai. Chúng khai `type = input(...)`
   **không có `readonly`**, nên regex `readonly\s+\w+\s*=\s*input` bỏ sót. Cái
   sai này lại dẫn tới phát hiện thật ở 14f.

Bài học chung: **đừng kết luận "thiếu" từ một regex duy nhất.** Kiểm lại bằng
sản phẩm build hoặc bằng một phép đo khác chiều trước khi ghi vào tài liệu.

### Component còn ít input — đã rà, phần lớn hợp lý

Quét component dùng trong docs mà có dưới 4 input: **27 cái**. Đa số đúng là
component đơn giản (`ol-kbd`, `ol-separator`, `ol-carousel-slide`). Hai cái
đáng chú ý đã có mục riêng:

- `ol-list-group-item` (3 input) → **14c**
- `ol-table` (4 input trang trí) → **14e**

Các cái còn lại chưa đối chiếu Figma từng cái — nếu cần rà tiếp thì bắt đầu từ
`ol-timeline` (0 input), `ol-collapse` (1), `ol-footer` (1).

---

## 14f. 43 khai `input()` thiếu `readonly` — ✅ ĐÃ SỬA (2026-09-17)

> **Đính chính con số.** Mục này ban đầu ghi **47**. Đếm lại trên mã chạy ra
> **43** — chênh 4 vì lượt đếm cũ quét cả `.spec.ts`, nơi component thử nghiệm
> cũng khai `input()` nhưng không thuộc API xuất xưởng. Guard mới bỏ `.spec.ts`.
>
> Đã thêm `readonly` cho cả 43 (7 file: `skeleton` 6 · `speed-dial` 7+17 ·
> `spinner` 4 · `toast` 1 · `tooltip` 3+5) và dựng `scripts/check-readonly-api.js`
> (`npm run check:readonly`, guard thứ **27**). Guard có **đối chứng dương bắt
> buộc**: không thấy >100 khai đã đúng thì tự `exit 2` — "0 lỗi" chỉ có nghĩa khi
> regex còn khớp được thứ gì đó. Đối chứng âm: tiêm lại 1 lỗi vào `spinner` →
> guard đỏ đúng dòng 99; phục hồi → xanh.

## (bản ghi gốc) 47 khai `input()` thiếu `readonly`

Quét toàn `projects/olkit/src/lib` ngày 2026-09-16:

|                                              | số                       |
| -------------------------------------------- | ------------------------ |
| tổng khai `input()` / `model()` / `output()` | **771**                  |
| có `readonly`                                | 724                      |
| **thiếu `readonly`**                         | **47** — trên **7 file** |

| file                                      | số khai thiếu |
| ----------------------------------------- | ------------- |
| `speed-dial/speed-dial.component.ts`      | 17            |
| `speed-dial/speed-dial-item.component.ts` | 8             |
| `skeleton/skeleton.component.ts`          | 6             |
| `tooltip/tooltip.directive.ts`            | 6             |
| `spinner/spinner.component.ts`            | 4             |
| `tooltip/tooltip.component.ts`            | 4             |
| `toast/toast.component.ts`                | 2             |

### Mức độ: THẤP — đã kiểm hệ quả thật

Dò xem có chỗ nào `this.<tên> = …` (gán đè signal) không:

```
quét 47 khai trên 7 file → số bị GÁN ĐÈ: 0
```

Không chỗ nào lợi dụng việc thiếu `readonly` để gán lại. Nên đây **thuần nếp
viết**, không phải lỗi chạy: build xanh, hành vi đúng.

### Vì sao vẫn nên sửa

1. `CLAUDE.md` chốt component phải **signal-based**; `readonly` là phần của nếp
   đó, và 724/771 chỗ còn lại đã theo — 47 chỗ này là ngoại lệ duy nhất.
2. Thiếu `readonly` thì TypeScript **không chặn** gán đè. Gán đè một signal
   input là lỗi im lặng: mất liên kết với cha, build vẫn xanh.
3. Bảy file này trùng khớp đáng kể với nhóm component cũ chưa qua đợt chuẩn hoá
   nào (`speed-dial`, `skeleton`, `spinner`, `tooltip`, `toast`) — dấu hiệu
   chúng chưa được rà cùng các component khác.

### Sửa thế nào

Thêm `readonly` cho 47 khai. Không đổi hành vi, không cần test mới — nhưng
**đáng thêm guard**: một luật quét `^\s*\w+\s*=\s*(input|model|output)` không
kèm `readonly`. Guard này rẻ và chặn vĩnh viễn.

Đối chứng dương cho guard: in **tổng số khai quét được** (phải ~771). Ra 0
nghĩa là regex hỏng, không phải "mã sạch".

---

## 14c. `ol-list-group-item` — thiếu HẲN trục `Type` của Figma (11 giá trị)

> Báo cáo gốc chỉ nói "thiếu icon". Đo ra thì lỗ hổng lớn hơn nhiều: component
> không có **bất kỳ** input nội dung nào.

### Đối chiếu Figma `1149:70209` (`ol-list-group-item`)

Figma: **11 Type × 3 State = 33 biến thể**.

| Type trong Figma                                                                                                                                                     | code có? |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| Default · With number · with badge · With icons · With right icon · Card · Image & number · Image & buttons · Image & checkbox · Transaction · Avatar & text + badge | **0/11** |

Thuộc tính Figma khai: `Text` · `Helper text` · `Number` · `Show helper text` ·
`Show avatar` · `Show number` · `Show left icon` · `Show right icon` ·
`Left icon` · `Right icon` · `Brand icon` · `Show brand icon`.

Code có đúng **3 input**
([list-group-item.component.ts:22-24](../../projects/olkit/src/lib/list-group/list-group-item.component.ts#L22)):

```ts
readonly active   = input<boolean>(false);   // ~ State=Hover/Active
readonly disabled = input<boolean>(false);   // ~ State=Disabled
readonly href     = input<string | null>(null);  // không có trong Figma
```

Tức là trục **State** có (2/3), trục **Type** thiếu hoàn toàn, và **không một
thuộc tính nội dung nào** (`icon`, `badge`, `number`, `helperText`, `avatar`)
được khai.

### Vì sao trang docs vẫn có icon

Đo `/list-group`: 25 mục, **21 có icon**. Nhưng icon đó do **trang docs tự
chiếu vào** qua `ng-content`, không phải component cung cấp. Người dùng lib
phải tự dựng lại toàn bộ bố cục icon/badge/số cho mỗi dự án — đúng thứ một
design system phải làm sẵn.

Đây là lý do "thiếu icon" nhìn từ ngoài: **không có `[icon]` để truyền**.

### Ngược lại, `ol-list-group` (vỏ) thì ĐỦ

`ListGroupType = 'divider' | 'default' | 'card' | 'cta'` khớp đúng 4 Type của
Figma `1149:70444`. Chỉ có `item` là thiếu.

### Sửa thế nào

Không bê nguyên 11 Type thành 11 nhánh template — Figma ghi rõ chúng là **tổ
hợp** của vài mảnh. Đề xuất khai theo **thuộc tính**, để 11 Type sinh ra từ
tổ hợp:

| input đề xuất            | phủ Type nào                       |
| ------------------------ | ---------------------------------- |
| `leftIcon` / `rightIcon` | With icons · With right icon       |
| `number`                 | With number · Image & number       |
| `badge`                  | with badge · Avatar & text + badge |
| `avatar`                 | Image & * · Avatar & text          |
| `helperText`             | Card · Transaction                 |

Chốt danh sách với Figma trước khi code — và lưu ý note của Figma: _"mọi dòng
trong cùng một danh sách phải cùng Type, trộn kiểu làm danh sách rối"_, nên có
thể `type` nên đặt ở **vỏ** `ol-list-group` rồi truyền xuống, giống cách
`hasDivider` đang đọc ngược từ cha.

### Việc kèm theo

- Trang docs đang dựng icon bằng tay — sau khi có `[leftIcon]` thì **đổi sang
  dùng input**, nếu không tài liệu vẫn dạy người ta cách làm thủ công.
- Bảng API của trang phải liệt kê đủ input mới (`check:bang-api` sẽ bắt).

---

## 14d. `ol-tree` — trạng thái ĐỦ, nhưng không điều hướng được bằng bàn phím

> Báo cáo gốc: "trạng thái active không active cũng phải đầy đủ". Đo ra thì
> **trạng thái đã đủ**; cái thiếu là thứ khác — và Figma gọi nó là **bắt buộc**.

### Trạng thái: khớp Figma `5007:22419`

Figma khai 5 State. Code có cả 5:

| State (Figma) | code                                                |
| ------------- | --------------------------------------------------- |
| Default       | `text-heading`                                      |
| Hover         | `hover:bg-brand-softer`                             |
| Selected      | `bg-brand-softer` + `text-fg-brand` + `font-medium` |
| Focus         | `focus-visible:ring-2 ring-brand-subtle`            |
| Disabled      | `opacity-50 cursor-not-allowed`                     |

Hai kiểu `Toggle Icon` (Chevron / Plus Minus) cũng có: `toggleIcon` input.
Ba `Type` (Folder Expanded / Collapsed / File) suy từ `children` + `expanded`.

**Một lệch nhỏ:** Figma ghi Focus là _"viền navy 2px, `border-focus`"_, code
dùng `ring-2 ring-brand-subtle`. Ring vẽ ngoài hộp, border vẽ trong — khác về
hình. Cần chốt: đổi code theo Figma, hay Figma chấp nhận ring.

### Lỗ hổng thật: 0 xử lý bàn phím, 0 ARIA

```
grep -rn "keydown|ArrowDown|ArrowRight" projects/olkit/src/lib/tree/  → 0 kết quả
grep -n  "role=|aria-"              tree*.html                       → 0 kết quả
```

Mỗi node có `tabindex="0"`
([tree-node.component.html:3](../../projects/olkit/src/lib/tree/tree-node.component.html#L3)),
nghĩa là **mọi node đều vào chuỗi Tab**. Cây 200 node thì người dùng bàn phím
phải Tab 200 lần mới qua được — ngược hẳn chuẩn treeview (một điểm dừng Tab,
điều hướng bằng phím mũi tên).

Figma nói thẳng: _"Focus dùng viền 2px border-focus, **bắt buộc** cho điều
hướng bằng bàn phím."_ Trạng thái Focus đã vẽ, nhưng **không có gì để điều
hướng tới nó**.

### Sửa thế nào — theo chuẩn WAI-ARIA Tree View

1. **ARIA**: vỏ `role="tree"`, mỗi node `role="treeitem"` +
   `aria-expanded` (chỉ node có con) + `aria-selected` + `aria-level`;
   nhóm con `role="group"`.
2. **Roving tabindex**: đúng **một** node mang `tabindex="0"` (node đang
   focus), mọi node còn lại `tabindex="-1"`. Đây là phần sửa quan trọng nhất.
3. **Phím**:

   | phím          | việc                                  |
   | ------------- | ------------------------------------- |
   | ↓ / ↑         | node hiện/trước theo thứ tự nhìn thấy |
   | →             | node đóng: mở; node mở: xuống con đầu |
   | ←             | node mở: đóng; node đóng: lên cha     |
   | Home / End    | node đầu / cuối                       |
   | Enter / Space | chọn (hoặc tick khi `checkable`)      |
   | chữ cái       | nhảy tới node kế bắt đầu bằng chữ đó  |

4. Đổi Focus sang `border-focus` 2px nếu chốt theo Figma.

### Nghiệm thu

```js
console.log(location.port, location.pathname);
const nodes = [...document.querySelectorAll('ol-tree-node [tabindex]')];
const t0 = nodes.filter((n) => n.getAttribute('tabindex') === '0');
console.log(
  'node:',
  nodes.length, // đối chứng dương: phải > 5
  '| tabindex=0:',
  t0.length, // PHẢI = 1 (roving), nay = nodes.length
  '| role=tree:',
  document.querySelectorAll('[role=tree]').length, // PHẢI ≥ 1
  '| role=treeitem:',
  document.querySelectorAll('[role=treeitem]').length, // PHẢI = nodes.length
);
```

Test Vitest kèm theo: bắn `keydown` ArrowDown/ArrowRight và khẳng định node
focus đổi đúng — không chỉ kiểm class.

---

## 14e. `ol-table` — Figma có 4 component, lib export 1

> Báo cáo gốc: "cải tiến lib table rồi dùng code vào hiển thị trang này".
> Figma nói rõ phải cải tiến cái gì.

### Figma `3284:22719` khai 4 thứ

| Figma              | biến thể                                                                 | code                   |
| ------------------ | ------------------------------------------------------------------------ | ---------------------- |
| `ol-table`         | 3 (Striped columns · Striped rows · With caption)                        | ✅ có, khớp 3 input    |
| `ol-table-row`     | **5 trạng thái** (Mặc định · Sọc · Di chuột · **Đã chọn** · **Vô hiệu**) | ❌ **không có**        |
| `ol-table-empty`   | 1                                                                        | ⚠️ dùng tạm `ol-empty` |
| `ol-table-loading` | 1                                                                        | ❌ **không có**        |

`public-api.ts` chỉ export **một** dòng cho bảng
([public-api.ts:137](../../projects/olkit/src/public-api.ts#L137)).

### Câu quan trọng nhất trong Figma

Khung "Mẫu dùng sẵn" (`5255:1002`) ghi:

> _"Bốn trạng thái một bảng phải có: có dữ liệu · đang tải · rỗng · có dòng
> được chọn. **Thiếu trạng thái rỗng và đang tải là lỗi thường gặp nhất khi
> dựng màn.**"_

Lib hiện thiếu đúng hai cái đó (loading hẳn, empty chỉ có thứ thay thế chung).

### API hiện tại chỉ có trang trí

[table.component.ts](../../projects/olkit/src/lib/table/table.component.ts) —
**4 input**, đều là hình thức:

```ts
striped · stripedColumns · hoverable · caption
```

Không có `data`, `columns`, `sortBy`, `selectable`, `loading`, `emptyText`.
Người dùng lib phải tự viết `<tr>`/`<td>` — nên trang docs mới phải dựng bảng
bằng tay, đúng như báo cáo nhận xét.

### Sửa thế nào — ba mảnh rời, không phải data-grid

Phạm vi đã chốt là "khung + tự đặt `<tr>`" (xem mục chốt ngay dưới), nên đây
là **ba mảnh ghép độc lập**, người dùng tự lắp vào bảng của mình:

1. **Trạng thái hàng** — 5 trạng thái Figma nhấn mạnh (_"dựng theo HÀNG nên
   gắn được trạng thái"_): Mặc định · Sọc · Di chuột · **Đã chọn** · **Vô hiệu**.
   Làm trước vì `/table` cần ngay để hiện "dòng đã chọn".
   **Đọc kỹ hai bẫy kỹ thuật ở mục dưới trước khi chọn component hay directive.**
2. **`ol-table-loading`** — skeleton giữ **đúng số cột và chiều cao dòng** của
   bảng thật (Figma: _"để không giật bố cục khi dữ liệu về"_). Có `ol-skeleton`
   sẵn để dựng. Nhận `columns` (số cột) + `rows` (số dòng giả) là đủ.
3. ~~**`ol-table-empty`**~~ — ✅ **ĐÃ XONG** (commit `3472f98`). `ol-empty` nay
   có `<ng-content select="[actions]" />`, đúng yêu cầu Figma _"luôn kèm một
   hành động để người dùng thoát khỏi trạng thái rỗng"_, và `/table` đã dùng
   component thật. Còn **hai** mảnh (1) và (2).

Việc (4) cũ — thanh công cụ + phân trang tự động — **bỏ**, vì đó là đặc trưng
data-grid. Người dùng tự đặt `ol-pagination` dưới bảng nếu cần.

### ✅ ĐÃ CHỐT (người dùng, 2026-09-16): giữ kiểu **khung + tự đặt `<tr>`**

**KHÔNG** làm data-grid. `ol-table` tiếp tục là vỏ bọc `<table>` với
`<ng-content />`, người dùng tự viết `<thead>`/`<tbody>`/`<tr>`/`<td>`.

Quyết định này **thu hẹp phạm vi rất nhiều**: bỏ hết `data`, `columns`,
`sortBy`, `selectable`, phân trang tự động. Bốn việc ở trên rút còn ba, và
chúng chỉ là **mảnh ghép rời** người dùng tự lắp.

### Ràng buộc kỹ thuật phải biết TRƯỚC khi code `ol-table-row`

Đo trên trình duyệt thật (2026-09-16) — thẻ tuỳ biến bên trong `<tbody>` có hai
cái bẫy:

**Bẫy 1 — parser HTML đá thẻ lạ ra khỏi bảng.**

```js
div.innerHTML = '<table><tbody><ol-table-row><td>A</td></ol-table-row></tbody></table>';
// tbody.innerHTML  →  "<tr><td>A</td></tr>"     ← ol-table-row BIẾN MẤT
// ol-table-row     →  bị đẩy lên làm con của <div>
```

Đây là luật "foster parenting" của HTML: chỉ `<tr>` được nằm trong `<tbody>`.

**Angular KHÔNG dính bẫy này** — nó dựng DOM bằng `createElement` +
`appendChild`, không qua parser. Đo lại theo cách Angular:
`ol-table-row.parentElement` vẫn là `tbody`. ✅

Nhưng ai copy mã mẫu vào một file `.html` tĩnh, hay dùng `innerHTML`, sẽ thấy
hàng biến mất. **Mã mẫu trong docs phải ghi rõ điều này.**

**Bẫy 2 — thẻ tuỳ biến mặc định `display: inline`, phá bố cục bảng.**

Đo bảng rộng 300px, 3 ô:

| `display` của host  | bề rộng 3 ô       | cao hàng | dùng được?                                                    |
| ------------------- | ----------------- | -------- | ------------------------------------------------------------- |
| mặc định (`inline`) | 12 · 11 · 13      | 20       | ❌ ô co sập                                                   |
| **`table-row`**     | **99 · 95 · 105** | **25**   | ✅                                                            |
| `contents`          | 99 · 95 · 105     | **0**    | ⚠️ ô đúng nhưng host cao 0 — không gắn được nền/viền cho hàng |

→ `ol-table-row` **bắt buộc** khai `host: { class: 'table-row' }` (hoặc
`display: table-row` trong styles). Chọn `table-row` chứ không `contents`, vì
5 trạng thái của Figma (Sọc · Di chuột · Đã chọn · Vô hiệu) đều cần tô nền lên
chính hàng — `contents` không có hộp để tô.

Ràng buộc này phải có **spec khoá lại**, vì nó vô hình: build xanh, chỉ đo DOM
mới thấy ô co sập.

### Phương án thay thế nếu không muốn dính hai bẫy trên

Thay vì component `<ol-table-row>`, dùng **directive trên `<tr>` thật**:

```html
<tr olTableRow [selected]="true">
  …
</tr>
```

Giữ nguyên `<tr>` nên không có bẫy nào, và vẫn gắn được 5 trạng thái. Đổi lại
người dùng phải nhớ thêm thuộc tính thay vì đổi tên thẻ.

Repo đã có tiền lệ directive (`olTooltip`). **Đề xuất chọn hướng này** — nhất
quán với quyết định "khung + tự đặt `<tr>`" mà bạn vừa chốt: nếu người dùng đã
tự viết `<tr>`, thì gắn directive lên chính nó tự nhiên hơn là thay bằng thẻ khác.

### Việc kèm theo

Sau khi có component, trang `/table` **dựng lại bằng chúng** và mã mẫu phải
hiển thị đủ — đúng ý "hiển thị rõ code ra" trong báo cáo.

---

## 15. Thứ tự đề xuất — bản cập nhật 2026-09-16

Sắp theo **mức hỏng đo được**, không theo thứ tự báo cáo.

### Đợt A — lỗi người dùng gặp ngay, đã đủ bằng chứng

| #   | mục                                      | mức hỏng                                | công                               |
| --- | ---------------------------------------- | --------------------------------------- | ---------------------------------- |
| 1   | **12** — checkbox dấu check có vòng tròn | sai hình trên **mọi** checkbox toàn app | nhỏ (đổi tên icon hoặc thêm 1 SVG) |
| 2   | **14** — floating-label nhãn đè icon     | 2/3 ô có icon; 3 biến thể × 7 cặp nhánh | nhỏ (sửa điều kiện)                |
| 3   | **5** — datepicker popup 2 tháng         | **54/84 ngày không bấm được** ở 768px   | vừa                                |
| 4   | **4** — rating thang 0-10                | **5/11 ô không bấm được** ở 360px       | nhỏ                                |

Trước (3) và (4) nên có guard responsive — xem plan mục D1, và **đọc §4.0**
để không dùng lại tiêu chí đo sai.

### Đợt B — guard, để lỗi cùng loại không quay lại

| #   | guard                                                     | vì sao                                                                              |
| --- | --------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 5   | tên icon khớp khoá chính xác                              | **13/32** tên đang dựa vào duyệt vòng registry (§12b); một trong số đó đã hỏng thật |
| 6   | responsive theo tiêu chí "bấm được"                       | 2 lỗi tràn thật không guard nào bắt                                                 |
| 7   | playground có `slotContent` khi component có `ng-content` | 6 trang vừa sửa tay, chưa có gì chặn trang mới                                      |

### Đợt C — thiếu tính năng so với Figma, cần bạn chốt phạm vi

| #   | mục                                      | khoảng cách đo được                                                                                       |
| --- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 8   | **14c** — `ol-list-group-item`           | Figma **11 Type × 3 State**; code **3 input**, 0 thuộc tính nội dung                                      |
| 9   | **14e** — `ol-table`                     | Figma **4 component**; lib export **1**. Thiếu `table-row` (5 trạng thái), `table-loading`, `table-empty` |
| 10  | **14d** — `ol-tree`                      | trạng thái ĐỦ, nhưng **0 xử lý phím, 0 ARIA**, mọi node `tabindex=0`                                      |
| 11  | **8** — autocomplete gộp nút x + chevron | 2 nút cùng hiện trong cụm 44px                                                                            |
| 12  | **11** — datepicker thiếu playground     | 1 trong 7 trang component thiếu                                                                           |

### Đã đóng, đừng làm lại

| mục                        | kết luận                                                    |
| -------------------------- | ----------------------------------------------------------- |
| 0.1 rounded xl             | **không phải lỗi** — khớp Figma `1149:31708` 100%           |
| 0.2 dropdown không padding | **không phải lỗi** — 6px khung, 8×12px mỗi option           |
| 3 rating sao không bấm     | **bác bỏ** — Figma chỉ `Radio input` mới chọn được          |
| 7 icon đóng `close` trần   | **không làm được** — tên đó không tồn tại trong 13.064 khoá |
| 9b carousel tràn           | **sai dương** — 42/42 bị `overflow:hidden` cắt              |
| 10 bottom-nav tràn         | **sai dương** — 0 mục không bấm được                        |
| 1, 2, 6, 9, 13             | **đã sửa** — xem bảng đầu tài liệu                          |

Mỗi mục kèm test Vitest + phép đo DOM, chạy thật, báo số runner **thực sự tìm
thấy**.
