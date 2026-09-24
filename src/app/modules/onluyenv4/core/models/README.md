# `core/models/`

Kiểu dùng chung toàn ứng dụng, không thuộc riêng nghiệp vụ nào.

Trống vì hai kiểu đang dùng đã có chỗ hợp lý hơn:

- `UserRole` và `ROLE_LABELS` nằm ở [`../../layout/nav-menus.ts`](../../layout/nav-menus.ts),
  cạnh chính dữ liệu menu mà chúng đánh chỉ số — tách ra thành hai nguồn dễ trôi
  khỏi nhau
- kiểu dữ liệu từ API nằm ở [`../../data/api.types.ts`](../../data/api.types.ts)

Đặt ở đây khi có kiểu thật sự dùng chung mà không thuộc hai nhóm trên.
