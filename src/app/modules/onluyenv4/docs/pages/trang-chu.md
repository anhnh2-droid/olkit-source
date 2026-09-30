# Trang chủ học sinh — `/onluyenv4`

## 1. Route

| URL            | component                                 | quyền có mục menu                                 | trong khung? |
| -------------- | ----------------------------------------- | ---------------------------------------------------- | ------------ |
| `/onluyenv4` | `HomePageComponent` (`app-home-page`) | GV (mục "Trang chủ"); HS/PH không có mục riêng | có          |

Nguồn thiết kế: Figma `OckDRYqRuFcR2w0itFWLS6` node `286:29087` (dựng lại
2026-09-24, thay hẳn bản bảng số liệu cũ). Hero `286:27155`, thẻ khám phá gốc
`118:615`, lưới `161:1965`, bài kiểm tra `161:1972` + thẻ `243:3633`.

## 2. Thư mục và file

```
features/dashboard/
├── pages/home/home-page.component.ts|html|spec.ts      chỉ LẮP RÁP + nạp dữ liệu
├── components/
│   ├── home-hero/            .ts|html|css|spec.ts      lời chào + 3 số liệu + mascot
│   ├── explore-grid/
│   │   ├── explore-grid.component.*                    lưới 6 thẻ, EXPLORE_DEFAULT_ITEMS
│   │   ├── explore-card.component.*                    một thẻ, nút ghim + CTA
│   │   └── explore-tones.ts                            6 gradient + bóng (hex ghim, có lý do)
│   └── trending-tests/       .ts|html|css|spec.ts      dải cuộn ngang + lọc môn
└── services/dashboard.service.ts
src/assets/images/onluyenv4/
├── hero-bg.png · hero-bg@2x.png · hero-book.png · mascot-owl.svg
└── explore-{assignment,learn,practice,test,olplus,lab}.png
```

## 3. Dữ liệu

| hàm`DashboardService` | endpoint                                                                     | file giả                                 | `api-contract.md` | trang dùng?         |
| ------------------------ | ---------------------------------------------------------------------------- | ----------------------------------------- | ------------------- | -------------------- |
| `getAssignments()`     | `GET /school-online/assignment/assign-student-suggest` (bọc `{ data }`) | `data/dashboard/assignments.data.ts`    | 3.3                 | ✅ đếm cho hero    |
| `getTrendingTests()`   | **đề nghị** `GET /school-online/exam/trending?limit=10`           | `data/dashboard/trending-tests.data.ts` | 4c                  | ✅                   |
| `getPracticeReport()`  | `GET /school-online/report/practice/grades`                                | `practice-report.json`                  | 3.1                 | ❌ giữ cho màn sau |
| `getSubjects()`        | `GET /subject/{gradeId}`                                                   | `subjects.json`                         | 3.2                 | ❌ giữ cho màn sau |
| `getMissions()`        | `GET /school-online/mission/list-mission-suggest`                          | `missions.data.ts`                      | 3.4                 | ❌ giữ cho màn sau |
| `getCourses()`         | `GET {ETS}Student/list-course-by-time`                                     | `courses.data.ts`                       | 3.5                 | ❌ giữ cho màn sau |

Tên hiển thị lấy từ `CurrentUserService.displayName()` — không qua mạng.

## 4. Bố cục

| khối                                 | component                                                    | dữ liệu                                                                                                |
| ------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| Hero: lời chào + 3 số liệu        | `app-home-hero`                                            | bài tập chưa xong (lọc bỏ`Done` và `NotOpen`); lịch học, lịch thi đang truyền **0** |
| Gợi ý khám phá — 6 thẻ          | `app-explore-grid`                                         | hằng`EXPLORE_DEFAULT_ITEMS`, không qua API                                                           |
| Bài kiểm tra thịnh hành           | `app-trending-tests`                                       | `trendingForView()` — đổi `duration` giây → phút ở trang                                      |
| Chuỗi ngày học                     | **không ở trang này** — lên header từ 2026-09-25 | xem`khung-app.md`                                                                                      |
| Ô truy cập theo ID, hoạ tiết nền | **ở khung**                                           | xem`khung-app.md`                                                                                      |

Đích điều hướng:

- hero: bài tập → `lop-hoc-so`, lịch học → `lop-truc-tuyen`, lịch thi → `kiem-tra`
- thẻ khám phá: `lop-hoc-so`, `tu-hoc` (×2), `kiem-tra`, `plus`, `hoc-lieu-so`
- bài kiểm tra: `kiem-tra` (điều hướng ở TRANG qua `openTest`, component chỉ phát `selectTest`)

## 5. Quyết định đã chốt

- **Trang chỉ lắp ráp.** Bố cục chi tiết nằm trong từng component khối.
- **Mỗi khối một cờ tải riêng**, gọi song song. Không gộp một `loading` chung.
- `loadingStats` khởi tạo `true` — đặt `false` thì 1,5 giây đầu hero hiện "0 bài
  tập cần nộp", một con số sai trông như thật. Nhánh lỗi cũng phải tắt cờ.
- Ba khối bản cũ (Bài tập + Nhiệm vụ, Bài giảng đang học, Môn học) đã gỡ
  2026-09-24 theo Figma (`hidden`). **Dữ liệu và hàm service giữ nguyên** cho
  các màn sau — đừng xoá.
- Sáu thẻ khám phá là hằng trong `explore-grid`, không ở `data/`: bản đồ tính
  năng cố định, không có endpoint.
- Màu thẻ khám phá đi qua `[style.background]` từ `explore-tones.ts` (hex ghim)
  — class ghép lúc chạy không sinh CSS.
