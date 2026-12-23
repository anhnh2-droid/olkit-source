# Tài liệu module Ôn Luyện v4

Mọi thứ trong `src/app/modules/onluyenv4/`, gốc URL `/onluyenv4`. Cấu trúc
`core/ · shared/ · layouts/ · features/` — luật ở [structure.md](structure.md).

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

## Tài liệu bộ màn thi (Tự học › Kiểm tra)

Đọc theo thứ tự: [exam-taking-prd.md](pages/exam-taking-prd.md) (PRD viết theo
code hiện tại, SC01–SC06, mục 11 là câu hỏi mở) → [self-study-tests.md](pages/self-study-tests.md)
(kỹ thuật). Danh sách đề: [tests-listing-feature.md](pages/tests-listing-feature.md) ·
[tests-listing-mobile.md](pages/tests-listing-mobile.md). Spec gốc, giữ để đối chiếu
lịch sử: [exam-stitch-spec.md](pages/exam-stitch-spec.md) ·
[exam-overview-spec.md](pages/exam-overview-spec.md) ·
[exam-result-v2-spec.md](pages/exam-result-v2-spec.md) ·
[exam-review-sc01-sc06.md](pages/exam-review-sc01-sc06.md) ·
[exam-screens-redesign.md](pages/exam-screens-redesign.md).

## Bảng route

Vai = vai được vào (`canMatch: [roleGuard([...])]`, khớp menu). HS học sinh ·
GV giáo viên · PH phụ huynh. Chặn quyền đang **tắt** tới khi có đăng nhập thật.

### Đã dựng

| URL (`/onluyenv4/…`)                                           | màn                                                            | vai             | thư mục                                                            | tài liệu                                                         |
| -------------------------------------------------------------- | -------------------------------------------------------------- | --------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------- |
| _(mọi route trong khung)_                                      | menu · header · navbar đáy                                     | —               | `layouts/main-layout/`                                             | [layouts.md](pages/layouts.md)                                   |
| _(gốc)_ → trang chủ theo vai · `home-students`                 | Trang chủ học sinh                                             | HS              | `features/home/pages/home-student/`                                | [home-student.md](pages/home-student.md)                         |
| `home-teachers`                                                | Trang chủ giáo viên                                            | GV              | `features/home/pages/home-teacher/`                                | [home-teacher.md](pages/home-teacher.md)                         |
| `streak`                                                       | Chuỗi ngày học                                                 | HS              | `features/streak/pages/streak/`                                    | [streak.md](pages/streak.md)                                     |
| `self-study/practice`                                          | Tự học › Tự luyện — danh sách gói tự luyện theo môn            | HS              | `features/self-study/pages/practice/`                              | [self-study-practice.md](pages/self-study-practice.md)           |
| `self-study/tests[/:subjectId]`                                | Tự học › Kiểm tra — danh sách đề                               | HS              | `features/self-study/pages/tests/`                                 | [self-study-tests.md](pages/self-study-tests.md)                 |
| `self-study/tests/:testId/attempt`                             | Tự học › Kiểm tra — làm bài                                    | HS              | `features/self-study/pages/test-player/`                           | [exam-taking-prd.md](pages/exam-taking-prd.md)                   |
| `self-study/lessons/course-detail`                             | Tự học › Bài giảng — màn học khoá MẪU, dùng chung mọi môn      | HS              | `features/self-study/pages/course-detail/`                         | [self-study-course-detail.md](pages/self-study-course-detail.md) |
| `self-study/tests/:testId/result` · `result/detail`            | Tự học › Kiểm tra — kết quả tổng quan (SC05) · chi tiết (SC06) | HS              | `features/self-study/pages/test-result-overview/` · `test-result/` | [exam-taking-prd.md](pages/exam-taking-prd.md)                   |
| `profile`                                                      | Hồ sơ cá nhân + pop-up chi tiết, gói học tập, đổi lớp          | mọi vai         | `features/profile/pages/profile-page/`                             | [profile.md](pages/profile.md)                                   |
| `reports/teaching` (`reports` chuyển về)                       | Báo cáo giáo viên bộ môn                                       | GV              | `features/reports/pages/reports/`                                  | [reports.md](pages/reports.md)                                   |
| `reports/assignments` · `assignments/:assignmentId`            | Báo cáo bài tập GVBM (G01) + Chi tiết bài tập, dữ liệu mock    | GV              | `features/reports/pages/assignment-report/`                        | [assignment-report.md](pages/assignment-report.md)               |
| `homeroom/students` · `assignments` · `assignments/:studentId` | Lớp chủ nhiệm — danh sách HS, báo cáo bài tập, bài tập một HS  | GV              | `features/homeroom/pages/homeroom/`                                | [homeroom.md](pages/homeroom.md)                                 |
| `assessments` · `assessments/:taskId`                          | Bài tập - Nhiệm vụ (kanban / bảng) · Quản lý bài               | GV              | `features/assessments/pages/assessments/`                          | [assessments.md](pages/assessments.md)                           |
| `admin-reports` (+ 12 màn chờ `admin-reports/<loại>`)          | Báo cáo thống kê — mục lục 12 loại báo cáo, 12 màn con CHỜ     | Ban giám hiệu   | `features/admin-reports/`                                          | [admin-reports.md](pages/admin-reports.md)                       |
| `lms-hanoi-report`                                             | Trục LMS Hà Nội — 23 chỉ số đẩy lên Trục của Sở                | Quản trị trường | `features/lms-hanoi-report/`                                       | [lms-hanoi-report.md](pages/lms-hanoi-report.md)                 |
| `manager-reports` (+ `manager-reports/materials`)              | Báo cáo, thống kê — mục lục; màn con Báo cáo Học liệu số       | Phòng / Sở GD   | `features/manager-reports/`                                        | [manager-reports.md](pages/manager-reports.md)                   |
| `login`                                                        | Đăng nhập SSO (ngoài khung)                                    | —               | `features/auth/pages/login/`                                       | [login.md](pages/login.md)                                       |
| `forbidden`                                                    | Không có quyền                                                 | —               | `shared/components/forbidden-page/`                                | —                                                                |

