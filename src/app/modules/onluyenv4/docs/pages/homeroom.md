# Lớp chủ nhiệm — `/onluyenv4/homeroom`

Trạng thái: ☑ nghiên cứu · ☑ đã chốt (người dùng duyệt ngày 2026-10-02) · ☑ đã dựng ·
☑ đã đo responsive · ☐ đã merge — nhánh `future/onluyenv4/homeroom`

Giáo viên chủ nhiệm xem danh sách học sinh lớp mình và tình hình làm bài tập của
cả lớp / từng học sinh.

## 1. Route

| URL                                          | component                                                                           | vai (`canMatch`) | trong khung? |
| -------------------------------------------- | ----------------------------------------------------------------------------------- | ---------------- | ------------ |
| `/onluyenv4/homeroom`                        | chuyển sang `students`                                                              | teacher          | có           |
| `/onluyenv4/homeroom/students`               | `Homeroom` (tab) › `Students` — Danh sách HS                                        | teacher          | có           |
| `/onluyenv4/homeroom/assignments`            | `Homeroom` (tab) › `Assignments` — Báo cáo bài tập; popup Tổng hợp nhanh mở tại chỗ | teacher          | có           |
| `/onluyenv4/homeroom/self-study`             | `Homeroom` (tab) › `PlaceholderPage` — Báo cáo tự học, **chưa dựng**                | teacher          | có           |
| `/onluyenv4/homeroom/assignments/:studentId` | `StudentAssignments` — Bài tập của một học sinh (không có hàng tab)                 | teacher          | có           |

- Lớp đang xem nằm trên query `?class=6A1` (giữ khi chuyển tab, khi mở học sinh).
  Không có `class` → lớp đầu tiên của giáo viên. Không có ô chọn lớp trên giao diện.
- Khoảng thời gian nằm trên query `?from=YYYY-MM-DD&to=YYYY-MM-DD`; không có → tháng này.
- Route cấp một giữ `canMatch: [roleGuard(['teacher'])]`, đổi `component:
PlaceholderPage` thành `loadChildren` → `features/homeroom/homeroom.routes.ts`
  (`HOMEROOM_ROUTES`). Menu giáo viên đã có mục `homeroom`.

Nguồn thiết kế: Figma `RR7ygygDgwn77vEWj0D4Yj` "Lớp chủ nhiệm 2026", section
`13:1992` "Báo cáo bài tập theo học sinh — GVCN · Lớp 6A1":

| khung                                                                                                                    | node                                          | dựng ở                                               |
| ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- | ---------------------------------------------------- |
| Lớp chủ nhiệm · Danh sách học sinh                                                                                       | `28:5933`                                     | `students/`                                          |
| Lớp chủ nhiệm · Đổi mật khẩu (popup)                                                                                     | `72:8471` (modal `72:8680`)                   | `students/change-password-modal/`                    |
| 01 · Danh sách học sinh (báo cáo bài tập) — "Màn vào. Lớp 6A1, tất cả môn, tháng này. Học sinh xếp theo số bài quá hạn." | `4:2650`                                      | `assignments/`                                       |
| 04 · Tổng hợp nhanh — (Tuần) — popup trên màn 01                                                                         | `15:1481` (popup `15:1711`)                   | `assignments/weekly-summary-modal/`                  |
| 05 · Bài tập của học sinh — Nguyễn Văn An                                                                                | `12:1053`                                     | `student-assignments/`                               |
| Dropdown panel — Tuỳ chọn · 7 ngày qua · 30 ngày qua · 3 tháng gần nhất                                                  | `65:7402` · `65:7651` · `65:7781` · `65:7911` | `date-range-filter/` (`ol-date-range-picker`, mục 5) |
| Ảnh công thức "Tỉ lệ nộp = lượt đã nộp ÷ tổng lượt được giao"                                                            | `79:8985`                                     | `shared/utils/homeroom-stats.ts`                     |

## 2. Thư mục và file

