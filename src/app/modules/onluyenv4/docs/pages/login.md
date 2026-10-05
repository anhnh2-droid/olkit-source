# Đăng nhập SSO — `/onluyenv4/login`

## 1. Route

| URL                | component             | quyền có mục menu | trong khung?               |
| ------------------ | --------------------- | ----------------- | -------------------------- |
| `/onluyenv4/login` | `Login` (`app-login`) | —                 | **không** — chiếm trọn màn |

Khai **trước** route khung trong `onluyenv4.routes.ts`; đặt sau thì `login` rơi
vào nhánh con của khung và hiện kèm menu.

Nguồn: bản gốc `id.onluyen.io/v3/signin`, đo trên Chrome.

## 2. Thư mục và file

```
features/auth/
├── auth.routes.ts                     AUTH_ROUTES: AuthLayout → Login
└── pages/login/login.ts|html|spec.ts
layouts/auth-layout/                   khung ngoài ứng dụng, chỉ <router-outlet>
```

## 3. Dữ liệu

**Chỉ mặt hiển thị, không gọi API.** Bấm "Đăng nhập": `idle` → `loading` →
sau 1,2 giây → `error`.

## 4. Bố cục

| phần                                                                                                    | component                  |
| ------------------------------------------------------------------------------------------------------- | -------------------------- |
| Nền xanh đậm toàn màn + thẻ giữa `rgba(88,130,193,0.3)` bo 20px rộng 480px                              | biến cục bộ trong template |
| Tên dịch vụ "Digital School (Quản lý Nhà trường & Giáo viên)"                                           | hằng `serviceName`         |
| Loại tài khoản: Học sinh / Giáo viên                                                                    | `ol-select`                |
| Tên đăng nhập, mật khẩu (nút mắt ở slot `[rightIcon]`)                                                  | `ol-input`                 |
| Ghi nhớ đăng nhập                                                                                       | `ol-checkbox`              |
| Nút Đăng nhập                                                                                           | `ol-button`                |
| Lỗi sai mật khẩu — cả hai ô cùng đỏ                                                                     | `ol-alert`                 |
| 5 lối đăng nhập ngoài: Google · Microsoft · Sở GD TPHCM · Hà Nội · Hải Phòng — chữ viết tắt, không icon | mảng `ssoProviders`        |
| Bảng chuyển trạng thái demo ở góc: Mặc định · Đang tải · Sai mật khẩu                                   | `stateLabels`              |
| Dòng bản quyền, năm tính lúc chạy                                                                       | `currentYear`              |

## 5. Quyết định đã chốt

- Hai màu nền ghim cứng, **không** thêm vào `primitives.css` — thuộc màn này,
  không thuộc design system. Ruột dùng token (`--color-brand-100`, `-700` trùng
  đúng màu bản gốc).
- Trang **không đổi theo chế độ tối** — giống bản thật.
- Nút hiện/ẩn mật khẩu dựng bằng slot `[rightIcon]` của `ol-input`, không sửa
  thư viện.
- Lối SSO dùng **chữ viết tắt**: thư viện không có logo thương hiệu; tên logo
  trong `mynaui.metadata.ts` không có SVG thật, sẽ render thẻ rỗng. Không nhắc
  tên icon đó kể cả trong chú thích (`check:icons` quét chú thích).
- Chỉ hai loại tài khoản (Học sinh, Giáo viên) — đúng bản gốc, khác ba quyền của menu.

## 6. Còn nợ

- Chưa nối xác thực; `AuthService` chưa đọc JWT.
- Chưa có màn Quên mật khẩu.
- Đăng nhập xong chưa điều hướng vào `/onluyenv4`.

## 7. Test

| file                                      | gác gì                                                                                                                   |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `features/auth/pages/login/login.spec.ts` | đủ phần form, 5 lối SSO, nút mắt đổi `type` + tên trợ năng, ba trạng thái, bấm lại khi đang tải bị bỏ qua, không gọi API |
| `e2e/onluyenv4-flows.spec.ts` nhóm 2      | bố cục, chọn loại tài khoản, nhập + hiện mật khẩu, ghi nhớ, bảng trạng thái, luồng nộp giả, nút SSO                      |

## 8. Luật khi sửa trang này

- Route `login` luôn khai trước route khung trong `onluyenv4.routes.ts`.
- Màn đăng nhập không dùng khung `layouts/main-layout/`, không đổi theo `.dark`.
- Màu nền riêng của màn đăng nhập để cục bộ trong template, không thêm vào token thư viện.
- Lối đăng nhập ngoài dùng chữ viết tắt; không dùng tên icon logo khi chưa kiểm có SVG thật trong `collections/`.
- Không sửa `ol-input` để có nút mắt; dùng slot `[rightIcon]`.
- Khi nối API thật, trạng thái vẫn là `LoginState` (`idle` | `loading` | `error`).
