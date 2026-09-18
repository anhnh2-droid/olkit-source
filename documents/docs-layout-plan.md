# Kế hoạch dựng lại giao diện docs app theo format reui.io

**Giai đoạn 1 — khảo sát. Chưa sửa gì.** Mọi số liệu dưới đây đo từ file thật
hoặc DOM thật, không suy từ tên.

---

## 1A. Hiện trạng docs app

### Số liệu

|                                         |        |
| --------------------------------------- | ------ |
| Nhóm sidebar                            | **6**  |
| Mục sidebar                             | **60** |
| Route docs                              | **61** |
| Thư mục `*-doc`                         | **61** |
| Component chung trong `src/app/common/` | **4**  |
| File spec trong `src/`                  | **0**  |

Sáu nhóm và số mục: `foundationList` 10 · `basicList` 9 · `formsList` 8 ·
`navigationList` 8 · `displayList` 13 · `feedbackList` 12.

Tên hiển thị: NỀN TẢNG · CƠ BẢN · BIỂU MẪU · ĐIỀU HƯỚNG · HIỂN THỊ · PHẢN HỒI.

### Đối chiếu ba chỗ — KHÔNG LỆCH

| chiều kiểm              | kết quả              |
| ----------------------- | -------------------- |
| sidebar có, route không | **không có**         |
| route có, sidebar không | **1 — `/dashboard`** |
| thư mục `*-doc` mồ côi  | **không có**         |

`/dashboard` **không phải lỗi**: là trang chủ, đích của redirect `''` và
wildcard `**`, được link từ logo. 61 thư mục ↔ 61 import, hiệu tập hợp rỗng cả
hai chiều.

_Cách kiểm_: đọc trọn `layout.ts` (325 dòng) và `app.routes.ts` (407 dòng), trích
bằng script Python rồi lấy hiệu tập hợp, có đối chứng dương trong script. Đọc
thêm cả 9 file `*-doc.routes.ts` để chắc `loadChildren` không giấu route con.

### Ba lỗi thật, đo được trên màn hình

**1. Mười mã node Figma đang hiện cho người dùng.** Đo DOM sau khi mở hết nhóm:

```
↳ Navbar (Thanh trên) 3279      ↳ Bảng (Tables) 3284
↳ Sidebar (Thanh bên) 3279      ↳ Biểu đồ (Charts) 3304
↳ Bottom Nav (Thanh dưới) 208   ↳ Stepper (Tiến trình) 110
```

Khác hẳn ngữ nghĩa với badge `New` ở `icon-shape`/`timepicker`/`autocomplete`.

**2. Mười ba `icon` khai mà không bao giờ render.** `feedbackList` khai 12 icon,
`basicList` khai 1 — nhưng template dùng `item.icon` **đúng 1 lần**, chỉ cho
nhóm NỀN TẢNG. Đo DOM: `aside a ol-icon` = **0** sau khi mở hết 50 link. Chúng
chỉ sống trong bảng lệnh ⌘K.

**3. `layout.html` 498 dòng, lặp 6 khối `Group 1..6`.** Thêm một nhóm phải sửa ba
chỗ: mảng TS + signal `*Expanded` + khối HTML. Trong khi `commandGroups`
(`layout.ts`) đã chứng minh 6 nhóm mô tả được bằng **một mảng dữ liệu**.

### `src/app/common/` — 4 component, 0 test

| component        | selector             | dùng ở  |
| ---------------- | -------------------- | ------- |
| `doc-example`    | `app-doc-example`    | 51 file |
| `doc-api-table`  | `app-doc-api-table`  | 50 file |
| `doc-playground` | `app-doc-playground` | 5 file  |
| `figma-link`     | `app-figma-link`     | 55 file |

**`doc-example` đã có**: khung preview riêng · 3 mức viewport
(desktop/tablet/mobile) · tab HTML ↔ TypeScript trong khối code · nút copy
(timeout 2000ms) · syntax highlight tự viết bằng regex.

**`doc-example` chưa có**: nút chuyển sáng/tối ngay trong preview (đo: 0 lượt
nhắc `dark`/`theme` trong template — toggle nằm ở cấp layout). Không phải tab
preview↔code mà là **toggle mở rộng**: preview luôn hiện, code thêm vào bên dưới.

