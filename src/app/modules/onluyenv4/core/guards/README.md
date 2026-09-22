# `core/guards/`

Guard chặn điều hướng.

Trống vì chưa có xác thực thật — mọi màn hiện mở được cho mọi quyền.

Dự kiến `role.guard.ts`: chặn màn không thuộc quyền hiện tại. `CurrentUserService`
đã có sẵn `allowedIds()` trả tập id mà quyền đang chọn được vào, nên guard chỉ
cần so đường dẫn với tập đó.
