# Nhiệm vụ: rà soát toàn bộ docs app + thư viện olkit

Ngày giao: 2026-09-13 · Nhánh: `feature/vinhnm/sidebar` · Docs app: `http://localhost:57245`
(cổng **57245**, không phải 4200 — `npm start` đang chạy ở cổng này; mọi phép đo phải in `location.port` để chắc).

Bug lẻ đã ghi riêng, làm cùng đợt này:
- [BUG-001 — chữ bị cắt](BUG-001-cat-chu.md)
- [BUG-002 — popup icon playground chỉ thấy bộ olkit](BUG-002-playground-icon-picker-mot-bo.md)

---

## 0. Nguyên tắc bắt buộc (đọc trước khi động vào code)

1. **Đo thật, không nhìn mắt, không suy luận từ code.** Mỗi kết luận "đúng/sai" phải đi kèm giá trị `getComputedStyle` đo trên DOM thật hoặc ảnh chụp. Mỗi phép đo phải in `location.port`, `location.pathname`, `document.documentElement.dataset.theme` và `classList.contains('dark')` — docs app có thể đang ở theme `minimal` hoặc chế độ tối mà không ai báo.
2. **Phép đo trả 0 phải có đối chứng dương trong cùng script.** Lệnh hỏng và "không có lỗi" trông giống hệt nhau. Ví dụ: đếm phần tử bị cắt chữ = 0 thì phải kèm số hàng bảng > 0.
3. **Chế độ tối phải chờ transition xong** (≥ 400 ms) rồi mới đọc màu.
4. **Nguồn chuẩn là Figma** (file `lip4g3PkcupVurtCxXCkEz`). Tài liệu trong `documents/` là bản chép tay, có thể lệch — mục 6 dưới đây có một chỗ lệch thật. Khi tài liệu và code mâu thuẫn, mở Figma đọc biến (`get_variable_defs` / `get_design_context` theo node ID) rồi mới quyết.
5. **Token ngữ nghĩa, không hex, không bậc số** (`text-heading`, `bg-brand-softer`, `text-fg-brand` — không `text-purple-700`, không `#2B4182`). Màu chữ dùng kênh `text-fg-*`, không `text-brand-*` (đó là kênh nền). Ngoại lệ: `outline-*` và `shadow-*` màu không có token, giữ bậc số.
6. **Bẫy Angular đã mắc nhiều lần trong repo này:**
   - Hai `[class.X]` cùng tên trên một thẻ → Angular gộp, **cái sau thắng, cái trước mất im lặng**. Phải gộp điều kiện bằng `||`. (Mục 5 là hậu quả thật của bẫy này.)
   - `[class.h-1.5]` bị cắt dấu chấm → dùng `ngClass` hoặc computed.
   - Chú thích HTML **không** được nằm giữa danh sách thuộc tính của thẻ mở — hỏng build.
   - Class Tailwind ghép lúc chạy (`grid-cols-${n}`) không sinh CSS, vẫn nằm trong classList; chỉ `getComputedStyle` mới lộ.
   - Thuộc tính tĩnh không khớp input (`size="md"` khi input không có `md`) → Angular coi là attribute HTML, build vẫn xanh.
7. **Sửa thư viện thì sửa `isolation.css` theo.** File đó re-assert padding/height/radius bằng `!important`; đổi bo góc trong component mà quên nó thì consumer vẫn thấy hình cũ.
8. **Mọi thay đổi kèm test cùng lượt** (Vitest cho unit, Playwright cho DOM/ảnh). Báo kết quả thật: runner tìm thấy bao nhiêu file, xanh bao nhiêu, đỏ bao nhiêu. `CLAUDE.md` còn ghi "test target tìm 0 test" — `documents/docs-layout-plan.md` nói điều đó đã lạc hậu (81 spec, 1073 xanh). Chạy `npm test -- --watch=false` một lần đầu tiên, ghi con số thật, sửa CLAUDE.md nếu cảnh báo cũ sai.
9. **Không chạy `npm run deploy`** — nó publish lên NPM công khai. Build thư viện bằng `npm run build:lib`.
10. **Không commit / push** khi chưa được bảo. Xong từng mục thì báo, kèm số đo.

---

## 1. Chuẩn bố cục mọi trang docs (format thống nhất)

Thứ tự **bắt buộc** từ trên xuống, cho cả 61 trang:

```
1. <h1> Tiêu đề (tiếng Việt + tên Anh trong ngoặc)
2. <app-figma-link nodeId="…"/>   ← ngay dưới tiêu đề
3. Mô tả ngắn (1–2 câu)
4. <app-doc-playground>           ← trang component nào cũng phải có
5. Nội dung: đặc tả, bảng API (<app-doc-api-table>), ma trận biến thể (<app-doc-variant-matrix>)
6. Các ví dụ (<app-doc-example>)  ← nằm DƯỚI CÙNG
```

