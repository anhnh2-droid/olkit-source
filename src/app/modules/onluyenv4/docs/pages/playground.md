# Bàn thử — `/onluyenv4/_playground/*`

Không phải màn nghiệp vụ. Nằm **ngoài khung** app.

## 1. Route

| URL                              | component                                  | dùng để                                                                                          |
| -------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `/onluyenv4/_playground/app-nav` | `AppNavDemoComponent` (`app-app-nav-demo`) | xem đủ 6 biến thể Figma của `ol-app-nav` (3 quyền × mở/thu gọn); **nơi duy nhất đổi được quyền** |
| `/onluyenv4/_playground/sitemap` | `DemoIndexComponent` (`app-demo-index`)    | mục lục màn mẫu theo module, trạng thái `done` / `wip` / `planned`                               |

## 2. Thư mục và file

```
_playground/
├── app-nav/app-nav-demo.component.ts|html
└── sitemap/demo-index.component.ts|html
```

## 3. Dữ liệu

- `app-nav`: đọc thẳng `NAV_MENUS`, `ROLE_LABELS` từ `layout/nav-menus.ts`. Quyền
  là signal **cục bộ** của trang, không gọi `CurrentUserService.setRole()`.
- `sitemap`: mảng `modules` trong chính component — nguồn duy nhất của mục lục.

## 4. Bố cục

- `app-nav`: nút chọn quyền (Học sinh · Giáo viên · Phụ huynh), nút thu gọn,
  `ol-app-nav`, khung ghi mục vừa bấm (`itemClick`), số mục main/footer.
- `sitemap`: thẻ theo module, huy hiệu trạng thái (`success`/`warning`/`gray`),
  nút "Xem màn" cho màn có `path`.

## 5. Quyết định đã chốt

- Đổi quyền ở `app-nav` thì đặt lại mục chọn về mục đầu nhóm `main`.
- Số liệu đầu trang sitemap suy từ mảng, không viết cứng.
- Màn chưa dựng vẫn liệt kê với `status: 'planned'`.

## 6. Còn nợ

- Mục lục sitemap **lạc hậu**: thiếu Báo cáo giáo viên (`/bao-cao`) và Chuỗi
  ngày học (`/chuoi-ngay-hoc`).
- Chú thích `app-nav-demo.component.ts` nhắc `app-nav-menus.ts` — tên cũ, file
  thật là `layout/nav-menus.ts`.

## 7. Test

Không có spec đơn vị.

| file                                                           | gác gì                                                            |
| -------------------------------------------------------------- | ----------------------------------------------------------------- |
| `e2e/onluyenv4-flows.spec.ts` nhóm 1                           | sitemap: tiêu đề, huy hiệu, "Xem màn" điều hướng đúng             |
| `e2e/onluyenv4-flows.spec.ts` nhóm 3 (test đổi quyền) + nhóm 4 | đổi quyền đổi menu; mở 270px / thu gọn 70px; ghi nhận `itemClick` |

## 8. Luật khi sửa trang này

- Bàn thử không chứa logic nghiệp vụ và không được màn thật import.
- Dựng xong màn mới thì thêm vào mảng `modules` của sitemap trong cùng lượt.
- Bàn thử `app-nav` đọc cùng `NAV_MENUS` với khung app; không chép menu riêng.
- Icon mới trong mục lục dùng tên có tiền tố bộ và phải qua `check:icons`.
