# Tính năng: Trang danh sách đề kiểm tra — bản mobile

> Doc kèm theo `tests-listing-feature.md` (mô tả chung màn danh sách).
> Bản mobile = cùng route, cùng component, bố cục đổi theo bề ngang khối.
> Số liệu trong doc này **đo thật trên trình duyệt** 2026-11-25 (dev server
> debian, Playwright chromium, viewport 390×844 và 360×844): 0px tràn ngang,
> 0 lỗi console, 0 pageerror.

## 1. Định nghĩa "mobile"

- Cửa sổ **360–390px** (iPhone SE / Android nhỏ / iPhone 12–14).
- Bề ngang khối nội dung ~328–358px (cửa sổ trừ lề khung) → rơi vào các
  ngưỡng <440px và <640px của §8 trong doc chung.
- Khung chính ở mobile: thanh trên (tiêu đề trang + streak + chuông) và
  thanh điều hướng đáy (Trang chủ / Trực tuyến / Bài tập / Ôn tập hè /
  Menu) — thuộc main-layout, không thuộc trang này; trang này nằm giữa
  hai thanh đó.

## 2. Bố cục dọc (từ trên xuống)

```
Thanh trên khung: "Kiểm tra" · streak 1 · chuông (badge 3)
Hero xếp dọc (§3)
Ô chọn môn — sticky top 64px (§4)
Thanh lọc — sticky top 116px (§5)
  Hàng 1: ô tìm + Lưới/Bảng
  Hàng 2: Tỉnh thành · Nhóm đề · Trạng thái (cuộn ngang)
Lưới thẻ 2 cột (§6) — 20 thẻ/trang
Phân trang mũi tên (§7)
Thanh điều hướng đáy khung
```

## 3. Hero trên mobile

- Xếp dọc: tiêu đề + dòng phụ ở trên, thẻ "Đề đang làm" (hoặc mascot)
  xuống dưới, rộng hết.
- Đo thật: cao **382px** (390px, có thẻ Đề đang làm); thẻ Đề đang làm rộng
  **318px** (390) / **288px** (360) = hết bề ngang vùng nội dung hero.
- Thẻ Đề đang làm đầy đủ như bản desktop: nhãn ĐỀ ĐANG LÀM, "Toán · còn
  42 phút", tên đề 2 dòng (ở 360px tên dài có thể cắt "…" — chấp nhận được,
  tên đầy đủ vẫn đọc được khi mở đề), tiến độ **"13/24 câu"**, nút "Làm
  tiếp" rộng hết.
  - Số 24 = tổng số câu của đề mẫu hiện tại: 22 trắc nghiệm + 2 Đúng/Sai.
    Ảnh production user gửi hiện "13/22" — dữ liệu cũ trước khi thêm 2 câu
    Đúng/Sai.
- Không có đề đang làm: mascot w-56, căn giữa.
- Hoạ tiết SVG vẫn phủ nền hero; chữ không bị hoạ tiết che.

## 4. Ô chọn môn

- `ol-select` một dòng, rộng hết, nhãn chỉ là tên môn ("Toán").
- Dính: `sticky top-16` = **64px** dưới mép trên viewport (dưới thanh trên
  khung mobile), `z-20`, nền `bg-neutral-secondary` để nội dung cuộn qua
  không lộ dưới ô chọn.
- Đo thật khi cuộn: mép trên ô chọn dừng ở 64px.
- Chọn môn khác → điều hướng sang `/tests/:subjectId`, danh sách về trang 1.
- Cột môn dạng danh sách (desktop) không hiện trên mobile.

## 5. Thanh lọc trên mobile

- Dính: `sticky top-[116px]` = **116px** (64px thanh trên + ~52px ô chọn
  môn), `z-20`, nền `bg-neutral-secondary` phủ kín mép trên.
- Đo thật khi cuộn tới 900px: ô chọn môn dừng ở 64px, thanh lọc dừng ở
  116px.