### 1.1 Hiện trạng đo được (script `bang-trang.js`, đọc cả `.ts` lẫn `.html`, 61 trang)

| Vấn đề | Số trang | Danh sách |
|---|---|---|
| Playground đứng **trước** `<h1>` (sai thứ tự) | **26** | alert, autocomplete, avatar, badge, banner, breadcrumb, button-group, card, chat-bubble, checkbox-radio, drawer, dropdown, floating-label, forms, icon-shape, modal, pagination, popover, progress, skeleton, spinner, stepper, tabs, timepicker, toggle, tree |
| Đúng thứ tự | 2 | buttons, icons |
| **Component** chưa có playground | **22** | accordion, bottom-nav, carousel, chart, **clipboard**, collapse, datepicker, device-mockup, footer, gallery, jumbotron, kbd, list-group, navbar, range-slider, rating, sidebar, speed-dial, table, timeline, toast, tooltip |
| Trang nền tảng, không cần playground | 11 | blocks, colors, dashboard, grid, illustrations, logo, patterns, radius-shadow, spacing, typography, utilities |
| Thiếu `<app-figma-link>` | 5 | blocks, clipboard, collapse, dashboard, footer |
| Có playground nhưng không có ma trận biến thể | 2 | drawer, modal |
| `<app-doc-example>` không truyền code → nút "Xem Code" bị ẩn | 5 | buttons (mục 12), forms (mục 4, 5, "Nhãn có số…"), toast (mục 1) |

### 1.2 Việc phải làm

- Đảo thứ tự 26 trang trên: header (h1 + figma-link + mô tả) lên đầu, playground xuống ngay dưới.
- Thêm playground cho 22 trang component. Mỗi playground phải có **control cho mọi `input()` public** của component (đọc file `.component.ts` của thư viện, không đoán). Control kiểu `select` phải liệt kê đúng union type; kiểu `icon` cho input nhận tên icon; kiểu `icon` + `slot` cho `<ng-content select="[…]">`.
- Thêm `<app-figma-link>` cho 5 trang thiếu. Node ID lấy từ Figma thật; không có node thì ghi rõ "Figma chưa có" trong mô tả, **không bịa node**.
- 5 ví dụ thiếu code: truyền `htmlCode`/`tsCode` đúng với markup đang render (không copy đại một đoạn khác).
- Tiêu đề: hiện lẫn lộn "Alerts - Cảnh Báo", "Bảng (Tables)", "Toasts - Thông Báo Nổi". Chuẩn hoá thành `Tiếng Việt (English)`, ví dụ `Cảnh báo (Alerts)`. Áp cho cả tên trong sidebar (mục 2).

### 1.3 Nghiệm thu mục 1

Chạy lại `bang-trang.js` (đặt vào `scripts/`, giữ lại làm guard): cột `thutu` phải là `ok` cho mọi trang có playground; cột `pg` ≥ 1 cho 50 trang component; cột `fig` ≥ 1 cho 61 trang. In bảng đầy đủ trong báo cáo.

---

## 2. Sidebar: bỏ 6 nhóm gập, xếp phẳng thành 2 phần