```
features/homeroom/
├── homeroom.routes.ts                 HOMEROOM_ROUTES (+ đăng ký HOMEROOM_ICONS)
├── pages/
│   ├── homeroom/                      màn cha: hàng tab (ô chọn trên mobile) + <router-outlet>
│   ├── students/                      Danh sách học sinh
│   │   └── change-password-modal/     popup Đổi mật khẩu
│   ├── assignments/                   01 Báo cáo bài tập
│   │   ├── homeroom-kpi-card/         thẻ số liệu (ô icon màu + số + đơn vị + ghi chú)
│   │   ├── assignment-matrix/         bảng học sinh × môn, ô "nộp/giao" tô màu
│   │   └── weekly-summary-modal/      04 popup Tổng hợp nhanh — lưới ô học sinh theo dải
│   └── student-assignments/           05 Bài tập của một học sinh
└── components/
    └── date-range-filter/             nút chọn khoảng ngày — ≥ 2 màn dùng (01, 04, 05)
                                       mỗi thư mục: <tên>.ts|html|spec.ts
shared/models/homeroom.icons.ts        17 icon Solar của màn
shared/models/homeroom.types.ts        HomeroomClass · HomeroomStudent · HomeroomAssignment · SubmissionStatus · CompletionBand…
core/data/homeroom.json                dữ liệu mẫu (mục 3)
core/data/homeroom-builder.ts|spec.ts  sinh bài tập + bài nộp theo chỉ số (không random)
shared/utils/homeroom-stats.ts|spec.ts   KPI, tỉ lệ nộp, dải hoàn thành, sắp xếp, lọc theo khoảng ngày
shared/utils/homeroom-query.ts|spec.ts   lớp + khoảng ngày ↔ URL, mốc nhanh
shared/utils/homeroom-format.ts|spec.ts  chữ cái đầu, tài khoản bỏ dấu, ngày, điểm, đăng nhập gần nhất
shared/utils/homeroom-export.ts|spec.ts  CSV Báo cáo bài tập + tên file
shared/utils/password.ts|spec.ts         mật khẩu đề xuất + tin nhắn Zalo
shared/utils/random.ts|spec.ts           seeded() — dùng chung với report-builder
```

Tái dùng: `shared/components/page-state/` (rỗng), `shared/components/placeholder-page/`
(tab Báo cáo tự học), `shared/utils/date.ts`, `NotifyService`. Mảnh chỉ một màn dùng → thư mục con của màn; ≥ 2 màn của feature → `features/homeroom/components/`; chưa đưa lên `shared/components/`.

## 3. Dữ liệu mẫu — `core/data/homeroom.json`

| khoá              | nội dung                                                                                                                                                       | ghi chú                                                                     |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `classes[]`       | 2 lớp chủ nhiệm: `6A1` (37 HS), `12-CP` (12 HS)                                                                                                                | lớp đầu là mặc định                                                         |
| `loginRules`      | `neverRate` 0,08 · `maxDaysAgo` 14 → lần đăng nhập gần nhất SINH theo hạt (lập phương, dồn về gần đây)                                                         | phủ đủ: chưa đăng nhập · x phút · x giờ · ngày giờ cụ thể                   |
| `students[]`      | họ tên, `account` (`<tên>.6a1@onluyen.vn`), `parentCode` (HVANB…), `birthday` (có em `null` → hiện "--" mờ; Figma ghi "dd/mm/yyyy", người dùng đổi 2026-10-06) | 37 tên lấy từ Figma (Nguyễn Văn An, Vũ Gia Bích…)                           |
| `subjects[]`      | 8 môn: Toán · Văn · Anh · Lý · Hoá · Sinh · Sử · Địa, mỗi môn một giáo viên + danh sách tên bài                                                                | Figma ghi mọi bài là "Toán · Cô Nguyễn Thu Hà" — lỗi mẫu, sửa theo môn thật |
| `assignmentRules` | số bài mỗi môn / tháng, giao cách nhau `everyDays`, hạn nộp `+dueInDays`                                                                                       | ngày giao ghi **độ lệch** so với hôm nay                                    |
| `submissionRules` | tỉ lệ nộp đúng hạn / nộp muộn / chưa nộp theo từng học sinh, khoảng điểm                                                                                       | sinh theo chỉ số học sinh × bài — tải lại ra cùng dữ liệu                   |

