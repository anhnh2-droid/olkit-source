# Tự học › Kiểm tra — `/onluyenv4/tu-hoc/kiem-tra`

Trạng thái: ☑ nghiên cứu (2026-09-30) · ☑ đã chốt (người dùng duyệt 2026-09-30) ·
☐ đã dựng · ☐ đã đo responsive · ☐ đã merge — nhánh
`future/onluyenv4/tu-hoc-kiem-tra`

## 1. Route

| URL                                          | component                                             | quyền có mục menu      | trong khung?                             |
| -------------------------------------------- | ----------------------------------------------------- | ---------------------- | ---------------------------------------- |
| `/onluyenv4/tu-hoc`                          | `PlaceholderPageComponent` — hub Tự học **chưa dựng** | HS ("Tự học")          | có                                       |
| `/onluyenv4/tu-hoc/kiem-tra`                 | `TestListComponent` — danh sách đề                    | HS (sáng mục "Tự học") | có                                       |
| `/onluyenv4/tu-hoc/kiem-tra/lam-bai/:testId` | `TestPlayerComponent` — làm bài                       | —                      | có (Figma vẽ trong khung, còn menu trái) |
| `/onluyenv4/tu-hoc/kiem-tra/ket-qua/:testId` | `PlaceholderPageComponent` — **chưa có Figma**        | —                      | có                                       |

Bộ lọc nằm trên query string (`?mon=&tinh=&nhom=&trangThai=&q=&trang=&so=`) để
tải lại hoặc gửi link vẫn giữ nguyên bộ lọc.

`tu-hoc` trong `onluyenv4.routes.ts` đổi từ `component` sang `loadChildren` →
`features/tu-hoc/tu-hoc.routes.ts` (cùng mẫu với `bao-cao/report.routes.ts`).

**Nguồn thiết kế** — Figma `OckDRYqRuFcR2w0itFWLS6`, trang `8:3` "↳ Tự học":

| khung                                 | node                                                                                                                      | ghi chú                            |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Danh sách đề — lưới thẻ               | `458:35089`                                                                                                               | có ô tìm kiếm                      |
| Danh sách đề — lưới thẻ (biến thể)    | `459:41789`                                                                                                               | không có ô tìm, nút thẻ "Làm tiếp" |
| Danh sách đề — bảng + modal hướng dẫn | `438:13582` / modal `452:22029`                                                                                           | bảng 4 cột có sắp xếp              |
| Làm bài                               | `431:3607`                                                                                                                |                                    |
| Popover lọc tỉnh · lọc nhóm đề        | `475:8053` · `452:17058`                                                                                                  | nhóm chip chọn một                 |
| Component                             | Subject row `448:3375` · Table row `448:3412` · Đáp án `448:3417`/`448:3422` · Ô số câu `448:3436` · Icon môn `454:3984`… |                                    |

Figma **chỉ có bản 1440px**. Bản 375px và 768px ở mục 4b là thiết kế của
tài liệu này — cần duyệt.

Đặc tả sản phẩm: `docs-ol-web/16-ui-spec/04-test-player.md`,
`00-patterns.md` mục F1; API: `docs-ol-web/swagger/onluyen.json` nhóm `/api/tests/*`.

## 2. Thư mục và file

```
features/tu-hoc/
├── tu-hoc.routes.ts                     4 route ở mục 1 + provider icon môn
├── pages/
│   ├── test-list/                       danh sách đề
│   └── test-player/                     làm bài
├── components/
│   ├── test-hero/                       tiêu đề + thẻ "Đề đang làm"
│   ├── resume-test-card/                thẻ "Đề đang làm"
│   ├── subject-list/                    cột môn học (lg+) / ô chọn môn (<lg)
│   ├── test-filters/                    3 bộ lọc + ô tìm + đổi kiểu xem
│   ├── test-card/                       một thẻ đề
│   ├── test-table/                      bảng đề
│   ├── test-guide-modal/                modal "Hướng dẫn làm bài kiểm tra"
│   ├── player-header/                   đồng hồ · tên đề · Nộp bài
│   ├── question-navigator/              thống kê + lưới số câu + chú giải
│   ├── question-view/                   đề câu hỏi + 4 đáp án + Trước/Tiếp
│   └── report-question-modal/           Báo lỗi
├── models/
│   ├── test-query.ts                    bộ lọc ↔ query string
│   └── test-status.ts                   enum trạng thái → nhãn, màu, nút
└── services/
    ├── test-list.service.ts             danh sách, môn, tỉnh, nhóm đề, đề đang làm
    ├── test-player.service.ts           bắt đầu, câu hỏi, trả lời, đánh dấu, nộp
    └── countdown.ts                     đếm ngược theo giờ máy chủ (hàm thuần, có spec)
data/tu-hoc/
├── subjects.json · provinces.json · test-groups.json
├── tests.data.ts                        sinh 12 môn × ~40 đề, đủ 3 trạng thái
└── test-questions.data.ts               22 câu trắc nghiệm A–D cho 2–3 đề
src/assets/images/onluyenv4/subjects/    12 icon môn SVG 26px xuất từ Figma
```

