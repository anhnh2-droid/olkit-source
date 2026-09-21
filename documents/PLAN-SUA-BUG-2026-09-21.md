# Plan sửa bug — chốt ngày 2026-09-21

Nhánh: **`docs/bug-plan`** (worktree riêng ở `/Users/mvng/Desktop/project/olkit-bugdocs`).
Nhánh gốc `future/vinhnm` **không bị đụng** — phiên kia đang sửa mã ở đó.

> Tài liệu này **chỉ lập kế hoạch**, không sửa mã. Mỗi mục ghi: đo được gì, sửa
> ở đâu, nghiệm thu thế nào.

---

## 0. Cách hai phiên không đụng nhau

|          | phiên SỬA MÃ                               | phiên NÀY (viết bug)                        |
| -------- | ------------------------------------------ | ------------------------------------------- |
| thư mục  | `/Users/mvng/Desktop/project/olkit-source` | `/Users/mvng/Desktop/project/olkit-bugdocs` |
| nhánh    | `future/vinhnm`                            | `docs/bug-plan`                             |
| chạm vào | `projects/`, `src/`                        | **chỉ** `documents/`                        |

Dùng `git worktree` chứ không `git checkout -b`: lúc tách nhánh, phiên kia
**đang có 4 file sửa dở chưa commit**. `checkout -b` sẽ kéo theo mớ đó sang
nhánh mới và làm họ mất ngữ cảnh; worktree cho mỗi bên một thư mục làm việc
riêng, chung một kho `.git`.

Gộp về sau: `git merge docs/bug-plan` (chỉ có file `documents/`, không thể
đụng độ với mã).

---

## 1. Ưu tiên 1 — lỗi người dùng cuối gặp phải

### 1.1 `ol-select` tô sẵn option đầu · Enter là chọn nhầm — [BUG-021]

**Nặng nhất trong danh sách.** Mở select chưa chọn gì rồi gõ `Enter` → chọn
nhầm mục đầu. Đo được `aria-selected` nhảy từ 0 lên 1. Dính **8/8** ô, cả
`multiple` lẫn đơn chọn.

