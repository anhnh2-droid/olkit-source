# Trang Hồ sơ cá nhân

Figma node 840-10173 (file Onluyen-v4_học-sinh, khung "Hồ sơ"). Bản render
để đối chiếu: `/tmp/figma-png/` trên debian (đã kéo về VM tại
`~/workspace/figma-profile-png/figma-png/`).

> **Xây mới hoàn toàn, không phải sửa màn có sẵn.** Trước đây route
> `/onluyenv4/profile` chỉ trỏ `PlaceholderPage` ("Màn hình này đang được
> xây dựng"). Không có API thật — toàn bộ dữ liệu là mẫu theo Figma.

## Route

| URL                  | Màn                               |
| -------------------- | --------------------------------- |
| `/onluyenv4/profile` | Màn chính "Hồ sơ" (`ProfilePage`) |

Route cấp một khai ở `onluyenv4.routes.ts` (`loadChildren` →
`features/profile/profile.routes.ts`); route con khai trong
`profile.routes.ts`. Vào được mọi vai (`roleGuard(ALL_ROLES)`).
Màn "Hồ sơ chi tiết" là pop-up mở trên trang Hồ sơ (bấm avatar), không
còn route riêng `/profile/detail` (xóa 2026-11-30).

## Màn chính — Hồ sơ

- **Hiện lại dòng breadcrumb** "Trang chủ › Hồ sơ" trên header (gỡ cờ
  `header.hideBreadcrumbs` ở route — user chốt 2026-11-30) nhưng **không
  hiện khối tiêu đề shell** (route khai `header.hideTitle` — user chốt
  2026-11-30 "Bỏ luôn tiêu đề Hồ sơ"). `data.title` vẫn giữ (còn dùng
  làm mục đường dẫn). Trang bắt đầu thẳng bằng banner. Lưu ý: thư viện
  `ol-breadcrumb` có class `hidden sm:block` nên dưới 640px (390) dòng
  đường dẫn ẩn theo chuẩn chung của mọi trang, không riêng trang Hồ sơ.
- **Banner** (nền file SVG user gửi `Background_pro5.svg`, đã cắt về khung
  thẻ `profile-banner-bg.svg`: gradient xanh nhạt `#DDEAFC → #C3DAF9 →
#B6D0F6`, vòng tròn trắng mờ góc phải trên, 2 dải sóng xanh ở đáy; ảnh
  phủ kín banner bằng `<img>` stretch, bo tròn + `overflow: hidden`,
  shadow xanh của file vẽ bằng CSS): avatar tròn trắng chữ "N" + huy hiệu
  bút chì đỏ `#ec003f` góc dưới phải (bấm avatar/huy hiệu → mở pop-up Hồ
  sơ chi tiết), tên "Nguyễn Minh Anh" màu navy `#2b4182` (nền nhạt nên
  chữ trắng không đọc được), pill trắng "Lớp 12", nút vàng "Đổi lớp học"
  bên phải (`ol-button color="yellow"`).
- **Hàng "Thanh toán học phí"** (icon ví + mũi tên →): trong app chưa có
  màn thanh toán học phí nào nên bấm vào chỉ hiện toast
  "Tính năng đang được xây dựng" (`NotifyService.info`). Chưa bịa route
  mới — chờ user quyết đích đến.
- **Section "Gói học tập"** (icon giỏ hàng navy `cart.svg` trước tiêu đề):
  dãy thẻ gói cuộn ngang, mép trái thẻ đầu và mép phải thẻ cuối (khi cuộn
  hết sang phải) thẳng lề với banner / các hàng trên (track `px-4 py-5` +
  margin âm `-mx-4` để vẫn chừa chỗ cho hover phóng to 10% không bị cắt);
  mũi tên ‹ › là nút tròn trắng có shadow, chồng lên mép trong của dãy thẻ
  (căn giữa dọc theo ảnh cú trên thẻ để không che tên gói). **Nút chỉ hiện
  khi còn gói để cuộn tới ở hướng đó** (user chốt 2026-11-30): ở đầu dãy
  chỉ hiện ›, ở cuối dãy chỉ hiện ‹, dãy vừa khung (4 thẻ @1440) thì ẩn
  cả 2 — đo lại khi cuộn track, khi resize và sau render (ngưỡng 2px). Mỗi thẻ: ảnh cú
  xanh `guide-mascot.svg` (dùng lại file của modal hướng dẫn), tên gói,
  "Trạng thái: [Đăng ký]" (pill xanh lá `#ecfdf5`), "Ngày đăng kí: …",
  "Ngày hết hạn: …". Bấm thẻ → modal "Thông tin chi tiết gói". Di chuột
  vào thẻ → phóng to 10% + shadow (xem `profile-page.css`).
- **Hàng "Đổi mật khẩu"** (icon khoá + "***" bên phải): mở modal đổi mật khẩu.

## Pop-up "Hồ sơ chi tiết"

`ol-modal size="base"`, tiêu đề "Hồ sơ chi tiết" + nút X. Form 2 cột từ
`sm` (640px), 1 cột ở màn hẹp. Trái: "Tên hiển thị" (icon người), "Số điện
thoại" (icon điện thoại), "Ngày sinh" (icon lịch) — dùng `ol-input` với slot
`[leftIcon]`. Phải: avatar tròn xám "N" (hoặc ảnh đã upload), nút outline
"Thay đổi ảnh đại diện", ghi chú "Ảnh tối đa 1MB". Footer: nút "Hủy" +
"Lưu thay đổi".

- **Nút "Lưu thay đổi" disabled khi chưa sửa gì** (so form với dữ liệu đã
  lưu trong `ProfileStore`).
- **Đóng khi chưa lưu = hủy thay đổi** (X / bấm nền / ESC / "Hủy" — mở lại
  thì form nạp lại từ store). **Lưu xong thì đóng pop-up** (theo mẫu modal
  đổi mật khẩu) + toast "Đã lưu thay đổi (bản mẫu — chưa nối API).".
- **Upload ảnh**: input file thật, chỉ nhận ảnh ≤ 1MB (quá cỡ → toast lỗi
  "Ảnh tối đa 1MB."), xem trước ngay bằng data URL. Lưu chỉ đổi state
  local trong store — tải lại trang thì mất.

## Pop-up "Đổi lớp học"

`ol-modal size="sm"`, header avatar "N" + tên + nút X. Lưới 3 cột: Lớp 1–12
rồi Mầm non 1–5 tuổi; lớp hiện tại (Lớp 12) chọn sẵn (nền xanh nhạt
`#eef4ff`, chữ brand). Nút "Đổi lớp học" disabled cho tới khi chọn lớp KHÁC
lớp hiện tại; xác nhận → đổi pill lớp trên banner + toast "Đã đổi lớp học."

## Modal "Thông tin chi tiết gói"

`ol-modal size="base"`, tiêu đề + nút X, bảng 2 cột (cột nhãn nền `#f9fafb`):
Tên gói / Mô tả / Dạng gói; nút "Đóng". Mô tả của "Free School" lấy nguyên
văn từ Figma ("Dùng thử 60 ngày đầy đủ tính năng:" + 4 gạch đầu dòng);
mô tả 3 gói còn lại là **dữ liệu mẫu** viết theo tên gói (xem
`core/data/profile.json`). "Dạng gói" Figma để trống → hiển thị "—".

## Modal "Đổi mật khẩu" (restyle)

Tái dùng component sẵn có `layouts/main-layout/account-password-modal/`
(cùng modal menu tài khoản mở) nhưng restyle theo ảnh Figma: icon khoá trên
cùng, placeholder "Nhập mật khẩu hiện tại/mới", hint "Mật khẩu mới phải lớn
hơn 6 ký tự", nút mắt hiện/ẩn riêng từng ô (slot `[rightIcon]` của
`ol-input`, theo mẫu trang đăng nhập), nút "Hủy" + "Lưu thay đổi" (tắt khi
cả ba ô còn trống). **Giữ nguyên luật kiểm** (`shared/utils/password.ts`:
≥ 6 ký tự, có chữ + số, khác mật khẩu cũ, nhập lại khớp) và hành vi mẫu
(chưa nối API, báo "Đã đổi mật khẩu (bản mẫu — chưa nối API).").

