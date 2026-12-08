# Khung app — bọc mọi route trong khung

Menu trái · header · vùng nội dung · navbar đáy di động. Không phải một trang,
nhưng mọi trang trong khung đều chịu ảnh hưởng của nó.

## 1. Route

| URL                           | component                   | ghi chú                                                                                               |
| ----------------------------- | --------------------------- | ----------------------------------------------------------------------------------------------------- |
| `/onluyenv4/**` (trừ `login`) | `MainLayout` (`app-layout`) | route `path: ''` có `children` trong `onluyenv4.routes.ts`; mỗi con có `canMatch: [roleGuard([...])]` |

Nguồn thiết kế: Figma `ol-app-nav` `#5303:30109` (menu); Figma
`OckDRYqRuFcR2w0itFWLS6` (header, hoạ tiết nền `161:795`, ô ID `191:15277`).

## 2. Thư mục và file

```
layouts/
├── main-layout/
│   ├── main-layout.ts|html|css|spec.ts   khung: trạng thái chung, outlet, 3 phần tử đặt một lần, nền
│   ├── sidebars/                         khung menu (code-demo `sidebars`): md:fixed, thu gọn thì menu con hiện nổi,
│   │   │                                 nút thu gọn ở khe giữa
│   │   └── sidebar-nav/                  ol-app-nav layout="auto" + ng-template (code-demo `sidebar-nav`):
│   │                                     bộ chọn Quản trị/Giảng dạy, ô niên khoá, menu tài khoản + xem thử vai,
│   │                                     thanh đáy + khay menu (dưới md), menu tài khoản
│   ├── headerbar/                        thanh trên
│   │   └── streak-menu/                  bảng thả xuống của nút lửa
│                                         mỗi thư mục: <tên>.ts|html|spec.ts
└── auth-layout/auth-layout.ts|html|spec.ts   khung trang ngoài ứng dụng (đăng nhập) — chỉ <router-outlet>
core/services/
├── auth.service.ts             vai hiện tại → menu (AuthService)
├── dialog.service.ts           hộp xác nhận vẽ ở khung
├── loading.service.ts          lớp phủ + thanh tải đỉnh
├── notify.service.ts           toast
└── streak.service.ts           số ngày cho nút lửa (đồng bộ)
shared/models/  user-role.ts · layout.types.ts · demo-users.ts (tên người dùng mẫu theo vai)
layouts/main-layout/sidebars/menus/  nav-menus.ts (NAV_MENUS 6 vai, USER_ACTIONS; id mục = slug URL) · menu-<vai>.ts · nav-menus.spec.ts
shared/utils/date.ts
core/data/layout.json · layout-data.ts   thông báo + luật sinh chuỗi ngày học
core/guards/role.guard.ts                chặn quyền theo vai (đang tắt)
shared/components/forbidden-page/        đích khi vai không được vào
src/assets/images/onluyenv4/pattern-tile.svg   hoạ tiết nền
```

## 3. Dữ liệu mẫu — `core/data/layout.json`

| khoá                   | nội dung                                                  | ghi chú                                                                                                                                                     |
| ---------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `notifications[]`      | 5 thông báo bài tập (3 chưa đọc), nhóm HÔM NAY / TRƯỚC ĐÓ | `minutesAgo` → `time` (epoch giây) lúc đọc; `group`/`deadline`/`timeLabel` ghi sẵn theo ảnh thiết kế; màu xanh #3444E3 đo từ ảnh (khác token brand #2b4182) |
| `streak.currentStreak` | 1                                                         | khớp Figma "Chuỗi 1 ngày"                                                                                                                                   |
| `streak.recent`        | 7 ngày gần nhất (cũ trước): học 4 · nghỉ 2 · học hôm nay  |                                                                                                                                                             |
| `streak.longBreak`     | nghỉ từ 62 tới 75 ngày trước                              | để kỷ lục > chuỗi hiện tại, "30 ngày gần" ≠ "30 ngày xa"                                                                                                    |
| `streak.restWeekday`   | 0 = nghỉ Chủ nhật                                         | ô trống rải đều làm lộ lỗi căn lịch                                                                                                                         |
| `streak.historyDays`   | 90                                                        |                                                                                                                                                             |