**`doc-api-table` đã có**: 3 bảng độc lập — Properties 4 cột
(`Property`/`Type`/`Default`/`Description`), Events 3 cột, Methods 4 cột. Ba
interface `DocApiProperty`/`DocApiEvent`/`DocApiMethod`.

**`doc-api-table` có một dead input**: khai `title = input<string>('API Reference')`
nhưng template **hardcode** chuỗi `API Reference` ở dòng 9. Truyền `title="..."`
không có tác dụng. Cùng họ lỗi `ol-footer.container` đã sửa ở lô trước.

**Chưa có hạ tầng cho**: ma trận variant (hiện viết tay lặp lại ở `icon-shape-doc`,
`tabs-doc`, `buttons-doc`) và thumbnail/card duyệt blocks.

---

## 1B. Khảo sát reui (đo qua Playwright DOM, không đọc HTML thô)

### Trang `/components`

- Sidebar là **danh sách phẳng theo abc**, **KHÔNG chia nhóm con**.
- Đầu sidebar: **"All Components 1105"** → nhãn "Categories" → **74 danh mục**.
- Mỗi mục = tên + **số đếm ví dụ**: Button 61 · Button Group 57 · Input Group 40
  · Avatar 35 · Data Grid 34 · Select 33 …
- Tổng số đếm 74 mục = **1105**, khớp đúng con số ở đầu → số liệu tin được.

### Trang component lẻ (`/components/badge`)

- **KHÔNG có bảng API** — đo được **0** thẻ `<table>`.
- **KHÔNG có mục lục** — 0 link `#`.
- Cấu trúc: H1 tên → H2 mô tả SEO → H3 _What is / Why Use / Features_ → H2
  _Integrating with Other Components_ → H2 **FAQ** (6 câu) → H2 CTA bán Pro.
- Mỗi khối demo có bốn nút: **Customize preview · Copy registry URL · View code**,
  toàn trang có **Toggle light or dark mode**.
- 0 thẻ `<pre>`/`<code>` lúc tải → code chỉ hiện sau khi bấm _View code_.

> **Kết luận ngược với giả định ban đầu**: trang component của reui thiên về
> **marketing/SEO**, không phải tài liệu kỹ thuật. Nó **không có** bảng API và
> **không có** ma trận variant — chỉ có nhiều ví dụ rời kèm số đếm.
>
> Nghĩa là hai thứ anh muốn (bảng API, ma trận variant) **không copy từ reui
> được**. olkit đã có `doc-api-table` — tức đang **hơn** reui ở điểm này.

### Trang `/blocks`

- Chia **6 nhóm lớn** qua đường dẫn: `application` · `marketing` · `ecommerce`
  · `solutions` · `ai-agents` · `data-grid`.
- **56 danh mục**. Nhóm `application` có số đếm rõ: Card 43 · Chart 30 · App
  Shell 21 · Auth 20 · Settings 16 · Stats 15 · Dialog 14 · Empty State 14 …
- **224 ảnh thumbnail**, **0 iframe** → lưới dùng **ảnh tĩnh**, không nhúng
  trang thật.
- Nhóm ngoài `application` gắn nhãn "N Pro blocks" (trả phí).

### Thứ đáng copy thật

1. **Số đếm ví dụ cạnh tên mục** trong sidebar.
2. **Nút copy / xem code** ngay trên mỗi khối demo — olkit đã có.
3. **Toggle sáng-tối ngay trong preview** — olkit chưa có.
4. **Lưới thumbnail cho blocks** với lọc theo nhóm — olkit chưa có.
5. **Hai trang riêng** `/components` và `/blocks`, mỗi trang một sidebar.

---

## 1C. Đề xuất

### Đối chiếu danh mục

|                                 |             |
| ------------------------------- | ----------- |
| reui có → olkit **đã có** trang | **61 / 74** |
| reui có → olkit **chưa có**     | **13**      |
| olkit có → reui **không có**    | **22**      |

**13 cái reui có mà olkit chưa** — tất cả đều đã bị hoãn ở vòng trước vì cần
thư viện ngoài hoặc chưa có thiết kế Figma. **Ghi vào danh sách chờ, KHÔNG tự
thêm trong nhiệm vụ này**:

```
cascader · code-block · data-grid · event-calendar · filters · gantt · kanban
menubar · navigation-menu · phone-input · resizable · scrollspy · sortable
```

**22 cái olkit có mà reui không** — đều là nền tảng design system hoặc component
riêng của Ôn Luyện, **giữ nguyên**:

