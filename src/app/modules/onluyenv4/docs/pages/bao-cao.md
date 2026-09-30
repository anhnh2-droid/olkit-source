# Báo cáo giáo viên bộ môn — `/onluyenv4/bao-cao`

## 1. Route

| URL                                      | component                                       | quyền có mục menu                     | trong khung? |
| ---------------------------------------- | ----------------------------------------------- | ------------------------------------- | ------------ |
| `/onluyenv4/bao-cao`                     | `TeacherReportComponent` (`app-teacher-report`) | GV (nhóm footer, "Báo cáo, Thống kê") | có           |
| `/onluyenv4/bao-cao/hoc-sinh/:studentId` | `PlaceholderPageComponent` — **chưa dựng**      | — (liên kết từ bảng học sinh)         | có           |

Route cấp một dùng `loadChildren` → `features/bao-cao/report.routes.ts`
(`REPORT_ROUTES`), là feature duy nhất có file route con.

Nguồn thiết kế: Claude Design "Báo cáo giáo viên bộ môn - standalone" (dự án
`49d38907-a18d-43cd-bef0-ac3e87e1fa92`, 2026-09-26) và `api-samples/` của dự án
đó. Màn "Quá trình học tập của học sinh" có thiết kế trong cùng dự án.

## 2. Thư mục và file

```
features/bao-cao/
├── report.routes.ts
├── pages/teacher-report/teacher-report.component.ts|html|spec.ts
├── components/
│   ├── report-kpi-card/            thẻ KPI: giá trị HOẶC danh sách
│   ├── grade-completion-chart/     cột kép theo khối (tự vẽ, không ol-chart)   + spec
│   ├── task-result-chart/          % hoàn thành + đường điểm theo nhiệm vụ      + spec
│   ├── task-detail-table/          bảng nhiệm vụ, mỗi dòng một phổ điểm
│   ├── score-histogram/            phổ điểm 20 cột                              + spec
│   └── student-result-table/       bảng học sinh, lọc/sắp là model()
├── models/report-format.ts|spec.ts formatScore · formatDayMonth · scoreTone · completionTone · TONE_TEXT
└── services/teacher-report.service.ts
data/bao-cao/
├── teacher-report-context.json     chép nguyên văn mẫu API
└── teacher-report.data.ts|spec.ts  SINH dữ liệu 8 lớp × 6 kỳ từ một lượt mô phỏng
```

## 3. Dữ liệu

Cả bốn endpoint trả object **trần**. Hợp đồng **[Chắc]** — `api-contract.md` mục 6.

| hàm `TeacherReportService`                                           | endpoint                                  | gọi khi               |
| -------------------------------------------------------------------- | ----------------------------------------- | --------------------- |
| `getContext()`                                                       | `GET /teacher/report/context`             | mở màn, một lần       |
| `getClasses(subjectId, periodId)`                                    | `GET /teacher/report/classes`             | mở màn + đổi kỳ       |
| `getClassTasks(classId, subjectId, periodId)`                        | `GET /teacher/report/class/{id}/tasks`    | chọn lớp / đổi kỳ     |
| `getClassStudents(classId, subjectId, periodId, { sort, weakOnly })` | `GET /teacher/report/class/{id}/students` | chọn lớp, đổi lọc/sắp |

Quy ước: điểm thang 10, **`null` khi chưa có bài chấm** → hiện "—"; phần trăm
nguyên 0–100; `scoreBins` đúng 20 cột bước 0,5; ngưỡng tô màu đọc từ
`context.thresholds`; dấu thập phân từ `context.subject.decimalSeparator`.

## 4. Bố cục

| khối                                                                             | component                                                               | chế độ                                                                       |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Đầu trang: "Báo cáo giảng dạy · `<môn>`" + "GV … · N lớp · M học sinh" + chọn kỳ | `app-page-header` + `ol-select`                                         | cả hai                                                                       |
| Hàng nút chọn lớp: "Tất cả lớp" + từng lớp                                       | `ol-button`                                                             | cả hai                                                                       |
| 4 thẻ KPI                                                                        | `app-report-kpi-card`                                                   | tất cả lớp: Hoàn thành · Điểm TB · HS chưa làm · Lớp dẫn đầu                 |
|                                                                                  |                                                                         | một lớp: Hoàn thành · … · nhiệm vụ điểm thấp · **HS cần hỗ trợ** (danh sách) |
| Biểu đồ mỗi khối                                                                 | `app-grade-completion-chart` — bấm cột mở lớp                           | tất cả lớp                                                                   |
| Kết quả theo nhiệm vụ                                                            | `app-task-result-chart`                                                 | một lớp                                                                      |
| Chi tiết nhiệm vụ                                                                | `app-task-detail-table` + `app-score-histogram`                         | một lớp                                                                      |
| Kết quả học sinh                                                                 | `app-student-result-table` — liên kết sang `hoc-sinh/:studentId`        | một lớp                                                                      |
| Trạng thái                                                                       | `app-page-state` (lỗi context, lỗi từng vùng) + `ol-skeleton` từng vùng | cả hai                                                                       |

## 5. Quyết định đã chốt

- **Mỗi luồng dữ liệu một `switchMap`** (`watchClasses`, `watchClassDetail`,
  `watchStudents`) — bấm 10A1 rồi 10A2 liền tay không để số 10A1 đè lên 10A2.
- Đổi lớp thì **xoá số cũ ngay** (`tap` đặt `null`) trước khi gọi API.
- Lỗi trong luồng đi qua `guard()`: đặt `error` rồi `EMPTY` — một lỗi không
  giết cả `switchMap`.
