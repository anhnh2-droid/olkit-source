# Khung app — bọc mọi route trong khung

Menu trái · header · vùng nội dung · navbar đáy di động. Không phải một trang,
nhưng mọi trang trong khung đều chịu ảnh hưởng của nó.

## 1. Route

| URL                           | component                        | ghi chú                                                                                               |
| ----------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `/onluyenv4/**` (trừ `login`) | `LayoutComponent` (`app-layout`) | route `path: ''` có `children` trong `onluyenv4.routes.ts`; mỗi con có `canMatch: [roleGuard([...])]` |

Nguồn thiết kế: Figma `ol-app-nav` `#5303:30109` (menu); Figma
`OckDRYqRuFcR2w0itFWLS6` (header, hoạ tiết nền `161:795`, ô ID `191:15277`).

## 2. Thư mục và file

```
layouts/                            theo mẫu demo-v4/layouts/
├── layout.component.ts|html|css|spec.ts   khung: trạng thái chung, outlet, 3 phần tử đặt một lần, nền
├── sidebar/sidebar.component.ts|html|spec.ts          menu trái + nút thu gọn (từ md)
├── headerbar/headerbar.component.ts|html|spec.ts      thanh trên
│   └── streak-menu/streak-menu.component.ts|html|spec.ts   bảng thả xuống của nút lửa
└── mobile-sidebar/mobile-sidebar.component.ts|html|spec.ts navbar đáy + tấm menu (dưới md)
common/
├── services/
│   ├── current-user.service.ts     vai hiện tại → menu
│   ├── dialog.service.ts           hộp xác nhận vẽ ở khung
│   ├── loading.service.ts          lớp phủ + thanh tải đỉnh
│   ├── notify.service.ts           toast
│   └── streak.service.ts           số ngày cho nút lửa (đồng bộ)
├── models/  user-role.ts · layout.types.ts · nav-menus.ts (NAV_MENUS 3 vai; id mục = slug URL)
├── functions/date.ts
└── data/layout.json · layout-data.ts   thông báo + luật sinh chuỗi ngày học
auth/role.guard.ts                  chặn quyền theo vai (đang tắt)
components/forbidden-page/          đích khi vai không được vào
src/assets/images/onluyenv4/pattern-tile.svg   hoạ tiết nền
```

## 3. Dữ liệu mẫu — `common/data/layout.json`

| khoá                   | nội dung                                                 | ghi chú                                                  |
| ---------------------- | -------------------------------------------------------- | -------------------------------------------------------- |
| `notifications[]`      | 4 thông báo, 2 chưa đọc                                  | `minutesAgo` → `time` (epoch giây) lúc đọc               |
| `streak.currentStreak` | 1                                                        | khớp Figma "Chuỗi 1 ngày"                                |
| `streak.recent`        | 7 ngày gần nhất (cũ trước): học 4 · nghỉ 2 · học hôm nay |                                                          |
| `streak.longBreak`     | nghỉ từ 62 tới 75 ngày trước                             | để kỷ lục > chuỗi hiện tại, "30 ngày gần" ≠ "30 ngày xa" |
| `streak.restWeekday`   | 0 = nghỉ Chủ nhật                                        | ô trống rải đều làm lộ lỗi căn lịch                      |
| `streak.historyDays`   | 90                                                       |                                                          |

Menu ba vai là **mã** (`nav-menus.ts`), không phải dữ liệu mẫu.

## 4. Bố cục

