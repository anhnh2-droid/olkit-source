# Trang chủ học sinh — `/onluyenv4`

## 1. Route

| URL                        | component                                                                                | vai (`canMatch`)                                           | trong khung? |
| -------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ------------ |
| `/onluyenv4/home-students` | `HomeStudent` (`app-home-student`)                                                       | student                                                    | có           |
| `/onluyenv4`               | `Home` (`features/home/pages/home/home.ts`) — chuyển sang `home-<vai>s` của vai hiện tại | cả 3 vai (GV có mục "Trang chủ"; HS/PH không có mục riêng) | có           |

Route nằm ở `features/home/home.routes.ts` (`HOME_ROUTES`). Trang chủ giáo viên /
phụ huynh (`home-teachers` · `home-parents`) hiện là trang chờ; khi dựng thì thêm
`features/home/pages/home/home-teacher/` và đổi route đó sang `loadComponent`.

Nguồn thiết kế: Figma `OckDRYqRuFcR2w0itFWLS6` node `286:29087` (dựng lại
2026-09-24). Hero `286:27155`, thẻ khám phá gốc `118:615`, lưới `161:1965`,
bài kiểm tra `161:1972` + thẻ `243:3633`.

## 2. Thư mục và file

```
features/home/
├── home.routes.ts                          HOME_ROUTES: '' → home-<vai>s theo vai
└── pages/
    ├── home/home.ts|html|spec.ts           màn cha, chỉ <router-outlet>
    └── home-student/
        ├── home-student.ts|html|spec.ts    chỉ LẮP RÁP + chuyển dữ liệu
        │                    mỗi mảnh: .ts · .html · .spec.ts (+ .css khi cần ::before/@keyframes)
        ├── home-hero/       + .css         lời chào + 3 số liệu + mascot
        ├── explore-grid/                   lưới 6 thẻ, EXPLORE_DEFAULT_ITEMS
        ├── explore-card/    + .css         một thẻ, nút ghim + CTA
        └── trending-tests/  + .css         dải cuộn ngang + lọc môn
shared/models/home.types.ts                 Assignment · AssignmentStatus · TrendingTestItem
shared/models/explore-tones.ts              6 gradient + bóng (hex ghim, có lý do)
core/data/home.json · home-data.ts          đọc home.json, đổi giờ lệch → epoch
src/assets/images/onluyenv4/
├── home-hero-bg.svg (nền hiện tại, từ 2026-11-04) · hero-bg.png · hero-bg@2x.png (cũ, giữ lại) · hero-book.png · mascot-owl.svg
└── explore-{assignment,learn,practice,test,olplus,lab}.png
└── trending/trending-{blocks,rocket,graduation,alarm-clock,trophy,backpack,calculator,book-open,lightbulb}.webp (9 ảnh bìa mẫu dải thịnh hành, 810×426 WebP, 12–23 KB mỗi file — bộ brief-style đất sét pastel nền trắng ngà #F8F5EF, user duyệt 2026-11-25; bỏ ảnh kính hiển vi theo yêu cầu user; 10 ảnh beige gen2 đã xóa)
```

## 3. Dữ liệu mẫu — `core/data/home.json`

| khoá              | nội dung                                          | ghi chú                                                                                                                                                                                                                                                                                                                                          |
| ----------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `assignments[]`   | 8 bài tập, **đủ 8 trạng thái** `AssignmentStatus` | `timeStartInHours` / `timeEndInHours` là giờ lệch so với bây giờ — bài "Quá hạn" luôn có hạn trong quá khứ                                                                                                                                                                                                                                       |
| `trendingTests[]` | 6 bài, 5 môn                                      | `duration` tính GIÂY, trang đổi sang phút; `thumbnail` rỗng → component tự gán 1 trong 9 ảnh bìa mẫu (`trending-*.webp`), xáo trộn, mỗi lần tải 6 thẻ hiện 6 ảnh khác nhau từng đôi một, không 2 ảnh kề nhau trùng — kể cả sau lọc môn; nền gradient vẫn nằm dưới ảnh. Trang chủ vẫn 6 thẻ (KHÔNG mở rộng lên 10 đề — quyết định riêng của user) |

Tên hiển thị lấy từ `AuthService.displayName()`.

## 4. Bố cục

| khối                             | component                  | dữ liệu                                                                              |
| -------------------------------- | -------------------------- | ------------------------------------------------------------------------------------ |
| Hero: lời chào + 3 số liệu       | `app-home-hero`            | bài tập chưa xong (lọc bỏ `Done` và `NotOpen`); lịch học, lịch thi đang truyền **0** |
| Gợi ý khám phá — 6 thẻ           | `app-explore-grid`         | hằng `EXPLORE_DEFAULT_ITEMS` (mã, không phải dữ liệu mẫu)                            |
| Bài kiểm tra thịnh hành          | `app-trending-tests`       | `trendingForView()` — đổi giây → phút ở trang                                        |
| Chuỗi ngày học                   | **ở header** từ 2026-09-25 | `layouts.md`                                                                         |
| Ô truy cập theo ID, hoạ tiết nền | **ở khung**                | `layouts.md`                                                                         |

Đích điều hướng:

- hero: bài tập → `classes`, lịch học → `live-classes`, lịch thi → `self-study/tests`
- thẻ khám phá: `classes`, `self-study` (×2), `self-study/tests`, `plus`, `materials`
- bài kiểm tra: `self-study/tests` (điều hướng ở TRANG qua `openTest`, component chỉ phát `selectTest`)