Menu sáu vai là **mã** (`sidebars/menus/nav-menus.ts`), không phải dữ liệu mẫu.

## 4. Bố cục

| vùng           | chi tiết                                                                                                                                                                                                                                     |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Menu trái      | `app-sidebars` › `app-sidebar-nav` › `ol-app-nav` (nhóm có tiêu đề, menu con 3 cấp), `md:fixed`; menu 6 vai ở `sidebars/menus/menu-*.ts` (chuyển từ `code-demo/features/*.ts`). Rộng 270px / thu gọn 70px qua biến `--sidebar-width`         |
| Header (64px)  | `app-headerbar`: dòng nhỏ "`<Vai>` · Ôn Luyện" (ẩn dưới `sm`) + `h1` = nhãn mục menu đang mở · ô "truy cập theo ID" (chỉ từ `lg`) · nút lửa + `app-streak-menu` · chuông thông báo · nút sáng/tối                                            |
| Nội dung       | `<main>` chứa `<router-outlet />`                                                                                                                                                                                                            |
| Navbar đáy     | `ol-app-nav` `layout="auto"` (thư viện, từ 2026-10-06), chỉ dưới `md`: 4 mục đầu nhóm `main` + nút Menu mở khay chứa phần còn lại (cả nhóm `footer`), tài khoản, menu tài khoản (Trang cá nhân · Đổi mật khẩu · Đăng xuất)                   |
| Menu tài khoản | bấm thẻ tài khoản (desktop) mở popup `ol-dropdown`; cùng ba mục ở cuối khay mobile. `main-layout.ts` `onUserAction`: Trang cá nhân → `/profile`, Đổi mật khẩu → `/change-password` (hai trang chờ), Đăng xuất → hộp xác nhận rồi báo bản mẫu |
| Đặt một lần    | `ol-progress-bar-top` · `ol-loading-overlay` · `ol-alert-dialog`                                                                                                                                                                             |
| Nền            | `bg-neutral-secondary`; hoạ tiết SVG lặp CHỈ ở Trang chủ (`/onluyenv4`, `/onluyenv4/home-<vai>s`) — lớp `onluyenv4-stage--pattern` theo `showPattern()`                                                                                      |

Tiêu đề và mục sáng suy từ URL: `activeId` khớp `route` **dài nhất** trong menu
của vai hiện tại; không khớp thì tiêu đề là "Trang chủ".

## 5. Quyết định đã chốt

- `--sidebar-width` là biến CSS ở phần tử gốc — header và nội dung trượt cùng
  nhịp 200ms với menu.
- Dưới 768px menu tự thu gọn và cột nội dung lề trái **0** (`matchMedia`).
- **Lề của cột nội dung do `columnPadding()` quyết, ba mức** (2026-12-08):

  | màn                      | lớp                         | vì sao                                                                                               |
  | ------------------------ | --------------------------- | ---------------------------------------------------------------------------------------------------- |
  | học (`chrome: 'player'`) | _(rỗng)_                    | chiếm trọn cửa sổ, thanh trên chạy sát mép như trình phát thật (người dùng)                          |
  | thi (`chrome: 'exam'`)   | `p-4 md:pb-4 md:ps-0`       | **phải giữ lề**: `player-header` · `test-result` · `test-result-overview` tràn ra bằng `-mx-4 -mt-4` |
  | còn lại                  | `p-4 pb-24 md:pb-4 md:ps-0` | lề 16px khớp lề menu trái; `pb-24` chừa chỗ cho navbar đáy `fixed`                                   |

  Bỏ lề ở màn thi thì ba component kia tràn **16px ra ngoài cửa sổ** (đo
  2026-12-08: màn làm bài tràn ngang 16px ở mọi bề ngang, mép trái header bị
  cắt). Muốn bỏ thì gỡ `-mx-4 -mt-4` ở ba chỗ đó trước.

