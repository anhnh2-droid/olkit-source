# Tự học › Kiểm tra — `/onluyenv4/self-study/tests`

Trạng thái: ☑ nghiên cứu (2026-09-30) · ☑ đã chốt (2026-09-30) · ☑ đã dựng ·
☑ đã đo responsive (2026-09-30) · ☑ chuyển cấu trúc core/shared/features (2026-10-05) ·
☐ đã merge

## 1. Route

| URL (`/onluyenv4/…`)               | component                                       | vai (`canMatch`) | trong khung? |
| ---------------------------------- | ----------------------------------------------- | ---------------- | ------------ |
| `self-study`                       | `PlaceholderPage` — hub Tự học **chưa dựng**    | student          | có           |
| `self-study/tests`                 | `Tests` — môn đầu tiên                          | student          | có           |
| `self-study/tests/:subjectId`      | `Tests` — môn trên đường dẫn                    | student          | có           |
| `self-study/tests/:testId/attempt` | `TestPlayer`, `canDeactivate: leavePlayerGuard` | student          | có           |
| `self-study/tests/:testId/result`  | `TestResult` — màn kết quả mới (theo ảnh trang thi kythi.onluyen.io) | student | có |

`self-study` trong `onluyenv4.routes.ts` có `canMatch: [roleGuard(['student'])]`
và `loadChildren` → `features/self-study/self-study.routes.ts`
(`SELF_STUDY_ROUTES`). Màn con mới của Tự học thêm dòng vào file này.

Môn là **đoạn đường dẫn** (mỗi môn là một liên kết thật trong cột môn học);
bộ lọc còn lại là query string:

| tham số         | ý nghĩa                            | mặc định (không ghi lên link) |
| --------------- | ---------------------------------- | ----------------------------- |
| `province`      | `cityId` tỉnh                      | rỗng = mọi tỉnh               |
| `group`         | mã nhóm đề (`CUOI_HK1`…)           | rỗng = mọi nhóm               |
| `status`        | 0 chưa làm · 1 đang làm · 2 đã làm | rỗng = mọi trạng thái         |
| `q`             | từ khoá, so khớp không dấu         | rỗng                          |
| `page` · `size` | trang · số đề mỗi trang (20 / 50)  | 1 · 20                        |
| `view`          | `table` = bảng                     | lưới                          |

**Nguồn thiết kế** — Figma `OckDRYqRuFcR2w0itFWLS6`, trang `8:3` "↳ Tự học":

| khung                                 | node                                                                                                                                                            |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Danh sách đề — lưới thẻ               | `458:35089` (có ô tìm), `459:41789` (biến thể)                                                                                                                  |
| Danh sách đề — bảng + modal hướng dẫn | `438:13582`, modal `452:22029`                                                                                                                                  |
| Làm bài                               | `431:3607`                                                                                                                                                      |
| Popover lọc tỉnh · nhóm đề            | `475:8053` · `452:17058`                                                                                                                                        |
| Component                             | Subject row `448:3375` · Table row `448:3412` · Đáp án `448:3417`/`448:3422` · Ô số câu `448:3436` · Icon môn `454:3984`…`454:4239` · Hoạ tiết hero `452:29141` |

Figma **chỉ có bản 1440px**; bản 375/768px theo mục 4b (đã duyệt).
Đặc tả sản phẩm: `docs-ol-web/16-ui-spec/04-test-player.md`.

## 2. Thư mục và file

