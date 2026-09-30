# Tài liệu module Ôn Luyện v4

Mọi thứ trong `src/app/modules/onluyenv4/`, gốc URL `/onluyenv4`.

## Đọc gì trước

| khi cần                                                                         | đọc                                        |
| ------------------------------------------------------------------------------- | ------------------------------------------ |
| luật chung cho mọi trang, tầng thư mục, thêm màn mới, guard, kiểm trước khi gửi | [cau-truc.md](cau-truc.md)                 |
| sửa **một trang cụ thể**                                                        | file của trang đó trong [`pages/`](pages/) |
| endpoint, vỏ bọc phản hồi, đề nghị gửi backend                                  | [api-contract.md](api-contract.md)         |
| file dữ liệu giả nào ứng endpoint nào                                           | [`../data/README.md`](../data/README.md)   |

## Cách dùng `pages/`

Mỗi file trong `pages/` là **một đơn vị giao việc**: một route (hoặc một cụm
route dùng chung một khung), viết theo cùng một khuôn:

1. **Route** — đường dẫn, component, quyền nào thấy trong menu
2. **Thư mục và file** — mọi file của trang
3. **Dữ liệu** — service → endpoint → file giả → mục trong `api-contract.md`
4. **Bố cục** — khối nào, component nào
5. **Quyết định đã chốt** — đừng "sửa" những thứ này
6. **Còn nợ**
7. **Test** — spec và e2e gác trang
8. **Luật khi sửa trang này** — từng gạch đầu dòng đứng riêng được

Mục 8 viết sẵn để **chép thẳng thành memory hoặc rule**: mỗi dòng một luật, đủ
nghĩa khi đứng một mình.

Sửa trang nào thì **cập nhật file của trang đó trong cùng lượt**. Dựng màn mới
thì tạo file mới từ khuôn [`pages/_khuon.md`](pages/_khuon.md).

## Bảng route

Cột "quyền" là quyền **có mục menu** dẫn tới route đó (HS học sinh · GV giáo
viên · PH phụ huynh). Chưa có `roleGuard` nên mọi route đều mở được bằng URL
cho mọi quyền.

### Đã dựng

| URL                                          | màn                              | quyền                      | tài liệu                                             |
| -------------------------------------------- | -------------------------------- | -------------------------- | ---------------------------------------------------- |
| _(khung chung mọi route bên dưới)_           | menu · header · navbar đáy       | —                          | [pages/khung-app.md](pages/khung-app.md)             |
| `/onluyenv4`                                 | Trang chủ học sinh               | GV (mục "Trang chủ")       | [pages/trang-chu.md](pages/trang-chu.md)             |
| `/onluyenv4/chuoi-ngay-hoc`                  | Chuỗi ngày học                   | — (mở từ nút lửa ở header) | [pages/chuoi-ngay-hoc.md](pages/chuoi-ngay-hoc.md)   |
| `/onluyenv4/bao-cao`                         | Báo cáo giáo viên bộ môn         | GV                         | [pages/bao-cao.md](pages/bao-cao.md)                 |
| `/onluyenv4/tu-hoc/kiem-tra[/:subjectId]`    | Tự học › Kiểm tra — danh sách đề | HS (sáng mục "Tự học")     | [pages/tu-hoc-kiem-tra.md](pages/tu-hoc-kiem-tra.md) |
| `/onluyenv4/tu-hoc/kiem-tra/lam-bai/:testId` | Tự học › Kiểm tra — làm bài      | —                          | [pages/tu-hoc-kiem-tra.md](pages/tu-hoc-kiem-tra.md) |
| `/onluyenv4/login`                           | Đăng nhập SSO (ngoài khung)      | —                          | [pages/dang-nhap.md](pages/dang-nhap.md)             |
| `/onluyenv4/_playground/app-nav`             | Bàn thử menu                     | —                          | [pages/playground.md](pages/playground.md)           |
| `/onluyenv4/_playground/sitemap`             | Mục lục màn mẫu                  | —                          | [pages/playground.md](pages/playground.md)           |

### Chưa dựng — đang là "Đang xây dựng"

23 route dùng chung `PlaceholderPageComponent`. Chi tiết và thư mục dự kiến:
[pages/chua-dung.md](pages/chua-dung.md).

| URL (`/onluyenv4/…`)              | màn                                  | quyền                                     |
| --------------------------------- | ------------------------------------ | ----------------------------------------- |
| `lop-hoc-so`                      | Lớp học số                           | HS · GV                                   |
| `hoc-lieu-so`                     | Học liệu số                          | HS                                        |
| `lich-hoc`                        | Lịch học trực tuyến                  | HS                                        |
| `lop-truc-tuyen`                  | Lớp học trực tuyến                   | HS · GV                                   |
| `tu-hoc` (hub)                    | Tự học                               | HS                                        |
| `plus`                            | Ôn luyện Plus                        | HS · PH                                   |
| `cuoc-thi`                        | Cuộc thi                             | HS                                        |
| `ai-convo`                        | AI Convo                             | HS · GV                                   |
| `tien-trinh`                      | Tiến trình học tập                   | HS · PH                                   |
| `ma-kich-hoat`                    | Mã kích hoạt                         | HS · PH                                   |
| `ho-tro`                          | Hướng dẫn & Hỗ trợ                   | HS · GV · PH                              |
| `xay-dung-hoc-lieu`               | Xây dựng học liệu số                 | GV                                        |
| `kiem-tra`                        | Kiểm tra, đánh giá                   | GV                                        |
| `chuyen-mon`                      | Quản lý chuyên môn                   | GV                                        |
| `lop-chu-nhiem`                   | Lớp chủ nhiệm                        | GV                                        |
| `thanh-toan`                      | Theo dõi thanh toán                  | GV                                        |
| `ket-qua`                         | Kết quả học tập                      | PH                                        |
| `hoat-dong`                       | Hoạt động                            | PH                                        |
| `tien-do`                         | Tiến độ hoạt động                    | PH                                        |
| `ket-qua-lop`                     | Kết quả trên lớp                     | PH                                        |
| `ket-qua-tu-hoc`                  | Kết quả tự học                       | PH                                        |
| `tu-hoc/kiem-tra/ket-qua/:testId` | Kết quả bài kiểm tra (chưa có Figma) | — (nút "Xem kết quả")                     |
| `bao-cao/hoc-sinh/:studentId`     | Quá trình học tập của học sinh       | — (liên kết từ bảng học sinh ở `bao-cao`) |

## Nguồn sự thật

- Route cấp một: [`../onluyenv4.routes.ts`](../onluyenv4.routes.ts)
- Menu ba quyền: [`../layout/nav-menus.ts`](../layout/nav-menus.ts)
- Route con của một feature: `features/<tên>/*.routes.ts` (hiện chỉ có `bao-cao`)

Tài liệu lệch mã thì **mã đúng**. Sửa tài liệu cho khớp, đừng sửa mã theo
tài liệu.