| vùng          | chi tiết                                                                                                                                                                                          |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Menu trái     | `app-sidebar`: `ol-app-nav`, `fixed`, ẩn dưới `md`. Rộng 270px / thu gọn 70px qua biến `--sidebar-width`                                                                                          |
| Header (64px) | `app-headerbar`: dòng nhỏ "`<Vai>` · Ôn Luyện" (ẩn dưới `sm`) + `h1` = nhãn mục menu đang mở · ô "truy cập theo ID" (chỉ từ `lg`) · nút lửa + `app-streak-menu` · chuông thông báo · nút sáng/tối |
| Nội dung      | `<main>` chứa `<router-outlet />`                                                                                                                                                                 |
| Navbar đáy    | `app-mobile-sidebar`, chỉ dưới `md`: 4 mục đầu nhóm `main` + nút Menu mở tấm chứa phần còn lại (cả nhóm `footer`), tài khoản, Cài đặt, Đăng xuất                                                  |
| Đặt một lần   | `ol-progress-bar-top` · `ol-loading-overlay` · `ol-alert-dialog`                                                                                                                                  |
| Nền           | `bg-neutral-secondary`; hoạ tiết SVG lặp CHỈ ở Trang chủ (`/onluyenv4`, `/onluyenv4/home-<vai>s`) — lớp `onluyenv4-stage--pattern` theo `showPattern()`                                           |

Tiêu đề và mục sáng suy từ URL: `activeId` khớp `route` **dài nhất** trong menu
của vai hiện tại; không khớp thì tiêu đề là "Trang chủ".

## 5. Quyết định đã chốt

- `--sidebar-width` là biến CSS ở phần tử gốc — header và nội dung trượt cùng
  nhịp 200ms với menu.
- Dưới 768px menu tự thu gọn và cột nội dung lề trái **0** (`matchMedia`).
- Navbar đáy đúng **4** mục + nút Menu (375px chia 5 ô 75px vừa nhãn). Bốn mục
  lấy thẳng từ đầu nhóm `main`.
- `ol-progress-bar-top`, `ol-loading-overlay`, `ol-alert-dialog` chỉ ở khung.
- Chuỗi ngày học ở header (từ 2026-09-25): service ở `common/`, component ở
  `layouts/headerbar/streak-menu/` — khung không import từ `modules/`.
- Khung chia ba phần con theo `demo-v4/layouts/` (2026-10-02). Trạng thái dùng
  chung (thu gọn, tấm menu mobile, mục đang mở) giữ ở `layout.component.ts`,
  phần con nhận qua `input()` / `model()` hai chiều.
- Host ba phần con mang `contents` + `[&>*]:z-[1]` (trong `layout.component.html`):
  giữ y vị trí và xếp lớp như khi còn một template — luật `.onluyenv4-stage > *`
  ép mọi con trực tiếp về `z-index: 1`.
- Menu giáo viên có mục "Trang chủ" (`id: 'home'`) trỏ `/onluyenv4` (gốc).
- Id mục menu = slug URL (spec `auth/role.guard.spec.ts` gác).
- Icon menu dùng tên có tiền tố bộ (`solar:…-bold-duotone`).
- Ô đã học trong streak-menu dùng `bg-brand` thay `#155dfc` — `structure.md` mục 12.

- Hoạ tiết nền chỉ ở Trang chủ, các trang khác nền mặc định (người dùng 2026-10-02).
  `showPattern()` so đường dẫn, không import route của `modules/home/`.

## 6. Còn nợ

- **Không có nút đổi vai trong khung** — trong app luôn là học sinh;
  `CurrentUserService.setRole()` chỉ được gọi từ spec. Hệ quả: ở `/reports`
  tiêu đề header hiện "Trang chủ", không mục nào sáng; `/streak` cũng vậy vì
  không có trong menu.
- `roleGuard` đang tắt (`ROLE_GUARD_ENABLED = false`) chờ đăng nhập thật.
- Đăng xuất chỉ hiện toast "chưa nối xác thực".
- Ô truy cập theo ID luôn điều hướng sang `/onluyenv4/materials`, chưa tra ID.
- Đánh dấu thông báo đã đọc chỉ trong bộ nhớ.
- **Lỗi xếp lớp có sẵn**: luật `.onluyenv4-stage > *` ép menu, navbar, lớp phủ,
  tấm menu về `z-index: 1`, nên trên mobile header (`z-30`) nổi TRÊN lớp phủ tối
  khi mở tấm menu. Giữ nguyên khi tách khung (2026-10-02) để không đổi giao
  diện trong đợt dời file; sửa là việc riêng.
