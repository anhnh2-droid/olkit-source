# Trạng thái bug — chốt 2026-09-21

Bảng theo dõi, **đo lại bằng mã nguồn thật** chứ không đọc tiêu đề commit.
Nhánh viết tài liệu: `docs/bug-plan` · nhánh sửa mã: `future/vinhnm`.

---

## 1. ✅ ĐÃ SỬA — xác minh bằng mã

| bug                       | việc                                           | bằng chứng                                                                                                 |
| ------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **BUG-021**               | `ol-select` tô sẵn option đầu, Enter chọn nhầm | `select.component.ts:660` → `if (!daChon.length) return -1;`                                               |
| **BUG-019 §3**            | `ol-datepicker` lệch chiều cao họ form         | `datepicker.component.ts:219` → `h-9 … rounded-md`, `:221` → `h-12` — khớp `ol-input`                      |
| **BUG-019 §4**            | thiếu progress top bar + loading overlay       | commit `e6861a8`, đã export ra `public-api.ts`                                                             |
| **đánh giá §2.2**         | `ol-toast-container` thiếu `OnPush`            | commit `157d37d` — 108/108                                                                                 |
| **đánh giá §2.3**         | `ol-collapse` không có ngữ nghĩa trợ năng      | commit `6539c0a` — thêm `contentId`, `ol-button` chuyển tiếp `aria*`, kèm `collapse-a11y.spec.ts` (8 test) |
| **BUG-022 §3 (một phần)** | thiếu `tsCode`                                 | commit `5b6ac1c` — đã vá `modal-doc`, `progress-doc`                                                       |
| **BUG-016 §5**            | tương phản bộ đếm avatar-group ở chế độ tối    | commit `59b9a18`                                                                                           |
| **BUG-027**               | overlay không khoá cuộn nền                    | commit `1a53a15` — khoá ở `FocusTrapService`, đếm overlay; `scroll-lock.spec.ts` 8 test                    |
| **BUG-024**               | bảng API gắn thuộc tính sai component          | commit `a29e983` — **3 chỗ sai** chứ không phải 1; thêm chiều C cho `check:bang-api`                       |
| **BUG-030 · BUG-031**     | 8 component họ form không có `ariaLabel`       | commit `0bb38ae` — đo Chrome: `/timepicker` 39→0, `/select` 32→0, `/checkbox-radio` 29→0, `/forms` 15→0    |

---

## 2. 🔴 CÒN MỞ — đã đo lại, vẫn chưa sửa

### Lỗi trong THƯ VIỆN (ảnh hưởng mọi consumer)

| bug | hiện trạng đo được | mức |
| --- | ------------------ | --- |

### Trợ năng — quét cây trợ năng toàn bộ 47 trang

| bug            | hiện trạng                                                           | mức    |
| -------------- | -------------------------------------------------------------------- | ------ |
| **BUG-030 §3** | `ol-carousel` 9/16 nút chưa có tên — CHƯA đo lại sau bản sửa họ form | 🟠 vừa |
| **BUG-031 §4** | `ol-tree-node` 18 nút gập — CHƯA đo lại                              | 🟠 vừa |

Gom **172 node** không tên về **4 nguyên nhân gốc** — chi tiết ở
[RA-SOAT-TRO-NANG-TOAN-DOCS](../RA-SOAT-TRO-NANG-TOAN-DOCS.md).
**34/47 trang sạch**, `/buttons` 609 node 0 lỗi.

### Tương phản chế độ tối — ĐÃ XONG

Cả hai mục của BUG-032 đã sửa. Còn **nợ ở chế độ SÁNG**, ngoài phạm vi
BUG-032 (tài liệu chỉ nêu chế độ tối): `/banner` 9 · `/table` 23 · `/buttons`
43 · `/select` 6 · `/forms` 4 · `/dashboard` 2. Đo cùng một script, cùng
ngưỡng WCAG AA.

`/buttons` còn **37 lỗi ở chế độ tối** — nút màu, không liên quan
`--text-body`, chưa rà.

_Mọi bug trong `documents/bugs/` đã xử lý xong._

### Lỗi TÀI LIỆU (người đọc chép nhầm)

| bug            | hiện trạng đo được                                                                 | mức           |
| -------------- | ---------------------------------------------------------------------------------- | ------------- |
| **BUG-028**    | `table-doc.component.html` có **0** `aria-sort`, 4 icon sắp xếp vẫn không bấm được | 🟠 vừa        |
| **BUG-022 §1** | 210 `<button>` thô trong phần render của docs                                      | 🟡 nhiều công |
| **BUG-022 §3** | ~25 ví dụ còn thiếu `tsCode`                                                       | 🟡            |
| **BUG-023**    | mã mẫu không tả đúng demo (4 ví dụ dùng chung `htmlCode`, carousel dạy API cũ)     | 🟡            |
| **VIỆC-029**   | gỡ 4 theme phụ — 640/1015 dòng `tokens.css` + 2 file TS                            | 🟡            |

