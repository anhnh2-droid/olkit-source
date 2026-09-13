# Kế hoạch dựng lại giao diện docs app theo format reui.io

**Giai đoạn 1 — khảo sát. Chưa sửa gì.** Mọi số liệu dưới đây đo từ file thật
hoặc DOM thật, không suy từ tên.

---

## 1A. Hiện trạng docs app

### Số liệu

| | |
|---|---|
| Nhóm sidebar | **6** |
| Mục sidebar | **60** |
| Route docs | **61** |
| Thư mục `*-doc` | **61** |
| Component chung trong `src/app/common/` | **4** |
| File spec trong `src/` | **0** |

Sáu nhóm và số mục: `foundationList` 10 · `basicList` 9 · `formsList` 8 ·
`navigationList` 8 · `displayList` 13 · `feedbackList` 12.

Tên hiển thị: NỀN TẢNG · CƠ BẢN · BIỂU MẪU · ĐIỀU HƯỚNG · HIỂN THỊ · PHẢN HỒI.

### Đối chiếu ba chỗ — KHÔNG LỆCH

| chiều kiểm | kết quả |
|---|---|
| sidebar có, route không | **không có** |
| route có, sidebar không | **1 — `/dashboard`** |
| thư mục `*-doc` mồ côi | **không có** |

`/dashboard` **không phải lỗi**: là trang chủ, đích của redirect `''` và
wildcard `**`, được link từ logo. 61 thư mục ↔ 61 import, hiệu tập hợp rỗng cả
hai chiều.

*Cách kiểm*: đọc trọn `layout.ts` (325 dòng) và `app.routes.ts` (407 dòng), trích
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

| component | selector | dùng ở |
|---|---|---|
| `doc-example` | `app-doc-example` | 51 file |
| `doc-api-table` | `app-doc-api-table` | 50 file |
| `doc-playground` | `app-doc-playground` | 5 file |
| `figma-link` | `app-figma-link` | 55 file |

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
- Cấu trúc: H1 tên → H2 mô tả SEO → H3 *What is / Why Use / Features* → H2
  *Integrating with Other Components* → H2 **FAQ** (6 câu) → H2 CTA bán Pro.
- Mỗi khối demo có bốn nút: **Customize preview · Copy registry URL · View code**,
  toàn trang có **Toggle light or dark mode**.
- 0 thẻ `<pre>`/`<code>` lúc tải → code chỉ hiện sau khi bấm *View code*.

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

| | |
|---|---|
| reui có → olkit **đã có** trang | **61 / 74** |
| reui có → olkit **chưa có** | **13** |
| olkit có → reui **không có** | **22** |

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

| việc | từ → đến |
|---|---|
| Tách **Blocks** khỏi nhóm CƠ BẢN | `basicList` 9 → 8 mục; Blocks thành **mục cấp cao riêng**, đặt trên cùng |
| Bỏ **10 badge mã node Figma** | badge chỉ còn dùng cho `New` |
| Thêm **số đếm ví dụ** mỗi mục | như reui: "Buttons 12" |
| Render **icon cho cả 6 nhóm** | hiện chỉ nhóm 1; hoặc bỏ hẳn 13 icon chết |
| Gộp 6 khối HTML lặp thành **một vòng lặp** | 498 dòng → khoảng 150 |

### Cấu trúc trang docs mới

Thứ tự từng phần, gộp cái tốt của cả hai bên:

1. **Tiêu đề** + mô tả một câu + `app-figma-link`
2. **Playground** (nếu có) — olkit đã có `doc-playground`
3. **Ví dụ** theo `app-doc-example` — *cần thêm*: toggle sáng/tối trong preview
4. **Ma trận variant** — *cần component mới* `app-doc-variant-matrix`
5. **Bảng API** theo `app-doc-api-table` — *cần sửa*: dead input `title`
6. **Lưu ý khi dùng** — phần "What Not To Do" học từ reui

### Component chung cần làm ở Giai đoạn 2

| component | trạng thái | việc |
|---|---|---|
| `doc-example` | có | thêm toggle sáng/tối trong preview; thêm spec |
| `doc-api-table` | có | sửa dead input `title`; thêm spec |
| `doc-variant-matrix` | **chưa có** | dựng mới — bảng size × color sinh từ dữ liệu |
| `doc-block-card` | **chưa có** | dựng mới — thumbnail + lọc nhóm cho trang blocks |

**Cả bốn phải có spec Vitest.** Hiện `src/` có **0 spec** — sẽ phải cấu hình
target test cho docs app, vì target hiện tại chỉ nhắm `projects/olkit`.

---

## Ghi nhận: việc thuộc `projects/olkit/`, KHÔNG tự sửa

Nhiệm vụ giới hạn ở `src/`. Ghi lại đây để xử lý riêng:

### 🔴 `ol-card` mất hoàn toàn bo góc — mọi thẻ trong dự án đang vuông

[card.component.html](../projects/olkit/src/lib/card/card.component.html) dòng
13–16 khai **ba** binding trùng tên:

```html
[class.rounded-md]="rounded() === 'md'"
[class.rounded-lg]="rounded() === 'lg'"
[class.rounded-md]="rounded() === 'xl'"
[class.rounded-md]="rounded() === '2xl'"
```

Angular gộp `[class.X]` trùng tên, **cái sau thắng, cái trước mất im lặng**
([[angular-class-binding-trung-ten-bi-gop]]). Ba nhánh `md`/`xl`/`2xl` triệt tiêu
lẫn nhau.

**Đo DOM** (cổng 4219, `/card`, chốt chặn theme đạt): khung render ra

```
class="relative border text-heading flex-col shadow-xs bg-neutral-primary border-default"
```

— **không có class `rounded-*` nào**, `borderTopLeftRadius` = **0px**. Mặc định
input là `'xl'` nên **mọi `ol-card` trong toàn bộ dự án đang vuông góc**.

Build xanh, không cảnh báo. 16 thẻ trên `/card` đều vuông mà không ai thấy — cùng
họ với `ol-device-mockup` nuốt nội dung (lô 10) và `ol-footer.container` chết (lô 16).

**Lô sửa riêng cần**: gộp ba nhánh thành bảng ánh xạ trong `computed()` thay vì
binding rời; spec khoá **cả 6 giá trị** `CardRadius`, chạy đỏ trước khi sửa. Ánh
xạ theo Figma: `xl`/`2xl` (24px) không có node nào dùng → về 12px như vòng 14 đã chốt.

### Ghi nhận nhỏ

- `CardRadius` khai 6 giá trị nhưng template chỉ ánh xạ ra 4 class khác nhau
  (`none`/`sm`/`md`/`lg`), tức hai giá trị `xl`/`2xl` là API thừa.

## Ghi nhận: cảnh báo trong nhiệm vụ đã lạc hậu

Nhiệm vụ ghi *"target test đang hỏng — tsconfig.spec.json không include
projects/olkit/src nên runner tìm 0 test"*. **Không còn đúng**: `tsconfig.spec.json`
nằm trong `projects/olkit/` nên `src/**/*.spec.ts` là đường dẫn tương đối, trỏ
đúng chỗ. Chạy thật: **81 file spec trên đĩa = 81 file runner tìm thấy**,
1073 test xanh. `CLAUDE.md` còn ghi cảnh báo cũ này, nên sửa.
