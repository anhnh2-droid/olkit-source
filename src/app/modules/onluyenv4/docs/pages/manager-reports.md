# Báo cáo, thống kê (Phòng / Sở GD) — `/onluyenv4/manager-reports`

Trạng thái: ☒ nghiên cứu · ☒ đã chốt (người dùng giao ngày 2026-12-22, kèm
`documents/Bao_cao_HLS_HP.xlsx`) · ☒ đã dựng · ☐ đã đo responsive · ☐ đã merge

Hai màn: **mục lục** báo cáo, và màn con **Báo cáo Học liệu số** — giao diện
hoá đúng bảng Sở Giáo dục và Đào tạo Hải Phòng gửi, kèm nút xuất lại chính
file đó.

## 1. Route

| URL                                    | component         | vai (`canMatch`) | trong khung? |
| -------------------------------------- | ----------------- | ---------------- | ------------ |
| `/onluyenv4/manager-reports`           | `ManagerReports`  | `manager`        | có           |
| `/onluyenv4/manager-reports/materials` | `MaterialsReport` | `manager`        | có           |

`canMatch` khai ở route CHA trong `onluyenv4.routes.ts`; route con kế thừa.

Nguồn thiết kế: **không có Figma** — nguồn duy nhất là file Excel
`documents/Bao_cao_HLS_HP.xlsx` (sheet "Học liệu số", 1 đầu bảng + 475 dòng +
1 dòng Tổng). Mục lục chép khuôn `admin-reports`; màn báo cáo chép khuôn
`lms-report` (thẻ lọc trên, bảng dưới).

`''` là **mục lục**, không phải báo cáo. Bản đầu cho mục menu đi thẳng vào báo
cáo (một mục lục một thẻ = một nhát bấm thừa); **người dùng chốt ngược lại
2026-12-22: giữ màn trung gian**, vì các báo cáo khác của Phòng / Sở sẽ lần
lượt thêm vào đây, mà đổi kiểu điều hướng giữa chừng thì mọi đường dẫn đã chia
sẻ đều gãy.

## 2. Thư mục và file

```
features/manager-reports/
├── manager-reports.routes.ts                            đăng ký icon + hai route con
└── pages/
    ├── manager-reports/manager-reports.ts|html|spec.ts  MỤC LỤC
    └── materials-report/
        ├── materials-report.ts|html|spec.ts             lọc · gom nhóm · xuất file
        └── materials-table/materials-table.ts|html|spec.ts  bảng 8 cột, sắp xếp + phân trang
shared/components/report-card/report-card.ts|html|spec.ts  thẻ mục lục, DÙNG CHUNG với admin-reports
shared/models/report-index.types.ts                   kiểu thẻ/nhóm mục lục (dùng chung)
shared/models/manager-materials-report.types.ts       kiểu + MATERIAL_METRIC_COLUMNS
shared/models/manager-reports.icons.ts                icon đăng ký ở route cha
shared/utils/manager-materials-report-query.ts|spec   lọc · gom · sắp xếp · cộng
shared/utils/manager-materials-report-export.ts|spec  dựng sheet .xlsx + tên file
core/data/manager-reports.json · -data.ts · -data.spec.ts  MỤC LỤC: nhóm, thẻ, gác khớp route
core/data/manager-materials-report.json               số liệu (SINH RA, không sửa tay)
core/data/manager-materials-report-builder.ts         bộ đọc + đối chứng
core/data/manager-materials-report-data.spec.ts       gác số liệu
scripts/gen-bao-cao-hls.cjs                           xlsx → json
```

## 3. Dữ liệu

### 3a. Mục lục — `core/data/manager-reports.json`

Bản đồ tính năng, không phải dữ liệu chờ API: một nhóm, một thẻ
(`id: "materials"`). `id` của thẻ = `path` của route con, `title` của thẻ =
`data.title` của route — `manager-reports-data.spec.ts` gác cả hai.

### 3b. Số liệu — `core/data/manager-materials-report.json`

**File này do `node scripts/gen-bao-cao-hls.cjs` sinh ra từ
`documents/Bao_cao_HLS_HP.xlsx`. Sửa tay là mất ở lần chạy sau.**