```
features/self-study/
├── self-study.routes.ts                 route cả nhóm + đăng ký icon môn (provideEnvironmentInitializer)
└── pages/                               mỗi thư mục: <tên>.ts · .html · .spec.ts
    ├── tests/                           danh sách đề
    │   ├── subject-list/                cột môn (`list`) / ô chọn môn (`select`)
    │   ├── test-hero/                   tiêu đề + hoạ tiết + thẻ đề đang làm
    │   ├── resume-test-card/            thẻ "Đề đang làm"
    │   ├── test-filters/                ô tìm + Lưới/Bảng ở hàng trên, 3 bộ lọc + nút xóa ở hàng dưới
    │   ├── test-card/                   thẻ đề
    │   ├── test-table/                  bảng đề, sắp xếp trong trang
    │   └── test-guide-modal/            modal "Hướng dẫn làm bài kiểm tra"
    ├── components/                      dùng chung các màn thi
    │   ├── player-header/               header navy 2 hàng (hs + email · đồng hồ + trực tuyến + Nộp)
    │   ├── question-view/               đề + đáp án A–D, chế độ review có Đúng/Sai + lời giải
    │   ├── question-navigator/          footer vòng tròn số câu (attempt + review)
    │   └── exam-watermark/              watermark mã hs chéo mờ (SVG data URI)
    ├── test-player/                     làm bài xếp dọc (rời trang khi chưa nộp → core/guards/leave-player.guard.ts)
    │   └── report-question-modal/       Báo lỗi
    └── test-result/                     xem kết quả: tóm tắt điểm + 22 câu review + footer trạng thái
shared/models/subject.icons.ts           12 icon môn SVG — SINH từ Figma, đừng sửa tay
shared/models/subject.types.ts
shared/models/test.types.ts              TestItem · TestStatus · TestFilterValues · TestViewMode…
shared/models/exam-student.ts           hs1 / hs177@onluyen.edu.vn — mẫu cho header thi + watermark
core/data/tests.json · test-builder.ts|spec.ts   sinh + lọc đề, hàm thuần
core/data/subjects.json · subjects-data.ts       12 môn + số đề
shared/utils/countdown.ts|spec.ts        đếm ngược theo giờ "máy chủ", luật 2/3
shared/utils/test-query.ts|spec.ts       bộ lọc ↔ query string
shared/utils/test-status.ts|spec.ts      8 trạng thái → 3 nhãn/nút
shared/utils/subject-key.ts|spec.ts      mã môn → tên icon môn
core/services/test-session.store.ts|spec.ts   phiên làm bài trong bộ nhớ (@Injectable)
src/assets/images/onluyenv4/test-hero-pattern.svg   hoạ tiết hero (21 KB)
e2e/onluyenv4-self-study-tests.spec.ts
```

## 3. Dữ liệu mẫu

**`core/data/tests.json`**

| khoá                        | nội dung                                                                                | ghi chú                              |
| --------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------ |
| `provinces[]`               | 11 tỉnh                                                                                 | popover lọc tỉnh                     |
| `testGroups[]`              | 5 nhóm đề (giữa/cuối kì 1–2, chuyên đề)                                                 | popover lọc nhóm                     |
| `schools[]` · `durations[]` | 11 trường · 45/60/90/120 phút                                                           | nguyên liệu sinh tên + thời lượng đề |
| `resumeTest`                | đề mẫu đang làm: Nguyễn Khuyến – An Giang, cuối kì 1, `answered: 13`, `minutesLeft: 42` | khớp Figma                           |
| `questions[]`               | 22 câu trắc nghiệm A–D, HTML + `correct` (đáp án đúng) + `explanation` (lời giải, tự tạo 2026-11-16) | dùng chung mọi đề; đáp án đúng KHÔNG trả về lúc làm bài (xem §5) |

**`core/data/subjects.json`** — 12 môn THPT + số đề (Toán 412…).

Đề **SINH** bằng `test-builder.ts` theo chỉ số (không random): ~2.500 đề cho 12
môn; cứ 7 đề có 1 đề "Đã làm", đề mẫu "Đang làm". Tỉnh và nhóm đề nằm trong
`hashtags` (`tinh:<cityId>` · `nhom:<code>`).

`TestSessionStore` giữ phiên làm bài **trong bộ nhớ**: trả lời, đi câu khác,
quay lại vẫn còn; nộp xong đề chuyển "Đã làm" ở danh sách (signal `version`).
**Tải lại trình duyệt là mất** — không có máy chủ.

