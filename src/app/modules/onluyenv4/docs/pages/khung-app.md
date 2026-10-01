# Khung app — bọc mọi route trong khung

Menu trái · header · vùng nội dung · navbar đáy di động. Không phải một trang,
nhưng mọi trang trong khung đều chịu ảnh hưởng của nó.

## 1. Route

| URL                                            | component                             | ghi chú                                                    |
| ---------------------------------------------- | ------------------------------------- | ---------------------------------------------------------- |
| `/onluyenv4/**` (trừ `login`, `_playground/*`) | `AppShellComponent` (`app-app-shell`) | route `path: ''` có `children` trong `onluyenv4.routes.ts` |

Nguồn thiết kế: Figma `ol-app-nav` `#5303:30109` (menu); Figma
`OckDRYqRuFcR2w0itFWLS6` (header, hoạ tiết nền `161:795`, ô ID `191:15277`).

## 2. Thư mục và file

```
layout/
├── app-shell.component.ts|html|css|spec.ts
├── nav-menus.ts                    UserRole · ROLE_LABELS · NAV_MENUS (3 quyền)
└── streak-menu/streak-menu.component.ts|html|spec.ts
core/services/
├── current-user.service.ts         quyền hiện tại → menu
├── dialog.service.ts               hộp xác nhận vẽ ở khung
├── loading.service.ts              lớp phủ + thanh tải đỉnh
├── notify.service.ts               toast
└── streak.service.ts               số ngày cho nút lửa
src/assets/images/onluyenv4/pattern-tile.svg   hoạ tiết nền
```

## 3. Dữ liệu

| thứ                | nguồn                                                               | endpoint                                   |
| ------------------ | ------------------------------------------------------------------- | ------------------------------------------ |
| menu ba quyền      | `layout/nav-menus.ts` (hằng)                                        | chưa có — sau này nạp theo quyền tài khoản |
| quyền hiện tại     | `CurrentUserService`, mặc định `student`                            | JWT — `api-contract.md` mục 1              |
| thông báo (chuông) | `data/dashboard/notifications.data.ts`, đọc THẲNG không qua service | `GET /notification/messages` — mục 3.6     |
| nút lửa            | `StreakService.load()` gọi một lần ở constructor khung              | đề nghị — mục 4b                           |
| ô truy cập theo ID | chưa có                                                             | chưa có endpoint tra ID                    |

## 4. Bố cục

| vùng          | chi tiết                                                                                                                                                                           |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Menu trái     | `ol-app-nav`, `fixed`, ẩn dưới `md`. Rộng 270px / thu gọn 70px qua biến `--sidebar-width`                                                                                          |
| Header (64px) | dòng nhỏ "`<Quyền>` · Ôn Luyện" (ẩn dưới `sm`) + `h1` = nhãn mục menu đang mở · ô "truy cập theo ID" (chỉ từ `lg`) · nút lửa + `app-streak-menu` · chuông thông báo · nút sáng/tối |
| Nội dung      | `<main>` chứa `<router-outlet />`                                                                                                                                                  |
| Navbar đáy    | chỉ dưới `md`: 4 mục đầu nhóm `main` + nút Menu mở tấm chứa phần còn lại (cả nhóm `footer`), tài khoản, Cài đặt, Đăng xuất                                                         |
| Đặt một lần   | `ol-progress-bar-top` · `ol-loading-overlay` · `ol-alert-dialog`                                                                                                                   |
| Nền           | hoạ tiết SVG lặp (`.onluyenv4-stage` trong `app-shell.component.css`)                                                                                                              |

Tiêu đề và mục sáng suy từ URL: `activeId` khớp `route` **dài nhất** trong menu
của quyền hiện tại; không khớp thì tiêu đề là "Trang chủ".

## 5. Quyết định đã chốt

- `--sidebar-width` là biến CSS ở phần tử gốc — header và nội dung trượt cùng
  nhịp 200ms với menu. Không thay bằng hai nhánh class `ml-[270px]`/`ml-[70px]`.
- Dưới 768px menu tự thu gọn và cột nội dung lề trái **0** (`matchMedia`, không
  `resize`).
- Navbar đáy đúng **4** mục + nút Menu: 375px chia 5 ô 75px vừa nhãn; 6 ô thì
  nhãn bị cắt. Bốn mục lấy thẳng từ đầu nhóm `main`, không có cờ riêng.
