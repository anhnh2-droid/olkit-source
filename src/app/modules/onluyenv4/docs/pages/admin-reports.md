# Báo cáo thống kê (Ban giám hiệu) — `/onluyenv4/admin-reports`

Trạng thái: ☑ nghiên cứu · ☑ đã chốt (ảnh thiết kế người dùng gửi 2026-12-17) ·
☑ đã dựng · ☑ đã đo responsive · ☐ đã merge — nhánh hiện tại `hungth-dev`

Màn này là **mục lục**, không phải báo cáo: nó bày 12 loại báo cáo thành ba
nhóm để Ban giám hiệu chọn. 12 màn báo cáo con **chưa thiết kế** — người dùng
sẽ chốt từng màn sau; mỗi màn hiện là một trang "Đang xây dựng" có sẵn URL và
tên riêng.

## 1. Route

| URL                                            | component         | vai (`canMatch`) | trong khung? |
| ---------------------------------------------- | ----------------- | ---------------- | ------------ |
| `/onluyenv4/admin-reports`                     | `AdminReports`    | `admin`          | có           |
| `/onluyenv4/admin-reports/quality-survey`      | `PlaceholderPage` | `admin`          | có           |
| `/onluyenv4/admin-reports/assignments`         | `PlaceholderPage` | `admin`          | có           |
| `/onluyenv4/admin-reports/self-study`          | `PlaceholderPage` | `admin`          | có           |
| `/onluyenv4/admin-reports/elearning`           | `PlaceholderPage` | `admin`          | có           |
| `/onluyenv4/admin-reports/elearning-overview`  | `PlaceholderPage` | `admin`          | có           |
| `/onluyenv4/admin-reports/elearning-detail`    | `PlaceholderPage` | `admin`          | có           |
| `/onluyenv4/admin-reports/material-detail`     | `PlaceholderPage` | `admin`          | có           |
| `/onluyenv4/admin-reports/teacher-plans`       | `PlaceholderPage` | `admin`          | có           |
| `/onluyenv4/admin-reports/live-overview`       | `PlaceholderPage` | `admin`          | có           |
| `/onluyenv4/admin-reports/live-class-report`   | `PlaceholderPage` | `admin`          | có           |
| `/onluyenv4/admin-reports/live-student-report` | `PlaceholderPage` | `admin`          | có           |
| `/onluyenv4/admin-reports/live-teacher-report` | `PlaceholderPage` | `admin`          | có           |

Nguồn thiết kế: **ảnh chụp màn hình người dùng gửi 2026-12-17** (sản phẩm
loop-web hiện tại) — một khung desktop duy nhất, không có khung tablet / điện
thoại, không có trạng thái rê chuột / tiêu điểm. Không có file Figma.

Vai `admin` = Ban giám hiệu, đúng theo mục menu `admin-reports` trong
`layouts/main-layout/sidebars/menus/menu-admin.ts`.

## 2. Thư mục và file

```
features/admin-reports/
├── admin-reports.routes.ts                   mục lục + 12 route màn chờ
└── pages/admin-reports/
    └── admin-reports.ts|html|spec.ts         màn mục lục: ba nhóm
shared/components/report-card/report-card.ts|html|spec.ts   MỘT thẻ loại báo cáo
                                              (DÙNG CHUNG với mục lục Phòng / Sở GD)
shared/models/report-index.types.ts           ReportIndexCard · ReportIndexGroup
shared/models/admin-reports.icons.ts          11 icon Solar, đăng ký ở route
core/data/admin-reports.json                  3 nhóm × 4 thẻ
core/data/admin-reports-data.ts|spec.ts       ADMIN_REPORT_GROUPS + spec đối chiếu route
```

Không có `core/services/`: màn không giữ trạng thái nào — không lọc, không
sắp, không gọi API.

## 3. Dữ liệu mẫu — `core/data/admin-reports.json`

Mảng ba nhóm, mỗi nhóm bốn thẻ.

