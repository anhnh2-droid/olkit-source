# Màn chưa dựng — "Đang xây dựng"

## 1. Route

Các route dưới đây dùng chung `PlaceholderPageComponent` (`app-placeholder-page`,
ở `components/placeholder-page/`), tên màn lấy từ `data.title`. Tất cả trong
khung, đã gắn `canMatch: [roleGuard([...])]` theo menu.

| URL (`/onluyenv4/…`)              | màn                            | vai     | thư mục khi dựng                        | ghi chú                                                                                  |
| --------------------------------- | ------------------------------ | ------- | --------------------------------------- | ---------------------------------------------------------------------------------------- |
| `classes`                         | Lớp học số                     | HS · GV | `modules/classes/`                      | 2 vai — một component đọc vai, hoặc `classes-student/` · `classes-teacher/` nếu khác hẳn |
| `materials`                       | Học liệu số                    | HS      | `modules/materials/`                    |                                                                                          |
| `schedule`                        | Lịch học trực tuyến            | HS      | `modules/schedule/`                     | hero trang chủ đang hiện "0 lịch học" chờ màn này                                        |
| `live-classes`                    | Lớp học trực tuyến             | HS · GV | `modules/live-classes/`                 |                                                                                          |
| `self-study`                      | Tự học (hub)                   | HS      | `modules/self-study/hub/`               | nhóm đã có `self-study.routes.ts`, đổi dòng `''`                                         |
| `self-study/tests/:testId/result` | Kết quả bài kiểm tra           | HS      | `modules/self-study/tests/test-result/` | chưa có Figma cho Kiểm tra (Tự luyện có `407:2584`)                                      |
| `plus`                            | Ôn luyện Plus                  | HS · PH | `modules/plus/`                         |                                                                                          |
| `contests`                        | Cuộc thi                       | HS      | `modules/contests/`                     |                                                                                          |
| `ai-convo`                        | AI Convo                       | HS · GV | `modules/ai-convo/`                     |                                                                                          |
| `progress`                        | Tiến trình học tập             | HS · PH | `modules/progress/`                     |                                                                                          |
| `activation-codes`                | Mã kích hoạt                   | HS · PH | `modules/activation-codes/`             |                                                                                          |
| `support`                         | Hướng dẫn & Hỗ trợ             | 3 vai   | `modules/support/`                      |                                                                                          |
| `material-builder`                | Xây dựng học liệu số           | GV      | `modules/material-builder/`             |                                                                                          |
| `assessments`                     | Kiểm tra, đánh giá             | GV      | `modules/assessments/`                  |                                                                                          |
| `department`                      | Quản lý chuyên môn             | GV      | `modules/department/`                   |                                                                                          |
| `homeroom`                        | Lớp chủ nhiệm                  | GV      | `modules/homeroom/`                     |                                                                                          |
| `payments`                        | Theo dõi thanh toán            | GV      | `modules/payments/`                     |                                                                                          |
| `reports/students/:studentId`     | Quá trình học tập của học sinh | GV      | `modules/reports/student-report/`       | thiết kế trong dự án Claude Design `49d38907…`; route ở `reports.routes.ts`              |
| `results`                         | Kết quả học tập                | PH      | `modules/results/`                      |                                                                                          |
| `activities`                      | Hoạt động                      | PH      | `modules/activities/`                   |                                                                                          |
| `activity-progress`               | Tiến độ hoạt động              | PH      | `modules/activity-progress/`            |                                                                                          |
| `class-results`                   | Kết quả trên lớp               | PH      | `modules/class-results/`                |                                                                                          |
| `self-study-results`              | Kết quả tự học                 | PH      | `modules/self-study-results/`           |                                                                                          |

Trang chủ giáo viên / phụ huynh: `/onluyenv4/home-teachers` · `/home-parents`
(khai trong `modules/home/home.routes.ts`, đã có `canMatch` theo vai). Khi dựng
thì thêm `modules/home/home-teacher/` · `home-parent/` và đổi route đó sang
`loadComponent`.

## 2. Thư mục và file

```
components/placeholder-page/placeholder-page.component.ts|html|spec.ts   ol-empty
```

## 3. Dữ liệu mẫu

Không có.

## 4. Bố cục

`ol-empty` giữa màn: icon `solar:ruler-pen-bold-duotone`, tiêu đề `data.title`,
mô tả "Màn hình này đang được xây dựng."

## 5. Quyết định đã chốt

- Một component cho mọi màn chưa dựng — không để trang trắng (người xem không
  phân biệt "chưa làm" với "vỡ", bộ rà e2e báo đỏ).
- Dựng màn thật: đổi route sang `loadComponent`, không sửa placeholder.
- Màn ≥ 2 vai cùng có: MỘT URL; khác vài chỗ thì một component đọc vai, khác
  hẳn thì màn cha + thư mục con `<chức-năng>-<vai>/` ở URL riêng theo vai trong
  `<chức-năng>.routes.ts` (mẫu `modules/home/`).

## 6. Còn nợ

Cả bảng ở mục 1.

## 7. Test

`e2e/all-pages-health.spec.ts` mở mọi route cấp một đọc từ
`onluyenv4.routes.ts`. Route con (`self-study/tests/:testId/result`,
`reports/students/:studentId`) không nằm trong vòng quét.

`components/placeholder-page/placeholder-page.component.spec.ts`: tên màn lấy
từ `data.title`, thiếu thì về "Đang xây dựng".

## 8. Luật khi dựng một màn trong danh sách này

- Dựng màn chưa dựng thì theo 8 bước ở `structure.md` mục 7, gồm tạo `pages/<slug>.md` và xoá dòng khỏi file này.
- Thư mục màn = slug URL tiếng Anh trong bảng trên.
- Route giữ nguyên `path` và `canMatch` đang có; chỉ thay `component: PlaceholderPageComponent` bằng `loadComponent`.
- Không sửa `PlaceholderPageComponent` khi dựng màn thật.
