# Báo cáo học liệu số — `/onluyenv4/lms-report`

Trạng thái: ☑ nghiên cứu · ☑ đã chốt (ảnh thiết kế người dùng gửi 02/12/2026) ·
☑ đã dựng · ☑ đã đo responsive · ☐ đã merge — nhánh `bao-bao-hoc-lieu-so-lms`

## 1. Route

| URL                                            | component          | vai (`canMatch`) | trong khung? |
| ---------------------------------------------- | ------------------ | ---------------- | ------------ |
| `/onluyenv4/lms-report`                        | `LmsReport`        | school-admin     | có           |
| `/onluyenv4/lms-report/:teacherId`             | `TeacherMaterials` | school-admin     | có           |
| `/onluyenv4/lms-report/:teacherId/:materialId` | `PlaceholderPage`  | school-admin     | có           |

Nguồn thiết kế: hai **ảnh chụp** người dùng gửi 02/12/2026 — màn `course/teacher`
(bảng thống kê **bài giảng** theo giáo viên) và màn `course/teacher/:userName`
(danh sách bài giảng của một giáo viên). Hai màn ở đây giữ nguyên bố cục đó
nhưng đổi đối tượng đếm sang **học liệu số**. Chưa có file Figma.

Mục menu: `menu-school-admin.ts`, nhóm **Báo cáo học liệu số**, id `lms-report`
(đặt TRƯỚC `course-report` và `document-report`). Không có mục menu thì
breadcrumb chỉ còn "Trang chủ › Báo cáo học liệu số" — breadcrumb của khung dựng
từ `menuTrail()`, xem `layouts/main-layout/main-layout.ts`.

## 2. Thư mục và file

```
features/lms-report/
├── lms-report.routes.ts                      route + đăng ký LMS_REPORT_ICONS
├── pages/lms-report/
│   ├── lms-report.ts|html|spec.ts            bộ lọc, xuất excel
│   └── teacher-table/                        bảng: sắp xếp, phân trang, menu ⋯
└── pages/teacher-materials/                  học liệu của MỘT giáo viên
shared/models/lms-report.types.ts             kiểu
shared/models/lms-report.icons.ts             icon (đăng ký ở route)
shared/utils/lms-report-query.ts|spec.ts      lọc · cộng · sắp xếp (hàm thuần)
shared/utils/lms-report-export.ts             sheet .xlsx
core/data/lms-report.json · -builder.ts       dữ liệu mẫu + bộ đọc
e2e/onluyenv4-lms-report.spec.ts              rà trên Chrome thật
```

## 3. Dữ liệu mẫu — `core/data/lms-report.json`

| khoá         | nội dung                 | ghi chú                                                  |
| ------------ | ------------------------ | -------------------------------------------------------- |
| `school`     | trường đang đăng nhập    | hiện ở dải phạm vi                                       |
| `schoolYear` | niên khoá của số liệu    | chuỗi cố định, chưa nối bộ chọn niên khoá                |
| `grades`     | Khối 10 · 11 · 12        |                                                          |
| `teachers`   | 24 giáo viên (+ `email`) | `initials` cho `ol-avatar`; `email` cho đầu màn chi tiết |
| `materials`  | 456 học liệu lẻ          | `department` ⟹ `school`, builder chặn nếu sai            |

Môn học KHÔNG nằm trong file này — dùng chung `core/data/subjects.json` qua
`subjects-data.ts`, để hai màn không giữ hai danh sách môn lệch nhau.

**Một nguồn cho cả hai màn**: JSON chỉ giữ TỪNG học liệu. Màn danh sách ĐẾM,
màn chi tiết LIỆT KÊ. Gói sẵn tổng theo giáo viên thì hai màn thành hai nguồn
và sẽ trôi khỏi nhau — mở chi tiết ra đếm tay không khớp bảng tổng là lỗi
không ai gỡ nổi.

Phủ đủ trạng thái nào: giáo viên có nhiều học liệu, giáo viên ba cột đều 0, bộ
lọc ra danh sách toàn số 0, và nhiều hơn một trang (24 dòng / 10 mỗi trang).

## 4. Bố cục

### 4a. Khối → component olkit