`homeroom-builder.ts` sinh từ đó: danh sách bài đã giao trong khoảng ngày, và với
mỗi học sinh × bài: `submitted` (có điểm) · `late-submitted` · `missing` (chưa
nộp, còn hạn) · `overdue` (quá hạn, chưa nộp).

Phủ đủ trạng thái: cả 4 trạng thái bài nộp; ô "nộp/giao" đủ (xanh) và thiếu
(đỏ); đủ 4 dải hoàn thành ở popup 04 (≥ 90 · 75–89 · 50–74 · < 50); học sinh
không có bài quá hạn; lớp `12-CP` ít học sinh để thử phân trang 1 trang; khoảng
ngày không có bài → rỗng.

Số liệu KPI (theo ảnh công thức `79:8985`): tổng lượt giao = số bài × sĩ số; lượt
chưa nộp gồm cả quá hạn; tỉ lệ nộp = (tổng lượt − lượt chưa nộp) ÷ tổng lượt, làm
tròn %.

## 4. Bố cục

### 4a. Khối → component olkit

| khối         | phần tử                                                                                                                                                             | component olkit                                                                 | olkit thiếu gì                                                                                                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| màn cha      | 3 tab có icon, gạch dưới                                                                                                                                            | `ol-tabs variant="underline"` + `ol-tab-item [icon]`, đổi tab = điều hướng      | `ol-tab-item` không phải routerLink → bắt `(tabChange)` rồi `router.navigate`                                                                                                       |
| Danh sách HS | ô tìm theo tài khoản                                                                                                                                                | `ol-input [leftIcon]` + `ol-icon`                                               | —                                                                                                                                                                                   |
| Danh sách HS | nút Xuất file                                                                                                                                                       | `ol-button color="secondary" outline` + icon                                    | chưa có backend → toast "chưa nối"                                                                                                                                                  |
| Danh sách HS | bảng STT · học sinh (avatar, tên, tài khoản) · ngày sinh · mã phụ huynh · **đăng nhập gần nhất** · tác vụ — KHÔNG hiện mật khẩu (người dùng 2026-10-05)             | `ol-avatar size="lg" [initials]` + `<table>`                                    | bảng chỉ là vỏ: tự viết `<th>`, kiểu tiêu đề                                                                                                                                        |
| Danh sách HS | nút sao chép tài khoản / mã phụ huynh                                                                                                                               | `ol-button iconOnly color="ghost"` + `navigator.clipboard` + toast              | `ol-clipboard` không phát sự kiện, không toast được                                                                                                                                 |
| Danh sách HS | đăng nhập gần nhất: "x phút trước" / "x giờ trước" / `HH:mm dd/mm/yyyy`, chưa đăng nhập → chữ mờ                                                                    | chữ + token (`formatLastLogin`)                                                 | —                                                                                                                                                                                   |
| Danh sách HS | "Đổi mật khẩu"                                                                                                                                                      | `ol-button color="ghost"` + icon khoá                                           | không có biến thể "link"                                                                                                                                                            |
| Danh sách HS | phân trang                                                                                                                                                          | `ol-pagination`                                                                 | —                                                                                                                                                                                   |
| Đổi mật khẩu | hộp thoại                                                                                                                                                           | `ol-modal size="sm"` (max-w-md ≈ 448px; Figma 480px) + `ol-modal-footer`        | không có độ rộng tuỳ ý                                                                                                                                                              |
| Đổi mật khẩu | mật khẩu ĐỀ XUẤT sẵn (chỉ đọc) + Tạo mật khẩu khác · Sao chép; khối "Sao chép gửi Zalo" chép tin nhắn tài khoản + mật khẩu                                          | `ol-input [readonly]` + `ol-button` outline                                     | lệch Figma có chủ ý (người dùng 2026-10-05): Figma có 2 ô nhập tay                                                                                                                  |
| Đổi mật khẩu | Hủy · Cập nhật mật khẩu                                                                                                                                             | `ol-button color="secondary"` · `ol-button` (brand)                             | —                                                                                                                                                                                   |
| 01           | tiêu đề "Lớp 6A1" + nút Tổng hợp nhanh + **Xuất file** (CSV) + khoảng ngày                                                                                          | `ol-button` (brand, icon) · `ol-button` secondary outline + bộ chọn khoảng ngày | xem dòng "bộ chọn khoảng ngày"                                                                                                                                                      |
| 01           | 4 thẻ KPI (icon Solar Bold 36px cùng màu số, không ô nền + nhãn + số + đơn vị + ghi chú)                                                                            | `ol-card` + `ol-icon [size]="36"`                                               | không có `ol-stat` → mảnh `homeroom-kpi-card` ghép từ 2 component trên                                                                                                              |
| 01           | khối "Danh sách học sinh" + ô tìm                                                                                                                                   | `ol-card` + `ol-input [leftIcon]`                                               | —                                                                                                                                                                                   |
| 01           | bảng HS × 8 môn, ô "11/14"                                                                                                                                          | `<table>` + `ol-badge size="lg" color="success"/"danger"`                       | —                                                                                                                                                                                   |
| 01           | cột Chưa nộp · Quá hạn (đỏ) · mũi tên mở HS                                                                                                                         | `<td>` + `ol-icon`; cả dòng bấm được (routerLink)                               | `ol-table-row` không có output click                                                                                                                                                |
| 01           | "Hiển thị 1–10 trên 37 học sinh" + phân trang                                                                                                                       | `ol-pagination`                                                                 | —                                                                                                                                                                                   |
| 04           | popup                                                                                                                                                               | `ol-modal size="2xl"` (≈ 1280px; Figma 1408px)                                  | không có độ rộng tuỳ ý                                                                                                                                                              |
| 04           | chú thích 4 dải + khoảng ngày                                                                                                                                       | ô màu token + chữ; bộ chọn khoảng ngày                                          | —                                                                                                                                                                                   |
| 04           | lưới ô học sinh (tên, "19/20 bài", "Thiếu 1 · Quá hạn 0") tô theo dải                                                                                               | lưới `<div>` + class token                                                      | **không có thẻ tô màu**: `ol-card` ép nền trắng → dựng lưới bằng class token, ghi "Còn nợ"                                                                                          |
| 05           | nút "← Danh sách học sinh" (quay lại, giữ lớp + khoảng ngày)                                                                                                        | `ol-button color="ghost"` + `ol-icon`                                           | —                                                                                                                                                                                   |
| 05           | avatar + tên + khoảng ngày                                                                                                                                          | `ol-avatar size="xl"`                                                           | —                                                                                                                                                                                   |
| 05           | dãy môn nối liền, môn đang chọn nền brand                                                                                                                           | `ol-button-group` + `ol-button` đổi `color` brand/secondary                     | `ol-tabs variant="button-group"` có ô chọn xám, không brand                                                                                                                         |
| 05           | Tất cả (81) · Chưa nộp (23) · Đã nộp (58)                                                                                                                           | `ol-segmented`                                                                  | —                                                                                                                                                                                   |
| 05           | bảng tên bài · môn·GV · ngày giao · hạn nộp (đỏ khi quá hạn) · trạng thái · điểm                                                                                    | `ol-table`, `ol-badge` (Đã nộp `success` · Quá hạn `danger` · Chưa nộp `white`) | —                                                                                                                                                                                   |
| 01 · 04 · 05 | **bộ chọn khoảng ngày** có cột mốc (Tuỳ chọn · Tuần · 7 ngày qua · 30 ngày · Tháng · Hôm nay), lịch chọn khoảng, lưới tháng "Năm học 2024–2025", chân Hủy · Áp dụng | `ol-date-range-picker [presets]`                                                | **thiếu**: không tô mốc đang chọn, tiêu đề cột cố định "Phím tắt", không có lưới tháng/năm học, chân cố định Hủy · Xóa · Xác nhận, không đổi được nút mở → dùng như hiện có (mục 5) |

