# Kiểm tra, đánh giá (Bài tập - Nhiệm vụ) — `/onluyenv4/assessments`

Trạng thái: ☑ nghiên cứu · ☑ đã chốt (người dùng duyệt 2026-10-14) · ☑ đã dựng ·
☑ đã đo responsive · ☐ đã merge — nhánh `future/onluyenv4/assessments`

## 1. Route

| URL                              | component                                                   | vai (`canMatch`) | trong khung?        |
| -------------------------------- | ----------------------------------------------------------- | ---------------- | ------------------- |
| `/onluyenv4/assessments`         | `Assessments`                                               | teacher          | có                  |
| `/onluyenv4/assessments/:taskId` | `AssessmentDetail` (Quản lý bài; thẻ thông tin `801:13406`) | teacher          | có, header có nút ← |

Nguồn thiết kế: Figma `70MruSaiOdNZMMJgZHKg43`, prototype section `670:8467`
(người dùng 2026-10-14: "dựng lại flow các màn như prototype"):

| khung                    | màn / trạng thái                                      | dựng ở                                      |
| ------------------------ | ----------------------------------------------------- | ------------------------------------------- |
| `741:9317`               | kanban (MẶC ĐỊNH, người dùng chọn)                    | `pages/assessments/`                        |
| `293:4879`               | kanban biến thể: hàng chip "Tạo đề" + mỗi cột một màu | **không dựng** (người dùng chọn `741:9317`) |
| `425:5200` · `785:12915` | dạng bảng · menu Tác vụ đang mở                       | `pages/assessments/assessment-table/`       |
| `755:9326`               | popup "Giao bài thành công" (nút Zalo)                | `pages/assessments/share-modal/`            |
| `543:6225`               | popup Gia hạn (nút đồng hồ)                           | `components/extend-modal/`                  |
| `347:4911`               | Quản lý bài (nút Báo cáo)                             | `pages/assessment-detail/`                  |

Luồng (MCP không đọc được mũi tên prototype — người dùng duyệt luồng đoán theo
tên khung, 2026-10-14): đồng hồ / "Gia hạn" → popup Gia hạn · Zalo / "Chia sẻ
qua Zalo" → popup Giao bài thành công · "Báo cáo" / "Chấm bài" → Quản lý bài ·
nút đổi kiểu xem → kanban ↔ bảng.

Menu trái + header màn (`741:9318`, `741:9320`) đã có ở `layouts/main-layout/`
— không dựng lại. Tiêu đề header lấy từ `data.title` của route.

## 2. Thư mục và file