```
colors · typography · spacing · grid · radius-shadow · icons · patterns
illustrations · logo · navbar · sidebar · bottom-nav · banner · blocks
chat-bubble · clipboard · floating-label · footer · gallery · jumbotron
speed-dial · timepicker
```

### Bảng ánh xạ sidebar mới

Giữ **6 nhóm hiện có** — chúng đã hợp lý và bám design system, trong khi reui
chỉ là một danh sách phẳng. Thay đổi thật sự cần làm:

| việc                                       | từ → đến                                                                 |
| ------------------------------------------ | ------------------------------------------------------------------------ |
| Tách **Blocks** khỏi nhóm CƠ BẢN           | `basicList` 9 → 8 mục; Blocks thành **mục cấp cao riêng**, đặt trên cùng |
| Bỏ **10 badge mã node Figma**              | badge chỉ còn dùng cho `New`                                             |
| Thêm **số đếm ví dụ** mỗi mục              | như reui: "Buttons 12"                                                   |
| Render **icon cho cả 6 nhóm**              | hiện chỉ nhóm 1; hoặc bỏ hẳn 13 icon chết                                |
| Gộp 6 khối HTML lặp thành **một vòng lặp** | 498 dòng → khoảng 150                                                    |

### Cấu trúc trang docs mới

Thứ tự từng phần, gộp cái tốt của cả hai bên:

1. **Tiêu đề** + mô tả một câu + `app-figma-link`
2. **Playground** (nếu có) — olkit đã có `doc-playground`
3. **Ví dụ** theo `app-doc-example` — _cần thêm_: toggle sáng/tối trong preview
4. **Ma trận variant** — _cần component mới_ `app-doc-variant-matrix`
5. **Bảng API** theo `app-doc-api-table` — _cần sửa_: dead input `title`
6. **Lưu ý khi dùng** — phần "What Not To Do" học từ reui

### Component chung cần làm ở Giai đoạn 2

| component            | trạng thái  | việc                                             |
| -------------------- | ----------- | ------------------------------------------------ |
| `doc-example`        | có          | thêm toggle sáng/tối trong preview; thêm spec    |
| `doc-api-table`      | có          | sửa dead input `title`; thêm spec                |
| `doc-variant-matrix` | **chưa có** | dựng mới — bảng size × color sinh từ dữ liệu     |
| `doc-block-card`     | **chưa có** | dựng mới — thumbnail + lọc nhóm cho trang blocks |

**Cả bốn phải có spec Vitest.** Hiện `src/` có **0 spec** — sẽ phải cấu hình
target test cho docs app, vì target hiện tại chỉ nhắm `projects/olkit`.

---

## Ghi nhận: việc thuộc `projects/olkit/`, KHÔNG tự sửa

Nhiệm vụ giới hạn ở `src/`. Ghi lại đây để xử lý riêng:

### ✅ `ol-card` — ĐÃ SỬA (kiểm lại 2026-09-16)

`card.component.html:31` nay gộp ba giá trị bằng `||`:
`[class.rounded-md]="rounded() === 'md' || rounded() === 'xl' || rounded() === '2xl'"`,
và `check:binding` gác không cho tái phát. Mô tả dưới đây giữ làm lịch sử.

**1. Ba `[class.rounded-md]` trùng tên.**
[card.component.html](../projects/olkit/src/lib/card/card.component.html) dòng
13–16 khai `rounded-md` ba lần cho `md`, `xl`, `2xl`. Angular gộp binding trùng
tên, **cái sau thắng** ([[angular-class-binding-trung-ten-bi-gop]]).

Đo DOM sáu hàng ma trận:

| rounded | đo được |                   |
| ------- | ------- | ----------------- |
| `none`  | 0px     | đúng              |
| `sm`    | 6px     | đúng              |
| `md`    | **0px** | ❌ mất            |
| `lg`    | 16px    | đúng              |
| `xl`    | **0px** | ❌ mất            |
| `2xl`   | 12px    | chỉ cái cuối sống |

Mặc định input là `'xl'` → **mọi `ol-card` không truyền `rounded` đều vuông góc**.

> Bản ghi trước của tôi nói "cả ba triệt tiêu" — **sai**. Ma trận cho thấy `2xl`
> vẫn chạy; chỉ `md` và `xl` mất. Số đo mới chính xác hơn suy luận cũ.