Màu (token olkit, không hex):

| dùng ở                   | nền                 | viền                                                       | chữ                                                     |
| ------------------------ | ------------------- | ---------------------------------------------------------- | ------------------------------------------------------- |
| ô "nộp/giao" đủ          | `bg-success-soft`   | `border-success-subtle`                                    | `text-success`                                          |
| ô "nộp/giao" thiếu       | `bg-danger-soft`    | `border-danger-subtle`                                     | `text-danger` (Figma `#b91c1c` không có trong bảng màu) |
| dải tốt ≥ 90%            | `bg-success-medium` | `border-success-subtle` (Figma emerald-300 không có token) | `text-success-strong`                                   |
| dải khá 75–89%           | `bg-success-soft`   | `border-success-subtle`                                    | `text-success`                                          |
| dải cần cải thiện 50–74% | `bg-warning-soft`   | `border-warning-subtle`                                    | `text-warning`                                          |
| dải cần cố gắng < 50%    | `bg-danger-soft`    | `border-danger-subtle`                                     | `text-danger-strong`                                    |

### 4b. Responsive

Không màn nào bắt kéo ngang trên điện thoại (người dùng yêu cầu 2026-10-02): bảng
chuyển thành **thẻ**, hàng chọn nhiều mục chuyển thành **ô chọn**.