- sửa: [`select.component.ts:641`](../projects/olkit/src/lib/forms/select/select.component.ts#L641)
  `if (!daChon.length) return -1;`
- **kiểm kèm** (dễ sót): từ `-1` nhấn ↓ phải tới mục **0**; `Enter` khi `-1`
  phải **không làm gì**
- giữ nguyên ca đã có giá trị (bản sửa trước đó đúng)
- mẫu đúng có sẵn: `ol-autocomplete` chỉ đặt `activeIndex(0)` trong `onSearchChange()`

### 1.2 Tương phản chế độ tối — [BUG-016]

Chip `success` đạt **4.16** (chuẩn 4.5); `quaternary + body-subtle` **3.90/3.96**
— hỏng ở **cả hai** chế độ sáng và tối.

### 1.3 43 nút không có tên cho trình đọc màn hình — [BUG-013]

`ol-stepper` 39 · `ol-clipboard` 4.

---

## 2. Ưu tiên 2 — lệch design system

### 2.1 210 `<button>` thô trong docs — [BUG-022]

Đo trên DOM thật: `ol-button` chỉ sinh **4 chiều cao** (28/36/40/48px, bo 12px).
Nút thô ở `/bottom-nav` sinh **12 chiều cao** kể cả 20/22/30/46/54px.

Bo góc lẫn hai token: **36 nút** `rounded-lg` (16px) vs **33 nút** `rounded-md`
(12px) — nút thô còn không thống nhất với nhau.

> ⚠️ **210 là vùng cần soát, không phải 210 lỗi.** Một số `<button>` nằm trong
> `ol-dropdown`/`ol-navbar` như nội dung chiếu — chỗ đó thẻ thô là đúng.

Làm theo thứ tự: `navbar-doc` (44) → `bottom-nav-doc` (41) → `dropdown-doc` (29)
→ `button-group-doc` (29) → `sidebar-doc` (14).

### 2.2 Độ cao `ol-datepicker` lệch họ form — [BUG-019 §3]

34/42/54px so với `ol-input` 36/40/48px.

---

## 3. Ưu tiên 3 — tài liệu dạy sai

### 3.1 27 ví dụ thiếu `tsCode` mà demo lại cần — [BUG-022 §3]

Người copy về thiếu biến/hàm → không chạy được. `select-doc` nặng nhất **8/16**.

_(Phiên kia đã sửa `modal-doc` và `progress-doc` — còn lại ~25.)_

### 3.2 Mã mẫu không tả đúng demo — [BUG-023]

Nguy hiểm hơn 3.1 vì trang **trông hoàn chỉnh**:

- `checkbox-radio-doc` d146 tên "Kích Thước sm/md/lg" nhưng mã mẫu có **0** chữ `size=`
- `collapse-doc` d114 tên "Mở sẵn từ đầu" nhưng mã mẫu `collapsed` mặc định `true` → gập sẵn
- `carousel-doc` mã mẫu dạy `@if (heroIndex() === i)` tự chọn slide, trong khi
  `ol-carousel` đã có track `translateX`; demo thật dùng `ol-carousel-slide`

---

### 3.3 Bảng API lệch mã thật — [BUG-024]

`headingLevel` **gắn nhầm component**: bảng ghi cho `ol-drawer`, `ol-timeline`,
`ol-alert-dialog` — cả ba **đều không có**. Component thật sự có là
`ol-drawer-header`, `ol-timeline-item`, `ol-modal`, `ol-popover-content` — và
bảng của chúng **lại không ghi**. Vừa thừa ở cha vừa thiếu ở con.

Viết `<ol-drawer headingLevel="3">` thì Angular coi là attribute HTML thường:
**build xanh, không tác dụng**.

Ngoài ra 11 component có thuộc tính không được tả, nặng nhất `ol-textarea`
(thiếu 5, gồm `disabled` và `required`).

---

## 3bis. Hai lỗi TRỢ NĂNG trong thư viện — mới tìm 2026-09-21

### 3bis.1 `ol-range` dual: 4/8 tay trượt KHÔNG có tên — [BUG-025]

`dualRange=true` → `<label [for]>` vẫn dựng nhưng `[id]` chỉ có ở nhánh đơn,
nên nhãn trỏ vào hư không. Hai tay trượt **không `aria-label`, không `id`,
không nằm trong `<label>`** → trình đọc màn hình gặp hai slider trống giống hệt
nhau, không biết cái nào là cận dưới/cận trên.

Nặng thêm: vẫn **tab tới được** (`focus()` thành công 4/4) — nhận tiêu điểm mà
không tự giới thiệu, tệ hơn cả bị ẩn.

Thêm: **8/8** thanh trượt thiếu `aria-valuetext` → đọc "250000" thay vì
"250.000 đồng".

### 3bis.2 `ol-tabs` mobile: panel mồ côi — [BUG-026]

`[mobile]="true"` đổi danh sách tab thành `<select>`, nhưng `ol-tab-item` vẫn
khai `role="tabpanel"` + `aria-labelledby="ol-tab-39"` — id đó **không bao giờ
tồn tại** vì nút `role="tab"` không được dựng.

Kết quả: một `ol-tabs` có **0 tablist, 0 tab, 1 tabpanel**.

---

### 3bis.3 Overlay không khoá cuộn nền — [BUG-027]

`ol-modal`, `ol-drawer`, `ol-command` và select-trong-modal đều khai
`aria-modal="true"` nhưng **nền vẫn cuộn**: đo `scrollY` 1490 → 1890 khi modal
đang mở. Thư viện **không có cơ chế khoá cuộn** ở bất kỳ đâu.

Sửa một chỗ được cả bốn: `FocusTrapService` đã là điểm gom chung của ba
component. Nhớ **đếm tham chiếu** (overlay lồng nhau) và **bù thanh cuộn**.

Phần đang ĐÚNG, đừng làm hỏng: Escape đóng ✅ · tiêu điểm trả về nút mở ✅ ·
`role`/`aria-modal`/tên ✅.

---

## 4. Ưu tiên 4 — nợ test

| nhóm         |  loc |  it | test/100 dòng |
| ------------ | ---: | --: | ------------: |
| **`chart`**  | 1968 |  15 |       **0.8** |
| `speed-dial` |  404 |   4 |           1.0 |
| `modal`      |  370 |   8 |           2.2 |
| `drawer`     |  306 |   7 |           2.3 |

**`ol-chart`: 19 kiểu biểu đồ, test chỉ chạm 3.** `ChartType` khai 19 giá trị,
template rẽ nhánh đủ 19, nhưng test viết `const TYPES = ['bar','line','pie']`.
16 kiểu chưa từng được dựng. Sửa rẻ nhất, bịt lỗ hổng lớn nhất.

`modal` + `drawer` mỏng đáng lo riêng: chúng là **vật chứa**, và bug
datepicker-trong-modal rơi đúng vùng không có test.

---

## 5. Những trục đã ĐẠT — đừng tốn công

| phép đo                             | kết quả                                               |
| ----------------------------------- | ----------------------------------------------------- |
| `npx ng test olkit`                 | ✅ **138 file · 1742 test xanh**                      |
| selector trùng nhau                 | **0**                                                 |
| component công khai vắng mặt ở docs | **0**                                                 |
| route ↔ sidebar                     | 62/63 khớp, **0 link chết**                           |
| `OnPush`                            | 108/108 _(phiên kia vừa vá nốt `ol-toast-container`)_ |

`/dashboard` không có trong sidebar là **đúng** — nó là trang chủ, vào bằng logo.

---

## 6. Bốn phép đo từng cho kết quả SAI — đừng lặp lại

Ghi lại vì mỗi cái đều suýt thành "bug" trong tài liệu:

| phép đo                             | báo gì                            | sự thật         | vì sao sai                                                      |
| ----------------------------------- | --------------------------------- | --------------- | --------------------------------------------------------------- |
| đếm `dark:` trong component         | 83/108 "thiếu"                    | **0 lỗi**       | token tự đổi dưới `.dark`, không cần `dark:`                    |
| regex cắt thẻ `<app-doc-example …>` | 29 thiếu `tsCode`                 | **27**          | `>` nằm trong `description="…/>…"` làm regex đứt                |
| so selector demo ↔ mã mẫu           | 50 lệch                           | **5** lỗi thật  | demo dựng qua `ngTemplateOutlet` nên thân thẻ không có selector |
| quét sidebar bằng `route:`          | 0 mục → "62 route không tới được" | **62/63 có đủ** | trường thật tên là `path:`                                      |

Bài học chung: **phép đo trả về con số gây sốc thì kiểm lại công cụ đo trước
khi kết luận**, và luôn in **đối chứng dương** (số phần tử quét được) — ra 0
nghĩa là selector hỏng, không phải "sạch".

---

## 7. Thứ tự đề nghị

1. **BUG-021** (`ol-select` Enter chọn nhầm) — người dùng gặp thật, sửa 1 dòng
2. **BUG-016** (tương phản tối) — chuẩn trợ năng
3. **`ol-chart` mở `TYPES` đủ 19 kiểu** — rẻ, bịt lỗ hổng test lớn nhất
4. **BUG-023** (mã mẫu dạy sai) — rẻ, ảnh hưởng mọi người đọc docs
5. **BUG-022 §3** (25 ví dụ còn thiếu `tsCode`)
6. **BUG-022 §1-2** (210 nút thô) — nhiều công nhất, để sau
7. test cho `modal` + `drawer`