- **Chưa đạt 100% olkit**: `sidebar`/`headerbar`/`mobile-sidebar` có 11 `<button>` thô
  (thu gọn menu, nút mở của nút lửa và chuông, đánh dấu đã đọc, sáng/tối,
  navbar đáy, tấm menu mobile, lớp phủ).

## 7. Test

| file                                                          | gác gì                                                                                                                                                          |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `layouts/layout.component.spec.ts`                            | ba vùng + ba phần tử đặt một lần, router-outlet, `[(collapsed)]`/`[(menuOpen)]` hai chiều, đóng tấm khi sang desktop, khe cột, bề rộng menu, đổi vai → đổi menu |
| `layouts/headerbar/headerbar.component.spec.ts`               | header theo bề ngang, ô ID ẩn dưới `lg` + điều hướng, sáng/tối, đếm thông báo chưa đọc, tiêu đề + vai                                                           |
| `layouts/sidebar/sidebar.component.spec.ts`                   | nút thu gọn ngoài menu, đảo `collapsed`, nhãn + `aria-expanded`                                                                                                 |
| `layouts/mobile-sidebar/mobile-sidebar.component.spec.ts`     | navbar đáy 4+1, `shortLabel`, tấm menu mở/đóng, nhóm phụ vào tấm, chữ cái tài khoản                                                                             |
| `layouts/headerbar/streak-menu/streak-menu.component.spec.ts` | bảy ô, câu nhắc theo số ngày                                                                                                                                    |
| `common/services/*.spec.ts`                                   | hộp xác nhận, lớp phủ, chuỗi ngày học (đồng bộ, luật sinh lịch)                                                                                                 |
| `auth/role.guard.spec.ts`                                     | guard tắt cho qua; mọi mục menu của từng vai trỏ tới route vai đó được vào; id = slug                                                                           |
| `components/forbidden-page/*.spec.ts`                         | ô rỗng "không có quyền", nút về `/onluyenv4`                                                                                                                    |
| `components/page-header/*.spec.ts` · `page-state/*.spec.ts`   | `h1` tiêu đề, mô tả rỗng không để `<p>`, hai slot đúng chỗ; vùng rỗng / lỗi                                                                                     |
| `e2e/onluyenv4-flows.spec.ts` nhóm 3                          | thu gọn menu, chuông, sáng/tối, tiêu đề theo mục menu                                                                                                           |
| `e2e/all-pages-health.spec.ts`                                | mọi route cấp một đọc từ `onluyenv4.routes.ts`                                                                                                                  |

## 8. Luật khi sửa trang này

- Hoạ tiết nền chỉ bật ở Trang chủ (`showPattern()` trong `layout.component.ts`); đổi slug trang chủ thì sửa regex ở đó và spec `hoạ tiết nền`.
- Thêm mục menu thì sửa cả `common/models/nav-menus.ts` lẫn `onluyenv4.routes.ts`; `route` và `path` khớp từng ký tự, `id` = slug, route có `canMatch` gồm đúng các vai có mục đó.
- Không đặt `ol-alert-dialog`, `ol-loading-overlay`, `ol-progress-bar-top` ở màn con — khung đã có một bản.
- Đổi bề rộng menu thì đổi ở `navWidth()` trong `layout.component.ts`; mọi vùng đọc `--sidebar-width`.
- Phần khung mới (thanh, menu) là thư mục con của `layouts/` với đủ `.ts` · `.html` · `.spec.ts`; host đặt trong `layout.component.html` mang `contents` + `[&>*]:z-[1]` nếu chứa khối `fixed`.
- Thứ tự mục đầu nhóm `main` quyết định 4 mục của navbar đáy di động.
- Thứ hiện ở header cho mọi màn: service vào `common/`, component vào `layouts/`; không import từ `modules/`.
- Icon trong `nav-menus.ts` phải có tiền tố bộ và đã chạy `check:icons`.
- Đo responsive của khung ở 375px, 768px (sidebar vừa hiện) và 1440px; in `location.port` trong phép đo.
