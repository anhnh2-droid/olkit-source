# Đối chiếu olkit ↔ reui.io

> **Đo lần gần nhất: 2026-09-25.** Nguồn: `https://reui.io/r/registry.json`
> (1,92 MB, **1805 mục** — 77 `registry:ui`, 1724 `registry:block`, 4 hook).
> Phía olkit đọc từ file thật: `public-api.ts`, 50 thư mục `lib/`,
> **111 selector** `ol-*` (kể cả directive), 165 file spec.
>
> Trang reui render bằng JS nên `WebFetch` chỉ lấy được title; mọi số liệu
> dưới đây lấy từ `registry.json`, không phải từ trang hiển thị.
>
> **Bảng này hết hạn nhanh.** Bản 2026-09-15 sai 10/22 mục chỉ sau mười ngày.
> Trước khi tin số nào, xem ngày đo ở mục 1 và chạy lại lệnh tái lập ở đó.
>
> **Cập nhật 2026-09-26:** 7 mục ở 1.4 đã làm xong, **olkit 67 / 81**. Con số
> 81 vẫn là của lần đo 2026-09-25 — reui thêm 86 mục trong mười ngày trước đó,
> nên đừng coi 81 là số hiện tại của reui mà không đo lại.

---

## 0. Điều lấy và điều KHÔNG lấy

**Lấy**: danh mục component · bố cục và luồng của block · hình dạng API (tên
prop, variant, size, slot) · cấu trúc trang docs.

**Không lấy**: code React (viết mới bằng Angular signal standalone OnPush) ·
màu/spacing/radius/shadow của reui · class string dài.

reui khai đúng **14 biến màu**, toàn Tailwind trần (`--color-red-800`,
`--color-emerald-500`) — không mượn được, phải dùng token olkit.

License reui: **MIT** (nêu trong README; repo không có file `LICENSE` ở nhánh
main). Giữ attribution ở `NOTICE` hoặc README khi tham chiếu.

---

## 1. Bảng chính — 81 primitive của reui

> **Đo lại 2026-09-25.** Bản trước (2026-09-15) đã lạc hậu: **10/22 mục** nó
> liệt là "thiếu" nay đã làm xong (`label`, `field`→`ol-helper`,
> `toggle-group`, `empty`, `separator`, `alert-dialog`, `command`,
> `scroll-area`, `aspect-ratio`, `number-field`→`ol-input-counter`). Nó còn tự
> mâu thuẫn: xếp `radio-group` vào CẢ bảng "tên khác, không phải thiếu" lẫn
> bảng "thật sự thiếu".
>
> Bài học: bảng đối chiếu phải ghi **ngày đo** và **lệnh tái lập**, nếu không
> lần sau người đọc tin vào số cũ.
>
> Tái lập:
>
> ```bash
> curl -sL -o /tmp/reui.json https://reui.io/r/registry.json
> # primitive = tên rút từ nhóm demo `c-<tên>-<số>`
> ```
>
> Registry 2026-09-25: **1805 mục** (trước 1719) — 77 `registry:ui`,
> 1724 `registry:block`, 4 hook. Primitive rút được: **81** (trước 74).

**Đo 2026-09-25: olkit có 60 · thiếu 21.** Nhưng 21 không phải 21 việc — và
7 trong số đó đã làm xong ngày 2026-09-26 (xem 1.4), nên số hiện tại là
**67 / 81**:

### 1.1 ĐÃ CÓ dưới tên khác — 3

| reui           | olkit                                                   | bằng chứng                                                                                  |
| -------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `context-menu` | `ol-dropdown trigger="context"`                         | `dropdown.component.ts:26` — neo vào con trỏ qua mốc ẩn 0×0, chặn menu mặc định trình duyệt |
| `hover-card`   | `ol-popover trigger="hover"` + `openDelay`/`closeDelay` | `popover.component.ts:18,74` — chú thích nói thẳng đây là hover-card                        |
| `input-group`  | `ol-input` `prefixText`/`suffixText`/`addOnIcon`        | `input.component.ts:78-83`                                                                  |

### 1.2 GỠ CÓ CHỦ ĐÍCH — 1, không làm lại

`native-select` — `ol-select` từng là `<select>` gốc bọc khung Figma, đã viết
lại thành listbox để có tìm kiếm / đa chọn / gom nhóm / cuộn ảo
(`select.component.ts:97-102`). Làm lại là đi lùi.

