# Màn chưa dựng — "Đang xây dựng"

## 1. Route

23 route dùng chung `PlaceholderPageComponent` (`app-placeholder-page`), tên màn
lấy từ `data.title` của route. Tất cả nằm trong khung.

| URL (`/onluyenv4/…`)              | `data.title`                   | quyền có mục menu     | thư mục khi dựng                               | gợi ý dữ liệu sẵn có                                      |
| --------------------------------- | ------------------------------ | --------------------- | ---------------------------------------------- | --------------------------------------------------------- |
| `lop-hoc-so`                      | Lớp học số                     | HS · GV               | `features/lop-hoc/` (đã có khuôn + README)     | `getAssignments`, `getMissions`                           |
| `hoc-lieu-so`                     | Học liệu số                    | HS                    | `features/hoc-lieu/`                           | —                                                         |
| `lich-hoc`                        | Lịch học trực tuyến            | HS                    | `features/lich-hoc/`                           | chưa có endpoint (mục 4)                                  |
| `lop-truc-tuyen`                  | Lớp học trực tuyến             | HS · GV               | `features/lop-truc-tuyen/`                     | chưa có endpoint (mục 4)                                  |
| `tu-hoc` (hub)                    | Tự học                         | HS                    | `features/tu-hoc/` (đã có — thêm `pages/hub/`) | `getCourses`, `getSubjects`; con `kiem-tra` đã dựng       |
| `plus`                            | Ôn luyện Plus                  | HS · PH               | `features/plus/`                               | —                                                         |
| `cuoc-thi`                        | Cuộc thi                       | HS                    | `features/cuoc-thi/`                           | —                                                         |
| `ai-convo`                        | AI Convo                       | HS · GV               | `features/ai-convo/`                           | —                                                         |
| `tien-trinh`                      | Tiến trình học tập             | HS · PH               | `features/tien-trinh/`                         | `getPracticeReport`                                       |
| `ma-kich-hoat`                    | Mã kích hoạt                   | HS · PH               | `features/ma-kich-hoat/`                       | —                                                         |
| `ho-tro`                          | Hướng dẫn & Hỗ trợ             | HS · GV · PH          | `features/ho-tro/`                             | —                                                         |
| `xay-dung-hoc-lieu`               | Xây dựng học liệu số           | GV                    | `features/xay-dung-hoc-lieu/`                  | —                                                         |
| `kiem-tra`                        | Kiểm tra, đánh giá             | GV                    | `features/kiem-tra/`                           | `getTrendingTests` (đề nghị)                              |
| `chuyen-mon`                      | Quản lý chuyên môn             | GV                    | `features/chuyen-mon/`                         | —                                                         |
| `lop-chu-nhiem`                   | Lớp chủ nhiệm                  | GV                    | `features/lop-chu-nhiem/`                      | —                                                         |
| `thanh-toan`                      | Theo dõi thanh toán            | GV                    | `features/thanh-toan/`                         | —                                                         |
| `ket-qua`                         | Kết quả học tập                | PH                    | `features/ket-qua/`                            | —                                                         |
| `hoat-dong`                       | Hoạt động                      | PH                    | `features/hoat-dong/`                          | —                                                         |
| `tien-do`                         | Tiến độ hoạt động              | PH                    | `features/tien-do/`                            | —                                                         |
| `ket-qua-lop`                     | Kết quả trên lớp               | PH                    | `features/ket-qua-lop/`                        | —                                                         |
| `ket-qua-tu-hoc`                  | Kết quả tự học                 | PH                    | `features/ket-qua-tu-hoc/`                     | —                                                         |
| `bao-cao/hoc-sinh/:studentId`     | Quá trình học tập của học sinh | —                     | `features/bao-cao/pages/student-report/`       | thiết kế trong dự án Claude Design `49d38907…`            |
| `tu-hoc/kiem-tra/ket-qua/:testId` | Kết quả bài kiểm tra           | — (nút "Xem kết quả") | `features/tu-hoc/pages/test-result/`           | `GET /api/tests/detail/{testId}` (swagger); chưa có Figma |

Cột "gợi ý dữ liệu" là hàm đã có trong `DashboardService` — kiểm lại với thiết
kế trước khi dùng.

## 2. Thư mục và file

```
features/_placeholder/placeholder-page.component.ts   template inline, ol-empty
features/lop-hoc/README.md                           khuôn một feature
```

## 3. Dữ liệu

Không có.

## 4. Bố cục

`ol-empty` giữa màn: icon `solar:ruler-pen-bold-duotone`, tiêu đề `data.title`,
mô tả trỏ về `docs/cau-truc.md`.

## 5. Quyết định đã chốt

- Một component cho mọi màn chưa dựng — không để trang trắng (người xem không
  phân biệt "chưa làm" với "vỡ", bộ rà e2e báo đỏ).
- Dựng màn thật: đổi route sang `loadComponent`, không sửa placeholder.
- **Một URL, một thư mục** cho id dùng chung giữa các quyền (`ho-tro`,
  `lop-hoc-so`, `lop-truc-tuyen`, `ai-convo`, `plus`, `tien-trinh`,
  `ma-kich-hoat`). Component tự đọc `CurrentUserService.role()` để đổi nội
  dung; URL không đổi theo vai.

## 6. Còn nợ

Cả bảng ở mục 1.

## 7. Test

`e2e/all-pages-health.spec.ts` mở mọi route đọc từ `onluyenv4.routes.ts` —
placeholder phải render được ở mọi route trên.

## 8. Luật khi dựng một màn trong danh sách này

- Dựng màn trong danh sách chưa dựng thì làm theo năm bước ở `cau-truc.md` mục 4, gồm cả tạo `pages/<ten>.md` và xoá dòng khỏi file này.
- Màn có id dùng chung giữa các quyền là một component đọc `CurrentUserService.role()`, không tách URL theo vai.
- Route cấp một của màn mới khai trong `onluyenv4.routes.ts`; `path` khớp `route` trong `nav-menus.ts`.
- Không sửa `PlaceholderPageComponent` khi dựng màn thật.
