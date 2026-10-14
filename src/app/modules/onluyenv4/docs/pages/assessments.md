# Kiểm tra, đánh giá (Bài tập - Nhiệm vụ) — `/onluyenv4/assessments`

Trạng thái: ☑ nghiên cứu · ☑ đã chốt (người dùng duyệt 2026-10-14) · ☑ đã dựng ·
☑ đã đo responsive · ☐ đã merge — nhánh `future/onluyenv4/assessments`

## 1. Route

| URL                      | component     | vai (`canMatch`) | trong khung? |
| ------------------------ | ------------- | ---------------- | ------------ |
| `/onluyenv4/assessments` | `Assessments` | teacher          | có           |

Nguồn thiết kế: Figma `70MruSaiOdNZMMJgZHKg43` node `741:9317` — "Desktop - 3c ·
Bài tập - Nhiệm vụ (kanban theo ref)", 1440 × 1067. Chỉ có **một khung, một
trạng thái** (kanban, desktop). Không có khung di động, khung dạng danh sách,
trạng thái rỗng.

Menu trái + header màn (`741:9318`, `741:9320`) đã có ở `layouts/main-layout/`
— không dựng lại. Tiêu đề header lấy từ `data.title` của route.

## 2. Thư mục và file

```
features/assessments/
├── assessments.routes.ts                     ASSESSMENTS_ROUTES + đăng ký ASSESSMENT_ICONS + title
└── pages/assessments/
    ├── assessments.ts|html|spec.ts           thanh lọc + bảng kanban + "Còn N lớp"
    ├── class-column/class-column.ts|html|spec.ts      một cột lớp
    └── assignment-card/assignment-card.ts|html|spec.ts thẻ một bài đã giao
shared/models/assessment.types.ts             ClassColumn · AssignedTask · TaskSource
shared/models/assessment.icons.ts             icon Solar/Mynaui dùng + 8 icon tự đăng ký (mục 4a)
shared/utils/assessment-filter.ts|spec.ts     lọc theo từ khoá / trạng thái / khối
shared/utils/assessment-format.ts|spec.ts     "16/09/2026, 16:55" · "1/5"
core/data/assessments.json                    dữ liệu mẫu
core/data/assessments-data.ts|spec.ts         bộ đọc: đổi độ lệch → ngày thật
```

## 3. Dữ liệu mẫu — `core/data/assessments.json`

| khoá                | nội dung                                                       | ghi chú                                   |
| ------------------- | -------------------------------------------------------------- | ----------------------------------------- |
| `classes[]`         | `id` · `name` ("12-T") · `grade` (12) · `subject`              | 9 lớp: 4 hiện + "Còn 5 lớp"               |
| `classes[].tasks[]` | `id` · `title` · `source` · `sourceLabel`                      | `sourceLabel` tự do ("PDF 2025")          |
|                     | `assignedHoursAgo` · `dueInHours` (âm = quá hạn)               | **độ lệch**, không ghim ngày              |
|                     | `submitted` · `total` · `graded?` (chỉ bài tự luận cần chấm)   | có `graded` → hiện dòng "Đã chấm" + nút ✎ |
| `source` (enum)     | `pdf` · `library` · `bank` · `camera` · `docx` · `shared-file` | mỗi loại một icon                         |

Phủ đủ: mỗi `source` ít nhất 1 bài · bài có/không cần chấm · chấm chưa đủ
(đỏ) · hạn đã qua (chữ xám) / còn hạn (chữ đậm) · lớp không có bài (rỗng).

## 4. Bố cục

### 4a. Khối → component olkit

| khối        | phần tử                                   | component olkit                                              | olkit thiếu gì (→ báo người dùng)        |
| ----------- | ----------------------------------------- | ------------------------------------------------------------ | ---------------------------------------- |
| Thanh lọc   | ô "Tìm bài tập" 304px                     | `ol-input` + icon `solar:magnifer-linear`                    |                                          |
|             | "Trạng thái: Tất cả ▾"                    | `ol-dropdown` + nút `ol-button` secondary                    |                                          |
|             | "Khối: Tất cả ▾"                          | `ol-dropdown` + nút `ol-button` secondary                    |                                          |
|             | đổi kiểu xem (2 nút icon)                 | `ol-button-group` + `ol-button` icon-only + `aria-label`     | **chỉ có khung kanban** — xem mục 6      |
|             | "+ Tạo đề"                                | `ol-button` brand, icon trái                                 |                                          |
| Bảng kanban | cột lớp (nền xanh nhạt, r=12)             | `div` + token nền — cột là bố cục, không phải thẻ            |                                          |
|             | tên lớp + icon sổ                         | `ol-icon` `solar:notebook-bookmark-bold`                     |                                          |
|             | "Danh sách bài đã giao →"                 | `ol-button` secondary `w-full`                               |                                          |
|             | thẻ bài                                   | `ol-card`                                                    |                                          |
|             | nguồn bài (icon + nhãn)                   | `ol-icon` (bảng icon dưới)                                   |                                          |
|             | 3 nút nhỏ 26px: đặt lại giờ · Zalo · chấm | `ol-button` xs icon-only + `aria-label`; nút chấm màu danger | Zalo là logo màu — `ol-icon` có giữ màu? |
|             | "Báo cáo"                                 | `ol-button` xs secondary + icon `list-details`               |                                          |
|             | thanh cuộn dọc mỗi cột                    | `ol-scroll-area`                                             |                                          |
| Cuối        | "Còn 5 lớp →"                             | `ol-button` secondary, nổi góc dưới phải                     |                                          |