**2. Ba giá trị `variant` là API chết.** Template chỉ nhánh theo `selected` và
`disabled`, không hề đọc `flat`/`outline`/`interactive`. Đo sáu hàng ma trận:

```
default · flat · outline · interactive  →  CÙNG một chuỗi class, cùng #FFFFFF / #E5E7EB 1px
selected                                →  #F5F8FF / #2B4182 2px
disabled                                →  #F9FAFB, opacity 0.55
```

Sáu giá trị khai báo, **ba hình thật**. Bảng API của `card-doc` nay mô tả đúng
điều này; ma trận bày đủ sáu hàng để lỗi hiện ra thay vì bị giấu.

**Lô sửa riêng cần**: gộp nhánh radius thành bảng ánh xạ trong `computed()` thay
vì binding rời; quyết định `flat`/`outline`/`interactive` là bỏ khỏi type hay
implement. Spec khoá cả 6 giá trị mỗi trục, chạy đỏ trước khi sửa.

### ✅ `ol-alert` — ĐÃ SỬA (kiểm lại 2026-09-16)

`DEFAULT_ICONS` nay dùng `danger-circle`/`danger-triangle`, cả hai có thật
trong `olkit.registry.ts`. `ol-toast` từng giữ hai tên sai và hiện DẤU TÍCH cho
mọi loại — sửa ở commit `d132f62`, guard `check:icons` đã gỡ miễn trừ sai.
Mô tả dưới đây giữ làm lịch sử.