- Thẻ "HS cần hỗ trợ" tính từ lượt `/students` **không lọc** (`allStudents`),
  không từ bảng đang lọc `weakOnly`. HS chưa có điểm xếp lên đầu.
- Lọc và sắp học sinh ở **backend** (danh sách phân trang); bảng chỉ đổi
  `model()`, trang gọi lại API.
- Ngưỡng tô màu **nhận làm tham số** từ `thresholds`; hàm trả **tên tông**
  (`success`, `danger`…), `TONE_TEXT` đổi sang class token. Không trả hex (bản
  thiết kế ghim `#166534`/`#B42318`).
- Biểu đồ khối **không dùng `ol-chart`**: không có trục kép; điểm vẽ ở
  `điểm × 10 %` chung lưới với %, trục phải chỉ đổi nhãn.
- Nhóm cột biểu đồ là `<button>` có `aria-label` (thiết kế dùng `<div onClick>`).
- Đường điểm **ngắt** ở nhiệm vụ `avgScore: null`, không cắm xuống 0.
- Phổ điểm: cột có người ép tối thiểu 10% chiều cao; cột 0 người để trống; màu
  `bg-brand` (màu thiết kế `#93B4E8` chỉ ~1,9:1, dưới 3:1 của WCAG 1.4.11).
- Icon KPI tông `gold` dùng `text-warning` — với icon 17px là đúng màu nhấn.
- `subjectId` vẫn là tham số service dù dữ liệu giả chỉ một môn.
- Dữ liệu giả sinh từ **một** lượt mô phỏng để số khớp nhau giữa bốn endpoint;
  cùng lớp cùng kỳ luôn ra cùng số.

## 6. Còn nợ

- `/bao-cao/hoc-sinh/:studentId` chưa dựng (đang "Đang xây dựng").
- Đề nghị backend trả `summary.needSupportStudentIds` trong `/tasks` để bỏ lượt
  `/students` không lọc (mục 6 `api-contract.md`).
- Chưa phân trang bảng học sinh (`page`, `pageSize` có trong hợp đồng, chưa dùng).
- Quyền trong app luôn là học sinh → vào trang này header hiện "Trang chủ" — xem
  `khung-app.md` mục 6.
- Chưa có trong mục lục `_playground/sitemap`.

**Chưa đạt 100% olkit** (quét 2026-09-30, dựng trước luật `cau-truc.md` mục 4a):

| chỗ                                         | đang tự dựng                     | nên dùng                                                  |
| ------------------------------------------- | -------------------------------- | --------------------------------------------------------- |
| `task-detail-table`, `student-result-table` | `<table>` thô                    | `ol-table` (+ `ol-pagination` khi phân trang)             |
| `grade-completion-chart`                    | cột vẽ bằng `<div>` + `<button>` | `ol-chart` — **olkit thiếu trục kép**, cần báo người dùng |
| `task-result-chart`                         | SVG tự vẽ                        | `ol-chart` — cần đường ngắt ở `null`, kiểm olkit có không |
| `score-histogram`                           | cột `<div>` tự vẽ                | `ol-chart` (bar) — kiểm có ép chiều cao tối thiểu không   |
| `report-kpi-card`                           | `<div>` tự vẽ                    | `ol-card` + `ol-icon-shape`                               |

## 7. Test

| file                                                                   | gác gì                                                                                                                                                           |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pages/teacher-report/teacher-report.component.spec.ts`                | kỳ mặc định, 4 KPI + biểu đồ mỗi khối, bấm cột mở lớp, chế độ một lớp, lọc `weakOnly` gọi lại API, đổi kỳ, **đổi lớp liền tay chỉ giữ lớp cuối**, trạng thái tải |
| `models/report-format.spec.ts`                                         | định dạng điểm, ngày, tông theo ngưỡng                                                                                                                           |
| `components/score-histogram/*.spec.ts` · `task-result-chart/*.spec.ts` | cột tối thiểu, ngắt đường ở `null`                                                                                                                               |
| `data/bao-cao/teacher-report.data.spec.ts`                             | 8 lớp, sĩ số khớp, số khớp giữa endpoint, 20 cột phổ, `null` không phải 0, ổn định khi tải lại, `weakOnly`, sắp tiếng Việt                                       |

## 8. Luật khi sửa trang này

- Mỗi luồng dữ liệu của báo cáo giáo viên dùng `switchMap`; đổi lựa chọn thì xoá dữ liệu cũ trước khi gọi.
- Lỗi trong luồng báo cáo đi qua `guard()` (đặt `error` + `EMPTY`), không để lỗi làm chết luồng.
- Ngưỡng tô màu điểm/hoàn thành đọc từ `context.thresholds`; không viết cứng 8 / 6,5.
- Hàm định dạng trả tên tông; màu chữ lấy qua `TONE_TEXT`, không trả hex.
- Điểm `null` hiện "—", không hiện 0, và không vẽ ở đáy biểu đồ.
- Dấu thập phân lấy từ `context.subject.decimalSeparator`.
- Lọc/sắp học sinh gọi lại API; không lọc mảng ở client.
- Thẻ "HS cần hỗ trợ" tính từ danh sách không lọc.
- Route con của báo cáo khai trong `report.routes.ts`, không trong `onluyenv4.routes.ts`.
- Dữ liệu giả báo cáo sinh từ một lượt mô phỏng; sửa `teacher-report.data.ts` phải giữ số khớp giữa bốn endpoint (spec gác).
