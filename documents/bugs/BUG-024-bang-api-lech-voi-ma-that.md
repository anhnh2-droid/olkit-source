# BUG-024 — Bảng API lệch với mã thật · `headingLevel` gắn nhầm component

Trạng thái: ✅ **ĐÃ SỬA** (kiểm 2026-09-24) — Có guard `npm run check:bang-api` và `check:api`, cả hai đang ĐẠT.

> Dòng trạng thái cũ: _**CHƯA SỬA** — tài liệu nghiên cứu._
> Ngày ghi: 2026-09-21 · Nhánh `docs/bug-plan`.

Quét **94** thẻ `<app-doc-api-table>` trên 51 trang, so tên thuộc tính trong
bảng với `input()`/`model()`/`output()` thật của component.

**So được 87 bảng, bỏ qua 7** (bảng tả directive `[olTooltip]`, interface
`ToastConfig`… không có selector để đối chiếu).

---

## 1. 🔴 `headingLevel` gắn NHẦM component — 3 bảng

Đây là lỗi rõ nhất, và nó **ngược chiều**: bảng ghi cho cha, mã lại nằm ở con.

| bảng ghi `headingLevel` cho | component đó có không? | component THẬT SỰ có |
| --------------------------- | ---------------------- | -------------------- |
| `ol-drawer`                 | ❌ **không**           | `ol-drawer-header`   |
| `ol-timeline`               | ❌ **không**           | `ol-timeline-item`   |
| `ol-alert-dialog`           | ❌ **không**           | —                    |

Mười component thật sự có `headingLevel`:

```
ol-drawer-header · ol-alert · ol-toast · ol-chart · ol-popover-content
ol-popover · ol-modal · ol-timeline-item · ol-jumbotron · ol-modal-header
```

Trong đó **`ol-modal`, `ol-timeline-item`, `ol-drawer-header`,
`ol-popover-content` có nhưng bảng KHÔNG ghi** — vừa thừa ở cha vừa thiếu ở con.

Hậu quả: người dùng viết `<ol-drawer headingLevel="3">` → Angular coi là
attribute HTML thường, **không lỗi build, không tác dụng**. Đúng bẫy đã ghi ở
`docs-truyen-thuoc-tinh-khong-ton-tai`.

---

## 2. Thuộc tính có trong mã nhưng bảng không ghi

| component            | thiếu trong bảng                                                   |
| -------------------- | ------------------------------------------------------------------ |
| `ol-input`           | `showAsterisk`, `labelIcon`, `labelTooltip`                        |
| `ol-textarea`        | `disabled`, `helperText`, `state`, `required`, `showAsterisk`      |
| `ol-radio`           | `id`, `checked`                                                    |
| `ol-clipboard`       | `ariaLabel`, `copiedText`                                          |
| `ol-avatar`          | `initials`, `helper`                                               |
| `ol-badge`           | `rightIcon`, `avatarText`                                          |
| `ol-tree-node`       | `tabbableId`, `focusedId`                                          |
| `ol-breadcrumb-item` | `separator`                                                        |
| `ol-alert-dialog`    | `cancelText`                                                       |
| `ol-collapse`        | `contentId` _(mới thêm hôm nay)_                                   |
| `ol-button`          | `ariaExpanded`, `ariaControls`, `ariaPressed` _(mới thêm hôm nay)_ |

`ol-textarea` nặng nhất: **5 thuộc tính** không được tả, gồm cả `disabled` và
`required` — hai cái người dùng cần nhất.

> `ol-collapse` và `ol-button` là mã **phiên khác vừa thêm hôm nay**, bảng chưa
> kịp cập nhật. Không tính là nợ cũ, nhưng nhắc để cập nhật cùng lượt.

---

## 3. `ol-range` — bảng tả một component khác

Bảng `ol-range` trong `datepicker-doc` ghi `startPlaceholder`, `endPlaceholder`,
`fromLabel`, `toLabel`… nhưng `ol-range` thật lại có `minValue`, `maxValue`,
`dualRange`, `min`, `max`, `step`. Hai tập **không giao nhau** — nhiều khả năng
bảng đang tả `ol-date-range-picker` mà gắn nhầm tên.

---

## 4. Bốn phép đo SAI trước khi ra được con số trên

Ghi lại vì mỗi lần sai đều suýt thành "bug" trong tài liệu:

| lần | báo gì           | sự thật | vì sao sai                                                                                                  |
| --- | ---------------- | ------- | ----------------------------------------------------------------------------------------------------------- |
| 1   | **2** bảng lệch  | —       | chỉ so được 70/98 bảng; 28 bảng bị **bỏ qua im lặng** vì thiếu `componentName`                              |
| 2   | **39** bảng lệch | —       | đoán selector theo tên trang, nên bảng `ol-sidebar-item` bị đem so với `ol-sidebar`                         |
| 3   | **24** bảng lệch | —       | chưa tính `{ alias: 'slideCount' }` — bảng ghi **đúng** tên công khai, mã dùng tên nội bộ `slideCountInput` |
| 4   | 4 mục "THỪA"     | **0**   | `actions`/`avatar` là **slot `ng-content`**, `viewportElement` là **getter công khai** — tả chúng là đúng   |

Và một lần nữa giữa chừng: kiểm `headingLevel` bằng đường dẫn đoán
(`modal/alert-dialog.component.ts`) → grep trả 0, tưởng "không có". Thật ra
**file không nằm ở đó** (`alert-dialog/alert-dialog.component.ts`). Lệnh hỏng
và sự thật trả về **giống hệt nhau** — phải in "CÓ FILE / KHÔNG CÓ FILE" mới lộ.

**Bài học:** phép đo trên bảng API có **bốn** cách cho kết quả sai (bỏ qua im
lặng, gán nhầm component, quên alias, nhầm slot với input). Con số đầu tiên
(**2**) là con số _dễ chịu nhất_ và cũng _sai nhất_ — nó sai vì công cụ đo
lặng lẽ bỏ qua 28% số bảng.

---

## 5. Nghiệm thu

```js
// ĐỐI CHỨNG DƯƠNG bắt buộc in ra:
//   tổng bảng quét được / số bảng SO ĐƯỢC / số bảng BỎ QUA
// "0 lệch" chỉ có nghĩa khi "bỏ qua" cũng bằng 0
```

Khi so, phải:

1. lấy selector từ chuỗi `ol-…` **bất kỳ đâu** trong `componentName`/`title`
   (dạng `"OlSidebarItem (ol-sidebar-item)"`), không đoán theo tên trang;
2. tên công khai = **alias nếu có**, không phải tên thuộc tính;
3. bỏ qua mục là **slot** (`ng-content`, `[actions]`) và **getter** — chúng
   không phải `input()` nhưng tả trong bảng là đúng.

---

## 6. Đề nghị

1. **Gỡ `headingLevel`** khỏi bảng `ol-drawer`, `ol-timeline`, `ol-alert-dialog`;
   **thêm** vào bảng `ol-drawer-header`, `ol-timeline-item`, `ol-modal`,
   `ol-popover-content`.
2. Bổ sung 5 thuộc tính cho `ol-textarea`, 3 cho `ol-input`.
3. Soát lại bảng `ol-range` — nhiều khả năng đang tả `ol-date-range-picker`.
4. Cập nhật bảng `ol-button` (3 aria) và `ol-collapse` (`contentId`) cho khớp
   mã vừa thêm.