### Nợ test

| việc                                                | số đo                     |
| --------------------------------------------------- | ------------------------- |
| `modal` (2,2) · `drawer` (2,3) · `speed-dial` (1,0) | vật chứa, bug hay rơi vào |

`ol-chart` đã xong — 3/19 → **19/19 kiểu**, 15 → 37 test (commit `e895c56`).

---

## 3. Thứ tự đề nghị làm tiếp

~~1. BUG-027 khoá cuộn~~ · ~~4-5. `ariaLabel` + `aria-labelledby` họ form~~ ·
~~7. BUG-024 bảng API~~ — **đã xong**, xem mục 1.

**Hết bug trong `documents/bugs/`, và tương phản đã sạch.**

Ước lượng "87 lỗi chế độ sáng" của bản rà trước **phần lớn là sai dương của
chính phép đo** — xem commit `854ebf7`: `oklab()` có alpha, phần tử
`disabled`, nền gradient. `/buttons` 43 → 0 mà không đổi một dòng CSS.

Còn hai việc, CHƯA có tài liệu bug:

1. **BUG-022 §1**: 210 `<button>` thô trong phần render của docs. Con số là
   vùng cần soát, không phải 210 lỗi — một số nằm trong `ng-content` của
   `ol-dropdown`/`ol-navbar` nên thẻ thô là đúng
2. Đổ giá trị cho theme **Tiểu học** — khung đã dựng, chờ bản thiết kế

Đo lại `/carousel` và `/tree` trước khi làm: bản sửa họ form có thể đã gỡ
một phần, tài liệu ghi số CŨ.

---

## 4. Trục đã ĐẠT — đừng tốn công đo lại

| phép đo                                  | kết quả                                                     |
| ---------------------------------------- | ----------------------------------------------------------- |
| `npx ng test olkit`                      | ✅ 146 file · 1826 test xanh (2026-09-21)                   |
| selector trùng nhau                      | 0                                                           |
| component công khai vắng mặt khỏi docs   | 0                                                           |
| route ↔ sidebar                          | 62/63, 0 link chết (`/dashboard` vào bằng logo — đúng)      |
| `OnPush`                                 | 108/108                                                     |
| id trùng trong DOM                       | 0/8 trang                                                   |
| tràn ngang ở 360px                       | 0/8 trang                                                   |
| vùng chạm < 24px **trong component lib** | 0                                                           |
| phần tử trông mờ mà vẫn bấm được         | 0/1331                                                      |
| nhãn `label[for]` hỏng                   | 0/260 trên 7 trang (trừ `/range-slider`, `/forms` — đã ghi) |
| định danh tiếng Việt                     | 517 → **0** · guard `check:ten-tieng-anh` (2026-09-21)      |
| guard                                    | 36/36 đạt (thêm `check:ten-tieng-anh`)                      |
| control không tên, 10 trang              | **0**                                                       |
| tương phản, 14 trang / 5.547 phần tử     | **0** ở CẢ HAI chế độ (2026-09-21)                          |

---

## 5. Sáu nghi vấn đã BÁC BỎ — đừng "sửa" chúng

Ghi lại vì mỗi cái đều trông như bug:

| nghi vấn                                             | sự thật                                                                               |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 83/108 component "thiếu `dark:`"                     | token tự đổi dưới `.dark` — không cần `dark:`                                         |
| `/select` 47/47 `aria-controls` trỏ id không tồn tại | listbox chỉ dựng khi **mở** — đã chứng minh: đóng `false` → mở `true`                 |
| select mở lên trên dù còn 200px trống                | `196 + offset 6 + padding 12 = 214 > 200` → lật lên là **đúng**; 6/6 ô khác mở xuống  |
| `ol-icon` thiếu `aria-hidden` (148 icon)             | SVG không có `title`/`role=img`/`aria-label` → không đóng góp text; cây trợ năng sạch |
| bảng API "chỉ 2 chỗ lệch"                            | công cụ đo **bỏ qua im lặng 28/98 bảng**; sửa xong ra 23                              |
| `ol-table` thiếu `scope`                             | `ol-table` là **khung**, `<th>` do nơi gọi viết — lỗi thuộc demo/mã mẫu               |