Hiện tại [layout.ts:398-421](../../src/app/modules/layout/layout.ts#L398) có 6 nhóm gập/mở (`NỀN TẢNG · CƠ BẢN · BIỂU MẪU · ĐIỀU HƯỚNG · HIỂN THỊ · PHẢN HỒI`), mỗi nhóm một signal `expanded`, cộng logic `isActive` ở dòng 358-365 so từng nhóm.

**Đích:**
```
NỀN TẢNG          (10 mục: colors, typography, spacing, radius-shadow, grid, icons, avatar?, patterns, illustrations, logo)
COMPONENT         (~50 mục, xếp A→Z theo tên tiếng Việt, không gập)
```

- `avatar` đang nằm ở "Nền tảng" — nó là component, chuyển xuống. `utilities`, `blocks`, `dashboard` cần quyết: `utilities` là component (có API table), `blocks`/`dashboard` là trang tổng hợp → đặt dưới cùng phần Component, hoặc thành phần thứ ba "TỔNG HỢP" nếu > 2 mục. Ghi lý do trong PR.
- Bỏ `toggleGroup`, 6 signal `*Expanded`, logic gập trong `layout.html:163-190`. Xoá code, không comment out.
- `commandGroups` (dòng 78-95, cho Command palette) dùng lại đúng hai danh sách mới — một nguồn dữ liệu, hai chỗ hiển thị.
- Sidebar dài ~60 mục phải có **ô lọc nhanh** ở đầu (lọc theo tên, không phân biệt dấu). Nếu chưa có, thêm.
- Mục đang active phải vẫn highlight đúng sau khi bỏ nhóm — đo bằng cách vào 3 route bất kỳ rồi kiểm `aria-current` / class active.

Nghiệm thu: ảnh chụp sidebar ở 1440px và ở 390px (menu mobile mở), sáng + tối. Số mục trong DOM = số route trong `app.routes.ts` (in cả hai số).

---

## 3. Playground: kiểm từng trang, đủ control, code sinh ra đúng

### 3.1 Lỗi đã xác định

| Trang | Lỗi | Bằng chứng |
|---|---|---|
| **Mọi trang** | Popup chọn icon chỉ nạp bộ `olkit`, bỏ mất `prefix` | [BUG-002](BUG-002-playground-icon-picker-mot-bo.md) |
| **forms** (`ol-input`) | Không có control icon. Thư viện nhận icon qua `<ng-content select="[leftIcon]">`/`[rightIcon]`/`[addOnIcon]` + cờ boolean `leftIcon`/`rightIcon`/`addOnIcon` ([input.component.html:63-133](../../projects/olkit/src/lib/forms/input/input.component.html#L63)). Playground hiện chỉ có label/placeholder/size/state/helperText/prefixText/suffixText/required/disabled. | `forms-doc.component.ts:58-79` |
| **floating-label** | Không có control icon. Thư viện có input `prefixIcon`, `suffixIcon`, `prefixVariant`, `suffixVariant` ([floating-label.component.html:5-11](../../projects/olkit/src/lib/forms/floating-label/floating-label.component.html#L5)). Playground thiếu cả 4. | `floating-label-doc.component.ts:36-60` |
| **clipboard** | Chưa có playground. `ol-clipboard` có `targetValue`, `resetAfter` — làm playground với 2 control này + slot nội dung. | `clipboard.component.ts:10-14` |
| + 21 trang khác | Chưa có playground (danh sách mục 1.1) | |

Cách làm control icon cho `ol-input`: theo mẫu `buttons-doc.component.ts:94-102` — `{ name: 'leftIcon', type: 'icon', slot: 'leftIcon' }`, đồng thời bật cờ boolean tương ứng khi có giá trị. `generatedCode` đã biết sinh `<ol-icon leftIcon name="…"/>` cho control có `slot`.

### 3.2 Kiểm hệ thống cho **tất cả** playground (sau khi đủ 50)

Với mỗi trang, viết một test Playwright chạy vòng lặp:

1. Đọc `controls` của playground, đối chiếu với danh sách `input()`/`model()` public của component trong thư viện (parse file `.ts`). **Input nào không có control → liệt kê**. Trừ khi input đó là `id`, `ariaLabel` hoặc kỹ thuật thuần — ghi rõ lý do bỏ.
2. Với mỗi control kiểu `select`: bấm lần lượt **mọi** giá trị, đo DOM xem có đổi gì không (so class string hoặc kích thước trước/sau). Giá trị nào đổi mà DOM không đổi → **sai chức năng**, ghi lại. (Ví dụ điển hình cần bắt: card `rounded="xl"` và `rounded="2xl"` cho ra cùng 12px — xem mục 6.)
3. Với mỗi control kiểu `boolean`: bật rồi tắt, DOM phải đổi và trở lại.
4. Với control kiểu `icon`: chọn từ popup, icon phải **vẽ ra** `<svg>` có `getBoundingClientRect().width > 0` trong khung preview — tên sai thì render rỗng không báo lỗi.
5. **Code sinh ra ở tab HTML phải render ra đúng thứ đang hiện.** Cách kiểm: lấy `generatedCode`, so với `outerHTML` của phần tử trong khung preview — mọi thuộc tính trong code phải có trong DOM với đúng giá trị (bỏ qua thuộc tính Angular thêm `ng-reflect-*`, `_ngcontent-*`). Thuộc tính đang ở mặc định thì **không** được xuất hiện trong code.
6. Tab TypeScript: tên class import phải tồn tại trong `public-api.ts` (9 component giữ tiền tố `Ol` — đọc chú thích ở `doc-playground.component.ts:137-150`).
7. Nút "Đặt lại" đưa mọi control về `default` và code về `<tag />`.
8. Nút "Chép code": clipboard nhận đúng chuỗi đang hiện ở tab đang mở.

Kết quả trả về dạng bảng: `trang | số input lib | số control | thiếu | select không tác dụng | icon không vẽ | code≠DOM`.

---

## 4. `<app-doc-example>`: nút responsive, sáng/tối, Xem Code

### 4.1 Nút Desktop / Tablet / Mobile **không làm component đổi bố cục** — cần xác nhận và sửa

[doc-example.component.ts:47-64](../../src/app/common/doc-example/doc-example.component.ts#L47) thu khung preview bằng `@container max-w-[375px]`. Nhưng thư viện dùng **media query** (`sm:` `md:` `lg:` — 25 file trong `projects/olkit/src/lib/`) chứ **không** có file nào dùng container variant (`@md:` — 0 file, đối chứng: `card.component.html` có 4 lượt `md:`). Nghĩa là bấm "Mobile" chỉ bóp khung hẹp lại; `ol-card [horizontal]` vẫn `md:flex-row`, navbar vẫn bố cục desktop, vì viewport thật vẫn 1440px.

**Làm:**
1. Đo để chốt: vào `/card`, tìm ví dụ card ngang (`horizontal`), bấm Mobile, đo `getComputedStyle(...).flexDirection` — nếu vẫn `row` là xác nhận lỗi. Làm tương tự với `/navbar` và `/footer`. Ghi 3 số đo.
2. Nếu xác nhận: sửa theo **phương án A** — khung preview render qua `<iframe>` có `width` thật (375/768/100%), nội dung là chính ví dụ đó (route con `/preview/:id` hoặc `srcdoc` + stylesheet olkit). Media query khi đó chạy đúng. Nếu A vượt quá 1 ngày công, làm **phương án B** ngay và ghi A thành bug riêng: hiển thị dòng cảnh báo trong khung *"Khung chỉ thu hẹp bề rộng — breakpoint `md:`/`lg:` của component không đổi; xem responsive thật bằng cách thu cửa sổ"*, và bảo đảm test Playwright của mục 8 **thực sự resize viewport** chứ không bấm nút này.
3. Không đổi thư viện sang container query — consumer dùng media query, lib phải giữ.

### 4.2 Nút sáng/tối trong từng khối

Chú thích ở `doc-example.component.ts` ghi rõ vì sao phải set `style` thay vì class (`--color-*` resolve một lần lúc build). Kiểm: bật tối ở một khối, đo `background-color` của khung **và** của một `ol-button` bên trong — cả hai phải sang màu tối. Nếu component con vẫn sáng → ghi, vì đó là giới hạn của cách làm hiện tại chứ không phải lỗi component.

### 4.3 Xem Code

- 5 ví dụ thiếu code (mục 1.1) → bổ sung.
- Với **mọi** ví dụ (323 khối): code HTML truyền vào có khớp DOM đang render không? Viết script: lấy `htmlCode`, parse tên thẻ + thuộc tính tĩnh, so với DOM trong khung preview. Chênh → liệt kê. Đây là chỗ dễ lệch nhất vì code viết tay.

---

## 5. Icon Shape: vuông `sm` và `lg` mất bo góc — bẫy binding trùng tên

### Đo thật `/icon-shape` (1440px, theme mặc định, sáng)

| size | cạnh | bo góc đo được | class có mặt |
|---|---|---|---|
| xs | 16px | 8px | `rounded` |
| **sm** | **24px** | **0px** | *(không có)* |
| base | 36px | 16px | `rounded-lg` |
| **lg** | **48px** | **0px** | *(không có)* |
| xl | 64px | 12px | `rounded-md` |
| 2xl | 96px | 32px | `rounded-3xl` |

Token đo cùng lúc: `--radius-md=12px`, `--radius-lg=16px`, `--radius-xl=24px`, `--radius-2xl=24px`, `--radius-3xl=32px`.

### Nguyên nhân

[icon-shape.component.html:7-12](../../projects/olkit/src/lib/icon-shape/icon-shape.component.html#L7) khai **ba** `[class.rounded-md]` (cho `sm`, `lg`, `xl`). Angular gộp binding trùng tên → chỉ dòng `xl` sống, `sm` và `lg` mất im lặng. Đúng bẫy số 6 mục 0.

Ngoài ra thang hiện tại phi lý: 36px được 16px bo, 64px lại 12px. Chắc chắn không phải Figma.

### Làm

1. Mở Figma node `1149:56578` (Component Set 84 biến thể), đọc **từng size Square** bằng `get_design_context`, lập bảng `size → radius (px) → token`. `get_variable_defs` trên node này chỉ trả về một biến bo góc là `border/border-radius/rounded-base = 12` (và `rounded-full`), nên nhiều khả năng **mọi size vuông đều 12px** — nhưng phải đọc từng variant để chắc, không suy luận từ nửa danh sách.
2. Viết lại 6 dòng binding thành **một** `[class.rounded-X]` cho mỗi giá trị bo góc khác nhau, gộp điều kiện bằng `||`. Nếu Figma là "tất cả 12px" thì chỉ còn `[class.rounded-md]="type() === 'square'"`.
3. Cập nhật `isolation.css` nếu có luật cho `ol-icon-shape`.
4. Cập nhật docs: `icon-shape-doc.component.html:345` đang viết "rounded-lg / rounded-md" — sửa cho khớp bảng mới. `sizeHints` ở `.ts:87-94` thêm cột bo góc.
5. Test: spec khẳng định 6 size × 2 type → đúng class, đo `borderRadius` bằng `getComputedStyle` cho cả 6 (không chỉ kiểm classList).

Nghiệm thu: chạy lại phép đo trên, 6 dòng đều có class và số px khớp bảng Figma.

---

## 6. Card: `rounded="xl"` và `"2xl"` đều ra 12px — tên API nói dối

### Đo thật `/card` (76 `ol-card`)

| `rounded` truyền vào | bo góc đo được | class | số lượng |
|---|---|---|---|
| *(mặc định = `'xl'`)* | 12px | `rounded-md` | 62 |
| `xl` | 12px | `rounded-md` | 10 |
| `2xl` | 12px | `rounded-md` | 1 |
| `none` / `sm` / `lg` | 0 / 6 / 16px | đúng | 1 mỗi loại |

### Phân tích — đây là hai lỗi, đừng gộp làm một

**(a) Giá trị mặc định 12px là ĐÚNG Figma.** `documents/thong-so-co-ban.md:143`: *"`--radius-base` / `--radius-md`: 12px (Standard Cards, Modal, Dialog)"*; `verification-plan.md:288` cũng chốt card 12px. Đừng đổi card mặc định sang 24px.

**(b) Tên `xl`/`2xl` sai.** `card.component.html:26` cố tình map `md || xl || 2xl → rounded-md`. Hậu quả: người dùng truyền `rounded="2xl"` mong 24px nhưng nhận 12px, và playground có 3 lựa chọn cho cùng một kết quả (mục 3.2 bước 2 sẽ bắt được). Chú thích trong `card-doc.component.ts:63-75` còn nói "`xl` ra 0px" — **lạc hậu**, đo hiện tại là 12px; xoá chú thích đó.

### Làm

1. `CardRadius`: mặc định đổi thành `'md'` (12px, đúng Figma). `xl → rounded-xl`, `2xl → rounded-2xl`, mỗi giá trị một binding riêng, không còn gộp.
2. Header/ảnh trong card (`card.component.html:54-56` `rounded-t-md`, `md:rounded-l-md`) phải theo cùng giá trị `rounded()` — viết computed trả hậu tố class thay vì hardcode `-md`.
3. Rà docs: 11 chỗ `rounded="xl"` trong `card-doc.component.ts` (dòng 230-327) đang có ý là 12px → bỏ thuộc tính (dùng mặc định) hoặc đổi `md`. Grep toàn `src/app` `rounded="xl"`/`"2xl"` trên `ol-card`, xử lý từng chỗ theo ý đồ thật.
4. API table `card-doc.component.ts:380`: "mặc định xl (12px)" → "mặc định md (12px)".
5. `isolation.css`: thêm/sửa luật cho `ol-card` nếu đang có.
6. Rà thư viện: `grep -rn "rounded-xl\|rounded-2xl" projects/olkit/src/lib` — mỗi lượt đối chiếu Figma của component đó; 24px chỉ đúng cho "Feature Box / Surface wrapper" theo spec.
7. Test: spec 6 giá trị → 6 `borderRadius` khác nhau (trừ khi token `xl`=`2xl`, xem mục 7).

### Mục 7 — token `--radius-xl` mâu thuẫn giữa code và spec, phải chốt trước khi làm mục 6

| Nguồn | `--radius-xl` | `--radius-2xl` |
|---|---|---|
| `src/styles/tokens.css:20-21` và `theme.css:57-58` (code đang chạy) | **24px** | 24px |
| `documents/thong-so-co-ban.md:145-146` (spec chép từ Figma) | **20px** | 24px |
| `radius-shadow-doc.component.ts:126-127` (trang docs) | 24px, ghi "2xl là bí danh của xl, **do Figma**" | 24px |

Hai nguồn trong repo nói ngược nhau và trang docs khẳng định "do Figma" mà không dẫn chứng. **Mở Figma, đọc collection biến `border/border-radius/rounded-xl` và `rounded-2xl`**, ghi số thật vào báo cáo, rồi sửa nguồn nào sai (tokens.css + theme.css, hoặc thong-so-co-ban.md + radius-shadow-doc). Nếu Figma đúng là 20/24 thì mọi `.rounded-xl` trong `src/app` (docs app) đổi hình — chụp ảnh trước/sau 5 trang có dùng nhiều nhất.

---

## 8. "Dùng đúng olkit chưa": docs app tự vẽ thẻ HTML thô thay vì component

Đếm thẻ thô (`<button` `<input` `<select` `<textarea`) so với component olkit, đọc **cả `.html` lẫn `.ts`** (script `the-tho.js`, 18 trang có > 3 thẻ thô, tổng **506** thẻ):

| Trang | button | input | select | textarea | ‖ ol-button | ol-input/select/… |
|---|---|---|---|---|---|---|
| button-group | 103 | 0 | 0 | 0 | 35 | 0 |
| navbar | 88 | 4 | 0 | 0 | 6 | 0 |
| bottom-nav | 82 | 0 | 0 | 0 | 0 | 0 |
| dropdown | 47 | 4 | 0 | 0 | 9 | 54 |
| sidebar | 27 | 2 | 0 | 0 | 0 | 0 |
| tooltip | 25 | 2 | 2 | 0 | 0 | 0 |
| forms | 13 | 5 | 0 | 0 | 6 | 79 |
| icons | 13 | 3 | 2 | 0 | 0 | 0 |
| breadcrumb, timepicker | 12 | 0 | 0 | 0 | 0 | 0 |
| table | 4 | 6 | 2 | 0 | 4 | 0 |
| banner | 3 | 6 | 2 | 0 | 1 | 0 |
| rating | 10 | 0 | 0 | 0 | 0 | 0 |
| toast | 0 | 5 | 2 | 0 | 18 | 0 |
| alert | 0 | 3 | 2 | 1 | 6 | 0 |
| speed-dial | 0 | 2 | 4 | 0 | 0 | 0 |
| card, icon-shape | 4 | 0 | 0 | 0 | 27 / 0 | 0 |

Không phải cái nào cũng sai — nút trong `ol-bottom-nav` có thể là item riêng của component. Nhưng phải **phân loại từng chỗ**: (1) là phần tử con hợp lệ của component olkit; (2) là nút demo lẽ ra phải dùng `ol-button`; (3) là control của trang docs (bộ lọc, tab) — cho phép thẻ thô nhưng phải dùng token. Loại (2) → thay bằng `ol-button`. Ghi bảng phân loại vào báo cáo.

Mở rộng ra `<input`, `<select`, `<a class=`, `<span class="…badge…">` — bất kỳ chỗ nào docs tự vẽ thứ mà thư viện đã có component.

Thêm: một số trang có `.ts` chứa template inline (grid, icons, illustrations, logo, patterns, radius-shadow, spacing, typography, dashboard) — script quét phải đọc cả `.ts`, không chỉ `.html` (bẫy đã mắc: quét `.html` báo sạch là sai).

---

## 9. Kiểm thử ảnh chụp toàn bộ

Viết script Playwright `scripts/chup-toan-bo-docs.spec.ts` (giữ lại làm guard, chạy được nhiều lần):

- 61 trang × 3 bề rộng (1440 / 768 / 390) × 2 chế độ (sáng / tối, bật `.dark` rồi chờ 500 ms) = 366 ảnh, `fullPage: true`, lưu `test-results/anh/<trang>-<rong>-<che-do>.png`.
- Ở mỗi tổ hợp, đo và ghi JSON:
  - `document.documentElement.scrollWidth > clientWidth` → tràn ngang (lỗi).
  - Số phần tử `text-overflow: ellipsis` đang cắt thật (`scrollWidth > clientWidth`) — đối chứng dương: số `ol-*` trên trang > 0.
  - Số `ol-icon` không có `<svg>` con hoặc svg width = 0 → icon ma.
  - Console error (trừ `favicon.ico` 404 đã biết — nên thêm favicon luôn cho hết nhiễu).
  - Số `<img>` broken (`naturalWidth === 0`).
- Xuất bảng tổng: `trang | 1440 | 768 | 390 | tối | tràn | cắt chữ | icon ma | console`.

Xem ảnh bằng mắt sau khi có số — không thay số bằng mắt. Ảnh có lỗi bố cục mà số không bắt được → mô tả cụ thể kèm tên file ảnh.

---

## 10. Báo cáo cuối

Một file `documents/bugs/BAO-CAO-RA-SOAT-<ngày>.md` gồm:

1. Kết quả `npm test` thật (số file tìm thấy / xanh / đỏ) trước và sau.
2. Bảng mục 1.3 (61 trang).
3. Bảng mục 3.2 (50 playground).
4. Bảng mục 4.3 (323 ví dụ, chỉ liệt kê dòng lệch).
5. Số đo mục 5, 6, 7 trước/sau, kèm giá trị Figma đã đọc.
6. Bảng phân loại mục 8.
7. Bảng mục 9 + danh sách ảnh có lỗi.
8. Danh sách việc **chưa làm** và lý do — không được im lặng bỏ qua.

Thứ tự làm đề xuất: 0 → 7 (chốt token, ảnh hưởng mọi thứ) → 5 → 6 → BUG-002 → 3.1 → 1 → 2 → 3.2 → 4 → 8 → BUG-001 → 9 → 10. Mỗi mục xong: chạy test, báo số, rồi mới sang mục sau.

---

# PHẦN B — Quét toàn bộ đối tượng (bổ sung 2026-09-13, lượt 2)

Bốn script quét tĩnh + hai lượt đo DOM 60 route ở 1440 / 768 / 390 và chế độ tối. Script để ở scratchpad, **agent chép vào `scripts/guards/` và giữ lại** — mỗi cái là một guard chạy lại được: `quet-binding-trung.js`, `quet-api-chet.js`, `quet-docs-thuoc-tinh.js`, `bang-trang.js`, `the-tho.js`.

## 11. Binding `[class.X]` trùng tên — quét toàn kho

Quét mọi thẻ mở (nhiều dòng) trong `projects/olkit/src/lib` + `src/app`: **chỉ 1 thẻ mắc** — chính là `icon-shape.component.html:4` (`rounded-md ×3`, mục 5). Đối chứng dương: script bắt được icon-shape. Sau khi sửa mục 5, chạy lại phải ra 0 và guard này chạy trong CI.

## 12. Giá trị API khai trong union nhưng template không dùng (28 input / 110 đã kiểm)

Script so từng literal của `input<Union>` với template + phần ts sau khai báo. **Có sai dương** khi component tra qua map hằng (`SIZE_CLASSES[size()]`) hay truyền thẳng xuống thư viện định vị — phải kiểm tay từng dòng. Đã kiểm tay và **xác nhận là lỗi thật**:

| Component | Input | Lỗi | Bằng chứng |
|---|---|---|---|
| `ol-alert` | `rounded` | `xl` map thành `'rounded-md'` — **cùng bệnh với card** (mục 6); `none` map thành `''` | `ol-alert.component.ts:54-61` |
| `ol-breadcrumb` | `variant` | 6 giá trị, template chỉ đọc `'background'`; `with-dropdown`, `with-group-buttons`, `only-buttons`, `with-badge` **không làm gì** | `breadcrumb.component.ts:23` |
| `ol-input` | `state` | union có `'warning'`, template không có nhánh nào cho nó → truyền `state="warning"` ra y như default | `input.component.html:35-50` |
| `ol-floating-label` | `variant` | union có `'standard'`, template chỉ có `outlined`/`filled` | `floating-label.component.html:2,95` |
| `ol-badge` | `type` | `'icon'` không có nhánh | `badge.component.html:3-50` |
| `ol-chat-bubble` | `status` | chỉ `'read'` có icon riêng; 3 trạng thái kia in chữ thô `capitalize` tiếng Anh | `chat-bubble.component.html:33-38` |

Còn lại **phải kiểm tay** rồi ghi kết luận từng dòng (không được bỏ qua vì "chắc là map hằng"): banner `variant: gradient, dark` + `position: top-fixed, inline, bottom-floating`; button-group `size: xs, base, l` (chú ý `'l'` — có phải typo của `'lg'`?) + `color: gray, brand`; drawer `placement: bottom` + `size: sm, lg, xl, full`; dropdown/popover `placement`; skeleton `aspectRatio: 4/3`; speed-dial-item `tooltipPosition: top, bottom, right`; tree `toggleIcon: plus-minus`; tree-node `selectionMode: multiple`; gallery-item `ratio: auto`; scroll-area `scrollbar: auto`; modal `backdrop: static`, `role: alertdialog`; date-range-picker `variant: joined`; download-app-button `store: googleplay, google-play, google` (3 bí danh cho một store — thừa); button `type: submit, reset`; checkbox-radio-group `role: radiogroup`.

**Cách xử lý mỗi giá trị chết:** (a) Figma có variant đó → nối dây cho chạy, có test; (b) Figma không có → **xoá khỏi union**, xoá khỏi bảng API docs, xoá khỏi control playground. Không để API hứa thứ không làm.

## 13. Docs truyền thuộc tính không tồn tại / ngoài union

Quét 3.100 thẻ `<ol-*>` trong `src/app` đối chiếu 105 selector: **1 lỗi** — `forms-doc.component.ts:619` `<ol-file-input variant="dropzone">`: input `variant` không tồn tại trên `ol-file-input`. Sửa docs hoặc thêm input (tuỳ Figma có dropzone không). Guard này chạy CI.

## 14. Đo DOM 60 route (1440px, sáng)

| Chỉ số | Kết quả |
|---|---|
| Tràn ngang (`scrollWidth > clientWidth`) | 0/60 |
| Lỗi console (trừ `favicon.ico` 404) | 0/60 — **thêm favicon** để hết nhiễu |
| Bo góc ngoài thang token {0,2,4,6,8,12,16,20,24,32,9999} trên phần tử có class `rounded*` | 0 |
| Icon hiện mà không có `<svg>` (đã lọc phần tử ẩn) | 0 trên 4 trang kiểm lại (/toggle /navbar /dropdown /blocks). Lượt đầu báo 20 tên "ma" ở /dropdown là do menu **đóng** → phần tử ẩn; script mục 9 phải **mở** dropdown/modal/drawer/popover rồi mới đếm |
| Cắt chữ (`ellipsis` + tràn thật) | /typography **5** (BUG-001), /card 1, /datepicker 1, /stepper 1 → 3 chỗ sau chưa có trong BUG-001, điều tra và bổ sung vào đó |

## 15. Đo DOM 390px và 768px — tràn ngang 3 trang

| Route | Tràn 390 | Tràn 768 | Thủ phạm |
|---|---|---|---|
| /toggle | 241px | 203px | `table.w-full.min-w-175` |
| /spinner | 304px | 266px | `svg` → `table.min-w-175` |
| /skeleton | 297px | 259px | `table.w-full.min-w-175` |

Bảng đó là `doc-variant-matrix.component.html:21` — **có** bọc `overflow-x-auto` ở dòng 20 nhưng vẫn tràn. Nghi cha là flex/grid con với `min-width: auto` nên `overflow-x-auto` không kìm được; cần `min-w-0` ở tổ tiên. Chỉ 3/60 route tràn dù matrix dùng ở nhiều trang → so cấu trúc cha của 3 trang này với một trang không tràn (ví dụ /badge) để tìm khác biệt, sửa ở `doc-variant-matrix` chứ không vá từng trang.

## 16. Chế độ tối

Bật `.dark` trên `<html>`, chờ 700 ms, đếm phần tử rộng > 100px còn nền `rgb(255,255,255)`:

| Route | Khối còn trắng | Là gì |
|---|---|---|
| /alerts | **5** | `select.bg-white` ×2, `input.bg-white`, `textarea.bg-white`, `div.bg-white` |
| /card /buttons /forms /typography /table | 0 | |

Quét tĩnh: **227** lượt `bg-white` không kèm `dark:` trong `src/app` (20 file, gồm cả `doc-playground.component.html`), **34** lượt trong `projects/olkit/src/lib`. `bg-white` là màu thô, không phải token: nền đặc phải là `bg-neutral-primary` / `bg-*-surface`. Rà hết 261 lượt; chỗ nào cố ý trắng ở cả hai chế độ (ví dụ nút trên ảnh) thì ghi chú tại chỗ.

Mở rộng phép đo tối cho **60 route** trong script mục 9 (đã có sẵn cột "tối").

## 17. Màu bậc số trong thư viện (không token)

| File | Lượt | Ghi chú |
|---|---|---|
| `chart/chart.component.html` | 106 | bảng màu biểu đồ — Figma có palette chart không? Nếu có, tokenize; không thì tách thành hằng `CHART_PALETTE` một chỗ |
| `button/button.component.ts` | 30 | `purple-600/700`, `gray-200/700/800/900` — `ButtonColor` có `purple`? Figma ol-button có màu tím không? Nếu không → xoá màu |
| `speed-dial/speed-dial.component.ts` | 21 | `yellow-500`, `rose-700`, `emerald-700`, `*-300` ring — phải là `warning`/`danger`/`success` token |
| `banner/ol-banner.component.ts` | 18 | `yellow-800/950`, `from-brand-600 to-purple-600` (gradient) |
| `jumbotron`, `banner/DEMO.html`, `accordion/DEMO.html` | 13 / 13 / 9 | hai file `DEMO.html` trong lib là rác — không được ship, xoá |
| `spinner`, `carousel`, `tooltip`, `tag-input`, `bottom-nav-item` | 8 / 8 / 6 / 6 / 6 | |
| 12 file khác | 1–4 | |

Memory của repo ghi: đợt trước đã giảm `brand-<số>` 121 → 62 "chỉ thay nơi hex khớp tuyệt đối". Nghĩa là số còn lại **chưa có token khớp hex** — với mỗi lượt: đọc hex thật của bậc số, tìm token cùng hex trong `tokens.css`; không có → hỏi Figma; Figma không có màu đó → component đang vẽ thứ Figma không có, xoá.

## 18. Tài liệu lạc hậu phải sửa cùng lượt

- `CLAUDE.md` "Two component generations coexist… both files declare selector `ol-alert`": **đã sai**. Thư mục `alert/`, `spinner/`, `tooltip/`, `toast/`, `skeleton/`, `banner/` chỉ còn file `ol-*.component.ts`; quét toàn lib **0 selector trùng**. Xoá đoạn đó.
- `CLAUDE.md` "test target discovers nothing": kiểm lại theo mục 0.8.
- `CLAUDE.md` mục Icons "ba bộ": thực tế bốn (BUG-002 mục 8).
- `card-doc.component.ts:63-75` chú thích "xl ra 0px": sai, đo 12px (mục 6).
- `documents/docs-layout-plan.md:364` "xl/2xl là API thừa": sau mục 6 sẽ không còn đúng, cập nhật.
- `isolation.css` chỉ gác `ol-button` (34 luật) và `ol-download-app-button` (6). Sau khi sửa mục 5/6 (icon-shape, card, alert) thêm luật tương ứng, và ghi vào CLAUDE.md danh sách component được gác để lần sau không quên.

## 19. Bổ sung vào báo cáo cuối (mục 10)

9. Kết quả 5 guard sau khi sửa (tất cả phải 0 hoặc có ghi chú từng dòng còn lại).
10. Bảng mục 12 với cột "kết luận: nối dây / xoá / giữ vì …" điền đủ 28 dòng.
11. Số `bg-white` và màu bậc số trước/sau, kèm hex đã tra cho từng lượt giữ lại.

Thứ tự làm cập nhật: 0 → 7 → 5 → 6 → **12 (alert rounded cùng lúc với card)** → BUG-002 → 3.1 → 13 → 1 → 2 → 3.2 → 4 → 15 → 16 → 17 → 8 → BUG-001 (+3 chỗ cắt mới ở mục 14) → 18 → 9 → 10.