`DEFAULT_ICONS` trong [ol-alert.component.ts](../projects/olkit/src/lib/alert/ol-alert.component.ts#L29)
dùng **hai tên icon không tồn tại**:

```ts
const DEFAULT_ICONS: Record<AlertType, string> = {
  warning: 'exclamation-circle', // ❌ không có trong registry
  danger: 'exclamation-triangle', // ❌ không có trong registry
};
```

`ol-toast` (`AUTO_ICONS`, dòng 41) lặp lại đúng hai tên đó.

**Đo DOM** `/alerts` (cổng 4219, chốt chặn theme `#101828`): icon **95/116** —
21 phần tử `ol-icon` rỗng, tất cả nằm trong `ol-alert` type `warning` hoặc
`danger`. Trên `/toast` chưa lộ vì toast render theo sự kiện và không dựng
`ol-icon` khi chưa truyền `icon`.

**Sửa là hai chuỗi**: `danger-circle` và `danger-triangle` — cả hai có thật
trong registry (tra 13.179 khoá, có đối chứng dương).

**Vì sao `check:icons` không bắt suốt thời gian qua**: guard tra `icon: 'x'`,
nơi KHOÁ là `icon`. Ở bảng `Record<AlertType, string>` thì khoá là tên trạng
thái, **giá trị** mới là tên icon — ngược chiều hoàn toàn. Đã vá guard (nhánh
`BANG_TRA_ICON`, mẫu thử nhánh k+l), và hai ca này ghi vào `NO_THU_VIEN` để
guard vẫn gác phần còn lại. Thử phá xác nhận icon ma MỚI trong thư viện vẫn
exit 1.

### ✅ `ol-button-group` — ĐÃ SỬA (kiểm lại 2026-09-16)

`containerClasses()` nay đọc cả hai qua `SIZE_CLASSES[this.size()]` và
`COLOR_CLASSES[this.color()]` (dòng 132–133). Mô tả dưới đây giữ làm lịch sử.

[button-group.component.ts](../projects/olkit/src/lib/button-group/button-group.component.ts)
khai `size` và `color` đầy đủ kiểu, và `button-group-doc` mô tả chúng trong bảng
API. Nhưng `containerClasses()` **không đọc cái nào**:

```
grep -c "this.size()"  → 0
grep -c "this.color()" → 0
```

Template là `<ng-content />`; host chỉ mang class về khoảng cách, bo góc và
`shadow`. Kích cỡ và màu do **nút con tự đặt**.

**Đo DOM** `/button-group` (cổng 4219, chốt chặn theme `#101828`): ma trận bốn
giá trị `size` ra **duy nhất một chiều cao 34px**; ba giá trị `color` ra hình y
hệt nhau. Đối chứng: ma trận `orientation × shadow` cho đủ **4 tổ hợp khác nhau**
(row/column × có/không bóng) — hai trục đó sống thật.

**Cách sửa**: hoặc bỏ hai input khỏi type, hoặc implement chúng thành class cho
con (`[&>*]:h-8`, `[&>*]:bg-neutral-secondary`…). Lưu ý luôn: `ButtonGroupSize`
dùng `'l'` thay vì `'lg'` — lẻ loi giữa mọi component khác.

Trang docs nay nói đúng: playground chỉ còn ba trục sống, một ma trận bày trục
chết kèm giải thích, bảng API gắn ⚠️ cho cả hai.

### 🟡 34 nhảy bậc tiêu đề do component thư viện

Quét 61 trang, **763 thẻ tiêu đề**: phần docs app đã dọn về **0** (48 → 0), còn
**34 lượt** do component thư viện tự chọn bậc mà không biết ngữ cảnh trang:

- `ol-alert` render tiêu đề bằng `h4` → sau `h2` của trang thành h2→h4
- `ol-card` cũng `h4` · `ol-device-mockup` có chỗ `h5`
- `ol-jumbotron` render **`h1`** → trang `/jumbotron` có **5 thẻ h1** (4 demo + 1
  của trang)

Cách sửa gọn nhất là thêm input `headingLevel` (mặc định giữ nguyên bậc hiện
tại, để không đổi nết cũ) rồi render thẻ theo đó — nơi gọi biết ngữ cảnh, component
thì không.

### 🟡 136 nút thư viện không có tên đọc được

Quét đủ 61 trang, **2954 phần tử tương tác**: 136 nút/liên kết không có tên nào
mà trình đọc màn hình đọc được (không text, không `aria-label`, không `title`,
không `aria-labelledby`, không `label[for]`, không `svg title`).

Nặng nhất: `ol-button` icon-only 47 · `ol-dropdown` 29 · `ol-stepper` 19 ·
`ol-timepicker` 14 · `ol-autocomplete` 7 · `ol-carousel` 6 · `ol-tree` 6 ·
`ol-pagination` 4 · `ol-clipboard` 3.

**`ol-button` là ca đáng làm trước.** Template render `<button>` bên trong; đặt
`aria-label` trên thẻ `<ol-button>` KHÔNG tới được nút thật, nên nơi gọi không
có cách nào đặt tên. Cần thêm `ariaLabel = input<string>('')` rồi
`[attr.aria-label]` xuống `<button>` — hoặc cho phép chuyển tiếp thuộc tính.

Phần docs app đã dọn xong: **26 → 0** (xem commit cùng lô).

### 🟡 121 lượt `brand-<số>` trong thư viện

Cả hai guard màu đều **mù với `brand`**: mẫu chỉ liệt kê màu Tailwind
(`gray|red|green|…`), mà `brand` là màu riêng của olkit. Docs app đã mở rộng mẫu
và dọn **887 → 53**; thư viện còn **121 lượt / 19 thư mục**:

```
forms 45 · datepicker 14 · bottom-nav 9 · banner 7 · breadcrumb 6
navbar 5 · accordion 5 · pagination 4 · (11 thư mục còn lại)
```

**Bảng ánh xạ đã đo sẵn** (`getComputedStyle`, cổng 4219, đối chứng âm ra
`#000000`) — lô sau dùng thẳng:

| màu thô                               | hex       | token                        |
| ------------------------------------- | --------- | ---------------------------- |
| `bg-brand-50`                         | `#F5F8FF` | `bg-brand-softer`            |
| `bg-brand-100`                        | `#E3EAFF` | `bg-brand-soft`              |
| `bg-brand-200` · `border-brand-200`   | `#D2DCFA` | `border-brand-subtle`        |
| `bg-brand-700` · `text-brand-700`     | `#2B4182` | `bg-brand` · `text-fg-brand` |
| `text-brand-800` · `border-brand-800` | `#203165` | `bg-brand-strong`            |

**Hai họ KHÔNG có token, giữ bậc số**: `outline-*` và `shadow-*` màu. Đo cả 6
biến thể `outline-brand*` và 3 `shadow-brand*` — tất cả trả `#000000`/`none` y
hệt class bịa, tức `@theme` không emit hai họ này.

### Ghi nhận nhỏ

- ~~`CardRadius` khai 6 giá trị nhưng template chỉ ánh xạ ra 4 class khác nhau,
  tức `xl`/`2xl` là API thừa.~~ **Lạc hậu** (2026-09-13): nguyên nhân thật là ba
  `[class.rounded-md]` trùng tên, đã sửa. `xl`/`2xl` cùng ra 12px là **đúng
  Figma** — hai token đó cùng alias tới một primitive, không phải API thừa.

## Ghi nhận: cảnh báo trong nhiệm vụ đã lạc hậu

Nhiệm vụ ghi _"target test đang hỏng — tsconfig.spec.json không include
projects/olkit/src nên runner tìm 0 test"_. **Không còn đúng**: `tsconfig.spec.json`
nằm trong `projects/olkit/` nên `src/**/*.spec.ts` là đường dẫn tương đối, trỏ
đúng chỗ. Chạy thật: **81 file spec trên đĩa = 81 file runner tìm thấy**,
1073 test xanh. `CLAUDE.md` còn ghi cảnh báo cũ này, nên sửa.

---

## Giai đoạn 5 — Figma: trang "⤷ Bố cục trang tài liệu (Docs)"

Trang mới `5913:2035`, đặt ngay sau "⤷ Tiện ích (Utilities)". **Bốn frame**, dựng
sau khi mã xong và test xanh, đúng thứ tự nhiệm vụ yêu cầu.

| frame                      | id          | khổ       | nội dung                        |
| -------------------------- | ----------- | --------- | ------------------------------- |
| Bố cục 1 · Trang component | `5913:2036` | 1440×1440 | sidebar 280 + 5 khối nội dung   |
| Bố cục 2 · Trang Blocks    | `5918:3`    | 1440×1126 | lưới 15 thẻ + 9 nút lọc         |
| Bố cục 3 · chế độ tối      | `5920:3`    | 1440×1440 | y hệt bố cục 1, đổi mode biến   |
| Bố cục 4 · Mobile          | `5921:3`    | 390×900   | một cột, ☰, ma trận cuộn ngang |

Năm khối của trang component khớp đúng thứ tự đã chốt ở mục "Cấu trúc trang docs
mới": tiêu đề + `app-figma-link` → `app-doc-playground` → `app-doc-example`
(thanh công cụ · xem trước · khối code) → `app-doc-variant-matrix` → ba bảng của
`app-doc-api-table`.

**Mọi con số đọc từ mã, không bịa.** Sidebar 6 nhóm với số đếm thật lấy từ
`layout.ts` (10 · 8 · 8 · 8 · 13 · 12 = 59, cộng Blocks = 60). Bản vẽ đầu tôi lấy
tên nhóm blocks từ reui (`empty-state`, `faq`, `hero`) — **sai**; đọc
`blocks-doc.component.ts` mới ra 8 nhóm tiếng Việt thật (Trạng thái · Nội dung ·
Tiếp thị · Dữ liệu · Biểu mẫu · Thẻ · Trình bày · Khung) và đủ **15** block, đã
vẽ lại.

**Chế độ tối không sửa layer nào** — chỉ
`setExplicitVariableModeForCollection(Themes, 'Modern (dark)')` trên frame. Ảnh
chụp xác nhận toàn bộ nền, chữ, viền lật.

### Nghiệm thu

- **399/405 fill bound biến**; 6 fill hex chết.
- 4 trong 6 là khối code nền tối (`#0B0F19`/`#E5E7EB`) — chủ đích, khớp
  `doc-example.component.html:104,107`.
- 2 còn lại là **lỗi thật**: `createAutoLayout` đặt fill trắng mặc định cho frame
  `Nút công cụ` mà tôi quên xoá. Trắng cứng **không lật** ở mode tối — ảnh bố cục 3
  cho thấy vệt sáng giữa nền tối. Đã xoá, chụp lại xác nhận.
- Đối chứng dương nằm trong phép đo: tổng fill phải > 200, đo được 405.

> **Phép đo sai thứ mười ba — đọc ảnh đã co.** Tôi báo hai lỗi từ thumbnail
> 1200px của frame 1440: "khối code tràn khỏi khung" và "sidebar không có nền".
> Đo số: `tranPhai: 0`, `clipsContent: true`, sidebar **có** bind
> `bg-neutral-secondary`. Cả hai đều sai — ở tỉ lệ co, viền 1px và bo 12px biến
> mất. Chụp riêng node ở `scale: 1` mới thấy đúng. **Ảnh thu nhỏ không đủ để kết
> luận lỗi hình học; phải đo số hoặc chụp đúng tỉ lệ.**