## 3. Dữ liệu

Nguồn: swagger `onluyen.json`. Vỏ bọc **không thống nhất** — `/api/tests/config`
bọc `ResponseData<T>`, còn lại trả trần → service bóc cả hai dạng.

| hàm service                   | endpoint                                                                               | trạng thái                                                                        |
| ----------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `getSubjects(gradeId)`        | `GET /api/test/subject/{gradeId}` → `count`, `id`, `name`                              | có sẵn                                                                            |
| `getProvinces()`              | `GET /api/common/province`                                                             | có sẵn                                                                            |
| `getTests(query)`             | `GET /api/tests/config/{codeApp}/{subjectCode}?hashtags&pageIndex&pageSize`            | có sẵn — **lọc tỉnh/nhóm đề qua `hashtags` là suy đoán**                          |
| `getTestGroups()`             | —                                                                                      | **thiếu** — nhóm đề giữa/cuối kì không có trong `EnumGroupTest`, đề nghị endpoint |
| tìm theo tên · lọc trạng thái | —                                                                                      | **thiếu** tham số — đề nghị `q`, `status`                                         |
| `getResumeTest()`             | —                                                                                      | **thiếu** — đề nghị `GET /api/tests/doing` trả đề `status=1` gần nhất             |
| `start(testId)`               | `GET /api/tests/start/{testId}`                                                        | có sẵn                                                                            |
| `getNavigator(testId)`        | `GET /api/tests/questions/{testId}`                                                    | có sẵn                                                                            |
| `getQuestion(testId, stepId)` | `GET /api/tests/questions/detail/{testId}/{stepId}` — có `endTimeByTest`, `serverTime` | có sẵn                                                                            |
| `answer(body)`                | `POST /api/tests/sendanswer`                                                           | có sẵn                                                                            |
| `toggleFlag(stepId)`          | `GET /api/tests/reviewlater/{stepId}`                                                  | có sẵn                                                                            |
| `getSummary(testId)`          | `GET /api/tests/pause/{testId}` — số câu đã/chưa làm cho hộp xác nhận nộp              | có sẵn                                                                            |
| `submit(testId)`              | `GET /api/tests/done/{testId}`                                                         | có sẵn                                                                            |
| `reportQuestion(body)`        | `POST /api/question/report`                                                            | có sẵn                                                                            |

Trạng thái đề (`enumTestLogStatus`): 0 Chưa làm · 1 Đang làm · 2 Đã làm; các
giá trị khác (3–7) gộp về nhãn gần nhất, ghi trong `test-status.ts`.

Ghi vào `api-contract.md` mục 7 mới, kèm bốn đề nghị gửi backend.

## 4. Bố cục

### 4a. Khối → component olkit

**Danh sách đề**