| khối               | phần tử                               | component olkit                    | olkit thiếu gì                  |
| ------------------ | ------------------------------------- | ---------------------------------- | ------------------------------- |
| Đầu trang          | tiêu đề + mô tả                       | `app-page-header`                  |                                 |
| Bộ lọc             | Môn học · Khối                        | `ol-select`                        |                                 |
| Bộ lọc             | Tìm kiếm · Xuất excel                 | `ol-button` + `ol-icon`            |                                 |
| Bảng — đầu cột     | 3 cột số bấm đổi thứ tự               | `ol-button` ghost + `ol-icon`      | chưa có `ol-table` sắp xếp được |
| Bảng — dòng        | ảnh đại diện + tên                    | `ol-avatar`                        |                                 |
| Bảng — Tác vụ      | menu ⋯                                | `ol-dropdown` + `ol-dropdown-item` |                                 |
| Chân bảng          | tổng + phân trang                     | `ol-pagination`                    |                                 |
| Chi tiết — đầu màn | tên + email giáo viên                 | HTML (`h2`)                        |                                 |
| Chi tiết — bảng    | 6 cột, 2 ô duyệt ✓/—                  | HTML + `ol-icon`                   |                                 |
| Chi tiết — chân    | Số lượng xem · trang · "1–10 trong N" | `ol-select` + `ol-pagination`      |                                 |

### 4b. Responsive

Ngưỡng theo `@container` của khối bảng, KHÔNG theo cửa sổ. Menu trái chiếm
~334px, nên khối rộng 860px chỉ đạt từ cửa sổ 1280px (đo 02/12/2026: cửa sổ
1024px → khối 690px; 1280px → khối 946px).

| khối      | < 860px khối                           | ≥ 860px khối           |
| --------- | -------------------------------------- | ---------------------- |
| Bảng      | mỗi giáo viên một thẻ, ba số thành 3 ô | bảng 6 cột             |
| Bộ lọc    | < 520px: 1 cột · 520–900px: 2 cột      | một hàng ngang         |
| Chân bảng | xếp dọc                                | hai cột (tổng ‖ trang) |

Số đo thật 320 · 375 · 768 · 1024 · 1280 · 1440 · 1920px (02/12/2026): **không
trang nào tràn ngang**, không nút nào ra ngoài khung. Gác bằng ca cuối của
`e2e/onluyenv4-lms-report.spec.ts`.

### 4c. Trạng thái rỗng

| vùng | khi nào rỗng                              | hiện gì                                          |
| ---- | ----------------------------------------- | ------------------------------------------------ |
| Bảng | trường chưa có giáo viên nào              | "Không có giáo viên nào" + gợi ý bỏ bớt tiêu chí |
| Dòng | giáo viên chưa soạn học liệu nào khớp lọc | vẫn còn dòng, ba cột 0 màu nhạt                  |
| Xuất | không còn dòng nào                        | toast cảnh báo, không tải file rỗng              |

## 5. Quyết định đã chốt

- **Bộ lọc chỉ ăn khi bấm "Tìm kiếm"** (02/12/2026, theo ảnh thiết kế). Lọc
  ngay lúc chọn thì đổi cả hai tiêu chí là bảng tính lại hai lần và nhấp nháy
  giữa chừng. Bù lại: hai ô khác bộ lọc đang áp dụng thì nút đổi sang màu chính
  (`dirty`), để không ai tưởng mình đã lọc rồi.
- **Giáo viên không có học liệu VẪN còn dòng** với ba số 0. Màn này sinh ra để
  quản trị thấy ai chưa soạn — giấu họ đi là mất đúng thông tin cần.
- **Mặc định xếp "Học liệu đã tạo" GIẢM DẦN**. Người xem mở báo cáo này để
  biết ai soạn nhiều nhất; xếp A → Z thì phải lật trang mới thấy.
- **Bấm cột số mới thì bắt đầu bằng giảm dần**, không phải tăng dần: bấm "Học
  liệu cấp sở" là muốn xem ai nhiều nhất, không phải xem 12 dòng 0 đầu bảng.
- **Bằng nhau thì xếp theo tên A → Z tiếng Việt**: quá nửa bảng bằng 0, không
  có mốc phụ là thứ tự dòng nhảy mỗi lần bấm.
- **STT đánh theo cả danh sách**, dòng đầu trang 2 là số 11.
- **Môn học đọc từ `subjects.json`**, không chép lại 12 môn vào JSON của màn.
- **Số 0 để màu nhạt** (`text-fg-disabled`) còn số khác 0 đậm: cả bảng toàn 0
  thì mắt vẫn bắt được ô có số.
- **Dải phạm vi đã bỏ** (người dùng 02/12/2026) — cùng lượt bỏ nút "Bỏ lọc"
  nằm trong dải đó; xoá ô chọn rồi bấm "Tìm kiếm" là về toàn trường.
