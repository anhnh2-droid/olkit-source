# Màn chưa dựng — "Đang xây dựng"

## 1. Route

Các route dưới đây dùng chung `PlaceholderPage` (`app-placeholder-page`,
ở `shared/components/placeholder-page/`), tên màn lấy từ `data.title`. Tất cả trong
khung, đã gắn `canMatch: [roleGuard([...])]` theo menu.

| URL (`/onluyenv4/…`)              | màn                            | vai     | thư mục khi dựng                                 | ghi chú                                                                                  |
| --------------------------------- | ------------------------------ | ------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| `classes`                         | Lớp học số                     | HS · GV | `features/classes/`                              | 2 vai — một component đọc vai, hoặc `classes-student/` · `classes-teacher/` nếu khác hẳn |
| `materials`                       | Học liệu số                    | HS      | `features/materials/`                            |                                                                                          |
| `schedule`                        | Lịch học trực tuyến            | HS      | `features/schedule/`                             | hero trang chủ đang hiện "0 lịch học" chờ màn này                                        |
| `live-classes`                    | Lớp học trực tuyến             | HS · GV | `features/live-classes/`                         |                                                                                          |
| `self-study`                      | Tự học (hub)                   | HS      | `features/self-study/hub/`                       | nhóm đã có `self-study.routes.ts`, đổi dòng `''`                                         |
| `self-study/tests/:testId/result` | Kết quả bài kiểm tra           | HS      | `features/self-study/pages/tests/test-result/`   | chưa có Figma cho Kiểm tra (Tự luyện có `407:2584`)                                      |
| `plus`                            | Ôn luyện Plus                  | HS · PH | `features/plus/`                                 |                                                                                          |
| `contests`                        | Cuộc thi                       | HS      | `features/contests/`                             |                                                                                          |
| `ai-convo`                        | AI Convo                       | HS · GV | `features/ai-convo/`                             |                                                                                          |
| `progress`                        | Tiến trình học tập             | HS · PH | `features/progress/`                             |                                                                                          |
| `activation-codes`                | Mã kích hoạt                   | HS · PH | `features/activation-codes/`                     |                                                                                          |
| `support`                         | Hướng dẫn & Hỗ trợ             | 3 vai   | `features/support/`                              |                                                                                          |
| `material-builder`                | Xây dựng học liệu số           | GV      | `features/material-builder/`                     |                                                                                          |
| `assessments`                     | Kiểm tra, đánh giá             | GV      | `features/assessments/`                          |                                                                                          |
| `department`                      | Quản lý chuyên môn             | GV      | `features/department/`                           |                                                                                          |
| `payments`                        | Theo dõi thanh toán            | GV      | `features/payments/`                             |                                                                                          |
| `reports/students/:studentId`     | Quá trình học tập của học sinh | GV      | `features/reports/pages/reports/student-report/` | thiết kế trong dự án Claude Design `49d38907…`; route ở `reports.routes.ts`              |
| `results`                         | Kết quả học tập                | PH      | `features/results/`                              |                                                                                          |
| `activities`                      | Hoạt động                      | PH      | `features/activities/`                           |                                                                                          |
| `activity-progress`               | Tiến độ hoạt động              | PH      | `features/activity-progress/`                    |                                                                                          |
| `class-results`                   | Kết quả trên lớp               | PH      | `features/class-results/`                        |                                                                                          |
| `self-study-results`              | Kết quả tự học                 | PH      | `features/self-study-results/`                   |                                                                                          |

Trang chủ giáo viên / phụ huynh: `/onluyenv4/home-teachers` · `/home-parents`
(khai trong `features/home/home.routes.ts`, đã có `canMatch` theo vai). Khi dựng
thì thêm `features/home/pages/home/home-teacher/` · `home-parent/` và đổi route đó sang
`loadComponent`.

## 2. Thư mục và file

```
shared/components/placeholder-page/placeholder-page.ts|html|spec.ts   ol-empty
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
  `<chức-năng>.routes.ts` (mẫu `features/home/pages/home/`).

## 6. Còn nợ

Cả bảng ở mục 1.

## 7. Test

`e2e/all-pages-health.spec.ts` mở mọi route cấp một đọc từ
`onluyenv4.routes.ts`. Route con (`self-study/tests/:testId/result`,
`reports/students/:studentId`) không nằm trong vòng quét.

`shared/components/placeholder-page/placeholder-page.spec.ts`: tên màn lấy
từ `data.title`, thiếu thì về "Đang xây dựng".

## 8. Luật khi dựng một màn trong danh sách này

- Dựng màn chưa dựng thì theo 8 bước ở `structure.md` mục 7, gồm tạo `pages/<slug>.md` và xoá dòng khỏi file này.
- Thư mục màn = slug URL tiếng Anh trong bảng trên.
- Route giữ nguyên `path` và `canMatch` đang có; chỉ thay `component: PlaceholderPage` bằng `loadComponent`.
- Không sửa `PlaceholderPage` khi dựng màn thật.