| khối             | phần tử                                     | component olkit                                                                                                 | olkit thiếu gì                                                                        |
| ---------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Hero             | nền xanh nhạt + hoạ tiết icon môn           | `ol-card` (padding lg) + ảnh nền SVG (asset)                                                                    | —                                                                                     |
| Hero             | nhãn "KIỂM TRA", tiêu đề, mô tả             | chữ + token                                                                                                     | —                                                                                     |
| Đề đang làm      | thẻ                                         | `ol-card` shadow md                                                                                             | —                                                                                     |
| Đề đang làm      | ô icon vuông xanh                           | `ol-icon-shape type="square" color="brand"`                                                                     | —                                                                                     |
| Đề đang làm      | thanh tiến độ "13/22 câu"                   | `ol-progress label`                                                                                             | —                                                                                     |
| Đề đang làm      | nút "Làm tiếp"                              | `ol-button color="brand"` + `ol-icon leftIcon`                                                                  | không có `fullWidth` — đặt `class="w-full"` trên host, kiểm lại                       |
| Cột môn học      | khung + tiêu đề "MÔN HỌC"                   | `ol-card padding="sm"`                                                                                          | —                                                                                     |
| Cột môn học      | hàng môn: icon + tên + số đề, một hàng sáng | `ol-sidebar-item [icon] [badge] [active]`                                                                       | số đề vẽ thành badge pill, Figma là chữ xám trơn                                      |
| Cột môn học      | icon môn màu                                | `ol-icon` với icon **đăng ký riêng** (`provideOlIcons`, tiền tố `mon:`) từ SVG Figma                            | bộ icon olkit không có icon môn màu                                                   |
| Bộ lọc           | nút "Tỉnh: Mặc định ▾"                      | `ol-dropdown` + `ol-button color="secondary"` làm trigger                                                       | —                                                                                     |
| Bộ lọc           | popover chip chọn một (tỉnh, nhóm đề)       | `ol-checkbox-radio-group layout="row" role="radiogroup"` + `ol-checkbox-radio-form shape="chip" control="none"` | chip chọn là nền `brand-softer`, Figma là viền navy                                   |
| Bộ lọc           | Trạng thái (4 mục)                          | `ol-dropdown` + `ol-dropdown-item`                                                                              | —                                                                                     |
| Bộ lọc           | ô tìm                                       | `ol-input [leftIcon]` + `ol-icon leftIcon`                                                                      | —                                                                                     |
| Bộ lọc           | đổi lưới ↔ bảng                             | `ol-segmented` 2 option icon                                                                                    | Figma không vẽ nút đổi — xem câu hỏi                                                  |
| Thẻ đề           | khung                                       | `ol-card variant="interactive"`                                                                                 | —                                                                                     |
| Thẻ đề           | nhãn thời lượng "⏱ 120′"                    | `ol-badge shape="pill" leftIcon`                                                                                | **không có màu indigo/pink/amber** — dùng màu theo trạng thái (brand/warning/success) |
| Thẻ đề           | nút Làm ngay / Tiếp tục / Xem kết quả       | `ol-button color="secondary"` (Tiếp tục: `warning outline`) + `ol-icon rightIcon`                               | —                                                                                     |
| Bảng             | khung, hàng                                 | `ol-table hoverable` + `ol-table-row`                                                                           | vỏ bọc, tự viết `<th>/<td>`                                                           |
| Bảng             | tiêu đề cột có sắp xếp                      | `ol-button color="ghost" size="xs"` + icon sắp xếp                                                              | —                                                                                     |
| Bảng             | trạng thái                                  | `ol-badge color="success"/"gray"`                                                                               | —                                                                                     |
| Bảng             | nút mũi tên                                 | `ol-button color="ghost" iconOnly ariaLabel`                                                                    | —                                                                                     |
| Phân trang       | số trang + chọn 20/trang                    | `ol-pagination type="default" [withDropdown]="true" [pageSizeOptions]="[20,50]"`                                | dòng "1–20 trong 412" không có trong component — chữ riêng cạnh nó                    |
| Tải / rỗng / lỗi |                                             | `ol-skeleton` · `ol-empty` · `app-page-state`                                                                   | —                                                                                     |
| Modal hướng dẫn  | khung, tiêu đề, đóng                        | `ol-modal size="lg" title`                                                                                      | —                                                                                     |
| Modal hướng dẫn  | 5 luật                                      | danh sách chữ                                                                                                   | —                                                                                     |
| Modal hướng dẫn  | ô minh hoạ huy chương                       | `ol-icon-shape size="2xl" color="yellow" type="square"`                                                         | nền gradient vàng của Figma không có — dùng nền phẳng                                 |
| Modal hướng dẫn  | Thoát · Bắt đầu                             | `ol-modal-footer` + `ol-button secondary` / `brand`                                                             | —                                                                                     |

**Làm bài**

