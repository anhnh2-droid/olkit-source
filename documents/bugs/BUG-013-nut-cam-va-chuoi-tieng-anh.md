# BUG-013 — 43 điều khiển câm · 1 class chết · 5 chuỗi tiếng Anh

Trạng thái: **ĐÃ SỬA HẾT** (2026-09-21) — cả 4 mục, gồm 3b sau khi kiểm tay.

> **Cập nhật 2026-09-18** — mục 3 `bg-neutral-inverse` đã sửa: đo lại thấy
> token đó KHÔNG tồn tại trong `theme.css` nên Tailwind không sinh CSS, chữ
> trắng nằm trên nền trong suốt. Đổi cả 2 chỗ sang `bg-dark` (44 lượt trong
> lib dùng class này, và chính `ol-tooltip` theme dark dùng nó).
> Guard `check:class-vo-hieu` đã mở rộng để bắt lớp lỗi này — bản đầu chỉ soi
> class CÓ ký hiệu opacity nên bỏ lọt.
> Ngày ghi: 2026-09-16 · Đo ở cổng **4311** (server đang chạy ở cổng này, KHÔNG
> phải 4200/4201), theme mặc định (`data-theme = null`, không `.dark`).
> Công cụ: `agent-browser` — đặc biệt là `snapshot -i` đọc **accessibility tree**,
> không phải `querySelector` (lý do ở §0).

Rà **25 trang** chưa có trong [BUG-012](BUG-012-ra-soat-18-trang.md) cho nút câm
và chuỗi hiển thị; **48 trang** cho tương phản và class chết.

| #   | lỗi                                                                  | số              | mức                                 |
| --- | -------------------------------------------------------------------- | --------------- | ----------------------------------- |
| 1   | `ol-stepper` + `ol-clipboard` — nút chỉ có icon, không tên đọc được  | **43**          | 🔴 cao                              |
| 2   | chuỗi hiển thị tiếng Anh trong lib                                   | **5**           | 🟡 vừa                              |
| 3   | `bg-neutral-inverse` — **class chết**, chữ trắng trên nền trong suốt | **2 chỗ**       | 🔴 cao — 1 chỗ nằm trong **mã mẫu** |
| 3b  | tương phản dưới ngưỡng WCAG                                          | 1 chắc + 8 nghi | 🟡 cần kiểm tay                     |

**Sạch trên mọi trang đã quét:** icon ma **0** · tràn ngang **0** · ảnh thiếu
`alt` **0** · thẻ `ol-*` rỗng **0** · điều khiển câm trong docs app **0**.

---

## 0. Cách đo — và một sai dương phải tránh

### Đừng dùng `querySelector` để kết luận "nút câm"

Phép đo đầu của tôi đếm `<button>` không có `textContent`, `aria-label`,
`title`, `.sr-only` → ra **5 nút câm trên mỗi trang**, đều thuộc
`app-doc-playground`. **Sai dương.**