### 1.3 CẦN PACKAGE NGOÀI — 10, ngoài phạm vi

`cascader` · `code-block` · `data-grid` · `event-calendar` · `filters` ·
`gantt` · `kanban` · `sortable` · `phone-input` · `questionnaire`.

Lệnh cấm thêm dependency. Xem mục 4.

### 1.4 CÒN LẠI — 7 mục làm được: **ĐÃ LÀM HẾT 2026-09-26**

Cả bảy đã vào thư viện. Ghi lại **cái gì thật sự phải viết** và **cái gì lộ ra
khi đo** — phần sau mới là phần khó đoán trước.

| mục               | làm thế nào                                                                                    | bẫy lộ ra khi đo                                                                                                                                                    |
| ----------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `item`            | component mới `ol-item`: dẫn đầu · tiêu đề + mô tả · hành động                                 | `(click)` và `(keydown.enter)` cùng thẻ thì Angular suy `$event` theo listener ĐẦU — phải dùng `(keydown)` trần rồi tự lọc phím                                     |
| `scrollspy`       | `ol-scrollspy` + `IntersectionObserver`, đánh dấu mục cuối khi cuộn tới đáy                    | "không đánh dấu" là do nội dung mẫu quá ngắn (98px cuộn được), không phải do mã                                                                                     |
| `resizable`       | `ol-resizable`, `ratio` theo PHẦN TRĂM, `role="separator"` + mũi tên/Home/End                  | `model()` tự sinh `<tên>Change`, nên output phải tên khác gốc: `ratio` + `resizeEnd`. Vùng bấm vạch 6px vi phạm WCAG 2.5.8 — thẻ ngoài 24px, màu vào `span` con 6px |
| `icon-stack`      | `ol-icon-stack` dùng biến thể con Tailwind `*:size-8 *:ring-2`                                 | `reverse` phải là `flex-row-reverse`, KHÔNG phải `z-index`; và backtick trong chú thích HTML đóng sớm template literal                                              |
| `navigation-menu` | mở rộng `ol-nav-dropdown`: thêm `columns: 1\|2\|3\|4` và `fullWidth`, gom vào `panelClasses()` | dưới `md` luôn một cột — hai cột trên màn 390px là mỗi cột 150px, chữ vỡ giữa từ                                                                                    |
| `frame`           | `ol-frame` bọc nhiều panel, `stacked` dùng `divide-y` + `overflow-hidden`                      | `divide-y` đặt `border-bottom` chứ không `border-top` — phép đo đầu tìm sai thuộc tính nên báo "không có đường kẻ"                                                  |
| `menubar`         | `ol-menubar`: `role="menubar"`, mũi tên ngang, rê sang menu kế là mở luôn, một panel cùng lúc  | mũi tên phải BỎ QUA menu `disabled` — nút gốc `disabled` không nhận `.focus()`, nhấn End là tiêu điểm rơi về `<body>`                                               |

**Ba quyết định thiết kế đáng ghi lại:**

1. **`menubar` giữ panel TRONG cây DOM**, không treo ra `<body>` như
   `ol-dropdown`. Thanh menu nằm ngay dưới tiêu đề, không bị `overflow: hidden`
   của khung cha cắt — nên Tab đi vào panel theo thứ tự tài liệu, khỏi phải làm
   lại toàn bộ cách xử lý Tab mà `ol-dropdown` đã phải làm.

2. **`context-menu` của reui không thành component riêng.** Nó là
   `ol-dropdown trigger="context"` — neo vào con trỏ qua mốc ẩn 0×0. Xem 1.1.

3. **Click-ngoài đi qua `OlOverlayContainer.register(close, contains)`**, không
   component nào tự gắn `document:click`. Tự gắn thì một cú bấm nền đóng MỌI
   lớp đang mở.

**Trang docs:** `/resizable` và `/menubar` có trang riêng; `scrollspy` + `frame`
gộp `/utilities`; `icon-stack` gộp `/icon-shape`; `item` gộp `/list-group`;
mega-menu nằm trong `/navbar`. Mọi ánh xạ khai ở
`scripts/ban-do-trang-docs.js` — **không khai thì 4 guard lặng lẽ bỏ qua
component mới**.