| khoá         | nội dung                                    | ghi chú                                                  |
| ------------ | ------------------------------------------- | -------------------------------------------------------- |
| `province`   | "Sở Giáo dục và Đào tạo Hải Phòng"          | hằng trong script                                        |
| `snapshotAt` | `2026-12-21`                                | **không có trong file nguồn** — sửa tay trong script     |
| `source`     | đường dẫn file nguồn trong repo             | để đối chiếu khi số trên màn bị ngờ                      |
| `levels`     | 4 cấp: Tiểu học · THCS · THCS & THPT · THPT | thứ tự nhỏ → lớn, do `LEVEL_ORDER` của script quyết định |
| `subjects`   | 28 môn, `id` = mã môn của file nguồn        | xếp theo tên tiếng Việt                                  |
| `schools`    | 139 trường, `id` = `SchoolID`               | xếp theo tên tiếng Việt                                  |
| `rows`       | 475 dòng trường × môn, 6 cột số             | **giữ nguyên thứ tự file nguồn** — file xuất ra dựa vào  |

Sáu cột số, đúng tên file nguồn: `lecture` Bài giảng số · `presentation`
Trình bày & minh họa · `interactive` Tương tác & Mô phỏng · `assessment`
Kiểm tra, đánh giá · `selfStudy` Hỗ trợ tự học · `pending` Chờ duyệt.

Tổng toàn bộ: **1091 · 277 · 264 · 158 · 202 · 2019** — khớp dòng "Tổng" của
file nguồn, có spec gác.

## 4. Bố cục

### 4a. Khối → component olkit

| khối              | phần tử                                                       | component olkit            | olkit thiếu gì |
| ----------------- | ------------------------------------------------------------- | -------------------------- | -------------- |
| Mục lục — nhóm    | `<h2>` + mô tả nhóm                                           | — (section)                | —              |
| Mục lục — thẻ     | icon · tên · mô tả, cả thẻ là một liên kết                    | `app-report-card`          | —              |
| Đầu màn con       | KHÔNG có gì — xem mục 5                                       | —                          | —              |
| Dải nguồn số liệu | tên Sở · "Số liệu đến ngày …"                                 | — (div + `ol-icon`)        | —              |
| Thẻ lọc           | Cấp học · Trường (dấu × gỡ cả bộ lọc)                         | `ol-select` ×2             | —              |
| Thanh nút         | Tìm kiếm · Xuất báo cáo                                       | `ol-button` ×2             | —              |
| Dải số liệu       | 8 thẻ, mang TÊN ĐẦY ĐỦ của nhóm                               | — (div + `ol-icon`)        | —              |
| Thanh cách nhìn   | Theo trường · Chi tiết môn                                    | `ol-segmented`             | —              |
| Bảng              | 8 cột, đầu cột và tên trường bấm được; chân bảng chỉ "Hiện …" | — (grid) + `ol-pagination` | —              |

### 4b. Responsive

| khối        | 375px                | 768px (có menu trái) | 1024px | 1440px                                        |
| ----------- | -------------------- | -------------------- | ------ | --------------------------------------------- |
| Mục lục     | 1 cột                | 2 cột (`@[520px]`)   | 2 cột  | 4 cột (`@[900px]`)                            |
| Thẻ lọc     | 2 ô xếp dọc          | 2 cột (`@[560px]`)   | 2 cột  | 1 hàng (`@[1280px]`)                          |
| Dải số liệu | 2 cột                | 4 cột (`@[560px]`)   | 4 cột  | 4 cột — 8 cột từ `@[1240px]`                  |
| Bảng        | thẻ, 6 số lưới 3 cột | thẻ                  | thẻ    | bảng 8 cột (`@[1000px]`, cuộn ngang từ 62rem) |

Mọi ngưỡng đo theo **`@container`**, không theo cửa sổ: ở 768px khung app vừa
mở menu trái nên cột nội dung HẸP ĐI trong khi cửa sổ thì rộng ra.

### 4c. Trạng thái rỗng