- Ảnh minh hoạ thẻ khám phá là PNG **có nền nướng sẵn** (export riêng từ Figma
  ra ảnh trắng). Lệch ở thẻ rộng ≠ 326px được chữa bằng mặt nạ mờ mép trong
  `explore-card.component.css`. Có PNG trong suốt thì gỡ `.explore-illustration`.
- Thẻ khám phá là `<article>` trơ với hai đích bấm tách bạch (nút ghim, CTA) —
  không bọc cả thẻ trong `<a>`.
- Icon ghim: `mynaui:star` / `mynaui:star-solid`. `star-fill`, `star-bold`
  **không có** trong bộ, sẽ không vẽ gì.
- Dải bài kiểm tra **cuộn ngang ở mọi bề ngang** — thứ tự là thứ hạng, xuống
  dòng làm mất thứ hạng. Danh sách môn để lọc rút từ dữ liệu, không ghim cứng.
- Nền hero là PNG 81 KB (bản SVG 342 KB mà 54% là raster nhúng); mascot SVG.
- Màu brand `#5168ac` thay `#155dfc` của Figma — xem `cau-truc.md` mục 12.

Ngưỡng responsive — **đã đo, đừng chép từ Figma**:

- Chia cột hero ở `lg`, không `sm`: sidebar hiện từ 768px nên ở đúng 768px cột
  nội dung chỉ ~434px.
- Lưới khám phá dùng `@container` theo bề ngang khối: 1 → 2 → 3 cột; ở 768px tự
  rơi về 1 cột. Thẻ cao 204px ở mọi mốc.
- Mascot ẩn ở dải 640–1023px.

Đo trên Chrome (2026-09-24, 320–2560px): tràn ngang 0px mọi mốc; hero cao
234–338px; bài kiểm tra 6 thẻ, 0 ảnh lỗi; 0 lỗi console.

## 6. Còn nợ

- Hero "lịch học trực tuyến" và "lịch thi trực tuyến" luôn **0** — backend chưa
  có endpoint lịch (`api-contract.md` mục 4).
- **Nút ghim thẻ khám phá chưa có tác dụng**: trang không truyền `pinnedIds` và
  không nghe `(pinToggle)`. Cần chỗ lưu (localStorage hoặc API).
- Bài kiểm tra thịnh hành: endpoint là đề nghị (mục 4c).
- Mọi bài kiểm tra đều đi tới `/onluyenv4/kiem-tra` — chưa có màn chi tiết đề.
- Chú thích đầu `home-page.component.ts` còn ghi "năm khối" gồm chuỗi ngày học
  — lạc hậu, trang còn 3 khối.

**Chưa đạt 100% olkit** (quét 2026-09-30, dựng trước luật `cau-truc.md` mục 4a):

| chỗ                                              | đang tự dựng                                              | nên dùng                         |
| ------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------- |
| `trending-tests` — nút lọc môn + danh sách | `<button>` + `@if` tự vẽ                               | `ol-dropdown`                    |
| `trending-tests` — thẻ bài kiểm tra         | `<button>` bọc cả thẻ, `<span>` giả nút "Làm bài" | `ol-card` + `ol-button`        |
| `explore-card` — thẻ + nút ghim              | `<article>` + `<button>` tự vẽ                         | `ol-card` + `ol-button` (icon) |
| `home-hero` — ô số liệu                     | `<div>` tự vẽ                                            | `ol-card` / `ol-icon-shape`    |

Trước khi đổi, kiểm component olkit có đáp ứng được thiết kế Figma không
(bo góc 22px/27px, gradient theo tone); không đáp ứng thì báo người dùng.

## 7. Test

| file                                                           | gác gì                                                                                                  |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `pages/home/home-page.component.spec.ts`                     | khung xương trước khi dữ liệu về, lọc bài tập, đổi giây → phút, không còn khối bản cũ |
| `components/home-hero/home-hero.component.spec.ts`           | 3 số liệu, khung xương, bố cục theo container                                                       |
| `components/explore-grid/explore-grid.component.spec.ts`     | 6 thẻ, ghim lên đầu, sắp trên bản sao                                                              |
| `components/explore-grid/explore-card.component.spec.ts`     | màu theo tone, nút ghim, nhãn trợ năng                                                               |
| `components/trending-tests/trending-tests.component.spec.ts` | lọc môn, khung xương, phát`selectTest`                                                             |
| `e2e/all-pages-health.spec.ts`                               | trang mở được, không lỗi                                                                            |

## 8. Luật khi sửa trang này

- Trang chủ chỉ lắp ráp; bố cục của khối nào sửa trong component của khối đó.
- Mỗi khối trang chủ giữ cờ tải riêng; cờ khởi tạo `true` và phải tắt ở cả nhánh lỗi.
- Không xoá `getPracticeReport`, `getSubjects`, `getMissions`, `getCourses` và file dữ liệu của chúng — dành cho các màn sau.
- Đổi đơn vị/định dạng dữ liệu API ở trang (như giây → phút), không trong component con.
- Component khối chỉ phát sự kiện; điều hướng do trang quyết định.
- Màu thẻ khám phá đổi trong `explore-tones.ts` và đi qua `[style.*]`, không dùng class Tailwind ghép chuỗi.
- Ngưỡng responsive của khối trong trang chủ dùng `@container` hoặc `lg:`; không dùng `sm:`/`md:` theo cửa sổ.
- Đường dẫn trong hero và `EXPLORE_DEFAULT_ITEMS` phải có trong `onluyenv4.routes.ts`.
- Không thêm lại chuỗi ngày học vào trang chủ — nó thuộc header.