**Sau đợt này: olkit 67 / 81 primitive reui.** 14 còn lại = 10 cần package
ngoài (1.3) + 1 gỡ có chủ đích (1.2) + 3 đã có dưới tên khác (1.1).

### 1.5 Chiều ngược — olkit có mà reui KHÔNG: 22 component độc lập

`app-nav` · `avatar-group` · `backdrop` · `banner` · `bottom-nav` ·
`chat-container` · `clipboard` · `date-range-picker` · `device-mockup` ·
`download-app-button` · `floating-label` · `footer` · `gallery` · `icon` ·
`jumbotron` · `list-group` · `loading-overlay` · `navbar` ·
`rich-text-editor` · `speed-dial` · `tag-input` · `timepicker`

Phần lớn là component riêng của Ôn Luyện, không mượn từ đâu.

---

## 2. Block — 533 block thật / 57 nhóm

reui có 1638 mục `registry:block`, nhưng 1105 trong đó là **demo primitive**
(`c-button-1`…`c-button-61`). Block thật: **533**.

| Nhóm             | Số  |     | Nhóm                                    | Số         |
| ---------------- | --- | --- | --------------------------------------- | ---------- |
| `card`           | 43  |     | `kanban-board`                          | 10         |
| `chart`          | 30  |     | `product-card`                          | 10         |
| `app-shell`      | 21  |     | `schedule`                              | 10         |
| `auth`           | 20  |     | `onboarding`                            | 9          |
| `hero`           | 16  |     | `profile`                               | 9          |
| `settings`       | 16  |     | `timeline`                              | 9          |
| `stats`          | 15  |     | `dashboard`                             | 8          |
| `dialog`         | 14  |     | `checkout`                              | 7          |
| `empty-state`    | 14  |     | `wizard`                                | 7          |
| `navbar`         | 13  |     | `blog` · `faq` · `cta` · `contact`      | 6 mỗi nhóm |
| `ai-chat`        | 12  |     | `product-detail` · `receipt` · `review` | 6 mỗi nhóm |
| `form`           | 12  |     | `solution-*` (9 nhóm)                   | 1–11       |
| `list` · `sheet` | 11  |     | `data-grid-*` (7 nhóm)                  | 2–7        |

**Giai đoạn 3** dựng ở docs app (`src/`), không vào thư viện. Nhóm ít phụ thuộc
nhất, nên làm trước: `hero` · `cta` · `faq` · `contact` · `blog` · `stats` ·
`empty-state`.

---

## 3. Cấu trúc trang docs của reui

13 đề mục chuẩn (18/1719 mục có trường `docs`):

`## Purpose` · `## Best Fit` · `## Main Pieces` · `## Layout Grid` ·
`## How To Use` · `## Editing Model` · `## Real Data Integration` ·
`## ReUI Primitives Used` · `## shadcn Primitives Used` · `## Reused Blocks` ·
`## Third-Party Libraries` · `## What Not To Do` · `## LLM Guidance`

**Đáng mượn cho `doc-example`**: `## What Not To Do` và `## Best Fit`. olkit
hiện chỉ có ba khối "Định nghĩa / Dùng ở màn nào / Lưu ý khi dùng".

---

## 4. Hoãn — vẽ sau

`chart`/`sparkline` (đã hoãn từ vòng trước; Figma trang Charts bind 0/1710
fill) · `data-grid` · `event-calendar` · `gantt` · `kanban` · `sortable` ·
`cascader` · `filters` · `code-block` · `calendar` · `phone-input`.

Lý do: đều cần thư viện ngoài, hoặc vẽ Figma tốn công gấp nhiều lần code.

---

## 5. Trạng thái Figma — 45 trang component

Figma có 74 trang, trong đó 45 trang component. **31 component thiếu ở mục 1.3
không có trang Figma nào trùng tên**, trừ bốn ngoại lệ đã đánh dấu ✅/⚠️ ở bảng:
`ol-label`, `ol-helper`, `ol-toggle-group`, và `radio-group` nằm trong trang
Checkbox&radio.

Quy ước tên Figma: **giữ tiền tố `ol-`** (đã kiểm 8 trang, 100% theo lối này).
Chi tiết ở [`naming-convention.md` mục 6](./naming-convention.md).