- Hàng 1: ô tìm (`flex-1`) + đổi kiểu xem Lưới/Bảng.
  - Ô tìm: placeholder "Tìm kiếm bài kiểm tra" — ở 390px chỉ hiện được
    "Tìm kiếm bài kiểm t…", ở 360px "Tìm kiếm bài ki…" vì nút Lưới/Bảng
    chiếm 158px. Hành vi như desktop: Enter mới lọc, xoá trắng bỏ lọc ngay.
  - **Lưới/Bảng HIỆN trên mobile** (xem §8.1 — lệch so với thiết kế).
- Hàng 2: 3 nút lọc trong một hàng **cuộn ngang** (`overflow-x-auto`):
  "Tỉnh thành", "Nhóm đề", "Trạng thái". Ở 390px nút "Trạng thái" bị cắt
  ở mép phải — cuộn ngang hàng lọc để thấy và bấm. Đây là hành vi có chủ
  đích, không phải lỗi.
- Nút "Xóa bộ lọc" hiện khi có lọc đang dùng, như desktop.

## 6. Lưới thẻ trên mobile

- **2 cột** (màn bé, quyết 2026-11-25): 390px và 360px đều 2 cột, 20 thẻ/trang.
- Thẻ nửa chiều rộng (đo thật: 173px @390, 158px @360); pill thời lượng, tiêu đề tối đa 3 dòng, nút hành động rộng
  hết — giống hệt desktop, chỉ khác số cột.
- Kiểu xem "Bảng" **không có** trên mobile: bảng ẩn dưới 640px bề ngang
  khối (đo thật: `app-test-table` không hiển thị ở 390/360).
- Trạng thái rỗng: như desktop ("Không tìm thấy đề phù hợp" + Xoá bộ lọc /
  "Chưa có đề kiểm tra").

## 7. Phân trang trên mobile

- Chỉ còn **mũi tên trước/sau** (`ol-pagination type="arrows"`); phân trang
  đầy đủ số trang ẩn.
- "Số lượng xem" (20/50) và dòng "1–20 trong 412" vẫn hiện; dòng tổng căn
  giữa ở màn hẹp.
- Đo thật: phân trang mũi tên hiển thị, phân trang đầy đủ ẩn.

## 8. Lệch so với thiết kế — cần quyết

### 8.1. Nút Lưới/Bảng HIỆN trên mobile (thiết kế: ẩn dưới 640px)

- Thiết kế (`tests-listing-feature.md` §5.1, `self-study-tests.md` §5):
  segmented Lưới/Bảng ẩn dưới 640px bề ngang khối, màn hẹp luôn là lưới.
- Thực tế đo 2026-11-25: ở 390px và 360px, segmented **hiện** (rộng
  158px, `display: block`), bấm được.
- Nguyên nhân (đã xác minh trong code): `OlSegmented` có
  `host: { '[class]': 'hostClasses()' }` — host binding `[class]` của
  Angular **ghi đè toàn bộ** thuộc tính `class` mà template cha truyền
  vào, nên `class="hidden shrink-0 @[640px]:block"` trong
  `test-filters.html` bị huỷ lặng lẽ. `hostClasses()` chỉ trả
  `'inline-block max-w-full'` (hoặc `'block w-full'` khi `fullWidth`).
- Hậu quả: bấm "Bảng" ở mobile **không đổi gì** — bảng ẩn dưới 640px,
  lưới vẫn hiện (lưới chỉ ẩn từ 640px). Nút "Bảng" là nút chết trên mobile.
- Hướng sửa (dev chọn, chưa quyết):
  a. Sửa `OlSegmented` cho nhận class ngoài (gộp `hostClasses()` với class
  cha truyền vào) — sửa thư viện, ảnh hưởng mọi chỗ dùng segmented.
  b. Bọc `<ol-segmented>` trong một `<div class="hidden @[640px]:block">`
  ở `test-filters.html` — chỉ sửa module, không động thư viện.
  c. Giữ nguyên như hiện tại (chấp nhận nút Bảng chết trên mobile).
- **Chưa quyết — chờ user.**