| khối                       | khối hẹp                                                                                   | khối rộng                  | ngưỡng (`@container`) |
| -------------------------- | ------------------------------------------------------------------------------------------ | -------------------------- | --------------------- |
| hàng 3 tab (màn cha)       | ô chọn — `ol-tabs [mobile]="true"`                                                         | tab gạch dưới có icon      | 560px                 |
| thanh lọc (tìm, xuất file) | xếp dọc, ô tìm full                                                                        | một hàng                   | 640px                 |
| bảng Danh sách HS          | thẻ mỗi HS: avatar, tài khoản, ngày sinh, mã PH, đăng nhập gần nhất, nút Đổi mật khẩu full | bảng 6 cột                 | 768px                 |
| thẻ KPI (01)               | 1 cột → 2 cột (từ 560px)                                                                   | 4 cột                      | 1000px                |
| bảng HS × môn (01)         | thẻ mỗi HS (bấm cả thẻ): chưa nộp / quá hạn + lưới 8 môn 4 cột                             | bảng 13 cột (cần ~866px)   | 880px                 |
| dãy môn (05)               | ô chọn môn — `ol-select`                                                                   | `ol-button-group` nối liền | 720px                 |
| bảng bài tập (05)          | thẻ mỗi bài: tên + trạng thái, môn · GV, giao · hạn, điểm                                  | bảng 6 cột                 | 768px                 |
| lưới ô HS (04)             | 2 → 3 → 4 cột                                                                              | 8 cột                      | 560 · 760 · 1100px    |

Đo 2026-10-02 (e2e, 7 mốc 320 · 375 · 768 · 1024 · 1280 · 1440 · 1920px × 3 màn):
tràn ngang 0px, không nút nào ra ngoài khung, dưới 768px không còn `<table>`
nào hiện. Bảng HS × môn ở 1280px (khối 912px) vẫn là bảng.

### 4c. Trạng thái rỗng

| vùng         | khi nào rỗng                                | hiện gì                                   |
| ------------ | ------------------------------------------- | ----------------------------------------- |
| Danh sách HS | tìm không ra tài khoản                      | `app-page-state` "Không có học sinh khớp" |
| 01 bảng      | tìm không ra tên / khoảng ngày không có bài | `app-page-state`; KPI về 0                |
| 05 bảng      | môn hoặc bộ lọc trạng thái không có bài     | `app-page-state` "Không có bài tập"       |
| 04 lưới      | khoảng ngày không có bài                    | `ol-empty` trong popup                    |
| 05           | `studentId` không có trong lớp              | `app-page-state` + liên kết về danh sách  |

