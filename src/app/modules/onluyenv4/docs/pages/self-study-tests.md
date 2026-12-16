# Tự học › Kiểm tra — `/onluyenv4/self-study/tests`

Trạng thái: ☑ nghiên cứu (2026-09-30) · ☑ đã chốt (2026-09-30) · ☑ đã dựng ·
☑ đã đo responsive (2026-09-30) · ☑ chuyển cấu trúc core/shared/features (2026-10-05) ·
☐ đã merge

## 1. Route

| URL (`/onluyenv4/…`)               | component                                                                                        | vai (`canMatch`) | trong khung? |
| ---------------------------------- | ------------------------------------------------------------------------------------------------ | ---------------- | ------------ |
| `self-study`                       | `PlaceholderPage` — hub Tự học **chưa dựng**                                                     | student          | có           |
| `self-study/tests`                 | `Tests` — môn đầu tiên                                                                           | student          | có           |
| `self-study/tests/:subjectId`      | `Tests` — môn trên đường dẫn                                                                     | student          | có           |
| `self-study/tests/:testId/attempt` | `TestPlayer`, `canDeactivate: leavePlayerGuard`                                                  | student          | có           |
| `self-study/tests/:testId/result`  | `TestResult` — màn kết quả v2 (top bar sáng + sidebar trái + cột chi tiết, theo ảnh mẫu image-8) | student          | có           |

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
    │   ├── test-guide-modal/            modal "Hướng dẫn làm bài kiểm tra"
    │   └── subject-locked-modal/        modal "Môn học chưa được mở" (môn chưa có gói)
    ├── components/                      dùng chung các màn thi
    │   ├── player-header/               header navy 2 hàng (hs + email · đồng hồ + trực tuyến + Nộp)
    │   ├── question-view/               đề + đáp án A–D / Đúng-Sai, chế độ review có Đúng/Sai + điểm x/y + lời giải
    │   ├── question-navigator/          footer vòng tròn số câu (chỉ màn làm bài)
    │   ├── result-sidebar/              sidebar kết quả v2: điểm /10, điểm theo phần, thống kê, lưới câu theo phần, legend, in đề
    │   └── exam-watermark/              watermark mã hs chéo mờ (SVG data URI)
    ├── test-player/                     làm bài xếp dọc (rời trang khi chưa nộp → core/guards/leave-player.guard.ts)
    │   └── report-question-modal/       Báo lỗi
    └── test-result/                     xem kết quả v2: top bar sáng + sidebar trái + 24 câu review, không footer vòng tròn, không watermark