Công tắc của playground là `<button role="switch" [id]="...">` kèm một
`<label for="...">` bên cạnh
([doc-playground.component.html:83](../../src/app/common/doc-playground/doc-playground.component.html#L83)).
Thuộc tính `for` của `<label>` **chính thức** chỉ gắn với phần tử form, nên tôi
tưởng nó vô hiệu với `<button>`. Đo accessibility tree thật:

```
- switch "checked"   [checked=true]
- switch "disabled"  [checked=false]
- switch "justifyBetween"
```

Trình duyệt **có** lấy tên từ `<label for>`. Docs app **0 lỗi**.

### Phép đo dùng được

```bash
agent-browser --session <s> snapshot -i | grep -cE '^\s*- (button|link|switch) \[ref='
```

Dòng có `[ref=` ngay sau loại phần tử — tức **không có chuỗi tên** ở giữa — là
điều khiển câm thật. Đối chứng dương: đếm tổng `- (button|link|switch)`; ra 0
nghĩa là snapshot hỏng, không phải "trang sạch".

---

## 1. ✅ `ol-stepper` (39) và `ol-clipboard` (4) — ĐÃ SỬA

> **ĐÃ SỬA 2026-09-21.** Đo lại `/stepper`: **39 nút câm → 0** (61 nút, đối
> chứng dương đạt). `/clipboard`: 4 nút câm → 0.
>
> **`ol-stepper`** — thêm `nhanBuoc(i)` sinh nhãn dạng
> `"Bước 1 — Thông tin — đã hoàn thành"`. Nhãn nói cả SỐ BƯỚC, TIÊU ĐỀ và
> TRẠNG THÁI, vì icon check/lỗi vốn mang thông tin trạng thái — mất icon là mất
> nghĩa. Gắn vào **5 chỗ** (5 biến thể nút bước), giữ nguyên `aria-current`.
>
> Một chỗ suýt sót: grep đếm 5 nhưng lần thay đầu chỉ khớp 4 — chỗ thứ 5 thụt
> lề khác. Phải đếm lại sau khi thay.
>
> **`ol-clipboard`** — sửa cả ba lỗi mục này nêu: thêm `ariaLabel` (mặc định
> `'Sao chép'`), thêm `.sr-only` dự phòng cho nhánh "chưa sao chép", và đổi
> `Copied!` → input `copiedText` mặc định `'Đã sao chép'` (đóng luôn mục 2 cho
> phần này).
>
> ### Số liệu "docs app 0 nút câm" ĐÃ LẠC HẬU
>
> Đo lại `/clipboard` thấy **4 nút câm trong docs app**: nút đổi theme ở header
> (`layout.html`) và 3 nút xem-chế-độ-tối trong `app-doc-example`. Nút header
> còn dùng `title="Toggle Dark Mode"` — tiếng Anh, và `title` không phải tên
> đọc được. Đã thêm `aria-label` + `aria-pressed` tiếng Việt cho cả hai.
>
> Sau khi sửa: **0/25 nút câm** trên toàn trang.

### Nội dung nghiên cứu gốc

### Đo bằng accessibility tree

| trang         | tổng điều khiển | **không tên** | nguồn            |
| ------------- | --------------- | ------------- | ---------------- |
| `/stepper`    | 185             | **39**        | `ol-stepper` 39  |
| `/clipboard`  | 89              | **4**         | `ol-clipboard` 4 |
| `/toggle`     | 94              | 0             | —                |
| `/pagination` | 209             | 0             | —                |

Mẫu trích từ `/stepper` — nút bước 1 câm, nút bước 2-3 có tên:

```
- button [ref=e59]        ← bước 1 (completed, chỉ có icon check)
- button "2" [ref=e61]
- button "3" [ref=e63]
```

### 1a. `ol-stepper` — nguyên nhân

[stepper.component.html:141-170](../../projects/olkit/src/lib/stepper/stepper.component.html#L141):

```html
<button type="button" (click)="goToStep(i)" [attr.aria-current]="…">
  ← có aria-current, KHÔNG có aria-label @if (step.effectiveState() === 'completed') {
  <ol-icon name="check" size="xs"></ol-icon> ← chỉ icon } @else if (step.effectiveState() ===
  'error') { <ol-icon name="info-circle" …></ol-icon> ← chỉ icon } @else if (step.icon()) {
  <ol-icon [name]="step.icon()!" …></ol-icon> ← chỉ icon } @else { <span>{{ i + 1 }}</span> ← CÓ tên
  }
</button>
```

Ba trong bốn nhánh chỉ chiếu icon. `ol-icon` không tự sinh tên đọc được, nên
nút thành câm. Nhánh `@else` may mắn có số thứ tự.

Nghĩa là: **bước càng hoàn thành thì càng mất tên** — đúng ngược với mong đợi.

File có 4 `<button>` và 3 `aria-label`, nhưng không cái nào nằm trên nút bước.

### 1b. `ol-clipboard` — ba lỗi trong một component

[clipboard.component.html](../../projects/olkit/src/lib/clipboard/clipboard.component.html) —
cả file chỉ có một `<button>`:

| lỗi             | chi tiết                                                                                                          |
| --------------- | ----------------------------------------------------------------------------------------------------------------- |
| nút không tên   | không `aria-label`, không `.sr-only`                                                                              |
| SVG câm         | cả hai `<svg>` đều `aria-hidden="true"` — đúng cho icon, nhưng nhánh "chưa sao chép" **không còn gì khác** để đọc |
| chuỗi tiếng Anh | `Copied!` — xem mục 2                                                                                             |

Nhánh `@if (copied())` có chữ "Copied!" nên còn tên; nhánh `@else` (trạng thái
mặc định, người dùng thấy đầu tiên) **hoàn toàn câm**.

Component cũng **vẽ SVG thô** thay vì `ol-icon` — lệch quy ước lib, và là lý do
`check:icons` không soi được nó.

### Sửa thế nào

**`ol-stepper`** — thêm tên mô tả cho nút bước. Tên phải nói được **bước số
mấy** và **trạng thái gì**, vì icon check/lỗi mang thông tin trạng thái:

```html
[attr.aria-label]="'Bước ' + (i + 1) + ': ' + step.title() + ' — ' + nhanTrangThai(step)"
```

với `nhanTrangThai` trả `'đã hoàn thành' | 'có lỗi' | 'đang làm' | 'chưa tới'`.
Giữ nguyên `aria-current="step"`.

**`ol-clipboard`** — ba việc:

1. `aria-label="Sao chép"` trên nút (hoặc `<span class="sr-only">`).
2. Đổi hai SVG thô sang `<ol-icon>` — tra registry trước để lấy tên có thật
   (bẫy đã ghi: 13.064 khoá nhưng **không có** `check` trần; xem
   [BUG-012 §12](BUG-012-ra-soat-18-trang.md)).
3. Dịch `Copied!` — mục 2.

### Nghiệm thu

```bash
# PHẢI = 0 trên cả hai trang; đối chứng dương: tổng phải > 80
for p in stepper clipboard; do
  agent-browser --session s open "http://localhost:4311/$p" >/dev/null
  agent-browser --session s wait --load networkidle >/dev/null
  snap=$(agent-browser --session s snapshot -i)
  echo "$p tổng=$(echo "$snap" | grep -cE '^\s*- (button|link|switch)')" \
       "câm=$(echo "$snap" | grep -cE '^\s*- (button|link|switch) \[ref=')"
done
```

Test Vitest kèm theo: dựng `ol-stepper` với một bước `completed` rồi khẳng định
nút có `aria-label` khác rỗng — **không** chỉ kiểm sự tồn tại của `<button>`.

---

## 2. Năm chuỗi tiếng Anh lọt vào giao diện tiếng Việt

### Đo

Quét **105 template** trong `projects/olkit/src/lib`, tìm chữ nằm **giữa thẻ**
(`>Chữ<`), loại chuỗi có dấu tiếng Việt: **18 chuỗi tiếng Anh**.

Phân loại:

| chuỗi                                          | file                                        | đánh giá                                                 |
| ---------------------------------------------- | ------------------------------------------- | -------------------------------------------------------- |
| `Previous` · `Next`                            | `carousel/carousel.component.html`          | 🔴 **lỗi** — đo `/carousel`: hiện thật, 2 lượt mỗi chuỗi |
| `Clear` · `Today`                              | `datepicker/components/datepicker-footer/…` | 🔴 **lỗi** — đo `/datepicker`: `Clear` hiện thật         |
| `Copied!`                                      | `clipboard/clipboard.component.html`        | 🔴 **lỗi** — chỉ hiện sau khi bấm nên đo tĩnh không bắt  |
| `Download on the` · `AppStore` · `Google Play` | `button/download-app-button…`               | ✅ **giữ** — tên riêng cửa hàng                          |
| `Esc`                                          | `command/command.component.html`            | ✅ **giữ** — tên phím                                    |
| `Ctrl K`                                       | `navbar/navbar.component.html`              | ✅ **giữ** — tên phím                                    |
| `Trang sau` · `trong` · `Sau` · `trang`        | `pagination/…`                              | ✅ **đã là tiếng Việt** (script bắt nhầm vì không dấu)   |

**Năm chuỗi phải dịch:** `Previous` → `Trước`, `Next` → `Sau`,
`Clear` → `Xoá`, `Today` → `Hôm nay`, `Copied!` → `Đã chép!`

Chốt chữ với Figma trước khi đặt — `ol-carousel` (`3284:23924`) và
`ol-datepicker` (`1149:51144`) có thể đã quy định nhãn.

### Vì sao `check:chuoi-viet` không bắt

Guard chạy **ĐẠT** (274 tệp, 54 chuỗi). Nó chỉ soi **thuộc tính**:

```js
const RE_ATTR = /(aria-label|title|alt|placeholder)="([^"{}]+)"/g;
```

Chữ nằm **giữa thẻ** không có thuộc tính nào để khớp, nên lọt hết. Con số "54
chuỗi" trên 274 tệp cũng là dấu hiệu vùng quét hẹp — một thư viện 106 component
phải có nhiều chuỗi hiển thị hơn thế.

### Sửa thế nào

1. Dịch 5 chuỗi.
2. **Mở rộng guard** thêm luật quét chữ giữa thẻ:
   `/>\s*([A-Za-z][A-Za-z'!?., ]{2,40})\s*</g`, loại chuỗi có dấu tiếng Việt.
   Cần **danh sách miễn trừ** cho tên riêng và tên phím — bảng phân loại ở trên
   là danh sách khởi đầu (`AppStore`, `Google Play`, `Esc`, `Ctrl`…).
3. Đối chứng dương: in **tổng số chuỗi quét được**; ra 0 nghĩa là regex hỏng.

Cẩn thận sai dương khi vá guard: chuỗi tiếng Việt **không dấu** (`Trang sau`,
`trong`) sẽ bị bắt nhầm — phải so với danh sách miễn trừ, không chỉ dựa vào
việc có dấu hay không.

---

## 3. `bg-neutral-inverse` — CLASS CHẾT, chữ trắng trên nền trong suốt

### Bằng chứng

Đo `/tooltip`: chữ `Dark Theme` màu trắng, nền `rgba(0, 0, 0, 0)` — **trong
suốt**. Tương phản với nền trắng phía sau = **1:1**, chữ vô hình.

Dựng thử class trong DOM để loại trừ nguyên nhân khác:

| class                    | `backgroundColor`         |
| ------------------------ | ------------------------- |
| `bg-neutral-primary`     | `rgb(255, 255, 255)` ✅   |
| `bg-brand`               | `rgb(43, 65, 130)` ✅     |
| **`bg-neutral-inverse`** | **`rgba(0, 0, 0, 0)`** ❌ |

Token cũng không tồn tại:

```js
getComputedStyle(document.documentElement).getPropertyValue('--bg-neutral-inverse')
→ '' (rỗng)
```

```
grep -rn "inverse" projects/olkit/src/styles/*.css  →  0 kết quả
```

Không lớp CSS nào khai token `inverse`, nên `@theme` không emit class tương ứng.
Đây đúng bẫy đã ghi trong memory: **class Tailwind không có token thì vẫn nằm
trong `classList`, chỉ `getComputedStyle` mới lộ.**

### Dùng ở đâu — 2 chỗ, một trong MÃ MẪU

| file                         | dòng | hậu quả                                          |
| ---------------------------- | ---- | ------------------------------------------------ |
| `tooltip-doc.component.html` | 141  | nút trên trang vô hình chữ                       |
| `tooltip-doc.component.ts`   | 98   | **trong chuỗi mã mẫu** — người copy về dính luôn |

Chỗ thứ hai nặng hơn: tài liệu đang **dạy** người dùng một class không tồn tại.

### Sửa thế nào

Tra token thật rồi thay. Ứng viên cùng ngữ nghĩa "nền đảo màu":

```
grep -n "neutral" projects/olkit/src/styles/tokens.css
```

Nếu design system chưa có token nền đảo màu thì đây là **thiếu token**, không
phải lỗi gõ nhầm — cần chốt với Figma trước khi đặt tên mới.

Sửa **cả hai** chỗ. Chỗ trong mã mẫu (`.ts:98`) dễ quên vì nằm trong chuỗi.

### Nghiệm thu

```js
console.log(location.port, location.pathname);
const thu = (cls) => {
  const d = document.createElement('div');
  d.className = cls;
  document.body.appendChild(d);
  const v = getComputedStyle(d).backgroundColor;
  d.remove();
  return v;
};
// đối chứng dương: class có thật phải ra màu
console.log('bg-brand (phải có màu):', thu('bg-brand'));
console.log('class đang dùng:', thu('bg-neutral-inverse')); // PHẢI khác rgba(0,0,0,0)
```

---

## 3b. ✅ Tương phản màu — ĐÃ KIỂM TAY VÀ SỬA

> **ĐÃ SỬA 2026-09-21.** Kiểm tay 4 ca dưới 3.3 như mục này yêu cầu. Cả 4 đều
> là **lỗi thật**, và một ca lớn hơn tài liệu ghi rất nhiều.
>
> | trang        | tài liệu ghi | đo lại                        | sau khi sửa     |
> | ------------ | ------------ | ----------------------------- | --------------- |
> | `/jumbotron` | 1 chỗ · 1.57 | 1.58 (+1 ca ẩn: `brand` 4.45) | **5.32 / 5.14** |
> | `/banner`    | 1 chỗ · 2.04 | 2.04                          | **0 chỗ trượt** |
> | `/carousel`  | 1 chỗ · 3.22 | 3.22                          | **0 chỗ trượt** |
> | `/chart`     | 1 chỗ · 2.6  | **44 chỗ** · 2.6              | **0 chỗ trượt** |
>
> `/chart` là 44 chỗ chứ không phải 1 — cùng một nguyên nhân (`text-fg-disabled`
> dùng cho chú thích phụ trong LIB), nhân ra nhiều vị trí.
>
> ### Sửa gì
>
> - **`ol-jumbotron`** (lib): badge khoá cứng một bộ class cho cả 4 biến thể.
>   Thêm `badgeClasses` đổi theo `variant`. `light` → `bg-warning-soft` +
>   `text-fg-warning`; các biến thể tối → `bg-white/5` (thay `/10`) để nâng
>   `brand` từ 4.45 lên 5.14 mà vẫn giữ sắc vàng.
> - **`ol-chart`** (lib): `text-fg-disabled` → `text-body-subtle` ở **10 chỗ**.
>   Đây là văn bản phụ, KHÔNG phải điều khiển bị vô hiệu nên WCAG không miễn
>   trừ. 2.6 → 4.83.
> - **`/banner`** (docs): `bg-yellow-600 text-white` (2.04) →
>   `text-fg-warning-strong` (6.78), sửa cả 2 chuỗi mã mẫu để người copy cũng đúng.
> - **`/carousel`** (docs): `bg-emerald-600` + `text-emerald-100` (3.22) →
>   `bg-success` + `text-white/90` (5.36).
>
> ### 🚨 Bẫy 6 — class chết trả về ĐEN làm tỷ lệ đẹp giả
>
> Khi tìm màu thay, `getComputedStyle` của class KHÔNG tồn tại trả
> `rgb(0,0,0)` — tức tỷ lệ tính ra rất cao và trông như "đạt".
>
> Suýt dùng nhầm 5 class: `text-fg-yellow-strong`, `text-yellow-200`,
> `text-yellow-100`, `text-emerald-50`, `text-fg-success-inverse`,
> `text-fg-muted`, `bg-emerald-800` — tất cả đều chết.
>
> **Phải kiểm class có sinh CSS trước khi tin số đo.** Cách rẻ: màu trả về có
> phải đen tuyền không, và grep class trong bản build.

### Nội dung nghiên cứu gốc

Đo tỷ lệ tương phản WCAG trên **48 trang**, ngưỡng 4.5:1 (chữ thường) và 3:1
(chữ ≥24px hoặc ≥18.66px đậm).

| trang                                     | số chỗ dưới ngưỡng | ví dụ                                         |
| ----------------------------------------- | ------------------ | --------------------------------------------- |
| `/tooltip`                                | 1                  | **1:1** — đã truy ra là class chết, xem mục 3 |
| `/jumbotron`                              | 1                  | 1.57 — `Ưu đãi tháng 9`                       |
| `/banner`                                 | 1                  | 2.04 — `Gia hạn ngay` trên `bg-yellow-600`    |
| `/chart`                                  | 1                  | 2.6 — nhãn `Nhiều`, 10px                      |
| `/carousel`                               | 1                  | 3.22 — `text-emerald-100` trên nền sáng       |
| `/timeline`                               | 1                  | 4.33 — `text-fg-danger` 10px                  |
| `/bottom-nav` · `/icon-shape` · `/navbar` | 2+1+2              | 4.39 — sát ngưỡng                             |
| `/timepicker`                             | 15                 | 4.36 → **đo lại thủ công ra 4.63, ĐẠT**       |

**Chỉ mục 3 (`/tooltip`) là chắc chắn lỗi.** Tám ca còn lại chưa đủ chắc:

- Bốn ca 4.33–4.39 nằm **sát ngưỡng 4.5**, chênh lệch do cách hợp thành alpha.
  `/timepicker` là ví dụ: script báo 4.36, đo lại thủ công ra **4.63 (đạt)** —
  cùng phần tử, khác cách tính nền.
- `/jumbotron`, `/banner`, `/chart`, `/carousel` (1.57–3.22) lệch rõ hơn, **đáng
  kiểm tay từng cái** trước khi sửa.

Việc cần làm: kiểm tay 4 ca dưới 3.3, bỏ qua 4 ca sát ngưỡng cho tới khi có
phép đo tương phản chuẩn hoá.

### Năm bẫy của phép đo tương phản (bẫy 5 mới phát hiện)

Memory đã ghi bốn bẫy; lượt này thêm một:

| #     | bẫy                                             | hệ quả nếu bỏ qua                                                      |
| ----- | ----------------------------------------------- | ---------------------------------------------------------------------- |
| 1     | `oklab` phải qua canvas để lấy sRGB             | tính sai hoàn toàn                                                     |
| 2     | bỏ qua phần tử `disabled`                       | WCAG miễn trừ → báo oan                                                |
| 3     | SVG dùng `fill`, không phải `color`             | bỏ sót                                                                 |
| 4     | nền trong suốt phải hợp thành alpha lên tổ tiên | tỷ lệ giả                                                              |
| **5** | **nền là `background-image` (gradient)**        | **`backgroundColor` trong suốt → rơi xuống nền tổ tiên → báo 1:1 giả** |

Bẫy 5 gặp ở `/navbar`: chữ trắng trên gradient `linear-gradient(… in oklab …)`,
script tính ra 1:1 vì chỉ đọc `backgroundColor`. Thực tế **đúng**. Cách xử lý
trong script hiện tại: bỏ qua phần tử có bất kỳ tổ tiên nào mang
`background-image` khác `none` — đúng nhưng **thô**, sẽ bỏ sót lỗi thật trên
gradient nhạt. Muốn đo chuẩn phải lấy mẫu pixel thật (`html2canvas` hoặc
screenshot rồi đọc điểm ảnh).

Thêm cả `sr-only` (chữ chỉ cho trình đọc, không hiển thị) và `text-fg-disabled`
vào danh sách miễn trừ — hai cái này ban đầu làm `/spinner` báo 15 lỗi giả.

---

## 4. Những gì đã kiểm và SẠCH

Ghi lại để lượt sau khỏi quét lại 25 trang này:

| hướng                         | kết quả                                                       |
| ----------------------------- | ------------------------------------------------------------- |
| icon ma                       | **0/25 trang** — mọi `ol-icon` hiển thị đều render SVG        |
| tràn ngang thật               | **0/25 trang** ở 1280px (dùng tiêu chí đã sửa ở BUG-012 §4.0) |
| ảnh thiếu `alt`               | **0**                                                         |
| thẻ `ol-*` rỗng               | **0**                                                         |
| điều khiển câm trong docs app | **0** — `<label for>` hoạt động với `role="switch"`           |

Chưa kiểm ở các trang này: responsive 360/768px, chế độ tối, đối chiếu Figma
từng component.

---

## 5. Thứ tự đề xuất

| #   | việc                                                                              | mức                                       |
| --- | --------------------------------------------------------------------------------- | ----------------------------------------- |
| 1   | `ol-stepper` — `aria-label` cho nút bước                                          | 🔴 39 điều khiển câm, nặng nhất           |
| 2   | `ol-clipboard` — `aria-label` + đổi SVG thô sang `ol-icon`                        | 🔴 4 câm + lệch quy ước                   |
| 3   | **`bg-neutral-inverse`** — sửa cả 2 chỗ, kể cả trong mã mẫu                       | 🔴 chữ vô hình + tài liệu dạy sai         |
| 4   | Dịch 5 chuỗi tiếng Anh                                                            | 🟡 nhìn thấy được, dễ sửa                 |
| 5   | Kiểm tay 4 ca tương phản dưới 3.3 (`jumbotron` · `banner` · `chart` · `carousel`) | 🟡 cần mắt người, số máy chưa đủ chắc     |
| 6   | Mở rộng `check:chuoi-viet` quét chữ giữa thẻ                                      | 🟡 chặn tái phát                          |
| 7   | Guard "class màu phải sinh CSS"                                                   | 🟡 rẻ và bắt được lỗi loại (3)            |
| 8   | Guard "điều khiển phải có tên đọc được"                                           | 🟡 cần chạy trình duyệt, xem ghi chú dưới |

**Việc (7) nên làm sớm** — nó rẻ nhất trong nhóm guard: dựng thử từng class màu
trong DOM rồi so `getComputedStyle`. Bắt đúng loại lỗi mà mọi phép quét mã tĩnh
bỏ sót, vì class chết **vẫn nằm trong `classList`**.

**Việc (8) khó hơn vẻ ngoài:** phải đọc accessibility tree, không thể quét tĩnh.
`<label for>` nối với `role="switch"` là ca mà mọi phép quét mã tĩnh đều báo
oan (§0). Nếu làm, gộp chung với guard responsive (BUG-012 plan mục D1) và guard
(7) vì cả ba cùng cần một phiên trình duyệt.

Mỗi mục kèm test Vitest, chạy thật, báo số runner **thực sự tìm thấy**.