- `<main>` **không** có `gap-4` (gỡ 2026-12-08): nó chỉ có hai con, mà một con
  là `<router-outlet>` cao 0 — khe đó không ngăn cách được gì, chỉ đẩy nội
  dung mọi màn xuống 16px.
- Navbar đáy đúng **4** mục + nút Menu (375px chia 5 ô 75px vừa nhãn). Bốn mục
  lấy thẳng từ đầu nhóm `main`.
- `ol-progress-bar-top`, `ol-loading-overlay`, `ol-alert-dialog` chỉ ở khung.
- Chuỗi ngày học ở header (từ 2026-09-25): service ở `core/` · `shared/`, component ở
  `layouts/main-layout/headerbar/streak-menu/` — khung không import từ `features/`.
- Khung chia ba phần con (2026-10-02), nay nằm trong `layouts/main-layout/` (2026-10-05). Trạng thái dùng
  chung (thu gọn, tấm menu mobile, mục đang mở) giữ ở `main-layout.ts`,
  phần con nhận qua `input()` / `model()` hai chiều.
- Host ba phần con mang `contents` + `[&>*]:z-[1]` (trong `main-layout.html`):
  giữ y vị trí và xếp lớp như khi còn một template — luật `.onluyenv4-stage > *`
  ép mọi con trực tiếp về `z-index: 1`.
- Menu giáo viên có mục "Trang chủ" (`id: 'home'`) trỏ `/onluyenv4` (gốc).
- Id mục menu = slug URL (spec `sidebars/menus/nav-menus.spec.ts` gác).
- Icon menu dùng tên có tiền tố bộ (`solar:…-bold-duotone`).
- Ô đã học trong streak-menu dùng `bg-brand` thay `#155dfc` — `structure.md` mục 12.

- Hoạ tiết nền chỉ ở Trang chủ, các trang khác nền mặc định (người dùng 2026-10-02).
  `showPattern()` so đường dẫn, không import route của `features/home/pages/home/`.

## 6. Còn nợ

- **Không có nút đổi vai trong khung** — trong app luôn là học sinh;
  `AuthService.setRole()` chỉ được gọi từ spec. Hệ quả: ở `/reports`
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
- **Chưa đạt 100% olkit**: `sidebars` (nút thu gọn)/`headerbar` còn `<button>` thô (phần mobile đã chuyển vào `ol-app-nav` của thư viện)
  (thu gọn menu, nút mở của nút lửa và chuông, đánh dấu đã đọc, sáng/tối,
  navbar đáy, tấm menu mobile, lớp phủ).

## 7. Test

| file                                                                                | gác gì                                                                                                                                                          |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `layouts/main-layout/main-layout.spec.ts`                                           | ba vùng + ba phần tử đặt một lần, router-outlet, `[(collapsed)]`/`[(menuOpen)]` hai chiều, đóng tấm khi sang desktop, khe cột, bề rộng menu, đổi vai → đổi menu |
| `layouts/main-layout/headerbar/headerbar.spec.ts`                                   | header theo bề ngang, ô ID ẩn dưới `lg` + điều hướng, sáng/tối, đếm thông báo chưa đọc, tiêu đề + vai, panel thông báo nhóm HÔM NAY / TRƯỚC ĐÓ + nút Xem tất cả |
| `layouts/main-layout/sidebars/sidebars.spec.ts` · `sidebar-nav/sidebar-nav.spec.ts` | nút thu gọn ngoài menu, rê chuột KHÔNG mở rộng menu; bộ chọn Quản trị/Giảng dạy, ô niên khoá, menu tài khoản + xem thử 6 vai                                    |
| `layouts/main-layout/headerbar/streak-menu/streak-menu.spec.ts`                     | bảy ô, câu nhắc theo số ngày                                                                                                                                    |
| `core/services/*.spec.ts`                                                           | hộp xác nhận, lớp phủ, chuỗi ngày học (đồng bộ, luật sinh lịch)                                                                                                 |
| `core/guards/role.guard.spec.ts` · `sidebars/menus/nav-menus.spec.ts`               | guard tắt cho qua; mọi mục menu của từng vai trỏ tới route vai đó được vào; id = slug                                                                           |
| `shared/components/forbidden-page/*.spec.ts`                                        | ô rỗng "không có quyền", nút về `/onluyenv4`                                                                                                                    |
| `shared/components/page-header/*.spec.ts` · `page-state/*.spec.ts`                  | `h1` tiêu đề, mô tả rỗng không để `<p>`, hai slot đúng chỗ; vùng rỗng / lỗi                                                                                     |
| `e2e/onluyenv4-flows.spec.ts` nhóm 3                                                | thu gọn menu, chuông, sáng/tối, tiêu đề theo mục menu                                                                                                           |
| `e2e/all-pages-health.spec.ts`                                                      | mọi route cấp một đọc từ `onluyenv4.routes.ts`                                                                                                                  |