Icon — có sẵn trong Solar: `magnifer-linear` · `alt-arrow-down-linear` ·
`align-top-bold` · `align-left-bold` · `notebook-bookmark-bold` ·
`library-linear` · `pen-2-linear` · `arrow-right-linear` · `add-circle`/plus.

**Không có trong olkit** — tự đăng ký từ SVG Figma (đã tải, lối `*.icons.ts`):
`clock-arrow` · `list-details` · `file-pdf` · `file-word` · `file-export` ·
`camera-photo` · `archive` · `logo-zalo`.

### 4b. Responsive

Figma chỉ có desktop — đề xuất:

| khối        | 375px                                                  | 768px (có menu trái)    | 1024px             | 1440px           |
| ----------- | ------------------------------------------------------ | ----------------------- | ------------------ | ---------------- |
| Thanh lọc   | ô tìm full; 2 lọc + Tạo đề xuống hàng; ẩn đổi kiểu xem | ô tìm co, lọc cùng hàng | một hàng           | một hàng (Figma) |
| Kanban      | cuộn ngang, cột 280px, snap từng cột                   | cuộn ngang              | 3 cột + cuộn ngang | 4 cột (Figma)    |
| "Còn N lớp" | cuối dải cuộn                                          | như desktop             | như desktop        | góc dưới phải    |

Ngưỡng theo `@container` của khối nội dung, không `sm:`/`md:`.

### 4c. Trạng thái rỗng

| vùng    | khi nào rỗng             | hiện gì                                   |
| ------- | ------------------------ | ----------------------------------------- |
| cả bảng | lọc/tìm không ra lớp nào | `app-page-state` "Không tìm thấy bài tập" |
| một cột | lớp chưa giao bài        | `ol-empty` nhỏ "Chưa giao bài nào"        |

## 5. Quyết định đã chốt

Người dùng duyệt 2026-10-14:

- Nhánh đổi `homeroom-overdue-recovery` → `future/onluyenv4/assessments` (nhánh
  còn trống, chưa commit).
- Tiêu đề màn theo Figma "Bài tập - Nhiệm vụ" (`data.title` ở
  `assessments.routes.ts`); mục menu giữ "Kiểm tra, đánh giá".
- Nút đổi kiểu xem có dựng; "danh sách" báo "đang xây dựng", giữ kanban.

Tự quyết khi dựng (trông như lỗi nhưng là chủ ý):