Lệch giữa các khung Figma (chọn bản mới nhất — người dùng duyệt 2026-10-02):

- Tab: khung 01 và Danh sách HS dùng **gạch dưới + icon**; khung 04 và Đổi mật
  khẩu (nền) dùng **viên thuốc**. → dùng gạch dưới.
- Nút: "Tổng hợp nhanh" (01) vs "Tổng hợp tình hình lớp" (04 nền). → "Tổng hợp nhanh".
- Khung 05 có thanh trên riêng "← Báo cáo bài tập theo học sinh" + chuông + "…"
  — trùng thanh trên của khung app. → bỏ thanh đó, giữ nút "← Danh sách học sinh".
- Số liệu mẫu trong Figma không khớp nhau (KPI ghi 01/09–30/09, ô ngày ghi
  01/05–31/05; mọi bài ở 05 đều "Toán") → số liệu tính từ dữ liệu mẫu.

## 5. Quyết định đã chốt

Người dùng duyệt 2026-10-02:

- **Bộ chọn khoảng ngày dùng `ol-date-range-picker` như hiện có** + mốc (Tuần này ·
  7 ngày qua · 30 ngày qua · Tháng này · Hôm nay). Lệch Figma có chủ ý: cột mốc ghi
  "Phím tắt" và không tô mốc đang chọn, chân Hủy · Xóa · Xác nhận (Figma: Hủy ·
  Áp dụng), không có lưới tháng "Năm học". Không tự dựng bảng chọn ngày riêng.
- **Ô khoảng ngày ôm nội dung** (người dùng 2026-10-05): host `w-fit`, mỗi ô
  ngày trần `max-w-[calc(10ch+2.5rem)]` → cả ô 312px ở cả ba chỗ dùng (trước
  giãn tới 572px). Ở 320px ô co lại, ngày bị cắt chữ như trước.
- **Bảng HS × môn: chú thích thay cho tổng số bài** (người dùng 2026-10-06). Tiêu
  đề cột môn chỉ ghi tên môn, bỏ dòng "{n} bài". Trên bảng (và trên dạng thẻ) có
  dòng chú thích (không ghi số cụ thể): `x/y` = số bài đã làm / số bài đã giao · badge xanh đã làm đủ
  bài · badge đỏ còn bài chưa làm · "—" môn không có bài được giao.
- **Thẻ KPI "Tỉ lệ nộp"** ghi diễn giải "Tỉ lệ nộp bài trung bình" thay cho
  "Toàn lớp · {n} học sinh" (người dùng 2026-10-06).
- **Icon thẻ KPI đúng Figma** (người dùng 2026-10-06): Solar **Bold** đặc —
  `clipboard-list-bold` · `chart-square-bold` · `document-text-bold` ·
  `danger-triangle-bold` — cỡ 36px, không ô nền, cùng màu số lớn. Trước dùng bản
  `-bold-duotone` trong `ol-icon-shape`.
- **Lưới ô học sinh ở popup Tổng hợp nhanh dựng bằng lưới `<div>` + class token**
  (olkit không có thẻ tô màu theo dải). Ghi Còn nợ.
- Figma lệch giữa các khung → dùng bản mới nhất: tab gạch dưới có icon; nút
  "Tổng hợp nhanh"; bỏ thanh trên riêng của khung 05.
- **Bỏ ô "Chọn lớp chủ nhiệm"** (người dùng 2026-10-02). Lớp vẫn đọc từ
  `?class=` (mặc định lớp đầu, 6A1) và đi theo khi chuyển tab / mở học sinh —
  hiện không có chỗ đổi lớp trên giao diện.
- **Bỏ đường dẫn (breadcrumb)** ở cả màn cha lẫn màn một học sinh (người dùng
  2026-10-02). Màn một học sinh quay lại bằng nút "← Danh sách học sinh"
  (`goBack()` — giữ lớp + khoảng ngày).