## 5. Quyết định đã chốt

- **Trang chỉ lắp ráp.** Bố cục chi tiết nằm trong từng component khối.
- Dữ liệu đồng bộ từ JSON — không còn cờ tải từng khối (gỡ 2026-10-01).
- Ba khối bản cũ (Bài tập + Nhiệm vụ, Bài giảng đang học, Môn học) đã gỡ
  2026-09-24 theo Figma. Dữ liệu của chúng xoá cùng tầng API 2026-10-01.
- Sáu thẻ khám phá là hằng trong `explore-grid`: bản đồ tính năng cố định.
- Màu thẻ khám phá đi qua `[style.background]` từ `explore-tones.ts` — class
  ghép lúc chạy không sinh CSS.
- Ảnh minh hoạ thẻ khám phá là PNG **có nền nướng sẵn**; lệch ở thẻ rộng ≠ 326px
  chữa bằng mặt nạ mờ mép trong `explore-card.css`.
- Thẻ khám phá là `<article>` trơ với hai đích bấm tách bạch (nút ghim, CTA).
- Icon ghim: `mynaui:star` / `mynaui:star-solid` (`star-fill`, `star-bold` **không có**).
- Dải bài kiểm tra **cuộn ngang ở mọi bề ngang** — thứ tự là thứ hạng.
- Nền hero là PNG 81 KB (bản SVG 342 KB mà 54% là raster nhúng); mascot SVG.
- Màu brand `#5168ac` thay `#155dfc` — `structure.md` mục 12.

Ngưỡng responsive — **đã đo, đừng chép từ Figma**:

- Chia cột hero ở `lg`, không `sm` (ở 768px cột nội dung chỉ ~434px).
- Lưới khám phá dùng `@container`: 1 → 2 → 3 cột; ở 768px tự rơi về 1 cột.
  Thẻ cao 204px ở mọi mốc.
- Mascot ẩn ở dải 640–1023px.

Đo trên Chrome (2026-09-24, 320–2560px): tràn ngang 0px mọi mốc; 0 lỗi console.

## 6. Còn nợ

- Hero "lịch học trực tuyến" và "lịch thi trực tuyến" luôn **0** — chờ màn `schedule`.
- **Nút ghim thẻ khám phá chưa có tác dụng**: trang không truyền `pinnedIds` và
  không nghe `(pinToggle)`.
- Bài kiểm tra thịnh hành đi tới danh sách `/onluyenv4/self-study/tests` — id
  đề thịnh hành chưa khớp danh sách đề nên chưa mở thẳng màn làm bài.
- `home-hero` còn input `loadingStats` + khung xương — trang không truyền nữa.
- **Chưa đạt 100% olkit**:

| chỗ                                        | đang tự dựng                            | nên dùng                       |
| ------------------------------------------ | --------------------------------------- | ------------------------------ |
| `trending-tests` — nút lọc môn + danh sách | `<button>` + `@if` tự vẽ                | `ol-dropdown`                  |
| `trending-tests` — thẻ bài kiểm tra        | `<button>` bọc cả thẻ, `<span>` giả nút | `ol-card` + `ol-button`        |
| `explore-card` — thẻ + nút ghim            | `<article>` + `<button>` tự vẽ          | `ol-card` + `ol-button` (icon) |
| `home-hero` — ô số liệu                    | `<div>` tự vẽ                           | `ol-card` / `ol-icon-shape`    |

## 7. Test

| file                                    | gác gì                                                                                             |
| --------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `home-student.spec.ts`                  | đủ 8 trạng thái, giờ lệch → hạn thật, lọc bài tập, giây → phút, đích danh sách đề, chỉ còn ba khối |
| `home-hero/home-hero.spec.ts`           | 3 số liệu, bố cục theo container                                                                   |
| `explore-grid/explore-grid.spec.ts`     | 6 thẻ, ghim lên đầu, sắp trên bản sao                                                              |
| `explore-card/explore-card.spec.ts`     | màu theo tone, nút ghim, nhãn trợ năng                                                             |
| `trending-tests/trending-tests.spec.ts` | lọc môn, phát `selectTest`, gán ảnh bìa mẫu không kề trùng                                         |
| `e2e/all-pages-health.spec.ts`          | trang mở được, không lỗi                                                                           |

## 8. Luật khi sửa trang này

- Trang chủ chỉ lắp ráp; bố cục của khối nào sửa trong component của khối đó.
- Dữ liệu mẫu trang chủ chỉ ở `core/data/home.json`, đọc qua `core/data/home-data.ts`; mốc thời gian ghi giờ lệch, không ghim ngày.
- `home.json` phải giữ đủ 8 trạng thái bài tập.
- Đổi đơn vị/định dạng dữ liệu (như giây → phút) ở trang, không trong component con.
- Component khối chỉ phát sự kiện; điều hướng do trang quyết định.
- Màu thẻ khám phá đổi trong `shared/models/explore-tones.ts` và đi qua `[style.*]`.
- Ngưỡng responsive của khối trong trang chủ dùng `@container` hoặc `lg:`.
- Đường dẫn trong hero và `EXPLORE_DEFAULT_ITEMS` phải có trong `onluyenv4.routes.ts`.
- Không thêm lại chuỗi ngày học vào trang chủ — nó thuộc header.