- **Nền cột `#f0f9ff` đúng Figma** (người dùng 2026-10-14: "màu các cột đang
  sai, mã màu F0F9FF") — olkit không có token nào ra màu này, nên dùng
  `bg-[#f0f9ff]`, chế độ tối `dark:bg-brand-softer`. Đây là ngoại lệ DUY NHẤT
  của luật "không hex" trong màn.
- **Còn lại theo token, không hex**: chữ tên lớp `#394f92` → `text-fg-brand`; "Đã chấm" đỏ →
  `text-fg-danger`; bo 12px → `rounded-md`.
- **"Còn N lớp"** ở hàng riêng dưới dải cột, căn phải — Figma đặt nổi đè lên
  đáy cột 4, đè mất nút "Báo cáo" của thẻ cuối.
- **Số cột theo bề ngang khối** (người dùng 2026-10-14: "1920px thêm 1 lớp cho
  vừa màn"): đo khối bằng `ResizeObserver`, số cột = số cột ≥ 288px vừa một
  hàng (khe 20px), cột giãn cho kín hàng — `shared/utils/assessment-layout.ts`.
  Đo: 1920px → 5 cột 301px, không cuộn ngang; 1440px (menu mở) → 3 cột 355px;
  375px → 1 cột 343px. Khung Figma 1276px vẫn ra 4 cột 304px. "Còn N lớp" mở
  thêm đúng một trang (bằng số cột vừa hàng); đổi bộ lọc hoặc đổi bề ngang thì
  về một trang.
- **Hạn nộp**: đã qua → chữ xám (như ngày giao), còn hạn → chữ đậm. Figma tô
  hai kiểu mà không ghi luật; đọc là đóng / mở.
- **"Đã chấm"** đỏ khi số đã chấm < sĩ số; nút ✎ chấm bài hiện ở MỌI bài chấm
  tay (`graded` có giá trị), kể cả đã chấm hết. Lọc "Cần chấm" = còn bài đã nộp
  chưa chấm.
- **Môn học** không có chữ trên cột (Figma chỉ "Lớp 12-T"); hai cột "12-T" khác
  môn phân biệt bằng `title` (rê chuột) và `aria-label` của cột.
- **Nút 26px trên thẻ** dùng `ol-button size="xs"` + ép `[&>button]:size-6.5!`
  — `xs` icon-only của olkit là 32px. "Báo cáo" ép cao 24px như Figma.
- **Lớp rỗng** chỉ hiện khi không lọc thẻ; đang tìm / lọc trạng thái thì cột
  không còn thẻ bị bỏ.
- Tất cả nút chưa có màn đích (Tạo đề, Danh sách bài đã giao, đặt lại giờ, Zalo,
  chấm, Báo cáo) gọi `NotifyService.info("… đang xây dựng")`.

Số đo responsive (2026-10-14, dev server cổng 4201, `/onluyenv4/assessments`):
tràn ngang 0px ở 320 · 375 · 768 · 1024 · 1280 · 1440 · 1920px, không lỗi
console. Số cột mỗi bề ngang xem dòng "Số cột theo bề ngang khối" ở trên. Kích thước đo: nút nhỏ 26×26, "Báo cáo" cao 24, thẻ
208 / 180px (Figma 206 / 178 — chênh 2px viền `ol-card`).

## 6. Còn nợ

- Kiểu xem danh sách — chờ thiết kế.
- Màn đích của các nút trên thẻ, Tạo đề, Danh sách bài đã giao.
- `ol-button` không có cỡ 26px icon-only; đang ép bằng class (xem mục 5).
- Figma có khung cột cũ ẩn (`741:9906`, "12-CP" — vạch nhấn, icon ⋯, "Thêm bài
  tập") nằm ngoài khung nhìn — coi là bản nháp, không dựng.

## 7. Test

| file                                          | gác gì                                                             |
| --------------------------------------------- | ------------------------------------------------------------------ |
| `core/data/assessments-data.spec.ts`          | đổi độ lệch giờ → ngày; nhãn nguồn mặc định; mẫu phủ đủ trạng thái |
| `shared/utils/assessment-filter.spec.ts`      | quá hạn, cần chấm, lọc từ khoá không dấu / trạng thái / khối, rỗng |
| `shared/utils/assessment-format.spec.ts`      | `dd/mm/yyyy, hh:mm`, `1/5`                                         |
| `pages/assessments/assignment-card/*.spec.ts` | dòng "Đã chấm" + nút chấm chỉ bài chấm tay; màu hạn; thao tác      |
| `pages/assessments/class-column/*.spec.ts`    | đầu cột, aria-label kèm môn, lớp rỗng → `ol-empty`                 |
| `pages/assessments/assessments.spec.ts`       | 4 cột + "Còn 5 lớp", mở thêm, đổi lọc về 4 cột, rỗng, kiểu xem     |
| `e2e/onluyenv4-assessments.spec.ts`           | luồng thật, icon tự đăng ký vẽ ra SVG, tràn ngang 7 bề ngang       |

## 8. Luật khi sửa trang này

- Thời gian bài trong `assessments.json` ghi độ lệch giờ (`assignedHoursAgo`, `dueInHours`), không ghim ngày.
- Icon mới của màn thêm vào `ASSESSMENT_ICONS`; icon tự đăng ký lấy tên qua `ASSESSMENT_ICON_NAMES`, không viết chuỗi `asm:…` trong template.
- SVG tự đăng ký đơn sắc phải đổi màu thành `currentColor`; logo Zalo giữ màu và id clip `assessment-zalo-clip`.
- Nền cột giữ `bg-[#f0f9ff]` + `dark:bg-brand-softer` (người dùng chốt mã màu); màu khác dùng token (`text-fg-brand`, `text-fg-danger`), không thêm hex.
- Ghi đè kích thước `ol-button` phải kèm `!` (`[&>button]:size-6.5!`), không thì class của olkit thắng.
- Số cột mỗi trang tính từ bề ngang khối (`columnsThatFit`, cột tối thiểu `MIN_COLUMN_WIDTH` 288px) — không ghi cứng số cột; đổi bộ lọc luôn về trang cột đầu.