| khối         | phần tử              | component olkit                                                                                                             | olkit thiếu gì                                            |
| ------------ | -------------------- | --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Thanh trên   | khung                | `ol-card padding="sm"`                                                                                                      | —                                                         |
| Thanh trên   | đồng hồ "01:29:57"   | `ol-icon` + chữ; số tính ở `countdown.ts`                                                                                   | **không có `ol-countdown`** — chỉ là chữ, logic ở service |
| Thanh trên   | Nộp bài              | `ol-button color="warning"` + `ol-icon rightIcon`                                                                           | —                                                         |
| Thống kê     | 3 dòng nhãn–số       | `ol-card` + chữ                                                                                                             | —                                                         |
| Lưới số câu  | 22 ô, 4 trạng thái   | `ol-button size="sm"`: chưa làm `secondary` · đã làm `light` · đang làm `brand` · đánh dấu `warning`                        | **không có component lưới số câu** — ghép từ `ol-button`  |
| Lưới số câu  | chú giải 3 màu       | `ol-badge type="dot"`                                                                                                       | —                                                         |
| Câu hỏi      | "Câu: 1 · #13531556" | chữ                                                                                                                         | —                                                         |
| Câu hỏi      | Báo lỗi              | `ol-button color="ghost" size="xs"` + icon `danger-triangle`                                                                | —                                                         |
| Câu hỏi      | Đánh dấu             | `ol-button color="ghost" size="sm" [ariaPressed]` + icon bookmark                                                           | —                                                         |
| Câu hỏi      | đề (HTML từ API)     | `[innerHTML]` đã qua `DomSanitizer`                                                                                         | —                                                         |
| Đáp án       | 4 hàng A–D, chọn một | `ol-checkbox-radio-group role="radiogroup"` + `ol-checkbox-radio-form shape="card" control="none"`, chữ cái ở slot `[lead]` | chọn là nền `brand-softer`, Figma thêm viền navy 1,5px    |
| Điều hướng   | Câu trước · Câu tiếp | `ol-button secondary` · `ol-button brand`                                                                                   | —                                                         |
| Xác nhận nộp |                      | `DialogService.confirm()` (đã có ở khung)                                                                                   | —                                                         |
| Báo lỗi      | modal                | `ol-modal` + `ol-select` (loại lỗi) + `ol-textarea`                                                                         | Figma Kiểm tra không vẽ — dựng theo MODAL-09 của đặc tả   |

### 4b. Responsive

Ngưỡng theo **bề ngang khối** (`@container`), không theo cửa sổ.

**Danh sách đề**

| khối         | 375px                                                      | 768px (menu trái vừa hiện, cột ~434px)         | 1024px                          | 1440px         |
| ------------ | ---------------------------------------------------------- | ---------------------------------------------- | ------------------------------- | -------------- |
| Hero         | xếp dọc; thẻ "Đề đang làm" xuống dưới, rộng hết            | xếp dọc                                        | 2 cột: chữ trái, thẻ phải 320px | như Figma      |
| Môn học      | `ol-select` "Môn: Toán (412)" trên cùng                    | `ol-select`                                    | cột trái 238px                  | cột trái 238px |
| Bộ lọc       | 3 nút cuộn ngang một hàng; ô tìm hàng riêng, rộng hết      | 3 nút xuống dòng; ô tìm hàng riêng             | một hàng, ô tìm bên phải        | một hàng       |
| Đổi kiểu xem | ẩn — luôn lưới                                             | hiện                                           | hiện                            | hiện           |
| Lưới thẻ     | 1 cột                                                      | 1 cột                                          | 2 cột                           | 3 cột          |
| Bảng         | không dùng (tự về lưới)                                    | cuộn ngang trong khối, cột Tên tối thiểu 240px | đủ cột                          | đủ cột         |
| Phân trang   | chỉ ‹ › + "Trang 3/21" (`type="arrows"`); ẩn chọn số lượng | số trang, ẩn "1–20 trong 412"                  | đủ                              | đủ             |

**Làm bài**

| khối              | 375px                                            | 768px                       | 1024px                    | 1440px         |
| ----------------- | ------------------------------------------------ | --------------------------- | ------------------------- | -------------- |
| Thanh trên        | hàng 1: đồng hồ + Nộp; hàng 2: tên đề cắt 2 dòng | một hàng, tên đề cắt 1 dòng | một hàng                  | như Figma      |
| Thống kê          | ẩn, số gộp vào dải số câu ("13/22 đã làm")       | 3 số một hàng trên dải      | cột trái 270px            | cột trái 270px |
| Lưới số câu       | dải ô cuộn ngang, ô đang làm tự cuộn vào giữa    | dải cuộn ngang              | lưới 5 cột trong cột trái | lưới 5 cột     |
| Nộp bài dưới lưới | ẩn (đã có ở thanh trên)                          | ẩn                          | hiện                      | hiện           |
| Câu hỏi + đáp án  | 1 cột, đệm 16px                                  | 1 cột                       | cột phải                  | cột phải       |
| Trước / Tiếp      | dính đáy màn, trên navbar đáy của khung          | trong khối                  | trong khối                | trong khối     |

Đích bấm tối thiểu 24px. Mọi mốc: tràn ngang trang = 0px.

### 4c. Trạng thái

