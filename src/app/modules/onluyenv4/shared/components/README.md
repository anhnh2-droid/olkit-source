# `shared/components/`

Component dùng lại ở **hai màn trở lên**, không có trạng thái riêng.

Trống vì lượt này mới có một màn (trang chủ) — chưa có gì để dùng chung. Đặt ở
đây khi một mảnh xuất hiện lần thứ hai, đừng sao chép.

Dự kiến: `page-header/` (tiêu đề + đường dẫn + hàng nút) · `page-state/` (gộp
khung xương, rỗng, lỗi vào một chỗ) · `data-table/` (bọc `ol-table` +
`ol-pagination`).

**Dấu hiệu đặt nhầm chỗ:** component ở đây mà cần biết người dùng là học sinh
hay giáo viên thì nó không thuộc `shared/` — chuyển vào `features/`.
