# Quy ước đặt tên — `@edmicro/olkit`

> Rút từ code thật: 15 component đọc trọn + khảo sát định lượng trên 93 file
> `.component.ts` / 79 file `.component.html` / 64 file `.spec.ts`.
> Mỗi con số dưới đây đều có đối chứng dương khi đo.

---

## 0. Luật nền

- **Mã dùng tên tiếng Anh.** Chỉ chú thích và chuỗi hiển thị mới tiếng Việt.
  Áp dụng cho cả `.spec.ts` — spec cũng là mã.
- Component thư viện: selector `ol-<tên>`, thư mục `projects/olkit/src/lib/<tên>/`,
  kebab-case, không viết tắt.
- Code mới luôn dùng file `ol-*.component.ts`. Component có cả hai thế hệ file
  thì sửa bản `ol-*` và kiểm `index.ts` xem cái nào đang export.
- Docs app: prefix `app-`, thư mục `src/app/modules/docs/<tên>-doc/`, routes
  export hằng `<TÊN>_DOC_ROUTES`.

---

## 1. Nhất quán tuyệt đối — cứ thế mà theo

### 1.1 Không tiền tố `is`

`disabled` 20 `input()` + 9 `model()`; `isDisabled` = **0**. `loading` 3;
`isLoading` = **0**.

Ngoại lệ có lý do: `isOpen` dùng `model()` (7 lượt, modal/drawer) — `is` ở đây
gắn với trạng thái đóng/mở hai chiều, không phải thuộc tính.

### 1.2 `input()` vs `model()`

`model()` cho giá trị hai chiều: `value`, `checked`, `isOpen`, `selectedIndex`.

`disabled = model()` ở 9 component `ControlValueAccessor` là **chủ ý**, có chú
thích trùng lặp ở `checkbox.component.ts:38-41`, `toggle.component.ts:39-43`,
`timepicker.component.ts:57-59`: `setDisabledState()` của Reactive Forms cần
`set()`, mà `input()` chỉ đọc. Component không-CVA giữ `disabled = input()`.

### 1.3 Type export `<Tên><Thuộc tính>`

94/94 theo mẫu: `ButtonColor`, `ButtonSize`, `CardVariant`, `CardPadding`,
`AlertType`, `AlertLayout`, `BadgeTheme`.

Interface dùng danh từ dữ liệu, **không** hậu tố thuộc tính: `SelectOption`,
`TimeObject`, `ChartSeries`, `ToastConfig`. Chỉ `OlTreeNode` mang tiền tố `Ol`.

Alias giữ tương thích ngược thì ghi rõ lý do:
`export type AlertColor = AlertType` — *"Giữ cho mã cũ import được"*.

### 1.4 `input.required` — chỉ khi không có mặc định hợp lý

7 lượt: `title` (accordion-item), `src` (gallery-item), `name` (icon),
`label` (speed-dial-item), `config` (toast), `content` (tooltip), `node`
(tree-node).

---

## 2. KHÔNG nhất quán — luật cho code mới

Bốn mục dưới đây repo hiện không cho câu trả lời duy nhất. Cột "luật mới" áp
dụng cho component viết từ nay; **không** đi sửa ngược code cũ trừ khi có lý do
khác.

| Mục | Hiện trạng | Luật cho code mới |
|---|---|---|
| **Output** | 3 kiểu cùng tồn tại: tên trần/quá khứ phân từ (`closed` ×5, `opened` ×4, `itemClick` ×3, `tabChange`, `pageChange`) chủ đạo · tiền tố `on` 7 lượt (`onDismiss`, `onSearch`, `onOpen`, `onClose`, `onClick`) · `btnClick` 2 lượt, cả hai đều ở button | **Tên trần**. Cấm tiền tố `on` — trùng cú pháp sự kiện DOM của Angular |
| **Trục màu** | `variant` 12 file · `color` 7 · `theme` 2 · `tone`/`intent` **0** | **`color`** cho màu, **`variant`** cho kiểu tô |
| **Tên biến class** | 32/93 file có, ~28 tên dùng đúng 1 lần. `itemClasses` ×4, `sizeClasses` ×3, `containerClasses` ×3, `badgeClasses` ×3 | `<bộ phận>Classes`, đặt theo bộ phận được tô |
| **Slot** | bare `[x]` 14 lượt · `[slot=x]` 17 lượt; nhiều chỗ nhận cả hai | Nhận **cả hai**: `select="[slot=header], [header]"` |

Va chạm đáng chú ý: `alert` dùng `onDismiss` cho *output* nhưng `dismiss()` cho
*method*; `badge` thì ngược lại — `dismiss` là output, `onDismiss()` là method.
Hai component đảo vai trò cùng một cặp từ.

`badge` một mình mang cả ba trục màu: `theme` (chính), `color` (alias, có chú
thích), `type`.

---

## 3. `size`: `base` vs `md` — chia 10/12, CÓ CHỦ ĐÍCH

Commit `2cf1124` ghi rõ tiêu chí: **chỉ đổi nơi Figma có trục Size**; nơi Figma
im lặng thì `md` là quy ước của code. Không phải nợ kỹ thuật.

| Dùng `base` (Figma có trục Size) | Vẫn `md` (Figma im lặng) |
|---|---|
| button · input · timepicker · avatar · avatar-group · avatar-dot · floating-label · tag-input · otp-input · spinner · icon-shape · toggle · button-group | select · textarea · autocomplete · datepicker · icon · file-input · input-counter · modal · drawer · progress · tabs |

Lệch còn lại: `ButtonGroupSize` dùng `l` thay `lg` — lẻ loi trong toàn thư viện,
nằm trong danh sách cần chốt.

---

## 4. Class string: `.ts` hay `.html`