- **Mobile không kéo ngang** (người dùng 2026-10-02): bảng → thẻ, hàng tab và
  dãy môn → ô chọn (bảng 4b).
- Hàng tab bind `[selectedIndex]` (suy từ URL), không `[activeTab]`: bấm tab thì
  `ol-tabs` tự đặt `selectedIndex` và nó thắng `activeTab` → bấm Back URL đổi mà
  tab sáng đứng yên.
- Icon Solar của màn đăng ký từng cái (`shared/models/homeroom.icons.ts`, ở
  `HOMEROOM_ROUTES`): tên lạ thì `OlIconService` tải nguyên bộ Solar 12 MB.
  Nút Tổng hợp nhanh dùng `solar:magic-wand-2-bold-duotone` — `magic-stick-3-bold`
  của Figma không có hằng nhập lẻ.
- Popup Tổng hợp nhanh: không chân (Figma), đóng bằng X / Esc; mặc định tuần này,
  khoảng chọn riêng không đổi khoảng của màn bên dưới, mở lại về tuần này.
- Khoảng mặc định THÁNG NÀY (ghi chú Figma). Đầu tháng nên bảng thưa (02/10:
  5 bài, chưa bài nào quá hạn) — đúng dữ liệu, không phải lỗi.
- Ô "nộp/giao" chỉ hai màu: đủ → xanh, thiếu một bài → đỏ (như Figma).

Người dùng yêu cầu 2026-10-05:

- **Danh sách HS: thêm "Đăng nhập gần nhất", bỏ dòng mật khẩu** (cả nút hiện/ẩn).
  Giờ gần ghi tương đối, từ một ngày trở lên ghi giờ + ngày (`formatLastLogin`).
- **Đổi mật khẩu không nhập tay**: popup đề xuất sẵn mật khẩu 8 ký tự
  (`shared/utils/password.ts`: đủ hoa/thường/số, bỏ `0 O o 1 l I`), "Tạo mật khẩu
  khác" để đổi; "Sao chép gửi Zalo" chép tin nhắn tên + tài khoản + mật khẩu.
  Zalo không có đường dẫn chia sẻ CHỮ cho web → chép vào bộ nhớ tạm, giáo viên dán.
- **Báo cáo bài tập: nút Xuất file** tải CSV (BOM UTF-8 cho Excel) mọi học sinh
  đang khớp ô tìm — không chỉ trang đang xem — theo lớp + khoảng ngày
  (`shared/utils/homeroom-export.ts`).

## 6. Còn nợ

**Chưa đạt 100% olkit / lệch Figma:**

| chỗ                           | vì sao                                                                                               | chờ gì                                |
| ----------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------- |
| lưới ô HS tô màu (04)         | `ol-card` ép nền trắng                                                                               | olkit thêm thẻ tô màu theo trạng thái |
| bộ chọn khoảng ngày           | `ol-date-range-picker` không tô mốc đang chọn, không lưới tháng "Năm học", chân Hủy · Xóa · Xác nhận | olkit bổ sung                         |
| bảng (3 màn)                  | `<table>` viết tay — `ol-table` chỉ là vỏ, không có kiểu tiêu đề                                     | —                                     |
| ô điểm đỏ                     | Figma `#b91c1c` không có trong bảng màu → `text-fg-danger`                                           | —                                     |
| viền dải "tốt"                | Figma emerald-300 không có token → `border-success-subtle`                                           | —                                     |
| popup 04 rộng `2xl` (≈1280px) | Figma 1408px, `ol-modal` không có độ rộng tuỳ ý                                                      | —                                     |

**Chưa nối / chưa dựng:** Xuất file ở Danh sách HS (toast "chưa nối"; Báo cáo
bài tập đã xuất CSV thật); Đổi mật khẩu chỉ báo thành công, chưa lưu; "bấm một bài để xem chi tiết" (05) chưa có
thiết kế; tab Báo cáo tự học là trang chờ; vai luôn là học sinh trong app nên
menu trái không có mục Lớp chủ nhiệm (vào bằng URL) — nợ chung của khung.

