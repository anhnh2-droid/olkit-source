# Báo cáo giáo viên bộ môn — `/onluyenv4/reports`

## 1. Route

| URL                                      | component                                  | vai (`canMatch`)                           | trong khung? |
| ---------------------------------------- | ------------------------------------------ | ------------------------------------------ | ------------ |
| `/onluyenv4/reports`                     | `ReportsComponent` (`app-reports`)         | teacher (nhóm footer, "Báo cáo, Thống kê") | có           |
| `/onluyenv4/reports/students/:studentId` | `PlaceholderPageComponent` — **chưa dựng** | — (liên kết từ bảng học sinh)              | có           |

Route cấp một dùng `loadChildren` → `modules/reports/reports.routes.ts`
(`REPORTS_ROUTES`).

Nguồn thiết kế: Claude Design "Báo cáo giáo viên bộ môn - standalone" (dự án
`49d38907-a18d-43cd-bef0-ac3e87e1fa92`, 2026-09-26) và `api-samples/` của dự án
đó. Màn "Quá trình học tập của học sinh" có thiết kế trong cùng dự án.

## 2. Thư mục và file

```
modules/reports/
├── reports.routes.ts
├── reports.component.ts|html|spec.ts
├── components/                     mỗi thư mục: .ts · .html · .spec.ts
│   ├── report-kpi-card/            thẻ KPI: giá trị HOẶC danh sách
│   ├── grade-completion-chart/     cột kép theo khối (tự vẽ, không ol-chart)
│   ├── task-result-chart/          % hoàn thành + đường điểm theo nhiệm vụ
│   ├── task-detail-table/          bảng nhiệm vụ, mỗi dòng một phổ điểm
│   ├── score-histogram/            phổ điểm 20 cột
│   └── student-result-table/       bảng học sinh, lọc/sắp là model()
├── models/
│   ├── report.types.ts             TeacherReportContext · ClassTasksReport · StudentSort…
│   ├── report-builder.ts|spec.ts   bộ sinh THUẦN 8 lớp × 6 kỳ từ reports.json
│   └── report-format.ts|spec.ts    formatScore · formatDayMonth · scoreTone · completionTone · TONE_TEXT
└── data/reports.json
```

## 3. Dữ liệu mẫu — `data/reports.json`

| khoá             | nội dung                                   | ghi chú                                              |
| ---------------- | ------------------------------------------ | ---------------------------------------------------- |
| `context`        | môn, giáo viên, 6 kỳ, 8 lớp, ngưỡng tô màu | nguyên văn mẫu API của thiết kế                      |
| `studentNames[]` | 25 tên                                     | trùng danh sách màn "Quá trình học tập" của thiết kế |
| `topics[]`       | 16 chủ đề Toán 10                          | tên nhiệm vụ                                         |
| `taskTypes[]`    | Kiểm tra · Tự luyện · Ôn tập               |                                                      |
| `ratingLabels`   | Tốt · Đạt · Cần chú ý · Chưa làm bài       |                                                      |

Mẫu API chỉ có 1 lớp, 1 kỳ, 4 nhiệm vụ, 5 học sinh — không đủ bấm thử. Bộ sinh
`report-builder.ts` mô phỏng 8 lớp × 6 kỳ theo thuật toán của thiết kế, từ
**một** lượt mô phỏng mỗi (lớp, kỳ) nên số khớp nhau giữa tổng lớp, nhiệm vụ,
học sinh; ngẫu nhiên có hạt — cùng lớp cùng kỳ luôn ra cùng số.

Quy ước: điểm thang 10, **`null` khi chưa có bài chấm** → hiện "—"; phần trăm
nguyên 0–100; `scoreBins` đúng 20 cột bước 0,5; ngưỡng tô màu đọc từ
`context.thresholds`; dấu thập phân từ `context.subject.decimalSeparator`.

## 4. Bố cục

| khối                                                                             | component                                                                | chế độ                                                                       |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| Đầu trang: "Báo cáo giảng dạy · `<môn>`" + "GV … · N lớp · M học sinh" + chọn kỳ | `app-page-header` + `ol-select`                                          | cả hai                                                                       |
| Hàng nút chọn lớp: "Tất cả lớp" + từng lớp                                       | `ol-button`                                                              | cả hai                                                                       |
| 4 thẻ KPI                                                                        | `app-report-kpi-card`                                                    | tất cả lớp: Hoàn thành · Điểm TB · HS chưa làm · Lớp dẫn đầu                 |
|                                                                                  |                                                                          | một lớp: Hoàn thành · … · nhiệm vụ điểm thấp · **HS cần hỗ trợ** (danh sách) |
| Biểu đồ mỗi khối                                                                 | `app-grade-completion-chart` — bấm cột mở lớp                            | tất cả lớp                                                                   |
| Kết quả theo nhiệm vụ                                                            | `app-task-result-chart`                                                  | một lớp                                                                      |
| Chi tiết nhiệm vụ                                                                | `app-task-detail-table` + `app-score-histogram`                          | một lớp                                                                      |
| Kết quả học sinh                                                                 | `app-student-result-table` — liên kết sang `reports/students/:studentId` | một lớp                                                                      |

## 5. Quyết định đã chốt

- Mọi số liệu là **`computed()`** từ (kỳ, lớp, sắp xếp, lọc) qua bộ sinh thuần —
  đồng bộ, không còn trạng thái tải/lỗi và không còn đua giữa các lượt gọi
  (thay 3 luồng `switchMap` ngày 2026-10-01).
