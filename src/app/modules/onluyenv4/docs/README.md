# Tài liệu module Ôn Luyện v4

Mọi thứ trong `src/app/modules/onluyenv4/`, gốc URL `/onluyenv4`. Cấu trúc theo
mẫu `src/app/modules/demo-v4/`.

## Đọc gì trước

| khi cần                                                                                   | đọc                                                                             |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| cây thư mục, khuôn một màn, dữ liệu JSON, route, chia quyền, **luồng làm màn mới**, guard | [structure.md](structure.md)                                                    |
| sửa **một màn cụ thể**                                                                    | file của màn đó trong [`pages/`](pages/)                                        |
| dựng màn mới                                                                              | [`pages/_template.md`](pages/_template.md) + [structure.md](structure.md) mục 7 |

## Cách dùng `pages/`

Mỗi file là **một đơn vị giao việc**, viết theo cùng khuôn 8 mục: route + vai ·
thư mục và file · dữ liệu mẫu · bố cục (component olkit, responsive) · quyết
định đã chốt · còn nợ · test · **luật khi sửa trang này**.

Mục 8 viết để chép thẳng thành memory hoặc rule. Sửa màn nào thì cập nhật file
của màn đó trong cùng lượt.

## Bảng route

Vai = vai được vào (`canMatch: [roleGuard([...])]`, khớp menu). HS học sinh ·
GV giáo viên · PH phụ huynh. Chặn quyền đang **tắt** tới khi có đăng nhập thật.

### Đã dựng

| URL (`/onluyenv4/…`)                                           | màn                                                           | vai          | thư mục                                 | tài liệu                                         |
| -------------------------------------------------------------- | ------------------------------------------------------------- | ------------ | --------------------------------------- | ------------------------------------------------ |
| _(mọi route trong khung)_                                      | menu · header · navbar đáy                                    | —            | `layouts/`                              | [layouts.md](pages/layouts.md)                   |
| _(gốc)_ → `home-students`                                      | Trang chủ học sinh                                            | HS · GV · PH | `modules/home/home-student/`            | [home-student.md](pages/home-student.md)         |
| `streak`                                                       | Chuỗi ngày học                                                | HS           | `modules/streak/`                       | [streak.md](pages/streak.md)                     |
| `self-study/tests[/:subjectId]`                                | Tự học › Kiểm tra — danh sách đề                              | HS           | `modules/self-study/tests/`             | [self-study-tests.md](pages/self-study-tests.md) |
| `self-study/tests/:testId/attempt`                             | Tự học › Kiểm tra — làm bài                                   | HS           | `modules/self-study/tests/test-player/` | [self-study-tests.md](pages/self-study-tests.md) |
| `reports`                                                      | Báo cáo giáo viên bộ môn                                      | GV           | `modules/reports/`                      | [reports.md](pages/reports.md)                   |
| `homeroom/students` · `assignments` · `assignments/:studentId` | Lớp chủ nhiệm — danh sách HS, báo cáo bài tập, bài tập một HS | GV           | `modules/homeroom/`                     | [homeroom.md](pages/homeroom.md)                 |
| `login`                                                        | Đăng nhập SSO (ngoài khung)                                   | —            | `modules/login/`                        | [login.md](pages/login.md)                       |
| `forbidden`                                                    | Không có quyền                                                | —            | `components/forbidden-page/`            | —                                                |

### Chưa dựng — "Đang xây dựng"

Dùng chung `PlaceholderPageComponent`. Thư mục dự kiến và dữ liệu gợi ý:
[not-built.md](pages/not-built.md).

| URL (`/onluyenv4/…`)              | màn                            | vai          |
| --------------------------------- | ------------------------------ | ------------ |
| `classes`                         | Lớp học số                     | HS · GV      |
| `materials`                       | Học liệu số                    | HS           |
| `schedule`                        | Lịch học trực tuyến            | HS           |
| `live-classes`                    | Lớp học trực tuyến             | HS · GV      |
| `self-study`                      | Tự học (hub)                   | HS           |
| `self-study/tests/:testId/result` | Kết quả bài kiểm tra           | HS           |
| `plus`                            | Ôn luyện Plus                  | HS · PH      |
| `contests`                        | Cuộc thi                       | HS           |
| `ai-convo`                        | AI Convo                       | HS · GV      |
| `progress`                        | Tiến trình học tập             | HS · PH      |
| `activation-codes`                | Mã kích hoạt                   | HS · PH      |
| `support`                         | Hướng dẫn & Hỗ trợ             | HS · GV · PH |
| `material-builder`                | Xây dựng học liệu số           | GV           |
| `assessments`                     | Kiểm tra, đánh giá             | GV           |
| `department`                      | Quản lý chuyên môn             | GV           |
| `payments`                        | Theo dõi thanh toán            | GV           |
| `reports/students/:studentId`     | Quá trình học tập của học sinh | GV           |
| `results`                         | Kết quả học tập                | PH           |
| `activities`                      | Hoạt động                      | PH           |
| `activity-progress`               | Tiến độ hoạt động              | PH           |
| `class-results`                   | Kết quả trên lớp               | PH           |
| `self-study-results`              | Kết quả tự học                 | PH           |

## Nguồn sự thật

- Route cấp một + vai: [`../onluyenv4.routes.ts`](../onluyenv4.routes.ts)
- Menu ba vai: [`../common/models/nav-menus.ts`](../common/models/nav-menus.ts)
- Route con: `modules/<nhóm>/<nhóm>.routes.ts`

Tài liệu lệch mã thì **mã đúng** — sửa tài liệu cho khớp.