## Dữ liệu mẫu

`core/data/profile.json` đọc qua `core/data/profile-data.ts` (`PROFILE_USER`,
`STUDY_PACKAGES`); kiểu + hằng (`CLASS_OPTIONS`, `PACKAGE_STATUS_LABEL`,
`MAX_AVATAR_BYTES`) ở `shared/models/profile.types.ts`; `profileInitials` ở
`shared/utils/profile-format.ts` (tách 2026-12-07 cho đúng luật xếp file) +
`core/services/profile.store.ts` (signal `user`, giữ
trong bộ nhớ — tải lại trang thì về lại mẫu Figma).

- Học sinh mẫu Figma: **Nguyễn Minh Anh**, Lớp 12, 0912 345 678, 15/03/2008.
  Tên này **KHÁC** demo user hiện có của app (`DEMO_USERS` học sinh là
  "Nguyễn Nhật Linh") — chưa nối `AuthService`, chờ API thật.
- 4 gói: Free School (24/08/2026–24/08/2027), IELTS - School
  (10/06/2026–10/06/2027), Gói truy cập tính năng Lớp học trực tuyến
  (28/09/2026–28/09/2027), Trường học - Đầy đủ tính năng
  (29/12/2025–30/12/2026); tất cả trạng thái "Đăng ký".