| vùng        | khi nào rỗng               | hiện gì                                       |
| ----------- | -------------------------- | --------------------------------------------- |
| Mục lục     | không bao giờ              | không vẽ `ol-empty` — rỗng = bản dựng hỏng    |
| Bảng        | bộ lọc không khớp dòng nào | "Không có số liệu nào" + nhắc bỏ bớt tiêu chí |
| Nút xuất    | phạm vi lọc rỗng           | `notify.warning`, KHÔNG tải file rỗng         |
| Dải số liệu | phạm vi lọc rỗng           | sáu số 0 — đúng, không ẩn đi                  |

## 5. Quyết định đã chốt

- **Giữ màn mục lục trung gian** (người dùng chốt 2026-12-22), dù hôm nay mới
  có một thẻ. Bản đầu điều hướng thẳng từ menu vào báo cáo; sửa lại cùng ngày.
- **Thẻ mục lục dùng chung với Ban giám hiệu.** `ReportCard` chuyển từ
  `features/admin-reports/…/report-card/` lên `shared/components/report-card/`
  và nhận thêm input BẮT BUỘC `basePath`. Kiểu `AdminReportCard` /
  `AdminReportGroup` đổi tên thành `ReportIndexCard` / `ReportIndexGroup` ở
  `shared/models/report-index.types.ts` — "admin" trong tên hoá ra chỉ là màn
  ĐẦU TIÊN cần nó. Chép bản thứ hai thì hai thẻ lệch nhau ngay lần sửa đầu.
- **Màn con KHÔNG có `app-page-header`.** Khung dựng `<h1>` của thanh trên từ
  `data.title` của route con, nên thêm `app-page-header` là hai `<h1>` chữ y
  hệt nhau cách nhau 16px — gặp thật lúc dựng mục lục 2026-12-22, và
  Playwright bắt được (`getByRole('heading')` vi phạm strict mode) chứ không
  phải unit test.
- **Màn con không còn tiêu đề nào cả** (người dùng chốt 2026-12-23): route
  khai thêm `header: { hideTitle: true }` nên khối tiêu đề của thanh trên ẩn,
  và câu dẫn `<p>` dưới nó cũng bỏ. Trang mở thẳng bằng dải nguồn số liệu.
  `data.title` thì GIỮ NGUYÊN — nó nuôi mục cuối đường dẫn và tiêu đề tài
  liệu. Hệ quả cần biết: breadcrumb là `hidden sm:block`, nên dưới 640px màn
  không hiện tên nó ở đâu cả.
- **Bộ lọc chỉ còn Cấp học · Trường** (người dùng chốt 2026-12-23). Ô "Môn
  học" bỏ: Sở đọc báo cáo này theo trường, lọc theo môn chỉ dùng khi đã biết
  trước cần xem môn nào — mà chế độ "Chi tiết môn" đã cho tra được rồi.
- **Bỏ tab "Theo môn"** (cùng ngày, cùng lý do): gom theo môn thì cột "Trường"
  mất nghĩa. Cũng bỏ dòng chữ phạm vi bên phải thanh tab — dải số liệu ngay
  trên đã nói cùng một điều.
- **Bấm tên trường trên bảng thì lọc NGAY theo trường đó** — không qua nút
  "Tìm kiếm", vì cú bấm đó đã là một hành động dứt khoát. Ghi vào CẢ ô lọc
  lẫn bộ lọc đang áp dụng, để ô và bảng không nói hai chuyện. KHÔNG tự điền
  thêm ô "Cấp học": làm thế là bắt gỡ hai ô thay vì một. Tên trường là
  `<button>` thật, không phải `<span>` gắn `(click)`.