```
features/assessments/
├── assessments.routes.ts                     '' (danh sách) + ':taskId' (Quản lý bài), đăng ký ASSESSMENT_ICONS
├── components/extend-modal/                  popup Gia hạn — dùng ở danh sách VÀ Quản lý bài
└── pages/
    ├── assessments/                          thanh lọc, đổi kiểu xem, dải kanban, "Còn N lớp"
    │   ├── class-column/                     một cột lớp
    │   ├── assignment-card/                  thẻ một bài đã giao
    │   ├── assessment-table/                 dạng bảng + menu Tác vụ
    │   └── share-modal/                      popup Giao bài thành công
    └── assessment-detail/                    Quản lý bài
        ├── student-results/                  bảng Danh sách học sinh
        └── result-charts/                    ba biểu đồ
core/services/assessment.store.ts|spec.ts     MỘT nguồn bài đã giao cho mọi màn; reschedule()
shared/models/assessment.types.ts             kiểu + hằng (lựa chọn popup, menu Tác vụ…)
shared/models/assessment.icons.ts             icon Solar/Mynaui dùng + 18 icon tự đăng ký
shared/utils/assessment-filter.ts|spec.ts     lọc theo từ khoá / trạng thái / khối
shared/utils/assessment-format.ts|spec.ts     ngày giờ, "Kiểm tra 15 phút", tin nhắn Zalo, điểm "5,5"
shared/utils/assessment-layout.ts|spec.ts     số cột vừa khung + bề ngang cột
shared/utils/assessment-students.ts|spec.ts   lọc học sinh, trung bình, tỉ lệ nộp
core/data/assessments.json                    dữ liệu mẫu + kho tên học sinh + môn của biểu đồ
core/data/assessments-data.ts|spec.ts         bộ đọc + sinh học sinh / biểu đồ đúng sai theo hạt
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

Đợt 2 — flow prototype (2026-10-14):

- **Dải kanban có sẵn MỌI lớp**, thanh cuộn ngang hiện ngay từ đầu (người
  dùng: "thêm thanh kéo ngang từ đầu chứ không phải bấm vào còn 5 lớp mới
  hiện"). "Còn N lớp" = số lớp còn ở bên phải khung nhìn; bấm thì trượt ngang
  đúng một trang (bằng số cột vừa khung), cột bám mép (`snap-start`). Đổi bộ
  lọc → cuộn về đầu.
- **Thanh cuộn** của dải và của từng cột tô theo Figma ("Thanh" xám 6px) bằng
  `::-webkit-scrollbar` — Firefox giữ thanh mặc định. Playwright headless ẩn
  thanh cuộn nên ảnh chụp tự động không thấy, trình duyệt thật thấy.
- **Sửa icon sai** (người dùng: "kiểm tra lại các nút icon cho đúng"): 3 nút
  nhỏ trên thẻ + "Báo cáo" bo 8px (`[&>button]:rounded!` — `ol-button` khoá
  `rounded-md` bằng `!important`, ghi đè không kèm `!` là ra gần tròn); hai
  icon đổi kiểu xem 24px như Figma (`ol-button` chỉ-icon ép 20px — ghi đè bằng
  selector `[&>button.ol-btn-ico-20_ol-icon]:size-6!` để thắng độ đặc hiệu).
- **Nhãn nút đồng hồ** đổi "Đặt lại thời gian" → "Gia hạn" (khớp menu Tác vụ
  và tên popup).
- **Dạng bảng** phân trang theo LỚP (3 lớp/trang như Figma) để một lớp không
  bị cắt qua hai trang. "Đã chấm" ở bảng tính trên số ĐÃ NỘP (Figma "1/1"),
  khác thẻ kanban tính trên sĩ số; chưa ai nộp → "—".
- **Popup Gia hạn**: `ol-datepicker` không có giờ → mỗi mốc ghép datepicker +
  timepicker. "Giao bài" khoá tới khi có thay đổi và kết thúc sau bắt đầu.
  Lưu vào `AssessmentStore` → mọi màn thấy ngay. Mốc giờ trong dữ liệu mẫu làm
  tròn xuống phút, không thì mở popup ra đã tính là "có thay đổi".
- **Popup Giao bài thành công**: nút Copy đặt vào chân popup (thay nút "Đóng"
  mặc định của `ol-modal`, Figma không có). Copy chép cả tin 5 dòng.
- **Quản lý bài**: header "Quản lý bài" + nút ← về danh sách. Học sinh SINH ra
  theo sĩ số / số đã nộp của bài (`seeded`). Cập nhật điểm, Nhắc HS chưa làm
  chỉ báo; Xoá hỏi xác nhận rồi báo "chưa nối"; Trợ lý AI, Xem câu hỏi, Làm
  thử, Xuất Excel, Xem bài báo "đang xây dựng".

- **Thẻ thông tin bài** ở màn Quản lý bài theo Figma `801:13406` (người dùng
  2026-10-14): "Tên bài" + tên, đường kẻ, hàng ô Lớp · Loại đề · Thời gian làm
  bài · Bắt đầu · Hạn nộp (`09:43 · 08/10/2026`) cách bằng vạch dọc; khối hẹp
  ô xuống dòng, ẩn vạch. Thay khối cũ `349:5044` (nhãn + ngày giao/hạn): nhãn
  "Làm lại được", "Song ngữ" bỏ theo Figma.
- **Nút thao tác TRONG thẻ thông tin** (người dùng 2026-10-14: "nhập các nút
  gia hạn, cập nhật điểm, nhắc HS vào với ô trên"), CÙNG HÀNG với các ô —
  bố cục người dùng chốt 2026-10-14. Không ngưỡng cố định: `flex-wrap`, đủ chỗ
  thì một hàng, chật mới xuống dòng. Đo một hàng với MỌI bài mẫu ở 1440 và
  1920px nhờ thu khoảng: ô cách `gap-x-3`, nút `sm` đệm ngang `px-2!`, nút cách
  `gap-1.5`, thẻ `px-5`. Thêm ô / nút hay nới khoảng là 1440px xuống dòng —
  đo lại trước khi đổi.
- **"Trợ lý AI" trên header, thay chip chuỗi ngày** (người dùng: "button chat
  AI thay vào button ngọn lửa màu vàng, bỏ ô vàng đấy đi"): route khu
  `assessments` khai `header.streak: false` (cờ mới trong `HeaderConfig`,
  headerbar tôn trọng); màn Quản lý bài đưa nút qua `<ng-template