### Chưa dựng — "Đang xây dựng"

Dùng chung `PlaceholderPage`. Thư mục dự kiến và dữ liệu gợi ý:
[not-built.md](pages/not-built.md).

| URL (`/onluyenv4/…`)                        | màn                            | vai          |
| ------------------------------------------- | ------------------------------ | ------------ |
| `classes`                                   | Lớp học số                     | HS · GV      |
| `materials`                                 | Học liệu số                    | HS           |
| `schedule`                                  | Lịch học trực tuyến            | HS           |
| `live-classes`                              | Lớp học trực tuyến             | HS · GV      |
| `self-study`                                | Tự học (hub)                   | HS           |
| `quiz-battle`                               | Đấu trí                        | HS           |
| `bookmarks`                                 | Câu hỏi đã đánh dấu            | HS           |
| `laboratory`                                | Phòng thí nghiệm               | HS · GV      |
| `plus`                                      | Ôn luyện Plus                  | HS · PH      |
| `contests`                                  | Cuộc thi                       | HS           |
| `ai-convo`                                  | AI Convo                       | HS · GV      |
| `progress`                                  | Tiến trình học tập             | HS · PH      |
| `activation-codes`                          | Mã kích hoạt                   | HS · PH      |
| `support`                                   | Hướng dẫn & Hỗ trợ             | HS · GV · PH |
| `material-builder`                          | Xây dựng học liệu số           | GV           |
| `department`                                | Quản lý chuyên môn             | GV           |
| `payments`                                  | Theo dõi thanh toán            | GV           |
| `reports/assignments/:assignmentId/grading` | Chấm bài (màn hiện có)         | GV           |
| `reports/students/:studentId`               | Quá trình học tập của học sinh | GV           |
| `results`                                   | Kết quả học tập                | PH           |
| `activities`                                | Hoạt động                      | PH           |
| `activity-progress`                         | Tiến độ hoạt động              | PH           |
| `class-results`                             | Kết quả trên lớp               | PH           |
| `self-study-results`                        | Kết quả tự học                 | PH           |

## Nguồn sự thật

- Route cấp một + vai: [`../onluyenv4.routes.ts`](../onluyenv4.routes.ts)
- Menu ba vai: [`../layouts/main-layout/sidebars/menus/nav-menus.ts`](../layouts/main-layout/sidebars/menus/nav-menus.ts) (6 vai, mỗi vai một `menu-<vai>.ts`)
- Route con: `features/<feature>/<feature>.routes.ts`

Tài liệu lệch mã thì **mã đúng** — sửa tài liệu cho khớp.