- `ol-progress-bar-top`, `ol-loading-overlay`, `ol-alert-dialog` chỉ ở khung —
  mỗi màn một bản thì hai hộp chồng nhau khi chuyển trang.
- Chuỗi ngày học nằm ở header (từ 2026-09-25) nên service ở `core/`, component
  ở `layout/streak-menu/` — không ở `features/dashboard/`.
- Menu teacher có mục "Trang chủ" trỏ `/onluyenv4` (gốc), **không** tạo
  `/onluyenv4/trang-chu`.
- Icon menu dùng tên có tiền tố bộ (`solar:…-bold-duotone`).
- Ô đã học trong streak-menu dùng `bg-brand` thay `#155dfc` của Figma — xem
  `cau-truc.md` mục 12.

## 6. Còn nợ

- **Không có nút đổi quyền trong khung.** `CurrentUserService.setRole()` chỉ
  được gọi từ spec; trong app luôn là học sinh. Muốn xem menu GV/PH phải vào
  `_playground/app-nav`.
- Hệ quả: ở `/onluyenv4/bao-cao` (mục của GV) với quyền học sinh, tiêu đề
  header hiện "Trang chủ" và không mục nào sáng. `/chuoi-ngay-hoc` cũng hiện
  "Trang chủ" vì không có trong menu.
- Chưa có `roleGuard` — `core/guards/` trống; `allowedIds()` đã sẵn.
- Đăng xuất chỉ hiện toast "chưa nối xác thực".
- Ô truy cập theo ID luôn điều hướng sang `/onluyenv4/hoc-lieu-so`, chưa tra ID.
- Thông báo đọc thẳng từ `data/`, đánh dấu đã đọc chỉ ở bộ nhớ — chờ endpoint
  (đề nghị số 2 trong `api-contract.md`).
- **Chưa đạt 100% olkit**: `app-shell.component.html` có 11 `<button>` thô —
  nút thu gọn menu, nút mở của nút lửa và chuông, đánh dấu đã đọc, sáng/tối,
  navbar đáy, tấm menu mobile, lớp phủ. Cần rà nút nào thay được bằng
  `ol-button`; nút mở của `ol-dropdown` và lớp phủ có thể phải giữ thẻ thô.

## 7. Test

| file                                                                                          | gác gì                                                                                                                                                                          |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `layout/app-shell.component.spec.ts`                                                          | ba vùng + ba phần tử đặt một lần, header theo bề ngang, ô ID ẩn dưới `lg`, đếm thông báo chưa đọc, navbar đáy 4+1, tấm menu mobile, khe cột, bề rộng menu, đổi quyền → đổi menu |
| `layout/streak-menu/streak-menu.component.spec.ts`                                            | bảy ô, câu nhắc theo số ngày                                                                                                                                                    |
| `core/services/dialog.service.spec.ts` · `loading.service.spec.ts` · `streak.service.spec.ts` | service dùng chung                                                                                                                                                              |
| `e2e/onluyenv4-flows.spec.ts` nhóm 3                                                          | thu gọn menu, chuông, sáng/tối, tiêu đề theo mục menu                                                                                                                           |
| `e2e/all-pages-health.spec.ts`                                                                | mọi route đọc từ `onluyenv4.routes.ts`                                                                                                                                          |

## 8. Luật khi sửa trang này

- Thêm mục menu thì sửa cả `layout/nav-menus.ts` lẫn `onluyenv4.routes.ts`; `route` và `path` phải khớp từng ký tự.
- Không đặt `ol-alert-dialog`, `ol-loading-overlay`, `ol-progress-bar-top` ở màn con — khung đã có một bản.
- Đổi bề rộng menu thì đổi ở `navWidth()`; mọi vùng đọc `--sidebar-width`, không viết lại số px ở nơi khác.
- Thứ tự mục đầu nhóm `main` quyết định 4 mục của navbar đáy di động — đổi thứ tự là đổi navbar.
- Thứ hiện ở header cho mọi màn thì service vào `core/`, component vào `layout/`; không import từ `features/`.
- Icon trong `nav-menus.ts` phải có tiền tố bộ và đã chạy `check:icons`.
- Đo responsive của khung ở cả 375px, 768px (sidebar vừa hiện) và 1440px; in `location.port` trong phép đo.
