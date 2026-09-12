# Đối chiếu olkit ↔ reui.io

> Khảo sát tháng 9/2026. Nguồn: `https://reui.io/r/registry.json` (1,78 MB,
> 1719 mục — 77 `registry:ui`, 1638 `registry:block`, 4 hook).
> Phía olkit đọc từ file thật: `public-api.ts` (85 dòng export, 85/85 resolve
> được), 45 thư mục `lib/`, 93 selector `ol-*`, 64 file spec.
>
> Trang reui render bằng JS nên `WebFetch` chỉ lấy được title; toàn bộ số liệu
> dưới đây lấy từ `registry.json` và sitemap, không phải từ trang hiển thị.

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

## 1. Bảng chính — 74 primitive của reui

74 primitive rút từ nhóm demo `c-<tên>-<số>` trong registry.

### 1.1 Đã có, chỉ cần đối chiếu variant — 29

`accordion` · `alert` · `autocomplete` · `avatar` · `badge` · `breadcrumb` ·
`button` · `button-group` · `card` · `carousel` · `chart` · `checkbox` ·
`drawer` · `input` · `kbd` · `pagination` · `popover` · `progress` · `rating` ·
`select` · `skeleton` · `spinner` · `stepper` · `table` · `tabs` · `textarea` ·
`timeline` · `toggle` · `tree`

### 1.2 Đã có nhưng reui gọi tên khác — 14 cặp, KHÔNG phải thiếu

| reui | olkit | | reui | olkit |
|---|---|---|---|---|
| `dialog` | `ol-modal` | | `combobox` | `ol-autocomplete` |
| `sheet` | `ol-drawer` | | `input-otp` | `ol-otp-input` |
| `switch` | `ol-toggle` | | `radio-group` | `ol-radio` |
| `slider` | `ol-range` | | `file-upload` | `ol-file-input` |
| `sonner` | `ol-toast` | | `date-selector` | `ol-datepicker` |
| `tooltip` | `[olTooltip]` | | `collapsible` | `ol-collapse` |
| `dropdown-menu` | `ol-dropdown` | | `icon-tile` | `ol-icon-shape` |

Giữ tên `ol-*` hiện có, không đổi API đang chạy. Ghi vào
[`naming-convention.md`](./naming-convention.md).

### 1.3 Thật sự thiếu — 31

#### A. Làm được ngay, KHÔNG cần package ngoài — 22

| Component | Demo reui | Figma | Ưu tiên | Ghi chú |
|---|---|---|---|---|
| `label` | 13 | ✅ `ol-label` #1149:94727 (3 variant) | **P0** | Figma đã vẽ, code thiếu |
| `field` | 11 | ✅ `ol-helper` #1149:94741 (5 variant) | **P0** | Figma đã vẽ |
| `toggle-group` | 16 | ⚠️ `ol-toggle-group` #1149:54513 | **P0** | Figma có, code chưa |
| `radio-group` | 17 | ⚠️ trong trang Checkbox&radio | **P0** | |
| `empty` | 20 | ❌ | P1 | trạng thái rỗng, dùng lại nhiều |
| `separator` | 6 | ❌ | P1 | |
| `alert-dialog` | 14 | ❌ | P1 | dựng trên `ol-modal` |
| `input-group` | 40 | ⚠️ `ol-input` Type=Add-on/Inner button | P1 | |
| `number-field` | 6 | ⚠️ `ol-input-counter` gần nghĩa | P1 | |
| `context-menu` | 10 | ❌ | P1 | |
| `hover-card` | 8 | ❌ | P1 | |
| `command` | 8 | ❌ | P1 | bảng lệnh ⌘K |
| `scroll-area` | 5 | ❌ | P2 | |
| `aspect-ratio` | 8 | ❌ | P2 | |
| `item` | 12 | ❌ | P2 | |
| `menubar` | 5 | ❌ | P2 | |
| `navigation-menu` | 4 | ❌ | P2 | |
| `native-select` | 6 | ❌ | P2 | |
| `resizable` | 10 | ❌ | P2 | |
| `scrollspy` | 2 | ❌ | P2 | |
| `icon-stack` | 6 | ❌ | P2 | |
| `frame` | 19 | ❌ | P2 | |

#### B. Cần package ngoài — HOÃN, chờ duyệt từng cái — 9

| Component | Demo | Package reui dùng |
|---|---|---|
| `data-grid` | 34 | `@tanstack/react-table` + `@dnd-kit/*` |
| `calendar` | 30 | `react-day-picker`, `date-fns` |
| `code-block` | 27 | `shiki` |
| `cascader` | 20 | `@base-ui/react`, `@tanstack/react-virtual` |
| `filters` | 12 | `date-fns`, `@tanstack/react-table` |
| `phone-input` | 8 | `react-phone-number-input` |
| `sortable` | 8 | `@dnd-kit/*` |
| `gantt` | 7 | `@date-fns/tz`, `date-fns` |
| `kanban` | 6 | `@dnd-kit/*` |
| `event-calendar` | 5 | `@date-fns/tz`, `date-fns` |

Lệnh cấm thêm dependency → nhóm này thuộc mục "Hoãn — vẽ sau".

### 1.4 olkit có mà reui không — 64 selector

Phần lớn là **component con** (`accordion-item`, `modal-header`,
`drawer-footer`, `tree-node`, `carousel-slide`, `popover-content`…) và
**component riêng của Ôn Luyện** (`chat-bubble`, `device-mockup`, `jumbotron`,
`speed-dial`, `download-app-button`, `floating-label`, `bottom-nav`,
`icon-shape`, `clipboard`, `gallery`, `list-group`). Không cần làm gì.

---

## 2. Block — 533 block thật / 57 nhóm

reui có 1638 mục `registry:block`, nhưng 1105 trong đó là **demo primitive**
(`c-button-1`…`c-button-61`). Block thật: **533**.

| Nhóm | Số | | Nhóm | Số |
|---|---|---|---|---|
| `card` | 43 | | `kanban-board` | 10 |
| `chart` | 30 | | `product-card` | 10 |
| `app-shell` | 21 | | `schedule` | 10 |
| `auth` | 20 | | `onboarding` | 9 |
| `hero` | 16 | | `profile` | 9 |
| `settings` | 16 | | `timeline` | 9 |
| `stats` | 15 | | `dashboard` | 8 |
| `dialog` | 14 | | `checkout` | 7 |
| `empty-state` | 14 | | `wizard` | 7 |
| `navbar` | 13 | | `blog` · `faq` · `cta` · `contact` | 6 mỗi nhóm |
| `ai-chat` | 12 | | `product-detail` · `receipt` · `review` | 6 mỗi nhóm |
| `form` | 12 | | `solution-*` (9 nhóm) | 1–11 |
| `list` · `sheet` | 11 | | `data-grid-*` (7 nhóm) | 2–7 |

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