appHeaderActions>`. Màn danh sách không có chip, không có nút AI.

- **Kiểm lại Figma `741:9317` (2026-10-14)**: nút đầu cột đổi thành "DS bài
  đã giao" + icon danh sách (bỏ mũi tên). **"Còn N lớp" NỔI** đè mép phải dải
  cột, cách đỉnh dải 453px (`absolute top-113 right-0`), không còn nằm hàng
  riêng dưới dải — hết bị nút QR của app docs đè. **Cuộn dọc từng cột**: nút
  DS + các thẻ cùng cuộn trong vùng cao 634px (`max-h-158.5` ĐẶT Ở `innerClass`
  — đặt ở thẻ `ol-scroll-area` ngoài thì khung cuộn `h-full` không bị giới
  hạn); thanh cuộn 6px sát mép phải cột (`-mr-3` + `pr-3`). Bốn lớp đầu thêm
  2 bài mẫu mỗi lớp để cột cuộn thật như Figma.

- **Thanh cuộn ngang TỰ VẼ, luôn hiện** (người dùng 2026-10-14: "auto hiện
  scroll ngang") — `pages/assessments/board-scrollbar/`. Không dùng thanh của
  trình duyệt: `isolation.css` của olkit đặt `scrollbar-width: thin` cho mọi
  phần tử → Chrome bỏ qua `::-webkit-scrollbar`, macOS ẩn thanh tới khi cuộn.
  Dải cột ẩn HẲN thanh gốc bằng `[scrollbar-width:none]!` +
  `[&::-webkit-scrollbar]:hidden!` — PHẢI có `!`: `isolation.css` nằm ngoài
  layer nên thắng class Tailwind thường, thiếu `!` là hiện HAI thanh (người
  dùng báo 2026-10-14). Kéo con trượt → dải đặt ngay theo tay; bấm rãnh →
  trượt mượt. Dải KHÔNG bám cột (`snap`) nữa: snap kéo giật về mép cột mỗi
  lần đặt vị trí; hai nút trang vẫn trượt đúng một trang cột.
  Thanh DÍNH đáy cửa sổ (`sticky bottom-0`, điện thoại `bottom-16` trên
  navbar): màn laptop cao 800–900px đáy dải cột nằm dưới mép màn — người dùng
  báo "chưa thấy" khi thanh chưa dính (đo y = 898px trên màn cao 900).
  (Thanh dọc trong từng cột vẫn là thanh trình duyệt.)
- **Nút "← N lớp trước"** đối xứng "Còn N lớp →"; chỉ hiện khi đã trượt qua
  phải; bấm lùi đúng một trang cột.
- **Hai nút trang ở HÀNG RIÊNG trên dải cột** (người dùng 2026-10-14: "dịch lên
  trên, không vướng vào button trong cột") — bỏ kiểu nổi đè ở độ cao 453px của
  Figma: nổi đè thì ở độ cao nào cũng có lúc trùng nút trong thẻ hoặc tên lớp.
  Hàng cao cố định `h-9` để dải không nhảy khi nút hiện / ẩn. Đo 0 chồng lấn
  ở 375 · 768 · 1280 · 1440 · 1920px.

- **Nền mọi cột `#DEF2FF`** (người dùng 2026-10-14, thay cho `#F0F9FF` và thử
  xen kẽ `#CFECFF` trước đó). Chế độ tối `brand-softer`.
- **Thanh cuộn màu `#CAD5E2`** (người dùng 2026-10-14, thay `#99A1AF`): con
  trượt ngang tự vẽ `bg-[#cad5e2]`; thanh dọc trong cột
  `[scrollbar-color:#cad5e2_transparent]!` — cần `!` vì
  `isolation.css` đặt `scrollbar-color` xám nhạt `#d1d5db` cho mọi phần tử.

## 6. Còn nợ

- Biểu đồ "Tỉ lệ làm đúng theo học sinh": Figma có đường trung bình đứt nét đè
  lên cột — `ol-chart` không vẽ được, đang ghi trung bình ở phụ đề.
- Biểu đồ "Tỉ lệ đúng sai" theo môn là dữ liệu sinh — chờ backend định nghĩa.
- Kanban biến thể `293:4879` (chip Tạo đề, cột nhiều màu) chưa dựng.

- Màn đích của Tạo đề, Danh sách bài đã giao, Xem câu hỏi, Làm thử, Xem bài.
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
- SVG tự đăng ký đơn sắc phải đổi màu thành `currentColor`; logo Zalo giữ màu; id clip đổi thành `assessment-<khoá>-clip` (Figma xuất trùng id giữa các icon).
- Bài đã giao đọc/ghi qua `AssessmentStore`, không gọi `assessmentClasses()` trong component — gia hạn ở màn nào, màn khác phải thấy.
- Dải kanban dựng MỌI lớp; không cắt danh sách để phân trang — "Còn N lớp" chỉ cuộn.
- Ghi đè bo góc / cỡ icon của `ol-button` phải kèm `!` và đủ độ đặc hiệu (xem mục 5).
- Nền cột `bg-[#def2ff]`, thanh cuộn `#cad5e2` (người dùng chốt mã màu); màu khác dùng token, không thêm hex.
- Ghi đè kích thước `ol-button` phải kèm `!` (`[&>button]:size-6.5!`), không thì class của olkit thắng.
- Số cột vừa khung tính từ bề ngang khối (`columnsThatFit`, cột tối thiểu `MIN_COLUMN_WIDTH` 288px) — không ghi cứng số cột; đổi bộ lọc luôn về trang cột đầu.