Nộp bài thì `submit()` snapshot kết quả vào `lastResults` (`result(testId)`:
đúng/sai từng câu + điểm) rồi mới xóa phiên — màn kết quả đọc snapshot này,
vào thẳng `/result` khi chưa nộp thì chỉ thấy "Chưa có kết quả".

## 4. Bố cục

### 4a. Khối → component olkit

**Danh sách đề**

| khối                 | component olkit                                                                               | lệch Figma / olkit thiếu                                                                                                             |
| -------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Khung hero           | `section` + `bg-[#DBEAFE]` + SVG hoạ tiết + mascot khi không có bài đang làm                  | `ol-card` không đổi được nền (nền ở thẻ trong), `ol-jumbotron` không có bố cục 2 cột. Dark mode giữ `dark:bg-brand-soft`             |
| Thẻ "Đề đang làm"    | `ol-card` · `ol-icon-shape square brand` · `ol-progress` · `ol-button brand`                  | —                                                                                                                                    |
| Cột môn học          | `ol-card` + `ol-sidebar-item [routerLink] [icon] [active]`                                    | tên dài bị cắt 1 dòng (Figma 2 dòng), tên đủ trong `title`; không hiện số đề của môn                                                 |
| Icon môn             | `ol-icon` + icon đăng ký riêng `mon:<môn>`                                                    | bộ icon olkit không có icon môn màu                                                                                                  |
| Ô chọn môn (màn hẹp) | `ol-select`                                                                                   | —                                                                                                                                    |
| 3 nút lọc            | `ol-dropdown [label]` (nút trigger có sẵn)                                                    | —                                                                                                                                    |
| Popover chip         | `ol-checkbox-radio-group layout="row"` + `ol-checkbox-radio-form shape="chip" control="none"` | chip chọn nền `brand-softer`, Figma viền navy                                                                                        |
| Trạng thái           | `ol-dropdown-item [selected]`                                                                 | —                                                                                                                                    |
| Ô tìm                | `ol-input [leftIcon]`                                                                         | —                                                                                                                                    |
| Lưới/Bảng            | `ol-segmented`                                                                                | Cùng hàng với ô tìm (bản cũ: hàng riêng dưới bộ lọc)                                                                                 |
| Thẻ đề               | `ol-card` · pill thời lượng riêng · `ol-button`                                               | nhãn thời lượng màu theo thời lượng, cùng bậc 500: 45 emerald · 60 orange · 90 purple · 120 pink (`ol-badge` chỉ có 6 màu ngữ nghĩa) |
| Bảng                 | `ol-table` + `ol-table-row` · `ol-badge` · `ol-button ghost iconOnly`                         | tiêu đề cột là `ol-button ghost` để bấm sắp xếp                                                                                      |
| Phân trang           | `ol-select` (số lượng) · `ol-pagination` · chữ "1–20 trong 412"                               | dòng "x–y trong n" olkit không có; hàng dùng grid `1fr auto 1fr` vì host `ol-pagination` là `block w-full`                           |
| Rỗng                 | `ol-empty`                                                                                    | —                                                                                                                                    |
| Modal hướng dẫn      | `ol-modal` · `ol-icon-shape 2xl yellow` · `ol-button`                                         | ô minh hoạ nền phẳng, Figma gradient                                                                                                 |

**Làm bài (xếp dọc, từ 2026-11-16 — theo ảnh trang thi kythi.onluyen.io)**