| khoá                  | nội dung                                     | ghi chú                                                                |
| --------------------- | -------------------------------------------- | ---------------------------------------------------------------------- |
| `id` (nhóm)           | `statistics` · `management` · `live-classes` | chỉ dùng làm khoá `track` và `id` của `<h2>` — không hiện ra giao diện |
| `title` (nhóm)        | tiêu đề `<h2>`                               | chép nguyên văn ảnh thiết kế                                           |
| `description` (nhóm)  | một câu dưới tiêu đề                         | chép nguyên văn ảnh thiết kế                                           |
| `cards[].id`          | mã thẻ                                       | **cũng là đoạn URL con** — khớp `path` ở `admin-reports.routes.ts`     |
| `cards[].title`       | chữ trên thẻ                                 | chép nguyên văn ảnh thiết kế                                           |
| `cards[].pageTitle`   | tên màn khi đứng một mình                    | CHỈ bốn thẻ nhóm 3 có — xem mục 5                                      |
| `cards[].description` | mô tả dưới tên                               | **vắng ở cả bốn thẻ nhóm 2**, đúng theo thiết kế                       |
| `cards[].icon`        | tên icon `solar:…`                           | phải có trong `ADMIN_REPORT_ICONS`, spec gác                           |

**Không có mốc thời gian, không có số liệu** → không có gì để ghi độ lệch
ngày. Đây là bản đồ tính năng cố định, không phải dữ liệu mẫu chờ API thay.

Phủ đủ trạng thái nào: thẻ **có** mô tả (8 thẻ) và thẻ **không** mô tả (4 thẻ
nhóm 2); thẻ có `pageTitle` riêng (4 thẻ nhóm 3) và thẻ không có (8 thẻ).

## 4. Bố cục

### 4a. Khối → component olkit

| khối             | phần tử                      | component olkit                                              | olkit thiếu gì                                                |
| ---------------- | ---------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------- |
| vùng nhóm        | `<section>` + `<h2>` + `<p>` | — (chữ trần, token màu)                                      | —                                                             |
| lưới thẻ         | `<ul>` grid                  | —                                                            | —                                                             |
| thẻ loại báo cáo | khung thẻ                    | `ol-card` (`interactive` · `padding="lg"` · `shadow="none"`) | —                                                             |
| ô icon trên thẻ  | icon bọc nền bo góc          | `ol-icon-shape` (`square` · `brand` · `lg`)                  | —                                                             |
| vùng bấm của thẻ | liên kết                     | `<a routerLink>` bọc ngoài `ol-card`                         | `ol-card` không tự dựng `<a>` (`href` của nó chỉ đổi con trỏ) |
| màn báo cáo chờ  | "Đang xây dựng"              | `app-placeholder-page` → `ol-empty`                          | —                                                             |

### 4b. Responsive

Ngưỡng đo theo **bề ngang KHỐI** (`@container`), không theo cửa sổ.

| khối         | 375px (điện thoại) | 768px (tablet, có menu trái) | 1024px | 1440px                    |
| ------------ | ------------------ | ---------------------------- | ------ | ------------------------- |
| khối trang   | 343px              | 434px                        | 700px  | 1106px (trần `max-w-7xl`) |
| lưới thẻ     | 1 cột              | 1 cột                        | 2 cột  | 4 cột                     |
| bề ngang thẻ | 343px              | 434px                        | 343px  | 265px                     |

Ngưỡng: `@[520px]` → 2 cột, `@[900px]` → 4 cột. **Không có nấc 3 cột**: cả ba
nhóm đều đúng 4 thẻ, nên ở ba cột hàng thứ hai chỉ còn một thẻ lẻ.

### 4c. Trạng thái rỗng

| vùng     | khi nào rỗng  | hiện gì       |
| -------- | ------------- | ------------- |
| lưới thẻ | KHÔNG bao giờ | — (xem mục 5) |

## 5. Quyết định đã chốt

- **Màn không tự dựng `<h1>`** (2026-12-17). Tiêu đề trang là `<h1>` của thanh
  trên, do khung dựng từ nhãn mục menu (`ol-app-header`). Thêm `app-page-header`
  vào đây thì chữ "Báo cáo thống kê" hiện **ba** lần liền nhau — thanh trên,
  `<h1>` của màn, rồi `<h2>` của nhóm đầu (nhóm đầu trong thiết kế vốn trùng
  tên với cả trang). Ca `đối chứng âm: màn KHÔNG tự dựng <h1>` gác điều này.