| vùng         | đang tải                                    | lỗi                                                | rỗng                                                                  |
| ------------ | ------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------- |
| Đề đang làm  | khung xương đúng hình thẻ                   | ẩn thẻ                                             | ẩn thẻ (hero còn một cột)                                             |
| Môn học      | 8 hàng khung xương                          | `app-page-state` + Thử lại                         | "Chưa có môn nào"                                                     |
| Danh sách đề | 6 thẻ / 8 hàng khung xương theo kiểu xem    | `app-page-state` + Thử lại                         | hai loại: "Chưa có đề" · "Không tìm thấy đề phù hợp" + nút Xoá bộ lọc |
| Câu hỏi      | khung xương đề + 4 đáp án                   | `app-page-state` + Thử lại                         | —                                                                     |
| Gửi đáp án   | chỉ báo "Đang lưu…" / "Đã lưu" cạnh đồng hồ | toast lỗi, giữ lựa chọn, thử lại khi chọn câu khác | —                                                                     |
| Nộp bài      | `loading.block('Đang nộp bài…')`            | toast lỗi, không rời trang                         | —                                                                     |

## 5. Quyết định đã chốt

Người dùng chốt 2026-09-30:

- **Route** `/onluyenv4/tu-hoc/kiem-tra` (+ `lam-bai/:testId`, `ket-qua/:testId`)
  — không dùng `/kiem-tra` vì đó là mục của giáo viên.
- **Hai kiểu xem** lưới thẻ và bảng, đổi bằng `ol-segmented`, mặc định lưới;
  dưới 768px bề ngang khối luôn là lưới. Kiểu xem lưu trong query (`?xem=bang`).
- **Luật 2/3 thời gian áp ở giao diện**: nút Nộp khoá tới khi đã qua 2/3
  `duration` tính từ `startTimeByTest`, tooltip ghi còn bao lâu. Hết giờ vẫn tự
  nộp. Ghi đề nghị backend chặn luôn (API tự học chưa có luật này).
- **Chỉ trắc nghiệm A–D** (`typeAnswer=0`). Dạng khác hiện "Dạng câu này chưa
  hỗ trợ trên web" và cho sang câu tiếp.

Mặc định đề xuất (chưa ai phản đối):

- Hết giờ thì **tự nộp**, hiện toast "Đã hết giờ, bài đã được nộp".
- Đồng hồ tính `endTimeByTest − serverTime` lúc nhận câu, rồi đếm theo đồng hồ
  máy — không tin đồng hồ máy người dùng.
- Chọn đáp án thì gửi ngay (`sendanswer`), không có nút "Lưu".
- Rời trang làm bài giữa chừng: `DialogService.confirm` "Thoát khi chưa nộp?";
  bài vẫn ở trạng thái Đang làm, vào lại từ "Đề đang làm" hoặc nút "Tiếp tục".
- Các lối vào đang trỏ `/onluyenv4/kiem-tra` (màn giáo viên) từ phía học sinh
  — dải "Bài kiểm tra thịnh hành", thẻ khám phá "Đề thi thử", ô "lịch thi" ở
  hero — đổi sang `/onluyenv4/tu-hoc/kiem-tra`.

## 6. Còn nợ

- Màn Kết quả: chưa có Figma cho Kiểm tra (Tự luyện có `407:2584`).
- Bốn endpoint thiếu ở mục 3.
- Dạng câu Đúng/Sai 4 ý (`typeAnswer=1`) và coding Tin học chưa hỗ trợ — hiện
  "Dạng câu này chưa hỗ trợ trên web" và cho bỏ qua.
- Bốn chỗ olkit thiếu: đồng hồ đếm ngược, lưới số câu, dòng "x–y trong n" của
  phân trang, màu badge indigo/pink/amber.

## 7. Test

| file                                                                 | gác gì                                                                                       |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `services/countdown.spec.ts`                                         | định dạng giờ, lệch giờ máy chủ, về 0 thì phát hết giờ                                       |
| `models/test-query.spec.ts`                                          | query string ↔ bộ lọc hai chiều, giá trị lạ về mặc định                                      |
| `services/test-list.service.spec.ts` · `test-player.service.spec.ts` | bóc cả hai dạng vỏ, `switchMap` khi đổi lọc nhanh                                            |
| spec từng component có logic                                         | trạng thái nút theo trạng thái đề, lưới số câu 4 trạng thái, chọn đáp án gửi đúng body       |
| `e2e/onluyenv4-tu-hoc-kiem-tra.spec.ts`                              | lọc → mở đề → modal → bắt đầu → trả lời → đánh dấu → nộp; đo tràn ngang 7 mốc cho cả hai màn |

Route con không nằm trong vòng quét của `all-pages-health` (chỉ đọc route cấp
một) — e2e riêng ở trên gác thay.

## 8. Luật khi sửa trang này

_(điền sau khi dựng)_