- **Bỏ hẳn nút "Bỏ lọc"; dấu × của ô "Trường" làm việc đó** (người dùng chốt
  2026-12-23). Dấu × là nút sẵn có của `ol-select` (`clearable`) và chỉ hiện
  khi ô đang có giá trị, nên nó không bao giờ là một nút chết. Nối qua output
  `(cleared)` chứ KHÔNG bắt `valueChange === null`: `cleared` chỉ phát từ cú
  bấm ×, nên đổi sang một trường khác không vô tình gỡ lọc. Nó gỡ **cả bộ
  lọc**, kể cả ô "Cấp học" — nó thay một nút tên là "Bỏ lọc", không phải chỉ
  xoá riêng ô trường. Hệ quả cần biết: dấu × của ô "Cấp học" thì vẫn chỉ sửa
  ô nháp, phải bấm "Tìm kiếm" mới ăn.
- **Không có cột "Tổng học liệu"**. Năm loại cộng lại KHÔNG ra "Chờ duyệt":
  411/475 dòng bằng, 64 dòng lệch cả hai chiều (THCS An Khánh · Giáo dục công
  dân: năm loại cộng được 19, Chờ duyệt ghi 10). File nguồn không nói quan hệ
  giữa sáu con số, nên màn không tự dựng ra con số thứ bảy.
- **Thẻ số liệu mang TÊN ĐẦY ĐỦ của nhóm** (người dùng chốt 2026-12-23):
  "Trình bày & minh họa", không phải "Trình bày" cắt bằng `truncate`. Thẻ và
  đầu cột bảng nói về cùng một con số thì không được gọi hai tên khác nhau.
  Kéo theo ba thứ, bỏ một cái là tên lại bị cắt: tên XUỐNG DÒNG thay vì cắt;
  thẻ là `flex flex-col` với con số `mt-auto` để tên 1 hay 3 dòng thì các số
  vẫn trên cùng một đường ngang; mốc 8 cột dời `@[1000px]` → `@[1240px]` (ở
  1000px mỗi thẻ chỉ còn ~68px chữ, "Trình bày &" vỡ ba dòng). Ở 1440px cửa
  sổ dải này xếp 4 cột × 2 hàng — đổi lại không còn tên nào bị cắt.
- **Tab thứ hai tên là "Chi tiết môn"**, không phải "Chi tiết" (cùng ngày):
  một dòng ở chế độ đó là trường × MÔN, tên cũ không nói ra điều ấy.
- **Chân bảng không in lại tổng sáu cột** (cùng ngày): dải thẻ số liệu ngay
  trên bảng cộng ĐÚNG cùng phạm vi, nên hai chỗ luôn in ra cùng sáu con số.
  Chân bảng giờ chỉ còn "Hiện 1–20 trên 139 trường" và phân trang.
- **Mặc định xếp theo TÊN A → Z**, không theo cột số nào — vì lý do trên,
  chọn cột nào làm mặc định cũng là ngầm bảo cột đó quan trọng hơn.
- **20 dòng một trang** (bảng khác trong khu dùng 10): chế độ chi tiết có 475
  dòng, 10 dòng/trang là 48 trang — chậm hơn mở thẳng file Excel.
- **File xuất ra KHÔNG có khối ngữ cảnh đầu sheet** (khác `lms-report`): dòng
  1 là đầu bảng, y như file nguồn, để file tải về thay thế được file gốc ở
  mọi chỗ đang dùng nó. Phạm vi lọc nằm trong TÊN FILE.
- **Xuất luôn ra dòng chi tiết**, kể cả khi bảng đang gom theo trường: gom là
  cách nhìn, không phải báo cáo khác.
- **Ô Trường thu hẹp ngay theo ô Cấp học**, không chờ bấm "Tìm kiếm"; đổi cấp
  mà trường đang chọn khác cấp thì ô trường tự xoá.

Số đo responsive thật: **chưa đo đủ** (320 · 375 · 768 · 1024 · 1280 · 1440 · 1920) — e2e mới gác 1440px và 390px.

## 6. Còn nợ

- `snapshotAt` là hằng chép tay trong `scripts/gen-bao-cao-hls.cjs` — file
  nguồn không mang ngày. Có API thật thì lấy từ đó.
- Chưa đo responsive thật ở đủ 7 bề ngang.
- Mục lục hiện đúng MỘT thẻ — trông thừa cho tới khi có báo cáo thứ hai.
- Chưa biết "Chờ duyệt" quan hệ thế nào với năm cột kia — cần hỏi Sở. Biết
  rồi thì có thể thêm cột tổng, và sửa mục 5 ở trên.