- Thẻ "HS cần hỗ trợ" tính từ danh sách **không lọc** (`allStudents`), không
  từ bảng đang lọc `weakOnly` — một em điểm 5,2 làm đủ bài bị lọc khỏi bảng vẫn
  có thể thuộc ba em thấp nhất. HS chưa có điểm xếp lên đầu.
- Ngưỡng tô màu **nhận làm tham số** từ `thresholds`; hàm trả **tên tông**,
  `TONE_TEXT` đổi sang class token. Không trả hex.
- Biểu đồ khối **không dùng `ol-chart`**: không có trục kép; điểm vẽ ở
  `điểm × 10 %` chung lưới với %, trục phải chỉ đổi nhãn.
- Nhóm cột biểu đồ là `<button>` có `aria-label`.
- Đường điểm **ngắt** ở nhiệm vụ `avgScore: null`, không cắm xuống 0.
- Phổ điểm: cột có người tối thiểu 10% chiều cao; cột 0 người để trống; màu
  `bg-brand` (màu thiết kế chỉ ~1,9:1, dưới 3:1 của WCAG 1.4.11).
- Icon KPI tông `gold` dùng `text-warning`.

## 6. Còn nợ

- `/reports/students/:studentId` chưa dựng.
- Chưa phân trang bảng học sinh.
- Vai trong app luôn là học sinh → vào trang này header hiện "Trang chủ" — `layouts.md` mục 6.
- **Chưa đạt 100% olkit**:

| chỗ                                         | đang tự dựng                     | nên dùng                                      |
| ------------------------------------------- | -------------------------------- | --------------------------------------------- |
| `task-detail-table`, `student-result-table` | `<table>` thô                    | `ol-table` (+ `ol-pagination` khi phân trang) |
| `grade-completion-chart`                    | cột vẽ bằng `<div>` + `<button>` | `ol-chart` — **olkit thiếu trục kép**         |
| `task-result-chart`                         | SVG tự vẽ                        | `ol-chart` — cần đường ngắt ở `null`          |
| `score-histogram`                           | cột `<div>` tự vẽ                | `ol-chart` (bar) — cần chiều cao tối thiểu    |
| `report-kpi-card`                           | `<div>` tự vẽ                    | `ol-card` + `ol-icon-shape`                   |

## 7. Test

| file                                                                   | gác gì                                                                                                                                                                                                    |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `reports.component.spec.ts`                                            | kỳ mặc định, 4 KPI + biểu đồ mỗi khối, bấm cột mở lớp, chế độ một lớp (22 HS), lọc `weakOnly` thu hẹp bảng còn thẻ "cần hỗ trợ" tính cả lớp, đổi kỳ, đổi lớp số theo lớp mới, về "Tất cả lớp" bỏ chi tiết |
| `models/report-builder.spec.ts`                                        | 8 lớp, sĩ số khớp, số khớp giữa các báo cáo, 20 cột phổ, `null` không phải 0, ổn định khi tải lại, `weakOnly`, sắp tiếng Việt                                                                             |
| `models/report-format.spec.ts`                                         | định dạng điểm, ngày, tông theo ngưỡng                                                                                                                                                                    |
| `components/score-histogram/*.spec.ts` · `task-result-chart/*.spec.ts` | cột tối thiểu, ngắt đường ở `null`                                                                                                                                                                        |
| `components/grade-completion-chart/*.spec.ts`                          | một cột mỗi lớp, chiều cao theo % và điểm, điểm `null` → "—", `aria-pressed` lớp đang chọn, bấm cột phát id lớp                                                                                           |
| `components/student-result-table/*.spec.ts`                            | 22 dòng, liên kết sang học sinh, "2h05", nút lọc/sắp phát `model()`, rỗng theo `weakOnly`                                                                                                                 |
| `components/task-detail-table/*.spec.ts`                               | dòng mỗi nhiệm vụ, phổ 20 cột, màu theo ngưỡng, nhiệm vụ chưa ai nộp, dấu thập phân                                                                                                                       |
| `components/report-kpi-card/*.spec.ts`                                 | chế độ giá trị / danh sách, tông màu giá trị và icon                                                                                                                                                      |

## 8. Luật khi sửa trang này

- Số liệu báo cáo là `computed()` từ lựa chọn (kỳ, lớp, sắp xếp, lọc); không giữ bản sao trong signal ghi tay.
- Dữ liệu mẫu báo cáo chỉ ở `data/reports.json`; danh sách lớn sinh bằng `models/report-builder.ts`, không viết tay.
- Sửa `report-builder.ts` phải giữ số khớp giữa tổng lớp, nhiệm vụ và học sinh (spec gác).
- Ngưỡng tô màu điểm/hoàn thành đọc từ `context.thresholds`; không viết cứng 8 / 6,5.
- Hàm định dạng trả tên tông; màu chữ lấy qua `TONE_TEXT`, không trả hex.
- Điểm `null` hiện "—", không hiện 0, và không vẽ ở đáy biểu đồ.
- Dấu thập phân lấy từ `context.subject.decimalSeparator`.
- Thẻ "HS cần hỗ trợ" tính từ danh sách không lọc.
- Route con của báo cáo khai trong `reports.routes.ts`, không trong `onluyenv4.routes.ts`.