Trên 79 template: 19 file chỉ `[class.x]` · 23 chỉ `[class]`/`[ngClass]` ·
**17 file trộn cả hai** · 20 file không dùng binding.

**Ràng buộc kỹ thuật bắt buộc dồn về `.ts`**, ghi độc lập ở 3 file
(`input.component.ts:52-59`, `select.component.ts:43-47`,
`progress.component.ts:36-40`): Angular cắt chuỗi sau dấu chấm nên
`[class.px-2.5]` render ra `px-2`, lệch 2px. Mọi class Tailwind có phần thập
phân (`h-1.5`, `px-2.5`, `ps-3.5`) **buộc** phải dựng trong `computed()`.

Lý do thứ hai (`progress.component.ts:54-58`): hai class nền cùng lúc thì trình
duyệt chọn theo **thứ tự luật CSS**, không theo thứ tự class — nên các nhánh màu
phải loại trừ nhau ngay từ chỗ sinh chuỗi.

---

## 5. Ánh xạ tên với reui.io

reui gọi tên khác nhưng olkit **đã có** — không phải component thiếu. Giữ tên
`ol-*` hiện có, không đổi API đang chạy.

| reui | olkit | | reui | olkit |
|---|---|---|---|---|
| `dialog` | `ol-modal` | | `combobox` | `ol-autocomplete` |
| `sheet` | `ol-drawer` | | `input-otp` | `ol-otp-input` |
| `switch` | `ol-toggle` | | `radio-group` | `ol-radio` |
| `slider` | `ol-range` | | `file-upload` | `ol-file-input` |
| `sonner` | `ol-toast` | | `date-selector` | `ol-datepicker` |
| `tooltip` | `[olTooltip]` | | `collapsible` | `ol-collapse` |
| `dropdown-menu` | `ol-dropdown` | | `icon-tile` | `ol-icon-shape` |

---

## 6. Đặt tên phía Figma

Đã đọc 8 trang (Buttons, Alerts, Badges, Forms, Tables, Dropdowns, Modals,
Toggle): **100% component set giữ tiền tố `ol-`** (`ol-button`, `ol-alert`,
`ol-input`). Quy ước: **tên Figma = selector**, giữ nguyên, không Title Case.

Trục variant Figma dùng **đúng tên input của code**: `Size`, `Color`, `State`,
`Type`; giá trị cũng khớp (`sm|base|lg|xl`).

**Lệch cần sửa ở Figma**, không nhân bản vào code:
- `ol-table-row` #5223:30499 dùng trục **tiếng Việt** (`Trạng thái` =
  `Mặc định|Sọc|Di chuột|Đã chọn|Vô hiệu`) — lẻ loi giữa 100% trục tiếng Anh
- `ol-dropdown` có 3 giá trị tiếng Việt: `Đang tải`, `Rỗng`, `Không có kết quả`
- `ol-button` trục Size ghi `l`, các component khác ghi `lg`
- `ol-spinner` ghi `large`/`medium`/`small`
- `ol-progress` trục Color ghi `Primary`, `ol-button` ghi `Brand`

---

## 7. Tên trong `.spec.ts`

Cùng luật với mã xuất xưởng. Bảng đã dùng khi dọn 55 file (commit `25074bf`),
ghi lại làm tiền lệ:

| Cũ | Mới | | Cũ | Mới |
|---|---|---|---|---|
| `BANG` | `EXPECTED` | | `cls` | `classes` |
| `BIEN_THE` | `VARIANTS` | | `dat` | `setInputs` |
| `KICH_THUOC` | `SIZES` | | `tho` | `rawColors` |
| `CO_CHU_TEN` | `NAME_SIZES` | | `trangThai` | `state` |
| `CO_CHU_VIET_TAT` | `INITIALS_SIZES` | | `bienThe` | `variant` |
| `MAU_CHU` | `TEXT_COLORS` | | `mong` | `expected` |
| `NHIEU_MAU` | `MULTICOLOR` | | `oNhap` | `input` |
| `VIEN` | `BORDERS` | | `lopPhu` | `backdrop` |
| `DU_LIEU` | `DATA` | | `khung` | `box` / `combobox` |
| `CAO` | `HEIGHTS` | | `o` | `control` |

**Đặt tên theo ngữ cảnh từng file, không dùng bảng chung** — bảng chung sót
`mucDau` ngay lô đầu, và `khung`/`the` mang nghĩa khác nhau tuỳ file.

### Ba cái bẫy khi thay tên hàng loạt

1. **`\b` không hiểu chữ có dấu.** `\bo\b` biến `vào` → `vàcontrol`,
   `nào`/`đảo`/`báo` tương tự — vì `à` là ranh giới từ theo ASCII. 81/108 lượt
   `o` là chữ tiếng Việt bị tách. Dùng mẫu hẹp có ký tự xác định kèm theo:
   `const o = `, `o()`, `o.<chữ>`, `(o) =>`, `(o, `, `, o)`, và `o?.` phải vá
   riêng vì `o\.` đòi chữ cái ngay sau dấu chấm.
2. **`\bol\b` phá thẻ.** Biến `<ol-timeline-item>` thành `<list-timeline-item>`.
   198/199 lượt `ol` là mảnh của chuỗi `'ol-tabs'`, chỉ 1 lượt là biến thật.
   → Script thay tên phải **tự đếm thẻ `<ol-*>` trước và sau**, lệch thì không ghi.
3. **Tên mới trùng biến cục bộ.** `dungHtml` → `html` gặp
   `const html = dungHtml()` thành `const html = html()`.
   → Tự kiểm mẫu `const X = X`.

Prettier **bỏ nháy** ở khoá object là định danh JS hợp lệ (`wind:` thay
`'wind':`), nên mẫu đọc file phải nhận cả hai dạng.