- Dữ liệu là ảnh chụp tĩnh của riêng Hải Phòng; màn chưa gọi API nào.

## 7. Test

| file                                                   | gác gì                                                                                          |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `core/data/manager-reports-data.spec.ts`               | thẻ ↔ route con khớp nhau, icon thẻ đã đăng ký, còn route `''` của mục lục                      |
| `core/data/manager-materials-report-data.spec.ts`      | 475/139/28/4, dòng Tổng khớp file nguồn, `pending` KHÔNG suy ra được, khoá ngoại                |
| `shared/utils/manager-materials-report-query.spec.ts`  | lọc 2 tiêu chí, hai cách gom cho cùng tổng, dòng nào cũng mang `schoolId`                       |
| `shared/utils/manager-materials-report-export.spec.ts` | 12 đầu cột khớp từng ký tự, dòng 1 là đầu bảng, dòng Tổng, tên file                             |
| `shared/components/report-card/report-card.spec.ts`    | `basePath` không đóng cứng vào một mục lục                                                      |
| `features/.../manager-reports.spec.ts`                 | mục lục bày đủ thẻ, thẻ trỏ đúng `/manager-reports/<id>`, không tự vẽ `<h1>`                    |
| `features/.../materials-report.spec.ts`                | 2 ô lọc, 2 nút (không còn "Bỏ lọc"), cấp → trường, bấm trường = lọc, × = gỡ cả lọc              |
| `features/.../materials-table.spec.ts`                 | 8 đầu cột, mặc định A → Z, cột số bấm đầu là giảm dần, 20 dòng/trang, nút trường, chân bảng gọn |
| `e2e/onluyenv4-manager-reports.spec.ts`                | menu mở MỤC LỤC chứ không nhảy thẳng; không còn `<h1>`; bấm trường ↔ dấu × gỡ lọc               |

## 8. Luật khi sửa trang này

- `core/data/manager-materials-report.json` là file SINH RA. Muốn đổi số liệu
  thì thay `documents/Bao_cao_HLS_HP.xlsx` rồi chạy
  `node scripts/gen-bao-cao-hls.cjs`, đừng sửa JSON.
- Thêm báo cáo mới = thêm một thẻ vào `core/data/manager-reports.json` + một
  route con trong `manager-reports.routes.ts`, `path` khớp `id` của thẻ. Màn
  mục lục không phải sửa gì.
- Màn con không được tự vẽ `<h1>` khi route của nó đã khai `data.title` — và
  màn Học liệu số thì không vẽ tiêu đề nào, kể cả của thanh trên (mục 5).
- Sửa `shared/components/report-card/` là sửa cho CẢ mục lục Ban giám hiệu —
  chạy spec của cả hai màn.
- Không thêm cột "Tổng học liệu" cho tới khi biết "Chờ duyệt" quan hệ thế nào
  với năm cột còn lại — xem mục 5.
- Tên sáu cột chỉ sửa ở `MATERIAL_METRIC_COLUMNS`; đầu bảng trên màn, thẻ số
  liệu và đầu bảng trong file xuất ra cùng đọc `label` của hằng đó nên không
  được chép tay chỗ nào. `short` giờ chỉ còn thẻ ở khối hẹp dùng.
- Sheet xuất ra phải giữ dòng 1 là đầu bảng và đúng 12 cột của file Sở gửi.
- Thêm icon mới thì đăng ký ở `manager-reports.icons.ts`; tên `solar:…` chưa
  đăng ký kéo nguyên bộ Solar 30 MB. Bỏ một icon khỏi template thì gỡ luôn
  khỏi map (`solar:restart-linear` đi theo nút "Bỏ lọc" ngày 2026-12-23).
- Lối ra khỏi bộ lọc là dấu × của ô "Trường". Thêm lại một nút "Bỏ lọc" là
  hai đường cho một việc — xem mục 5.
- Mọi ngưỡng responsive của màn đo theo `@container`, không theo cửa sổ.