- **12 route con khai tay, không dùng `:reportId`** (2026-12-17). Lý do đầy đủ
  ở đầu `admin-reports.routes.ts`: `PlaceholderPage` lấy tên từ `data.title`
  tĩnh; route động nuốt cả URL gõ sai; và dựng màn thật sau này chỉ phải đổi
  một dòng.
- **Bốn thẻ nhóm 3 có `pageTitle` dài hơn chữ trên thẻ** (2026-12-17). Trên mục
  lục chúng nằm dưới tiêu đề nhóm nên "Báo cáo tổng quan" không nhầm được;
  rời khỏi đó — thanh tiêu đề, đường dẫn, lịch sử trình duyệt — thì nó không
  còn nói là tổng quan cái gì, mà màn có tới ba thẻ "tổng quan".
- **Bốn thẻ nhóm 2 không có mô tả** là ĐÚNG thiết kế, không phải dữ liệu thiếu:
  tên của chúng đã dài gần bằng một câu.
- **Không có trạng thái rỗng.** `ADMIN_REPORT_GROUPS` là bản đồ tính năng cố
  định; rỗng nghĩa là bản dựng hỏng, không phải "trường này chưa có báo cáo".
  Vẽ `ol-empty` ở đó chỉ giấu mất lỗi.
- **Viền thẻ LIỀN, không đứt nét; tên thẻ `text-heading` chứ không màu thương
  hiệu** (người dùng chốt 2026-12-17). Ảnh thiết kế vẽ viền đứt nét và tên màu
  xanh; người dùng chỉ lấy **bố cục** từ ảnh, phần nhìn đi theo style chung của
  khu Ôn Luyện v4. Mọi thẻ bấm được khác của module (`app-practice-card`,
  `app-course-card`, thẻ công cụ AI trang chủ giáo viên) đều là `ol-card` viền
  liền `border-default`, tên `text-heading` + `group-hover:text-brand`. Đổi theo
  đó cũng bỏ được chỗ vá `[&>div]:border-dashed` — thẻ giờ chỉ dùng API công
  khai của `ol-card`. Ô icon vẫn tông thương hiệu nên thẻ không mất điểm nhấn.
- **`elearning-detail` và `material-detail` dùng CHUNG màn với Quản trị trường**
  (người dùng chốt 2026-12-17): `/onluyenv4/admin-reports/elearning-detail` ≡
  `/onluyenv4/course-report`, `/onluyenv4/admin-reports/material-detail` ≡
  `/onluyenv4/document-report`. Cùng báo cáo, khác vai người xem. Khi dựng:
  **một** component, bốn route cùng trỏ vào nó. Giữ hai URL chứ không gộp —
  `canMatch` chặn theo vai, mỗi vai vào khu của mình.