## Khoảng trống thư viện (đã ghi theo quy ước `olkit_library_first`)

- **`ol-carousel` không dùng được cho dãy thẻ gói**: nó trình chiếu 1 slide
  mỗi lần (kèm chấm chỉ báo), còn Figma hiện 4 thẻ cùng lúc và cuộn ngang.
  Dãy thẻ gói tự làm bằng hàng `overflow-x-auto` + 2 nút mũi tên cuộn theo
  bề rộng một thẻ (`ProfilePage.scrollPackages`). Nếu thư viện bổ sung chế
  độ "hiện nhiều thẻ" thì đổi sang dùng `ol-carousel`.
- `ol-modal` size `sm` (448px) dùng cho pop-up "Đổi lớp học" (Figma 480px)
  và size `base` (672px) cho modal chi tiết gói và pop-up Hồ sơ chi tiết
  (Figma ~760px) — lệch nhỏ, chấp nhận theo size DS.

## Kiểm thử

Spec colocated từng component: màn chính (render + bấm avatar mở pop-up
chi tiết + bấm hàng học phí + mở modal gói/lớp), pop-up chi tiết (form nạp
mẫu, Lưu disabled/dirty, tên trống không lưu, đóng thì hủy thay đổi, Hủy
không lưu), pop-up đổi lớp (17 lựa chọn, nút xác nhận, đổi pill),
modal chi tiết gói (đúng gói, đóng), modal mật khẩu (luật cũ + giao diện
mới: placeholder, hint, nút mắt riêng từng ô, Lưu tắt khi trống).
Khung header: route khai `header.hideBreadcrumbs` thì breadcrumb chỉ còn
1 mục là `data.title` (dòng breadcrumb ẩn); headerbar với 1 mục thì tiêu
đề vẫn là mục đó, không vẽ `ol-breadcrumb`. Route Hồ sơ KHÔNG khai cờ
này nữa (breadcrumb "Trang chủ › Hồ sơ" hiện lại từ 2026-11-30) mà chỉ
khai `header.hideTitle` nên khối tiêu đề (dòng vai + tiêu đề) ẩn hẳn —
`headerbar` truyền rỗng `title`/`subtitle` xuống `ol-app-header` (kit chỉ
vẽ `h1`/dòng vai khi khác rỗng). Nút mũi tên carousel: hàm thuần
`packageArrowState` (đầu/cuối/vừa khung + ngưỡng 2px) + test component
giả lập kích thước track (jsdom không đo `scrollWidth` thật).

## Ghi chú 2026-12-08 — token và bo góc

Guard `check:tokens:docs` / `check:radius:docs` bắt trang này: màu viết cứng
(`#e5e7eb`, `#f3f4f6`, `#eef4ff`, `#93b4f5`, `#ec003f`, `#ecfdf5`, `#15803d`,
`#22c55e`, `#2b4182`, `bg-white`, `brand-300/700`) đổi sang token ngữ nghĩa
(`border-default`, `bg-neutral-tertiary`, `bg-brand-softer`,
`border-brand-light`, `bg-danger`, `bg-success-soft`, `text-success`,
`bg-success`, `text-fg-brand`, `bg-neutral-primary`); bo 24px
(`rounded-xl`/`rounded-2xl`) đổi về `rounded-lg` (16px) vì thiết kế không có
bo 24px. `profile-page.css` dùng `var(--bg-primary)` · `var(--text-brand)` ·
`var(--bg-tertiary)`. Màu sáng gần như giữ nguyên; chế độ tối nay đổi theo token.