## 8. Luật khi sửa trang này

- Hoạ tiết nền chỉ bật ở Trang chủ (`showPattern()` trong `main-layout.ts`); đổi slug trang chủ thì sửa regex ở đó và spec `hoạ tiết nền`.
- Thêm mục menu thì sửa cả `layouts/main-layout/sidebars/menus/nav-menus.ts` lẫn `onluyenv4.routes.ts`; `route` và `path` khớp từng ký tự, `id` = slug, route có `canMatch` gồm đúng các vai có mục đó.
- Không đặt `ol-alert-dialog`, `ol-loading-overlay`, `ol-progress-bar-top` ở màn con — khung đã có một bản.
- Đổi bề rộng menu thì đổi ở `navWidth()` trong `main-layout.ts`; mọi vùng đọc `--sidebar-width`.
- Phần khung mới (thanh, menu) là thư mục con của `layouts/main-layout/` với đủ `.ts` · `.html` · `.spec.ts`; host đặt trong `main-layout.html` mang `contents` + `[&>*]:z-[1]` nếu chứa khối `fixed`.
- Navbar đáy di động theo `mobileBar` khai đầu mỗi `menu-<vai>.ts` (id theo thứ tự, ≤ 4 mục có `route` không có con, lấy được cả mục con) — sắp riêng, menu desktop giữ thứ tự `groups`. Mục gốc đã lên thanh đáy không lặp trong khay.
- Thứ hiện ở header cho mọi màn: service vào `core/` · `shared/`, component vào `layouts/main-layout/`; không import từ `features/`.
- Icon trong `nav-menus.ts` phải có tiền tố bộ và đã chạy `check:icons`.
- Đo responsive của khung ở 375px, 768px (sidebar vừa hiện) và 1440px; in `location.port` trong phép đo.

## Menu tài khoản trên mobile và popup (2026-10-06)

- Khay mobile `mobileUserMenu="split"`: Trang cá nhân · Đổi niên khoá (giáo
  viên) · Đổi mật khẩu · Giao diện ở ĐẦU khay; Đăng xuất là nút icon đỏ cạnh
  avatar; "Xem thử với vai" cuối khay. Popup desktop giữ trọn menu (`part: 'all'`).
- **Đổi mật khẩu** và **Đổi niên khoá** mở POPUP tại chỗ (`main-layout.ts`
  `onUserAction`), không chuyển trang:
  - `layouts/main-layout/account-password-modal/` — 3 ô (hiện tại · mới · nhập
    lại), luật ở `shared/utils/password.ts` `checkPasswordChange` (≥ 6 ký tự,
    có chữ và số, khác mật khẩu cũ, nhập lại khớp). Lỗi hiện sau lần gửi đầu.
  - `layouts/main-layout/school-year-modal/` — 5 năm học gần nhất
    (`shared/utils/school-year.ts`), lưu ở `core/services/school-year.store.ts`;
    ô "Niên khoá" trên menu đọc từ store nên đổi theo.