- **`solar:user-id-bold-duotone` dùng cho HAI thẻ** ("Bài giảng số" và "Báo cáo
  chi tiết bài giảng số") — đúng theo ảnh thiết kế, không phải sót.

Số đo responsive thật (Chrome, 2026-12-17, `localhost:4201/onluyenv4/admin-reports`):

| bề ngang | tràn ngang | phần tử bị cắt | số cột |
| -------- | ---------- | -------------- | ------ |
| 320px    | 0px        | 0              | 1      |
| 375px    | 0px        | 0              | 1      |
| 768px    | 0px        | 0              | 1      |
| 1024px   | 0px        | 0              | 2      |
| 1280px   | 0px        | 0              | 4      |
| 1440px   | 0px        | 0              | 4      |
| 1920px   | 0px        | 0              | 4      |

## 6. Còn nợ

- **`ol-card` không dựng được thẻ `<a>`.** `href` của nó chỉ đổi con trỏ chuột,
  nên mọi thẻ-là-liên-kết trong module đều phải bọc `<a>` ở ngoài (`app-practice-card`,
  `app-course-card`, và màn này).
- **12 màn báo cáo con chưa thiết kế.** Người dùng sẽ chốt từng màn; mỗi màn
  đổi đúng một dòng trong `admin-reports.routes.ts`.
- **Hai màn dùng chung chưa có component.** `elearning-detail` / `course-report`
  và `material-detail` / `document-report` đã chốt là dùng chung (mục 5) nhưng
  bốn route vẫn là `PlaceholderPage` riêng lẻ. Chưa có gì gác việc ai đó dựng
  hai bản khác nhau — chú thích ở `admin-reports.routes.ts` và
  `onluyenv4.routes.ts` là tất cả những gì đang nhắc.

## 7. Test

| file                                                | gác gì                                                                                                                                                                                                                                                                                 |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `core/data/admin-reports-data.spec.ts`              | 3 nhóm × 4 thẻ · mã thẻ không trùng · icon đều đã đăng ký · **tập `id` thẻ = tập `path` route** · `data.title` route = `pageTitle ?? title` · route con không có tham số động                                                                                                          |
| `pages/admin-reports/admin-reports.spec.ts`         | 3 `<section>` + 12 thẻ · tiêu đề nhóm đúng thứ tự · `aria-labelledby` trỏ đúng `<h2>` · 12 đường dẫn khác nhau · **màn không có `<h1>`**                                                                                                                                               |
| `shared/components/report-card/report-card.spec.ts` | thẻ là `<a>` tới `/onluyenv4/admin-reports/<id>` · hiện tên + mô tả · thẻ không mô tả thì không vẽ `<p>` rỗng · icon truyền đúng xuống `ol-icon-shape` · **không ghi đè viền của `ol-card`** · thẻ nói ra là bấm được (`interactive`) · **`basePath` không đóng cứng vào một mục lục** |
| `e2e/onluyenv4-admin-reports.spec.ts`               | mở được màn · 12 `href` đúng thứ tự · **12 ca: mỗi thẻ mở màn chờ mang đúng tên của nó** · bấm thẻ thì đi đúng chỗ · lưới 1 → 2 → 4 cột theo bề ngang khối · không tràn ngang 320–1920px                                                                                               |

17 ca e2e, 20 ca unit — xanh ngày 2026-12-22.

## Dùng chung với mục lục Phòng / Sở GD

2026-12-22, khi dựng `/onluyenv4/manager-reports`
([manager-reports.md](manager-reports.md)), thẻ `ReportCard` chuyển lên
`shared/components/report-card/` và nhận thêm input BẮT BUỘC `basePath`; kiểu
`AdminReportCard` / `AdminReportGroup` đổi tên thành `ReportIndexCard` /
`ReportIndexGroup` ở `shared/models/report-index.types.ts`.

**Sửa thẻ là sửa cho cả hai mục lục** — chạy spec của cả hai màn.

## 8. Luật khi sửa trang này

- Thêm một loại báo cáo = thêm một thẻ vào `core/data/admin-reports.json` **và**
  một route cùng `path` vào `features/admin-reports/admin-reports.routes.ts`.
  Thiếu một trong hai thì `admin-reports-data.spec.ts` đỏ.
- Thêm thẻ thì thêm icon của nó vào `shared/models/admin-reports.icons.ts`.
  Tên `solar:…` chưa đăng ký sẽ kéo nguyên bộ Solar 30 MB về chỉ để tra một icon.
- Dựng màn thật cho một loại báo cáo: đổi `component: PlaceholderPage` của
  route đó thành `loadComponent: …`. Không đụng tới màn mục lục.
- Màn mục lục KHÔNG tự dựng `<h1>` — tiêu đề trang là của thanh trên.
- Thẻ phải là `<a routerLink>`, không phải `<div (click)>`: mở tab mới, chuột
  giữa và trình đọc màn hình đều dựa vào đó.
- Tên thẻ ngắn tới mức chỉ hiểu được trong nhóm ("Báo cáo tổng quan") thì phải
  có `pageTitle` đủ nghĩa khi đứng một mình.
- Lưới đi 1 → 2 → 4 cột theo `@container`; **đừng thêm nấc 3 cột** — mỗi nhóm
  đúng 4 thẻ nên ba cột để lại một thẻ lẻ ở hàng hai.
