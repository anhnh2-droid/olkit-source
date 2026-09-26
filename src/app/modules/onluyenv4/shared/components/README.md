# `shared/components/`

Component dùng lại ở **hai màn trở lên**, không có trạng thái riêng.

| component      | dùng khi                                                     |
| -------------- | ------------------------------------------------------------ |
| `page-header/` | đầu mọi màn: tiêu đề · mô tả · hàng nút · đường dẫn phân cấp |
| `page-state/`  | vùng dữ liệu đang tải / lỗi / rỗng                           |

## Không có `confirm-dialog` ở đây

Hộp xác nhận nằm **trong khung ứng dụng** (`layout/app-shell.component.html`),
gọi qua `DialogService.confirm()`. Một hộp cho cả ứng dụng, không phải một
component mỗi màn tự đặt — hai hộp chồng nhau khi chuyển trang là lỗi rất khó
lần ra.

## Dấu hiệu đặt nhầm chỗ

Component ở đây mà cần biết người dùng là học sinh hay giáo viên thì nó không
thuộc `shared/` — chuyển vào `features/`.

Mảnh chỉ một màn dùng cũng không thuộc đây; để trong `features/<màn>/components/`
tới khi nó xuất hiện lần thứ hai.