shared/models/subject.icons.ts           12 icon môn SVG — SINH từ Figma, đừng sửa tay
shared/models/subject.types.ts
shared/models/test.types.ts              TestItem · TestStatus · TestFilterValues · TestViewMode…
shared/models/exam-student.ts           hs1 / hs177@onluyen.edu.vn — mẫu cho header thi + watermark
core/data/tests.json · test-builder.ts|spec.ts   sinh + lọc đề, hàm thuần
core/data/subjects.json · subjects-data.ts       12 môn + số đề
shared/utils/countdown.ts|spec.ts        đếm ngược theo giờ "máy chủ" (không còn luật 2/3 — bỏ 2026-11-25)
shared/utils/test-query.ts|spec.ts       bộ lọc ↔ query string
shared/utils/test-status.ts|spec.ts      8 trạng thái → 3 nhãn/nút
shared/utils/subject-key.ts|spec.ts      mã môn → tên icon môn
core/services/test-session.store.ts|spec.ts   phiên làm bài trong bộ nhớ (@Injectable)
src/assets/images/onluyenv4/test-hero-pattern.svg   hoạ tiết hero (21 KB)
e2e/onluyenv4-self-study-tests.spec.ts
```

## 3. Dữ liệu mẫu

**`core/data/tests.json`**

| khoá                        | nội dung                                                                                                                                                                                                                  | ghi chú                                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `provinces[]`               | 11 tỉnh                                                                                                                                                                                                                   | popover lọc tỉnh                                                                                       |
| `testGroups[]`              | 5 nhóm đề (giữa/cuối kì 1–2, chuyên đề)                                                                                                                                                                                   | popover lọc nhóm                                                                                       |
| `schools[]` · `durations[]` | 11 trường · 45/60/90/120 phút                                                                                                                                                                                             | nguyên liệu sinh tên + thời lượng đề                                                                   |
| `resumeTest`                | đề mẫu đang làm: Nguyễn Khuyến – An Giang, cuối kì 1, `answered: 13`, `minutesLeft: 42`                                                                                                                                   | khớp Figma                                                                                             |
| `questions[]`               | 24 câu: 22 trắc nghiệm A–D (Phần 1) + 2 Đúng/Sai 4 ý (Phần 2, thêm 2026-11-16), HTML + `correct` (đáp án đúng) + `explanation` (lời giải, tự tạo 2026-11-16; câu 6 không có lời giải để hiện trạng thái "không lời giải") | dùng chung mọi đề; đáp án đúng KHÔNG trả về lúc làm bài (xem §5); mỗi câu có `sectionId`/`sectionName` |

**`core/data/subjects.json`** — 12 môn THPT + số đề (Toán 412…) + `isAccess`.
`isAccess: false` ở **4 môn cuối** (KTPL, QPAN, Công nghệ, Tin học) = người học
chưa có gói mở môn đó — đúng bằng 4 khoá khoá ở màn Bài giảng (`courses.json`,
trường `hasPackage`): cùng một người học thì cùng một bộ gói.

Đề **SINH** bằng `test-builder.ts` theo chỉ số (không random): ~2.500 đề cho 12
môn; cứ 7 đề có 1 đề "Đã làm", đề mẫu "Đang làm". Tỉnh và nhóm đề nằm trong
`hashtags` (`tinh:<cityId>` · `nhom:<code>`).

`TestSessionStore` giữ phiên làm bài **trong bộ nhớ**: trả lời, đi câu khác,
quay lại vẫn còn; nộp xong đề chuyển "Đã làm" ở danh sách (signal `version`).
**Tải lại trình duyệt là mất** — không có máy chủ.

Nộp bài thì `submit()` snapshot kết quả vào `lastResults` (`result(testId)`:
đúng/sai từng câu + điểm từng câu (`earnedPoints`) + danh sách phần
(`sections`) + giờ bắt đầu/nộp (`startedAt`/`submittedAt`)) rồi mới xóa phiên
— màn kết quả đọc snapshot này, vào thẳng `/result` khi chưa nộp thì chỉ thấy
"Chưa có kết quả". Câu Đúng/Sai đúng khi đúng hết 4 ý; điểm = số ý đúng / 4 ×
điểm câu.

## 4. Bố cục

### 4a. Khối → component olkit

**Danh sách đề**

| khối                   | component olkit                                                                               | lệch Figma / olkit thiếu                                                                                                                                                                               |
| ---------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Khung hero             | `section` + `bg-[#DBEAFE]` + SVG hoạ tiết + mascot khi không có bài đang làm                  | `ol-card` không đổi được nền (nền ở thẻ trong), `ol-jumbotron` không có bố cục 2 cột. Dark mode giữ `dark:bg-brand-soft`                                                                               |
| Thẻ "Đề đang làm"      | `ol-card` · `ol-icon-shape square brand` · `ol-progress` · `ol-button brand`                  | —                                                                                                                                                                                                      |
| Cột môn học            | `ol-card` + `ol-sidebar-item [routerLink] [icon] [active]`                                    | tên dài bị cắt 1 dòng (Figma 2 dòng), tên đủ trong `title`; không hiện số đề của môn                                                                                                                   |
| Dòng môn chưa có gói   | `<button>` tự dựng + `ol-icon` (icon môn + ổ khoá), chữ `text-body-subtle`, không nền         | `ol-sidebar-item` không dùng được: có `routerLink` thì ra `<a>` (mở tab mới là vào được), bỏ `routerLink` thì ra `<div>` (Tab không tới); `[disabled]` kèm `pointer-events-none` nên không bấm nổi     |
| Modal môn chưa có gói  | `ol-modal size="sm" icon="lock" iconColor="yellow"` + 2 `ol-button`                           | cùng hình dạng với `app-course-locked-modal` của màn Bài giảng, khác danh từ và lời hứa (đề thay vì bài giảng)                                                                                         |
| Icon môn               | `ol-icon` + icon đăng ký riêng `mon:<môn>`                                                    | bộ icon olkit không có icon môn màu                                                                                                                                                                    |
| Hàng nút thẻ đề đã làm | 2 × `ol-button` trong lưới 3 cột (`col-span-2` cho nút chính)                                 | `ol-button` không có chế độ "chia tỉ lệ"; đệm ngang phải bóp bằng `[&>button.px-4]:px-1!` vì `isolation.css` ghi `px` với `!important`                                                                 |
| Ô chọn môn (màn hẹp)   | `ol-select`                                                                                   | —                                                                                                                                                                                                      |
| 3 nút lọc              | `ol-dropdown [label]` (nút trigger có sẵn)                                                    | —                                                                                                                                                                                                      |
| Popover chip           | `ol-checkbox-radio-group layout="row"` + `ol-checkbox-radio-form shape="chip" control="none"` | chip chọn nền `brand-softer`, Figma viền navy                                                                                                                                                          |
| Trạng thái             | `ol-dropdown-item [selected]`                                                                 | —                                                                                                                                                                                                      |
| Ô tìm                  | `ol-input [leftIcon]`                                                                         | —                                                                                                                                                                                                      |
| Lưới/Bảng              | `ol-segmented`                                                                                | Cùng hàng với ô tìm (bản cũ: hàng riêng dưới bộ lọc)                                                                                                                                                   |
| Thẻ đề                 | `ol-card` · pill thời lượng riêng · `ol-button`                                               | nhãn thời lượng màu theo thời lượng, token nền: 45 `bg-success` · 60 `bg-orange` · 90 `bg-purple` · 120 `bg-pink` · khác `bg-dark` (`ol-badge` chỉ có 6 màu ngữ nghĩa; đổi từ bậc 500 ngày 2026-12-08) |
| Bảng                   | `ol-table` + `ol-table-row` · `ol-badge` · `ol-button ghost iconOnly`                         | tiêu đề cột là `ol-button ghost` để bấm sắp xếp                                                                                                                                                        |
| Phân trang             | `ol-select` (số lượng) · `ol-pagination` · chữ "1–20 trong 412"                               | dòng "x–y trong n" olkit không có; hàng dùng grid `1fr auto 1fr` vì host `ol-pagination` là `block w-full`                                                                                             |
| Rỗng                   | `ol-empty`                                                                                    | —                                                                                                                                                                                                      |
| Modal hướng dẫn        | `ol-modal` · `ol-icon-shape 2xl yellow` · `ol-button`                                         | ô minh hoạ nền phẳng, Figma gradient                                                                                                                                                                   |

**Làm bài (xếp dọc, từ 2026-11-16 — theo ảnh trang thi kythi.onluyen.io)**

| khối                     | component olkit                                                                                                                 | lệch Figma / olkit thiếu                                                                                                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Header thi (navy 2 hàng) | `header` nền `bg-brand` (#2B4182 = brand-700) · chữ trắng · `ol-button warning` Nộp · nút icon tự vẽ (xem lệch)                 | **không có `ol-countdown`** — đồng hồ là chữ, logic ở `countdown.ts`; `ol-button` không có ghost trắng nên nút icon (thoát/fullscreen) là `<button>` + Tailwind `text-white hover:bg-white/15` |
| Câu hỏi xếp dọc          | mỗi câu một `ol-card` (`question-view`), tất cả câu trên một trang cuộn; tiêu đề `Câu N \| (X điểm)` (điểm đỏ)                  | bỏ kiểu một-câu-một-trang + lưới số câu bên trái (user chốt 2026-11-16)                                                                                                                        |
| Footer vòng tròn số câu  | `question-navigator` sticky đáy: vòng tròn/câu — chưa làm `light` · đã làm `brand` · đang xem `brand` viền · đánh dấu `warning` | **không có component vòng tròn số câu** — tự vẽ bằng `ol-button [pill]="true"`                                                                                                                 |
| Watermark                | `exam-watermark`: mã hs chéo mờ, SVG data URI làm `background-image`                                                            | cần kiểm chứng sanitizer giữ `url(data:image/svg+xml,…)` (spec của watermark gác)                                                                                                              |
| Báo lỗi · Đánh dấu       | `ol-button ghost` (+ `ariaPressed`)                                                                                             | —                                                                                                                                                                                              |
| Đáp án                   | `ol-checkbox-radio-group role="radiogroup"` + `ol-checkbox-radio-form shape="card"`, chữ cái ở slot `lead`                      | chọn là nền `brand-softer`, Figma viền navy 1,5px; chế độ review: đáp án đúng xanh, đáp án chọn sai đỏ, kèm lời giải                                                                           |
| Dạng câu chưa hỗ trợ     | `ol-empty`                                                                                                                      | —                                                                                                                                                                                              |
| Xác nhận nộp / rời trang | `DialogService.confirm()`                                                                                                       | —                                                                                                                                                                                              |
| Báo lỗi                  | `ol-modal` · `ol-select` · `ol-textarea`                                                                                        | Figma Kiểm tra không vẽ — theo MODAL-09 đặc tả                                                                                                                                                 |

**Xem kết quả v2** (2026-11-16, theo ảnh mẫu image-8 — thay layout v1
header navy + card tóm tắt + footer vòng tròn + watermark; player giữ nguyên)

| khối                  | component olkit                                                                                                                                                                                                                                                                                                             | lệch Figma / olkit thiếu                                                                                                   |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Top bar sáng          | nút "‹ Quay lại" + tên đề ở giữa (lấy từ `TestInfo.title`, không hard-code)                                                                                                                                                                                                                                                 | —                                                                                                                          |
| Sidebar trái          | `result-sidebar`: điểm lớn `/10` · điểm theo phần (`ol-progress`, ≥80% xanh · ≥50% vàng · dưới đỏ) · thống kê (đúng/sai/tổng/điểm/thời gian/tốc độ/độ chính xác) · lưới câu theo từng phần (ô tròn xanh đúng · đỏ sai · xám chưa làm, ô đang xem viền đậm, bấm để cuộn tới câu) · legend · 3 link in                        | in đề đợt này chỉ toast "Chưa hỗ trợ in trong bản xem trước" (in thật + print stylesheet theo từng loại là hạng mục riêng) |
| Câu review            | `question-view` chế độ review: ✓/✗/○ + `Câu N \| #số` + `(Điểm số: x/y)` + nhãn dạng câu + lời giải "✦ Giải đáp" (câu không có lời giải thì không hiện khối này); MCQ: đáp án chọn tô theo đúng/sai, đáp án đúng xanh + "Đáp án đúng"; Đúng/Sai: mỗi ý một hàng, pill Đúng/Sai + ✓/✗, ý sai hiện thêm pill đáp án đúng xanh | —                                                                                                                          |
| Chưa nộp mà vào thẳng | `ol-empty` "Chưa có kết quả"                                                                                                                                                                                                                                                                                                | —                                                                                                                          |

Sidebar xếp trên nội dung ở màn hẹp. Số liệu sidebar tính từ data thật
(không copy số ảnh mẫu — số trong ảnh mẫu tự mâu thuẫn nhau).

### 4b. Responsive

Ngưỡng theo **bề ngang khối** (`@container`). Bề ngang cột nội dung ≠ cửa sổ:
menu trái hiện từ 768px ăn ~334px.

| ngưỡng khối    | danh sách                                                                       | làm bài                                            |
| -------------- | ------------------------------------------------------------------------------- | -------------------------------------------------- |
| < 440px        | 1 cột thẻ                                                                       | header thi 2 hàng gọn, footer vòng tròn cuộn ngang |
| ≥ 440px        | 2 cột thẻ                                                                       | —                                                  |
| ≥ 640px        | hiện hàng "N đề · Lưới/Bảng", bảng dùng được; phân trang đủ số + "Số lượng xem" | header thi đủ 2 hàng                               |
| ≥ 700px        | 3 cột thẻ                                                                       | —                                                  |
| ≥ 720px (hero) | hero 2 cột, thẻ đề đang làm 320px bên phải                                      | —                                                  |
| ≥ 900px        | cột môn học 240px bên trái (dưới ngưỡng: `ol-select`)                           | câu xếp dọc, footer vòng tròn sticky đáy           |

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
| Cột môn học  | môn chưa có gói    | chữ nhạt + ổ khoá; bấm → modal           |

Không có trạng thái đang tải / lỗi mạng / "Đang lưu…" (gỡ cùng tầng API 2026-10-01).

## 5. Quyết định đã chốt

Người dùng chốt 2026-09-30:

- **Route** riêng của Tự học — không dùng `/assessments` (mục của giáo viên). Slug tiếng Anh từ 2026-10-01.
- **Hai kiểu xem** lưới/bảng, mặc định lưới, dưới 640px bề ngang khối luôn lưới.
- ~~**Luật 2/3 thời gian áp ở giao diện**~~ — **ĐÃ BỎ (user chốt 2026-11-25,
  xem nhóm quyết định mới ở cuối §5)**: luật cũ khoá nút Nộp tới khi qua 2/3
  `duration` tính từ `startTime`; tooltip ghi còn bao lâu. Hết giờ vẫn tự nộp.
- **Chỉ trắc nghiệm A–D.** Dạng khác hiện "Dạng câu này chưa hỗ trợ trên web".

Người dùng chốt 2026-11-16 (màn kết quả v2 theo ảnh mẫu image-8 + doc SC01–SC06):

- **Kết quả v2**: top bar sáng + sidebar trái (điểm /10, điểm theo phần,
  thống kê, lưới câu theo phần, legend, 3 link in) + cột chi tiết; bỏ footer
  vòng tròn + watermark ở màn kết quả. Đợt này chỉ làm layout (mục 5 của
  review SC01–SC06); thông tin định danh, trạng thái phụ, số liệu tổng quan
  tách riêng là hạng mục riêng, cần lệnh sau. In đề đợt này chỉ toast
  "chưa hỗ trợ" — in thật là hạng mục riêng.
- **Dạng câu Đúng/Sai**: `typeAnswer` thêm `'trueFalse'`; mỗi ý là một option
  có đáp án đúng + lựa chọn của học sinh; điểm theo ý (điểm câu / 4). Player
  cũng vẽ dạng này (segmented Đúng/Sai từng ý, chọn/đổi được, lưu vào store).
- **Khái niệm phần thi**: câu có `sectionId`/`sectionName`; đề mẫu có 2 phần
  (Phần 1: 22 trắc nghiệm, Phần 2: 2 Đúng/Sai) — tổng 24 câu.

Người dùng chốt 2026-11-16 (màn kiểm tra theo ảnh trang thi kythi.onluyen.io):

- **Làm bài xếp dọc tất cả câu trên một trang** (bỏ một-câu-một-trang + lưới số câu bên trái); footer thành vòng tròn số câu; header navy 2 hàng.
- **Modal Làm bài cỡ lớn 896px** (`ol-modal size="lg"`).
- **Đáp án + lời giải mẫu tự tạo** cho màn kết quả (mock trước đây không có đáp án đúng/lời giải).
- Khung thi (`chrome: 'exam'`): route attempt/result dùng `header: { variant: 'none', chrome: 'exam' }` — khung ẩn sidebars + navbar đáy, khe cột về 0, bỏ `pb-24`; màn tự vẽ header/footer.
- Đáp án đúng KHÔNG lộ lúc làm bài: `store.question()` trả câu không có `correctOptionId`/`explanation`; chỉ snapshot kết quả sau khi nộp mới có.

Người dùng chốt 2026-11-25 (bỏ luật khóa nộp 2/3):

- **Nộp bài được ở bất kỳ thời điểm, thời gian nào** — không cần qua 2/3
  thời gian mới được nộp. Bấm "Nộp bài" lúc nào cũng mở pop-up xác nhận;
  bấm "Nộp bài" trong pop-up mới nộp thật. Hết giờ vẫn tự nộp, không hỏi.
- Toast nộp sớm (Stitch Q8) bị gỡ hẳn — không còn trường hợp "nộp sớm".
- Luật #5 trong modal hướng dẫn đổi thành "Bạn có thể nộp bài bất cứ lúc
  nào trước khi hết giờ." (4 luật đầu giữ nguyên văn Figma).
- Helper luật 2/3 trong `countdown.ts` (`secondsUntilSubmit`, `formatWait`,
  `formatMinutesSeconds`) đã gỡ; chỉ giữ đếm ngược + hết giờ tự nộp.

Người dùng chốt 2026-12-15 (thẻ đề đã làm có thêm nút "Làm lại"):

- Thẻ ở trạng thái **"Xem kết quả"** mang hai nút trên **cùng một hàng**:
  "Làm lại" **1/3** bên trái, "Xem kết quả" **2/3** bên phải. Hai trạng thái
  còn lại ("Làm ngay", "Tiếp tục") vẫn một nút chiếm trọn bề ngang.
- Nút "Làm lại" **chỉ có chữ, không icon**: icon mũi tên vòng ăn thêm ~20px,
  đúng bằng phần làm ô 1/3 không đủ chỗ cho chữ ở các khổ thường gặp.
- **Mọi nút cao bằng nhau**, kể cả so với thẻ một nút — cùng cỡ `base`
  (`h-10`). Chỉ **đệm ngang** bị bóp còn 4px, thứ không đổi diện mạo vì nút
  đã `w-full` nên chữ luôn nằm giữa ô; nó chỉ hạ bề rộng tối thiểu của nút.
- Bóp đệm phải viết `[&>button.px-4]:px-1!`: `isolation.css` của thư viện ghi
  `ol-button > button.px-4 { padding-left: … !important }` (chống
  `* { padding: 0 }` của reset ngoài), nên `[&>button]:px-2` **thua im lặng**
  — build xanh, class có trong DOM, đệm vẫn 16px.
- Tên trợ năng đi qua **input `[ariaLabel]`** của `ol-button`, không phải
  `[attr.aria-label]`: thuộc tính đặt lên host nằm ngoài thẻ `<button>` thật
  nên trình đọc màn hình không lấy.
- **Làm lại là việc không hoàn tác được** (`TestSessionStore.start()` dựng
  phiên mới, xoá kết quả cũ) nên phải **hỏi lại** trước: hộp "Làm lại bài
  kiểm tra?" → modal hướng dẫn → màn làm bài. Cùng lối hỏi với nút "Làm lại"
  ở màn Kết quả. Hộp hỏi dùng lại `pendingTest` + `guideOpen` của luồng "Làm
  ngay" để chỉ có MỘT đường vào màn làm bài.
- Mốc bố cục đo theo **chính hàng nút** (`@container` đặt ở lớp bọc hàng),
  không theo khối danh sách: bề ngang THẺ không đơn điệu theo bề ngang khối
  (lưới thẻ tụt 3 cột → 2 cột ở mốc 700px, nên khối 700px cho thẻ hẹp hơn
  khối 640px). Đo trên Chrome 2026-12-15: dưới `@[185px]` hai nút xếp dọc vì
  ô 1/3 không đủ 58px cho chữ (375px → 39px, 768px → 54px).

Người dùng chốt 2026-12-15 (môn chưa có gói):

- Môn người học **chưa có gói** vẫn đứng **đúng chỗ** trong cột "Môn học" —
  không lọc đi, không dồn xuống cuối: người học tìm môn theo thứ tự quen thuộc,
  xáo lại thì họ tưởng môn biến mất, mà giấu đi thì họ không biết có môn đó để
  mà mua.
- **Ba dấu hiệu** cho dòng đó: tên môn **nhạt đi một bậc** (`text-body-subtle`,
  rê chuột đậm lại `text-body`), **ổ khoá ở mép phải**, và bấm vào thì **mở
  modal** "Môn học chưa được mở" thay vì đi tới danh sách đề. Một dấu hiệu là
  không đủ: chữ nhạt mất tác dụng ở chế độ tương phản cao, ổ khoá nhỏ và nằm ở
  mép, còn "bấm vào mới biết" thì đã muộn. Trình đọc màn hình không thấy cái
  nào trong ba — nên `aria-label` mang chữ "chưa có gói" ngay sau tên môn.
- **KHÔNG tô nền ô môn** (sửa bản đầu, vốn dùng `bg-neutral-tertiary`): bốn môn
  khoá nằm liền nhau ở cuối cột nên nền xám gộp chúng thành một mảng đặc, trông
  như một nhóm riêng của danh sách chứ không như bốn môn cùng hàng với tám môn
  trên. Chữ dừng ở `text-body-subtle` (gray-500, ~4,8:1 trên nền trắng của thẻ)
  chứ không xuống `text-fg-disabled` (gray-400, ~2,9:1 — dưới ngưỡng AA).
- **Icon môn giữ nguyên màu** — icon môn là hình nhiều màu xuất từ Figma, mỗi
  môn chỉ có MỘT bản, không có bản xám để đổi sang; làm mờ thì hình nhoè thành
  một vệt khó nhận ra môn, mà nhận ra môn mới là việc của nó.
- Dòng khoá là `<button>` **tự dựng**, không phải `ol-sidebar-item`: có
  `routerLink` thì nó ra `<a>` — liên kết chết vẫn mở được bằng chuột giữa hay
  "Mở ở tab mới", tức là còn đường vòng; bỏ `routerLink` thì nó ra `<div>` —
  Tab không tới được. Hình học của dòng chép từ `itemClasses()` của
  `ol-sidebar-item` (hằng `ROW_SHAPE`): đổi bên nào cũng phải đối chiếu bên kia.
- Ở màn hẹp (ô chọn), mục khoá **vẫn chọn được** chứ không đặt `disabled`:
  `OlSelect.selectItem()` bỏ qua hẳn mục disabled nên người học bấm vào mà màn
  hình đứng im, không có chỗ nào nói vì sao. Chọn xong thì ô **trở lại** môn
  đang xem rồi modal mở.
- "Xem gói học tập" đi tới `/onluyenv4/profile` (cùng quyết định với màn Bài
  giảng — đổi thì đổi cả hai): `/onluyenv4/plus` mới chỉ là `PlaceholderPage`.
- **Rào ở lớp giao diện**: gõ thẳng `…/tests/TINTHPT` lên thanh địa chỉ vẫn xem
  được danh sách đề của môn khoá. Chặn lối đó cần route guard đọc quyền thật từ
  API — xem §6.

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

- Màn **Kết quả** đã làm lại v2 2026-11-16 theo ảnh mẫu image-8 (chưa có Figma cho Kiểm tra; Tự luyện có `407:2584`). Còn nợ theo review SC01–SC06: thông tin định danh (tên đề/phần thi), trạng thái phụ (loading/lỗi/gửi/thất bại), số liệu tổng quan tách riêng, in đề thật.
- Hub `/onluyenv4/self-study` chưa dựng.
- Môn chưa có gói mới chặn ở **giao diện**: chưa có route guard, nên đường dẫn
  gõ tay `…/tests/<mã môn khoá>` vẫn mở được danh sách đề. Cần quyền thật từ API.
- `app-subject-locked-modal` (màn này) và `app-course-locked-modal` (màn Bài
  giảng) cùng hình dạng, khác danh từ. Gộp được khi có màn bán gói thật — lúc đó
  mới biết hai hộp có còn nói khác nhau nữa không.
- Chưa hỗ trợ code Tin học (`typeAnswer=1`).
- olkit thiếu: đồng hồ đếm ngược, lưới số câu, dòng "x–y trong n" của phân
  trang, màu badge indigo/hồng/cam, biến thể ghost trắng cho nút icon trên nền tối (nút icon header thi phải tự vẽ bằng `<button>` + Tailwind — xem spec màn thi).
- Sắp xếp ở bảng chỉ trong trang hiện tại.

## 7. Test

| file                                                                                                                                              | gác gì                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `shared/utils/countdown.spec.ts`                                                                                                                  | định dạng giờ, lệch giờ máy (không còn test luật 2/3 — bỏ 2026-11-25)                                                                                                                                                                                                                                                                                                                                                                                                                |
| `core/services/test-session.store.spec.ts`                                                                                                        | đề đang làm 13/24, vào lại không đếm lại giờ, bắt đầu → Đang làm, trả lời/đánh dấu/nộp, câu cuối, đề không tồn tại, nộp snapshot kết quả (chấm + điểm từng câu, phần thi, giờ bắt đầu/nộp), trả lời Đúng/Sai từng ý + chấm theo ý, câu khi làm bài không lộ đáp án đúng                                                                                                                                                                                                              |
| `core/data/test-builder.spec.ts`                                                                                                                  | 412 đề, phân trang, lọc tỉnh, đề An Giang không lọt lọc Hà Nội, tìm không dấu, overrides, ổn định khi tải lại                                                                                                                                                                                                                                                                                                                                                                        |
| `shared/utils/test-query.spec.ts`                                                                                                                 | query ↔ bộ lọc hai chiều, giá trị lạ về mặc định, khoá tiếng Anh                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `shared/utils/test-status.spec.ts`                                                                                                                | 8 trạng thái → 3 nhãn                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `tests/*/…spec.ts`                                                                                                                                | thẻ đề: nút theo trạng thái · lưới số câu: màu, nhãn trợ năng, `aria-current` · câu hỏi: HTML, chọn đáp án, khoá Trước/Tiếp, dạng chưa hỗ trợ                                                                                                                                                                                                                                                                                                                                        |
| `tests/{test-filters,test-table,test-hero,resume-test-card,test-guide-modal,report-question-modal}/…spec.ts`                                      | nhãn + phát bộ lọc, tìm khi nộp; sắp theo cột + `aria-sort`; thẻ đề đang làm 13/24; modal mở/đóng hai chiều + cỡ base 672px, Báo lỗi cắt khoảng trắng                                                                                                                                                                                                                                                                                                                                |
| `subject-list/…spec.ts`                                                                                                                           | `list`: liên kết theo môn, mục đang chọn; `select`: nhãn chỉ là tên môn, chỉ phát khi đổi môn · môn chưa có gói: là `<button>` không phải `<a>`, ổ khoá ở mép phải, icon môn giữ màu, nhãn trợ năng "chưa có gói", thiếu `isAccess` thì vẫn khoá, ô chọn trả về môn cũ                                                                                                                                                                                                               |
| `subject-locked-modal/…spec.ts`                                                                                                                   | mở/đóng hai chiều, tên môn ở thân chứ không ở tiêu đề, không có tên thì nói chung chung, ổ khoá vàng từ bộ icon lõi, lời hộp nói về ĐỀ chứ không phải bài giảng, Đóng ≠ Xem gói                                                                                                                                                                                                                                                                                                      |
| `pages/tests/tests.spec.ts`                                                                                                                       | 20 thẻ, "1–20 trong 412", modal trước khi làm, ghi bộ lọc lên đường dẫn · môn chưa có gói: MỘT hộp cho cả màn, đóng thì xoá môn đang giữ, "Xem gói" đóng trước rồi mới sang Hồ sơ · làm lại: hỏi trước khi đi, huỷ thì xoá đề đang chờ, xác nhận → hướng dẫn → màn làm bài, xác nhận rỗng không nổ                                                                                                                                                                                   |
| `components/{player-header,question-view,question-navigator,exam-watermark,result-sidebar}/…spec.ts` + `pages/{test-player,test-result}/…spec.ts` | header navy 2 hàng (hs + email, đồng hồ, trực tuyến, Nộp) · câu xếp dọc + chọn/đánh dấu/cuộn tới câu · footer vòng tròn · watermark · player Đúng/Sai (segmented từng ý) · kết quả v2: sidebar (điểm /10, thống kê, lưới 2 phần, in → toast), thẻ câu điểm x/y + pill Đúng/Sai + lời giải (câu 6 không lời giải), vào thẳng khi chưa nộp → rỗng · nộp được bất kỳ lúc nào (bỏ luật khóa 2/3, 2026-11-25), **hết giờ tự nộp**, đề không tồn tại                                       |
| `layouts/main-layout/main-layout.spec.ts`                                                                                                         | khung thi: sidebars ẩn, khe cột 0, bỏ `pb-24`, rời route thì khung thường trở lại                                                                                                                                                                                                                                                                                                                                                                                                    |
| `e2e/onluyenv4-self-study-tests.spec.ts`                                                                                                          | luồng bấm thật (lọc, tìm, bảng, đổi môn, modal, làm bài, rời trang) + tràn ngang 7 mốc × 2 màn · môn chưa có gói: chữ nhạt hơn + không nền riêng + tương phản ≥ 4,5:1 (đo độ sáng WCAG), ổ khoá sát mép phải, icon môn không bị làm mờ, không href nào trỏ tới môn khoá, Tab + Enter, Esc, "Xem gói" → Hồ sơ, ô chọn ở màn hẹp · thẻ đề đã làm: tỉ lệ 1:2 trên một hàng ở 1024/1280/1440/1920, xếp dọc không cắt chữ ở 375/768, mọi nút cao bằng nhau, hỏi lại → hướng dẫn → làm bài |
| `components/submit-confirm-modal/…spec.ts` + `pages/test-result-overview/…spec.ts` + `pages/test-result/test-result.spec.ts` (footer)             | pop-up nộp: 3 hàng số liệu + mascot, Nộp → tổng quan, Tiếp tục làm bài → đóng, hết giờ tự nộp · tổng quan: 4 box pastel + bảng theo phần 3 cột (chỉ khi nhiều phần) từ data thật, 1 phần không có bảng, chưa nộp → rỗng, Thoát / Xem chi tiết / Làm lại (modal hướng dẫn → làm lại) · chi tiết: footer 6 trạng thái (đúng/sai, đang chọn ring, đã lưu chấm), Quay lại → tổng quan                                                                                                    |

Đã tiêm lỗi (2026-09-30 và lại 2026-10-01 sau khi bỏ tầng API): bỏ luật 2/3 và
tắt tự nộp → 3 test đỏ; hoàn nguyên.

## 8. Luật khi sửa trang này

- Bộ lọc danh sách đề chỉ đọc/ghi qua đường dẫn (`test-query.ts`); không giữ bản sao trong signal riêng.
- Đổi bất kỳ bộ lọc nào khác `page` thì về trang 1.
- Danh sách đề và thẻ "Đề đang làm" là `computed()` đọc `store.version()` — thay đổi phiên phải `bump()` để danh sách tính lại.
- Đồng hồ làm bài tính theo `serverTime` của câu; mỗi lần mở câu phải đặt lại cả độ lệch lẫn `tick`.
- Nộp bài được ở bất kỳ thời điểm nào — không khóa theo thời gian; bấm Nộp luôn mở pop-up xác nhận; hết giờ thì tự nộp, không hỏi (quy định mới 2026-11-25, bỏ luật khóa 2/3).
- Dữ liệu mẫu chỉ ở `core/data/tests.json` và `core/data/subjects.json`; đề sinh bằng `test-builder.ts`, không viết tay.
- Trạng thái đề đổi trong phiên chỉ nằm trong `TestSessionStore`; `test-builder.ts` giữ thuần (nhận overrides làm tham số).
- Tên icon môn chỉ sinh trong `shared/models/subject.icons.ts`/`shared/utils/subject-key.ts`; không viết `'mon:…'` ở template hay bảng có chữ "icon" trong tên (guard `check:icons` sẽ báo ma).
- Không viết chuỗi trong `[name]="'…'"` ở template (guard coi là tên icon) — đưa vào `computed()`.
- `ol-pagination` có host `w-full`: không đặt nó trong hàng flex cùng thứ khác, dùng grid.
- Ngưỡng bố cục của hai màn theo `@container`; đổi ngưỡng thì đo lại 7 mốc bằng e2e responsive.
- Route con mới dưới `self-study` phải có ca trong `e2e/onluyenv4-self-study-tests.spec.ts` (hoặc file e2e của màn con) — `all-pages-health` không quét route con.
- Hoạ tiết hero lấy lại từ Figma thì phải cắt nhóm chữ/thẻ trong symbol `Watermarks`.

## 9. Màn kiểm tra tổng quan (2026-11-20)

Spec: `docs/pages/exam-overview-spec.md`. Header làm bài thêm tên đề
(`player-header` input `title`, hàng 2 `{title} · {subject} | Ngày thi`).
Footer liệt kê 1 hàng theo phần (`question-navigator` nhóm theo phần, bấm
nhãn phần cuộn tới câu đầu phần; 1 phần giữ nguyên vòng tròn phẳng).
Pop-up nộp bài (`submit-confirm-modal`, `ol-modal` base 672, mascot
`submit-mascot.svg`) chỉ khi chưa hết giờ; hết giờ tự nộp. Màn tổng quan
mới ở `tests/:testId/result` (`test-result-overview`: điểm /10 đổi màu theo mốc + format vi-VN, 4 box pastel, bảng theo phần 3 cột chỉ khi nhiều phần, mascot 2 SVG theo điểm + câu động viên 4 band điểm (9–10 random 1 trong 2 câu), confetti khi ≥8 điểm (<5 không confetti), Xem chi tiết / Làm lại / Thoát); chi tiết ở
`result/detail` thêm footer 6 trạng thái, "đã lưu" = câu đã đánh dấu lúc làm
bài. Đề mẫu 1 phần `TOANTHPT-2` (15 phút, 10 MCQ) để đi được cả 2 trường hợp.

## 10. Code lại màn kiểm tra theo thiết kế Stitch (2026-11-23)

Spec: `docs/pages/exam-stitch-spec.md` (Q1–Q20, user duyệt 2026-11-23).
Nguồn: export Stitch `stitch_onluyen_testing_flow_ux.zip` (SC01/SC02/SC03/
SC05×2/SC06) + `~/workspace/stitch-exam/RESEARCH.md`. Code lại bằng
component ol-* (không copy HTML Stitch), giữ logic thật phía dưới.

- SC01: quy tắc 14px, badge số tròn 24px, mascot lên trước trên mobile;
  KHÔNG thêm thẻ thông tin đề, mascot giữ `guide-mascot.svg` (Q4).
- SC02: header chip email/clock `bg-brand-800`, hàng 2 nối "·", đồng hồ
  không đổi màu khi sắp hết giờ; watermark 0.05; thẻ câu có trạng thái lưu,
  nút bookmark pill, "Báo lỗi" text, nhắc "Còn N ý chưa chọn"; tiêu đề phần
  (`shared/utils/section-label.ts`); nút Nộp luôn bấm được, nộp bất cứ lúc nào trước khi hết giờ (luật khóa nộp 2/3 + toast vàng nộp sớm đã bỏ 2026-11-25); rời bài mở
  pop-up "Rời khỏi bài làm?"; footer pill đặc + chấm vàng + ring + nút cuộn/
  "Mở rộng" sheet theo phần; đề 1 phần ẩn pill nhãn phần ở màn làm bài + sheet "Mở rộng" (2026-11-27).
- SC03: nhãn "đã làm/chưa làm", icon linear 20px, hộp số liệu có viền.
- SC05: làm lại 2026-11-26 theo file `index.html` user gửi (thay pháo hoa + căn giữa dọc Q2): topbar trong suốt + thẻ trắng bo 32px + mascot 2 SVG theo điểm (user 2026-11-27: <5 low `0-5.svg`, ≥5 high `9-10.svg`, thay canvas cú vẫy tay — `waving-owl.ts` + fix cụt tai `owlFit()` đã xóa); câu động viên 4 band theo điểm (0–<5 / 5–<7 / 7–<9 / 9–10 random 1 trong 2 câu, Q17 mới); điểm đổi màu theo mốc (≥8 `#007a55`, ≥6.5 `#2b4182`, ≥5 `#b87a00`, <5 `#ec003f`) + format vi-VN tối đa 2 thập phân, không giữ số 0 cuối; 4 box pastel (cạnh dưới đặc); bảng `<table>` thường, 3 cột Phần thi | Đúng | Sai | Bỏ qua (bỏ cột Tổng số câu, cột "Chưa làm" → "Bỏ qua"; chỉ SC06 còn "Chưa làm") + chỉ số "x/y" cuối thanh (format vi-VN); nút pill 52px 3D (mobile actions sticky đáy); confetti canvas chỉ khi ≥8 điểm (<5 không confetti); sóng 220px; font Baloo 2 cho nhãn điểm; "Làm lại"
  → pop-up xác nhận → modal hướng dẫn.
- SC06: BỎ footer (Q1); chỉ lưới sidebar (ô 32px, ring, chấm vàng, mờ 40% khi bị lọc); sidebar thẻ trắng, bỏ thanh theo phần (Q15); số câu đúng phần cùng hàng tên phần (căn phải), tên phần đậm, điểm tổng nổi bật; chip lọc khôi phục 2026-11-26 (nhãn "Bỏ qua" thay "Chưa làm"); thẻ tóm tắt mobile; layout `max-w-[1440px]` 12 cột; thống kê sidebar 7 mục 2026-11-26 — BỎ "Tổng số câu"/"Tổng điểm đạt", THÊM "Số câu bỏ qua"; số câu đúng phần màu xanh lá (2026-11-26: đổi từ điểm đạt/tổng sang số câu đúng/tổng, vd 14/22); đề 1 phần ẩn tên phần ở màn chi tiết (tiêu đề nhóm sidebar + pill nhãn phần, chỉ giữ caption hướng dẫn, 2026-11-26).
- SC06 (vòng fix 3): bấm ô cuối sidebar phải tô ring đúng ô cuối — xem
  `shared/utils/visible-question.ts` (`pickVisibleQuestion` + đáy trang).