### 8.2. Ô tìm bị thu hẹp vì segmented chiếm chỗ

- Hệ quả của 8.1: ở 390px ô tìm chỉ còn ~190px, placeholder bị cắt.
  Sửa 8.1 theo hướng (a)/(b) thì ô tìm lấy lại hết bề ngang.

### 8.3. Ngoài phạm vi trang này

- Ở 360px, nút "Báo lỗi"/"Đánh dấu" trong **màn làm bài** gãy xuống dòng 2
  (hành vi responsive sẵn có của `question-view`) — thuộc màn làm bài,
  không sửa trong doc này.

## 9. Modal hướng dẫn trên mobile

- Dialog rộng **358px** ở viewport 390px (đo QE7 2026-11-23), cao ~555px,
  lề 20px cả 3 vùng, mascot 160px (size base 672px của `ol-modal`).
- Nội dung + nút Thoát/Bắt đầu như desktop; cuộn trong dialog nếu nội dung
  dài hơn màn hình.

## 10. Số liệu đã đo (2026-11-25, Playwright chromium, dev server debian)

| Chỉ số                      | 390×844        | 360×844        |
| --------------------------- | -------------- | -------------- |
| Tràn ngang                  | 0px            | 0px            |
| Lỗi console / pageerror     | 0 / 0          | 0 / 0          |
| Số cột lưới                 | 1              | 1              |
| Số thẻ/trang                | 20             | 20             |
| Ô chọn môn hiển thị         | có             | có             |
| Lưới/Bảng hiển thị          | có (lệch §8.1) | có (lệch §8.1) |
| Bảng hiển thị               | không          | không          |
| Phân trang mũi tên / đầy đủ | có / không     | có / không     |
| Hero cao                    | 382px          | 382px          |
| Thẻ Đề đang làm rộng        | 318px          | 288px          |
| Ô chọn môn dính ở           | 64px           | 64px           |
| Thanh lọc dính ở            | 116px          | 116px          |

Ảnh chụp: `mobile-listing-390-top.png`, `mobile-listing-390-scrolled.png`,
`mobile-listing-360-top.png` (trong `~/workspace/`).

## 11. Tiêu chí nghiệm thu bản mobile

- [ ] 390px và 360px: tràn ngang 0px, 0 lỗi console, 0 pageerror.
- [ ] Hero xếp dọc; thẻ Đề đang làm rộng hết (318px @390, 288px @360);
      không có đề dở thì mascot căn giữa.
- [ ] Ô chọn môn dính ở 64px, thanh lọc dính ở 116px khi cuộn; nền phủ
      kín, nội dung không lộ dưới hai thanh dính.
- [ ] Lưới 2 cột, 20 thẻ/trang; thẻ cùng chiều rộng, nút thẳng hàng.
- [ ] Bảng không hiện; phân trang chỉ còn mũi tên; "Số lượng xem" + dòng
      "1–20 trong 412" vẫn hiện.
- [ ] Hàng lọc cuộn ngang được; nút "Trạng thái" tới được bằng cách cuộn.
- [ ] Ô tìm: Enter lọc, xoá trắng bỏ lọc ngay.
- [ ] Modal hướng dẫn mở được từ thẻ "Chưa làm", dialog 358px @390.
- [ ] Quyết 8.1 rồi kiểm lại: nếu ẩn segmented thì ô tìm rộng hết và
      không còn nút Bảng trên mobile; nếu giữ thì ghi rõ vào doc chung.

## 12. Tham chiếu

- Doc chung: `tests-listing-feature.md` (§5 thanh lọc, §6 lưới, §7 bảng,
  §8 responsive + sticky).
- Code: `features/self-study/pages/tests/` (`tests.html`, `test-filters/`,
  `test-hero/`, `subject-list/`, `test-card/`, `test-table/`).
- Thư viện: `projects/olkit/forms-segmented/src/segmented.component.ts`
  (`host: { '[class]': 'hostClasses()' }` — §8.1).
- Tài liệu kỹ thuật: `self-study-tests.md`.