| khối                     | component olkit                                                                                            | lệch Figma / olkit thiếu                                             |
| ------------------------ | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Header thi (navy 2 hàng) | `header` nền `bg-brand` (#2B4182 = brand-700) · chữ trắng · `ol-button warning` Nộp · nút icon tự vẽ (xem lệch) | **không có `ol-countdown`** — đồng hồ là chữ, logic ở `countdown.ts`; `ol-button` không có ghost trắng nên nút icon (thoát/fullscreen) là `<button>` + Tailwind `text-white hover:bg-white/15` |
| Câu hỏi xếp dọc          | mỗi câu một `ol-card` (`question-view`), tất cả câu trên một trang cuộn; tiêu đề `Câu N \| (X điểm)` (điểm đỏ) | bỏ kiểu một-câu-một-trang + lưới số câu bên trái (user chốt 2026-11-16) |
| Footer vòng tròn số câu  | `question-navigator` sticky đáy: vòng tròn/câu — chưa làm `light` · đã làm `brand` · đang xem `brand` viền · đánh dấu `warning` | **không có component vòng tròn số câu** — tự vẽ bằng `ol-button [pill]="true"` |
| Watermark                | `exam-watermark`: mã hs chéo mờ, SVG data URI làm `background-image`                                      | cần kiểm chứng sanitizer giữ `url(data:image/svg+xml,…)` (spec của watermark gác) |
| Báo lỗi · Đánh dấu       | `ol-button ghost` (+ `ariaPressed`)                                                                        | —                                                                    |
| Đáp án                   | `ol-checkbox-radio-group role="radiogroup"` + `ol-checkbox-radio-form shape="card"`, chữ cái ở slot `lead` | chọn là nền `brand-softer`, Figma viền navy 1,5px; chế độ review: đáp án đúng xanh, đáp án chọn sai đỏ, kèm lời giải |
| Dạng câu chưa hỗ trợ     | `ol-empty`                                                                                                 | —                                                                    |
| Xác nhận nộp / rời trang | `DialogService.confirm()`                                                                                  | —                                                                    |
| Báo lỗi                  | `ol-modal` · `ol-select` · `ol-textarea`                                                                   | Figma Kiểm tra không vẽ — theo MODAL-09 đặc tả                       |

**Xem kết quả**

| khối                     | component olkit                                                                                            | lệch Figma / olkit thiếu                                             |
| ------------------------ | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Tóm tắt điểm             | số câu đúng/tổng + điểm + `ol-progress`                                                                    | —                                                                    |
| Câu review               | `question-view` chế độ review: trạng thái Đúng/Sai/Chưa làm + lời giải                                    | —                                                                    |
| Footer trạng thái        | `question-navigator` chế độ review: vòng tròn xanh đúng · đỏ sai · xám chưa làm                           | —                                                                    |
| Chưa nộp mà vào thẳng    | `ol-empty` "Chưa có kết quả"                                                                              | —                                                                    |

### 4b. Responsive

Ngưỡng theo **bề ngang khối** (`@container`). Bề ngang cột nội dung ≠ cửa sổ:
menu trái hiện từ 768px ăn ~334px.

| ngưỡng khối    | danh sách                                                                       | làm bài                                     |
| -------------- | ------------------------------------------------------------------------------- | ------------------------------------------- |
| < 440px        | 1 cột thẻ                                                                       | header thi 2 hàng gọn, footer vòng tròn cuộn ngang |
| ≥ 440px        | 2 cột thẻ                                                                       | —                                           |
| ≥ 640px        | hiện hàng "N đề · Lưới/Bảng", bảng dùng được; phân trang đủ số + "Số lượng xem" | header thi đủ 2 hàng                            |
| ≥ 700px        | 3 cột thẻ                                                                       | —                                           |
| ≥ 720px (hero) | hero 2 cột, thẻ đề đang làm 320px bên phải                                      | —                                           |
| ≥ 900px        | cột môn học 240px bên trái (dưới ngưỡng: `ol-select`)                           | câu xếp dọc, footer vòng tròn sticky đáy        |

Theo cửa sổ (đo 2026-09-30): cột môn hiện từ **1280px**
(ở 1024px cột nội dung chỉ ~690px). Khung tối đa 1024px như Figma.

**Dính khi cuộn:** cột môn học (desktop) `sticky top-0 pt-4` (thẻ bắt đầu ở
16px, ngang ô search), tối đa `100vh - 1rem`
kèm cuộn trong để màn thấp vẫn tới được môn cuối; ô chọn môn (màn hẹp) dính
dưới thanh trên của khung (`max-md:top-16`, desktop `top-4`); thanh lọc dính
dưới vùng phía trên nó (màn hẹp `116px` mobile / `68px` md+, màn rộng `xl:top-0
xl:pt-4` — nền phủ kín mép trên viewport, nội dung vẫn bắt đầu ở 16px ngang
hàng sidebar), nền `bg-neutral-secondary`, `z-20` (dưới header mobile
`z-30`). Top của thanh lọc dùng mốc cửa sổ, KHÔNG dùng container query:
container gần nhất của nó là `<section>` (≤768px) nên `@[900px]` không bao giờ
khớp và từng làm thanh lọc dính lệch 68px ở desktop. Trước đây thanh lọc dính
từ `top-4` nên thẻ đề chui qua khoảng trống 0–16px phía trên và hiện lửng phía
trên thanh lọc khi cuộn — bản này phủ kín khoảng đó (ô chọn môn màn vừa cũng
`md:top-0 md:pt-4` tương tự). Lưới dùng `content-start` (`align-content:
start`) để các hàng luôn dồn lên đầu, không bị dàn đều khi container cao hơn
nội dung.

### 4c. Trạng thái rỗng

| vùng         | khi nào            | hiện gì                                  |
| ------------ | ------------------ | ---------------------------------------- |
| Đề đang làm  | không có đề dở     | ẩn thẻ, hiện mascot thay chỗ card        |
| Danh sách đề | bộ lọc không ra đề | "Không tìm thấy đề phù hợp" + Xoá bộ lọc |
| Danh sách đề | môn chưa có đề     | "Chưa có đề kiểm tra"                    |
| Làm bài      | đề không tồn tại   | "Không tìm thấy bài kiểm tra"            |

Không có trạng thái đang tải / lỗi mạng / "Đang lưu…" (gỡ cùng tầng API 2026-10-01).

## 5. Quyết định đã chốt

Người dùng chốt 2026-09-30:

- **Route** riêng của Tự học — không dùng `/assessments` (mục của giáo viên). Slug tiếng Anh từ 2026-10-01.
- **Hai kiểu xem** lưới/bảng, mặc định lưới, dưới 640px bề ngang khối luôn lưới.
- **Luật 2/3 thời gian áp ở giao diện**: cả hai nút Nộp khoá tới khi qua 2/3
  `duration` tính từ `startTime`; tooltip ghi còn bao lâu. Hết giờ vẫn tự nộp.
- **Chỉ trắc nghiệm A–D.** Dạng khác hiện "Dạng câu này chưa hỗ trợ trên web".

Người dùng chốt 2026-11-16 (màn kiểm tra theo ảnh trang thi kythi.onluyen.io):

- **Làm bài xếp dọc tất cả câu trên một trang** (bỏ một-câu-một-trang + lưới số câu bên trái); footer thành vòng tròn số câu; header navy 2 hàng.
- **Modal Làm bài cỡ lớn 896px** (`ol-modal size="lg"`).
- **Đáp án + lời giải mẫu tự tạo** cho màn kết quả (mock trước đây không có đáp án đúng/lời giải).
- Khung thi (`chrome: 'exam'`): route attempt/result dùng `header: { variant: 'none', chrome: 'exam' }` — khung ẩn sidebars + navbar đáy, khe cột về 0, bỏ `pb-24`; màn tự vẽ header/footer.
- Đáp án đúng KHÔNG lộ lúc làm bài: `store.question()` trả câu không có `correctOptionId`/`explanation`; chỉ snapshot kết quả sau khi nộp mới có.

Mặc định đã dựng:

- Hết giờ **tự nộp không hỏi**, toast "Đã hết giờ, bài đã được nộp".
- Đồng hồ = `endTimeByTest − giờ máy chủ`; độ lệch giờ máy chủ lưu lúc nhận câu,
  `tick` đặt lại cùng lúc (không thì lệch tới 1 giây — spec bắt được).
- Chọn đáp án **ghi ngay** vào `TestSessionStore` — không có nút Lưu.
- Rời màn làm bài khi chưa nộp → hỏi "Thoát khi chưa nộp bài?"; nút huỷ ghi
  "Làm tiếp".
- Đề chưa làm → modal hướng dẫn; đề đang làm / "Làm tiếp" → vào thẳng; đề đã
  làm → trang kết quả.
- Lối vào từ trang chủ học sinh (dải bài kiểm tra thịnh hành, thẻ "Đề thi thử",
  ô "lịch thi" ở hero) trỏ `/onluyenv4/self-study/tests`.
- Icon môn đăng ký bằng `provideEnvironmentInitializer` của route — `provideOlIcons`
  không dùng được vì `OlIconService` là service gốc.
- Hoạ tiết hero: SVG Figma đã **cắt bỏ lớp chữ và thẻ** mà symbol `Watermarks`
  kèm theo (bản xuất đầu làm chữ hero hiện hai lần, chồng lệch).

Đo trên Chrome 2026-09-30 (cổng 4310, cả hai màn, 320 · 375 · 768 · 1024 ·
1280 · 1440 · 1920px): tràn ngang **0px** mọi mốc, **0** nút ra ngoài khung,
**0** lỗi console, 12/12 icon môn vẽ ra SVG.

## 6. Còn nợ

- Màn **Kết quả** đã dựng mới 2026-11-16 theo ảnh trang thi kythi.onluyen.io (chưa có Figma cho Kiểm tra; Tự luyện có `407:2584`).
- Hub `/onluyenv4/self-study` chưa dựng.
- Chưa hỗ trợ Đúng/Sai 4 ý (`typeAnswer=1`) và code Tin học.
- olkit thiếu: đồng hồ đếm ngược, lưới số câu, dòng "x–y trong n" của phân
  trang, màu badge indigo/hồng/cam, biến thể ghost trắng cho nút icon trên nền tối (nút icon header thi phải tự vẽ bằng `<button>` + Tailwind — xem spec màn thi).
- Sắp xếp ở bảng chỉ trong trang hiện tại.

## 7. Test

| file                                                                                                                       | gác gì                                                                                                                                                        |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shared/utils/countdown.spec.ts`                                                                                           | định dạng giờ, lệch giờ máy, luật 2/3 đúng mốc 60′/90′                                                                                                        |
| `core/services/test-session.store.spec.ts`                                                                                 | đề đang làm 13/22, vào lại không đếm lại giờ, bắt đầu → Đang làm, trả lời/đánh dấu/nộp, câu cuối, đề không tồn tại, nộp snapshot kết quả (chấm + điểm), câu khi làm bài không lộ đáp án đúng |
| `core/data/test-builder.spec.ts`                                                                                           | 412 đề, phân trang, lọc tỉnh, đề An Giang không lọt lọc Hà Nội, tìm không dấu, overrides, ổn định khi tải lại                                                 |
| `shared/utils/test-query.spec.ts`                                                                                          | query ↔ bộ lọc hai chiều, giá trị lạ về mặc định, khoá tiếng Anh                                                                                              |
| `shared/utils/test-status.spec.ts`                                                                                         | 8 trạng thái → 3 nhãn                                                                                                                                         |
| `tests/*/…spec.ts`                                                                                                         | thẻ đề: nút theo trạng thái · lưới số câu: màu, nhãn trợ năng, `aria-current` · câu hỏi: HTML, chọn đáp án, khoá Trước/Tiếp, dạng chưa hỗ trợ                 |
| `tests/{test-filters,test-table,test-hero,resume-test-card,test-guide-modal,report-question-modal}/…spec.ts` | nhãn + phát bộ lọc, tìm khi nộp; sắp theo cột + `aria-sort`; thẻ đề đang làm 13/22; modal mở/đóng hai chiều + cỡ lg 896px, Báo lỗi cắt khoảng trắng |
| `subject-list/…spec.ts`                                                                                                    | `list`: liên kết theo môn, mục đang chọn; `select`: nhãn chỉ là tên môn, chỉ phát khi đổi môn                                                                 |
| `pages/tests/tests.spec.ts`                                                                                                | 20 thẻ, "1–20 trong 412", modal trước khi làm, ghi bộ lọc lên đường dẫn                                                                                       |
| `components/{player-header,question-view,question-navigator,exam-watermark}/…spec.ts` + `pages/{test-player,test-result}/…spec.ts` | header navy 2 hàng (hs + email, đồng hồ, trực tuyến, Nộp) · câu xếp dọc + chọn/đánh dấu/cuộn tới câu · footer vòng tròn · watermark · kết quả: chấm đúng/sai + lời giải, vào thẳng khi chưa nộp → rỗng · khoá nộp 2/3, **hết giờ tự nộp**, đề không tồn tại |
| `layouts/main-layout/main-layout.spec.ts`                                                                                      | khung thi: sidebars ẩn, khe cột 0, bỏ `pb-24`, rời route thì khung thường trở lại |
| `e2e/onluyenv4-self-study-tests.spec.ts`                                                                                   | luồng bấm thật (lọc, tìm, bảng, đổi môn, modal, làm bài, rời trang) + tràn ngang 7 mốc × 2 màn                                                                |

Đã tiêm lỗi (2026-09-30 và lại 2026-10-01 sau khi bỏ tầng API): bỏ luật 2/3 và
tắt tự nộp → 3 test đỏ; hoàn nguyên.

## 8. Luật khi sửa trang này

- Bộ lọc danh sách đề chỉ đọc/ghi qua đường dẫn (`test-query.ts`); không giữ bản sao trong signal riêng.
- Đổi bất kỳ bộ lọc nào khác `page` thì về trang 1.
- Danh sách đề và thẻ "Đề đang làm" là `computed()` đọc `store.version()` — thay đổi phiên phải `bump()` để danh sách tính lại.
- Đồng hồ làm bài tính theo `serverTime` của câu; mỗi lần mở câu phải đặt lại cả độ lệch lẫn `tick`.
- Luật 2/3 thời gian khoá CẢ HAI nút Nộp (thanh trên và dưới lưới số câu); hết giờ thì bỏ qua luật và tự nộp.
- Dữ liệu mẫu chỉ ở `core/data/tests.json` và `core/data/subjects.json`; đề sinh bằng `test-builder.ts`, không viết tay.
- Trạng thái đề đổi trong phiên chỉ nằm trong `TestSessionStore`; `test-builder.ts` giữ thuần (nhận overrides làm tham số).
- Tên icon môn chỉ sinh trong `shared/models/subject.icons.ts`/`shared/utils/subject-key.ts`; không viết `'mon:…'` ở template hay bảng có chữ "icon" trong tên (guard `check:icons` sẽ báo ma).
- Không viết chuỗi trong `[name]="'…'"` ở template (guard coi là tên icon) — đưa vào `computed()`.
- `ol-pagination` có host `w-full`: không đặt nó trong hàng flex cùng thứ khác, dùng grid.
- Ngưỡng bố cục của hai màn theo `@container`; đổi ngưỡng thì đo lại 7 mốc bằng e2e responsive.
- Route con mới dưới `self-study` phải có ca trong `e2e/onluyenv4-self-study-tests.spec.ts` (hoặc file e2e của màn con) — `all-pages-health` không quét route con.
- Hoạ tiết hero lấy lại từ Figma thì phải cắt nhóm chữ/thẻ trong symbol `Watermarks`.