**Hiệu năng:** khung app (mọi trang onluyenv4) còn tải nguyên bộ icon Solar 12 MB
vì icon khung chưa đăng ký — việc riêng, không thuộc màn này. Trên `ng serve`
entry `@edmicro/olkit/icons/solar` chưa lọc (~30 MB) nên lần nạp đầu chậm 6–10 s;
bản production mở trang một HS 91 ms (đo 2026-10-02).

## 7. Test

| file                                                                                 | gác gì                                                                                                                                                                     |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `core/data/homeroom-builder.spec.ts`                                                 | sĩ số, tài khoản/mã PH đúng dạng, hạn = giao + 6 ngày, trạng thái khớp hạn nộp, đủ 4 trạng thái, ổn định, đủ 4 dải                                                         |
| `shared/utils/homeroom-stats.spec.ts`                                                | KPI theo công thức Figma, xếp theo quá hạn, dải 90/75/50, lọc + đếm, phân trang                                                                                            |
| `shared/utils/homeroom-query.spec.ts` · `homeroom-format.spec.ts` · `random.spec.ts` | tháng/tuần/n ngày, đọc-ghi URL, mốc nhanh; chữ cái đầu, bỏ dấu, ngày, điểm                                                                                                 |
| `features/homeroom/pages/homeroom/homeroom.spec.ts`                                  | redirect `students`, tab theo URL, không ô chọn lớp, bấm tab giữ query, không breadcrumb                                                                                   |
| `students/*.spec.ts` · `change-password-modal/*.spec.ts`                             | 10 dòng, tìm không dấu, không còn mật khẩu, cột đăng nhập gần nhất, sao chép + toast; popup: mật khẩu đề xuất chỉ đọc, tạo lại, sao chép, tin Zalo, mở lại ra mật khẩu mới |
| `assignments/**/*.spec.ts`                                                           | 4 KPI khớp hàm tính, bảng + thẻ HS × môn, liên kết mang query, popup 37 ô + 4 dải + rỗng                                                                                   |
| `student-assignments/*.spec.ts`                                                      | môn mặc định Toán, lọc trạng thái, hạn đỏ, phân trang, HS lạ, nút quay lại giữ query                                                                                       |
| `e2e/onluyenv4-homeroom.spec.ts`                                                     | luồng bấm thật 3 màn + popup + đổi mật khẩu (đề xuất + Zalo, đọc clipboard) + Xuất file CSV; tràn ngang 7 mốc × 3 màn; dưới 768px không bảng; ô chọn tab mobile            |

## 8. Luật khi sửa trang này

- Bảng nào thêm vào màn Lớp chủ nhiệm cũng phải có dạng thẻ cho khối hẹp — e2e kiểm dưới 768px không còn `<table>` hiện.
- Hàng chọn nhiều mục (tab, môn) trên khối hẹp chuyển thành ô chọn, không cuộn ngang.
- Ngưỡng bảng HS × môn (`assignment-matrix`) là 880px vì bảng cần ~866px; thêm cột thì đo lại và nâng ngưỡng.
- Thêm icon `solar:` mới vào màn thì thêm hằng vào `shared/models/homeroom.icons.ts`, nếu không mỗi lần mở màn tải nguyên bộ Solar.
- Hàng tab của `homeroom.html` bind `[selectedIndex]="activeIndex()"`, không `[activeTab]`.
- Số liệu KPI, bảng, popup đều tính bằng hàm trong `shared/utils/homeroom-stats.ts` từ cùng dữ liệu — không tính riêng trong component.
- Lớp và khoảng ngày giữ trên URL (`class`, `from`, `to`); liên kết sang màn một học sinh và nút quay lại phải mang theo.
- Không thêm breadcrumb và ô "Chọn lớp chủ nhiệm" vào các màn Lớp chủ nhiệm (người dùng bỏ 2026-10-02).
- Không hiện lại mật khẩu đang dùng ở Danh sách HS; đổi mật khẩu luôn đi qua mật khẩu đề xuất, không thêm ô nhập tay (người dùng 2026-10-05).