- Chưa có API: hai popup báo thành công (bản mẫu) rồi đóng.

## Có gì mới — phiên bản app (2026-10-06)

- Menu tài khoản có dòng "Có gì mới · v<phiên bản>" (popup: trên Đăng xuất;
  khay mobile: cuối khay) → popup `layouts/main-layout/changelog-modal/`.
- Dữ liệu: `core/data/changelog.json` (nạp lười qua `loadReleases()`), phiên
  bản: `shared/models/app-version.ts` `APP_VERSION`. Luật cập nhật: luật 8 trong
  `onluyenv4/CLAUDE.md`.

## Header theo từng màn (2026-10-07)

Thanh trên dựng trên `ol-app-header` (kit). Mỗi màn chọn kiểu ở route:

| `data.header.variant` | dùng khi                     | khung                     | ruột                                                                              |
| --------------------- | ---------------------------- | ------------------------- | --------------------------------------------------------------------------------- |
| `full` (mặc định)     | màn thường                   | chung                     | tiêu đề · ô ID · khe `appHeaderActions` · chip chuỗi ngày (chỉ học sinh) · chuông |
| `custom`              | màn có thanh riêng (làm bài) | giữ, dính đỉnh cả desktop | `<ng-template appHeaderContent>` của màn                                          |
| `none`                | màn toàn trang tự lo         | không vẽ                  | —                                                                                 |

Thêm: `search: true` bật ô ID — CHỈ route trang chủ khai (mặc định tắt, 2026-10-07); `sticky`; `back` (`'/đường-dẫn'` hoặc `'history'`) + `backLabel`.

```ts
{ path: 'tests/:testId/attempt', …, data: { header: { variant: 'custom' } } }
{ path: 'tests/:testId/result', …, data: { header: { back: '/onluyenv4/self-study/tests', backLabel: 'Danh sách đề' } } }
```

```html
<!-- nút riêng của màn lên cụm phải header -->
<ng-template appHeaderActions><ol-button …>Xuất file</ol-button></ng-template>
<!-- ruột header khi route khai custom -->
<ng-template appHeaderContent><app-player-header … /></ng-template>
```

```ts
// nút ← có đích phụ thuộc trạng thái (giữ bộ lọc) — tự gỡ khi rời màn
inject(HeaderSlotStore).setBack(
  { label: 'Danh sách học sinh', onBack: () => this.goBack() },
  inject(DestroyRef),
);
```

Ưu tiên nút ←: màn (`setBack`) > route `back` > không có. Route con ghi đè route cha.

### Breadcrumb (2026-10-07)

Header tự dựng đường dẫn: Trang chủ › mục menu khớp URL (cha › con) ›
`data.title` của route (nếu khác) › mục màn khai lúc chạy. Trang chủ không có
breadcrumb (giữ dòng vai); ≥ 2 mục thì tiêu đề là mục cuối.

```ts
// màn nối mục cuối (nhãn đổi theo dữ liệu), tự gỡ khi rời màn
inject(HeaderSlotStore).setCrumb(() => this.student()?.name ?? '', inject(DestroyRef));
```

## Hoạ tiết nền trang chủ — đang THỬ (2026-10-07)

Trang chủ có bộ chọn tạm (`layouts/main-layout/pattern-picker/`, góc dưới
trái): hoạ tiết cũ (icon môn học, `main-layout.css`) hoặc 1 trong 20 kiểu
`ol-pattern` của kit (Figma "Pattern" #1240:55097), chỉnh độ đậm. Lựa chọn lưu
`localStorage` (`HomePatternStore`). **Chốt kiểu xong:** ghi vào
`HOME_PATTERN_DEFAULT` (`shared/models/home-pattern.types.ts`), gỡ
`pattern-picker` khỏi `main-layout.html`.

- `data.header.streak: false` ẩn chip chuỗi ngày ở màn đó dù vai là học sinh
  (khu Kiểm tra, đánh giá dùng chỗ đó cho nút "Trợ lý AI", 2026-10-14).