- **Màn chi tiết: hai ô duyệt hiện "—" khi chưa nộp**, không để trắng như bản
  thiết kế. Ô trắng không phân biệt được "chưa nộp" với "thiếu dữ liệu", mà hai
  thứ đó dẫn tới hai hành động khác hẳn nhau.
- **Đầu màn chi tiết thêm TÊN trước email.** Thiết kế chỉ ghi email, nhưng màn
  này mở từ một hàng TÊN ở bảng trước — không có tên thì người xem phải tự dịch
  email ra người.
- **Tiêu đề màn chi tiết là `h2`**, không phải `h1`: khung app (`ol-app-header`)
  đã dựng `h1` mang tên trang.

## 6. Còn nợ

- Dữ liệu là **mock**, chưa nối API. `core/services/api.service.ts` chưa màn
  nào gọi.
- `:teacherId/:materialId` ("Xem học liệu số") mới là trang chờ — nút "Xem học
  liệu" ở màn chi tiết dẫn tới đó.
- Màn chi tiết KHÔNG mang bộ lọc Môn · Khối từ màn trước sang: mở chi tiết là
  để xem hết học liệu của thầy cô. `materialsOfTeacher` đã nhận sẵn tham số
  lọc nếu sau này cần nối.
- Niên khoá là chuỗi cố định trong JSON, chưa nối bộ chọn niên khoá của khung.
- Ô lọc "Loại sách" đã **bỏ** (người dùng 02/12/2026). Bỏ luôn chiều `bookId`
  khỏi dữ liệu thay vì để lại một trường không ai đọc: 72 bản ghi gộp còn 43,
  tổng theo giáo viên KHÔNG đổi. Muốn lọc theo bộ sách thì dựng lại từ lịch
  sử git; khi nối API nhớ mỗi môn có bộ sách riêng.
- Chưa có thiết kế Figma; bố cục dựng theo ảnh chụp màn `course/teacher`.

## 7. Test

| file                                                      | gác gì                                                                                                        |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `shared/utils/lms-report-query.spec.ts`                   | lọc VÀ (không phải HOẶC), cộng theo giáo viên, dòng 0 còn lại, mốc phụ A→Z, không sửa mảng gốc                |
| `features/lms-report/pages/lms-report/lms-report.spec.ts` | tiêu đề, đúng HAI ô lọc (không còn Loại sách), sáu đầu cột đúng tên, mặc định giảm dần, dải phạm vi, mục menu |
| `.../teacher-table/teacher-table.spec.ts`                 | 10 dòng/trang, STT trang 2 từ 11, đổi `rows` thì về trang 1, tổng cả danh sách, trạng thái rỗng               |
| `e2e/onluyenv4-lms-report.spec.ts`                        | mở được trên Chrome thật, nút "Tìm kiếm" mới lọc, đổi cột sắp xếp, bảng ↔ thẻ, không tràn ngang               |

## 8. Luật khi sửa trang này

- Hai ô lọc ghi vào `draft`; chỉ `search()` mới chép sang `filter`. Nối thẳng ô
  chọn vào bảng là nút "Tìm kiếm" thành vô nghĩa — ca e2e gác điều này.
- Bảng luôn liệt kê ĐỦ giáo viên, kể cả ai có ba cột 0. Đừng lọc bỏ dòng 0.
- Thêm cột số mới thì khai trong `METRIC_COLUMNS` (`teacher-table.ts`) và thêm
  khoá vào `LmsReportSortKey` — đầu cột, thẻ hẹp và file xuất đọc cùng một nguồn.
- `department ≤ school ≤ created` là bất biến của dữ liệu; builder ném lỗi nếu
  JSON sai. Đừng nới lỏng để "cho qua".
- Ngưỡng bảng ↔ thẻ đo theo `@container` (860px BỀ NGANG KHỐI), không theo cửa
  sổ — menu trái chiếm ~334px. Màn chi tiết dùng ngưỡng 800px.
- Hai màn PHẢI đọc cùng `LMS_REPORT_MATERIALS` và cùng `matchesFilter()`. Dựng
  riêng nguồn cho màn chi tiết là mở đường cho hai bên trôi khỏi nhau — spec
  `teacher-materials.spec.ts` gác đúng chỗ này.
- Route `:teacherId` KHÔNG khai `data.title`: màn tự nối tên thầy cô bằng
  `HeaderSlotStore.setCrumb`. Khai cả hai thì header thừa một cấp.
- File xuất phải đúng các dòng đang hiện trên màn; đổi phạm vi lọc thì sửa cả
  `lmsReportSheet()` lẫn dải phạm vi cùng lượt.
