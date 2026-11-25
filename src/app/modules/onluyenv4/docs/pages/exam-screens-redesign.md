# Spec — Sửa 3 màn kiểm tra (olkit / onluyenv4)

Nhánh: `QLSP` (không bao giờ merge vào `master` — việc của vinhnm).
Phạm vi: chỉ trong `src/app/modules/onluyenv4/`. Không commit `.serena/`.
Ảnh mẫu: `~/workspace/user/media_library/image/image-7.png` (trang thi thật kythi.onluyen.io).
Tài liệu hiện có: `docs/pages/self-study-tests.md` (cập nhật sau khi làm xong).

> Đã xác minh trên code thật nhánh QLSP HEAD `2d4dac70` ngày 2026-11-16 15:25
> (md5 của 8 file khớp bản khảo sát; guide-modal live đúng bản redesign 04/11:
> gap-8, text-base, guide-mascot.svg, không có dòng "Đề:").

## Quyết định đã chốt (user)

- 2026-11-16 14:54 — Màn làm bài: **xếp dọc tất cả câu trên một trang** như ảnh
  (bỏ kiểu một-câu-một-trang + lưới số câu bên trái).
- 2026-11-16 15:02 — Modal Làm bài: đổi sang **cỡ lớn 896px** (`size="lg"`).
- 2026-11-16 15:02 — Đáp án + lời giải mẫu cho màn kết quả: **tự tạo**.

## 1. Pop-up khi bấm Làm bài (test-guide-modal)

File: `features/self-study/pages/tests/test-guide-modal/test-guide-modal.html`
Lib: `ol-modal` — size map đã xác minh: sm `max-w-md` 448 / base `max-w-2xl` 672 /
lg `max-w-4xl` 896 / xl `max-w-6xl` 1152 / 2xl `max-w-7xl` 1280.
Đo trước đây: dialog hiện tại 670×436 (1440×900); ảnh mẫu của user ~801×673.

- Đổi `size="base"` → `size="lg"` (896px).
- Kiểm tra lại lề theo DS card: backdrop `p-4` (16px 4 phía), body/header/footer
  của modal (`p-3`?) — lề trên/dưới/trái/phải phải đều, không lệch như hiện tại.
- Giữ nguyên nội dung + footer Thoát/Bắt đầu (đã redesign 04/11, không sửa lại).
- Acceptance: dialog rộng tối đa 896px, lề đều 4 phía ở 1440 và 390; spec cũ vẫn xanh.

## 2. Màn làm bài (test-player) — xếp dọc tất cả câu

Route: `tests/:testId/attempt` (Figma `431:3607`).
File: `features/self-study/pages/test-player/` (`test-player.html/.ts`,
`player-header/`, `question-view/`, `question-navigator/`).

Hiện tại: một câu một trang; ≥900px cột trái 270px (thống kê + lưới số câu),
câu hỏi bên phải; <900px lưới số câu thành dải cuộn ngang trên câu hỏi.
`player-header` nằm trong header khung (`header: { variant: 'custom' }`).

Đổi thành (theo ảnh mẫu):

- **Header navy 2 hàng**, màu `#2B4182` (= brand-700, đúng token DS):
  hàng 1: `hs1` + chip email `hs177@onluyen.edu.vn`, `Toán | Ngày thi: 16/11/2026`;
  hàng 2 (hoặc phải): đồng hồ đếm ngược + chấm xanh `Đang trực tuyến` +
  nút `Nộp bài` (trắng) + icon fullscreen. Giữ đồng hồ + luật nộp hiện tại
  (xem dưới). Header dính đỉnh khi cuộn.
- **Tất cả câu xếp dọc trên một trang cuộn**: mỗi câu là một `question-view`
  (dạng `ol-card padding="lg"` như hiện tại) xếp chồng lên nhau. Bỏ nút
  Câu trước/Câu tiếp trong từng thẻ; giữ Báo lỗi + Đánh dấu từng câu.
  Tiêu đề mỗi câu: `Câu N | (X điểm)` — số điểm màu đỏ như ảnh.
  Đáp án radio dạng plain như ảnh (không ép card nếu DS cho phép plain;
  nếu DS chỉ có card thì giữ card — kiểm tra `ol-checkbox-radio-form` trước).
- **Watermark** `hs1` chéo mờ trên nền trang câu hỏi (CSS, `pointer-events: none`,
  không che nội dung).
- **Footer vòng tròn số câu** (thay lưới số câu bên trái): dải sticky dưới cùng,
  mỗi câu một vòng tròn — trạng thái: đã làm / chưa làm / đang đánh dấu.
  Bấm vòng tròn cuộn tới câu đó. Nút Nộp bài vẫn ở header (và có thể thêm ở footer).
- Giữ nguyên luật nghiệp vụ: chọn đáp án ghi ngay vào `TestSessionStore`
  (không nút Lưu); ~~khóa nộp tới 2/3 thời gian (`submitHint`)~~ — **ĐÃ BỎ
  (user chốt 2026-11-25: nộp được bất cứ lúc nào)**; hết giờ tự nộp;
  dialog xác nhận nộp; `leavePlayerGuard` hỏi khi thoát chưa nộp.
- Số câu hiển thị = số câu thật của đề mẫu (mock hiện 22 câu), không hard-code 5
  như ảnh mẫu (ảnh chỉ có 5 câu).

## 3. Màn xem kết quả — dựng mới

Route: `tests/:testId/result` — hiện là `PlaceholderPage` trong
`self-study.routes.ts`. Thay bằng component mới (vd `pages/test-result/`).

- **Giống màn làm bài** (header navy 2 hàng + câu xếp dọc + watermark), nhưng:
  - Mỗi câu thêm **trạng thái đúng/sai** (đúng: xanh + đáp án đúng; sai: đỏ +
    đáp án đã chọn sai + đáp án đúng) và **lời giải** bên dưới đáp án.
  - **Footer cập nhật trạng thái từng câu**: vòng tròn số câu tô theo
    đúng (xanh) / sai (đỏ) / chưa làm (xám).
  - Đầu trang: tóm tắt điểm (số câu đúng / tổng, điểm nếu tính được).
  - Không cho sửa đáp án; nút quay về danh sách đề.
- **Dữ liệu — bắt buộc**: mock hiện KHÔNG có đáp án đúng/lời giải.
  `QuestionDetail` (`shared/models/test.types.ts`) chỉ có
  `{stepId, stepNextId, stepIndex, totalStep, numberQuestion, question,
  typeAnswer, options[{id, content}], userOptionId, startTimeByTest,
  endTimeByTest, serverTime}`.
  - Thêm `correctOptionId?: string` + `explanation?: string` (hoặc field tương đương).
  - Tự tạo đáp án đúng + lời giải mẫu cho mọi câu của đề mẫu (lời giải toán
    thật, khớp nội dung từng câu — không viết chung chung).
  - `TestSessionStore.submit()` hiện **xóa session** (`sessions.delete(testId)`)
    rồi mới chuyển sang trang kết quả → màn kết quả sẽ không còn đáp án để hiển thị.
    Dev phải snapshot đáp án + đáp án đúng thành `lastResult` (hoặc giữ session
    tới khi xem xong kết quả) trước khi xóa.

## Quy tắc DS + QA (bắt buộc)

- Dùng component `ol-*` của lib trước — đọc API thật, không tự chế component
  mới khi lib đã có (skill `olkit_library_first`).
- Token DS, không hard-code màu ngoài `#2B4182` (= brand-700) và các precedent đã có.
- Nút edchat-ai (sparkle ở mép phải ảnh mẫu) KHÔNG phải olkit — không đụng tới.
- Typecheck + lint + unit test + build phải xanh 100% mới commit. Viết/sửa spec
  (`*.spec.ts`) cho component mới/sửa rồi chạy test ngay.
- Không chạy `prettier --write` trên file TS của module (style repo khác).
- Verify trình duyệt thật: 1440 + 390, luồng đầy đủ danh sách đề → modal Làm bài
  → làm bài (chọn vài đáp án, đánh dấu) → nộp → xem kết quả; chụp screenshot,
  kiểm tra bằng mắt. Commit theo quy ước repo (Conventional Commit, tiếng Việt OK).

## Gap thư viện (ghi nhận 2026-11-16)

- `ol-button` không có biến thể ghost trắng cho nút icon trên nền tối/navy
  (`ghost` là chữ tối). Nút thoát + fullscreen trên header thi phải tự vẽ bằng
  `<button>` + Tailwind (`text-white hover:bg-white/15`, focus outline trắng).
  Workaround trong module, chưa sửa lib (cần user duyệt nếu muốn bổ sung lib).

## Màn kết quả v2 (2026-11-16 — theo ảnh mẫu image-8 + review SC01–SC06)

Layout v1 (header navy + card tóm tắt + câu xếp dọc + footer vòng tròn +
watermark) được THAY bằng: top bar sáng (Quay lại + tên đề) + sidebar trái
(`result-sidebar`: điểm `/10`, điểm theo phần, thống kê, lưới câu theo phần,
legend, 3 link in) + cột chi tiết (`question-view` chế độ review, có điểm
`x/y` từng câu, pill Đúng/Sai, lời giải "✦ Giải đáp"). Player giữ nguyên
(header navy, watermark). Spec: `docs/pages/exam-result-v2-spec.md`;
review SC01–SC06: `docs/pages/exam-review-sc01-sc06.md`.

- **Phần thi**: câu có `sectionId`/`sectionName`; đề mẫu 24 câu = Phần 1
  (22 trắc nghiệm) + Phần 2 (2 Đúng/Sai, tự tạo).
- **Dạng Đúng/Sai** (`typeAnswer: 'trueFalse'`): mỗi ý một option có đáp án
  đúng + lựa chọn học sinh; điểm theo ý; player vẽ segmented Đúng/Sai từng ý.
- **Câu không lời giải**: câu 6 (nguyên hàm f(x) = 2x) không có `explanation`
  — thẻ câu không hiện khối giải đáp (trạng thái SC06).
- **In đề**: 3 link hiện đủ, đợt này chỉ toast "Chưa hỗ trợ in trong bản xem
  trước" — in thật + print stylesheet theo từng loại là hạng mục riêng.
- Số liệu sidebar tính từ data thật (số trong ảnh mẫu tự mâu thuẫn: sidebar
  "8.0/10" vs thống kê "Điểm số 6.0", "1 đúng / 29 sai / 30 câu").
- Nit ghi nhận khi verify bằng mắt: `(Điểm số: x/y)` từng tô đỏ kể cả câu làm đúng
  hết điểm (theo kiểu chữ đỏ của ảnh mẫu) — đã sửa ở đợt fix DS 2026-11-16: màu
  điểm theo trạng thái (đủ điểm xanh, 0 điểm đỏ, đúng một phần chữ thường);
  toast "Đã nộp bài." che top bar ~1s sau khi nộp (có từ v1).

## Màn kiểm tra tổng quan (2026-11-20 — spec `docs/pages/exam-overview-spec.md`)

- **Header làm bài thêm tên đề**: `player-header` thêm input `title`
  (`TestInfo.title`); hàng 2 thành `{title} · {subjectName} | Ngày thi:
  {examDate}`, 1 dòng, truncate.
- **Footer liệt kê 1 hàng theo phần** (không dùng tab): `question-navigator`
  nhóm ô theo phần, mỗi phần gồm nhãn ("Phần 1", …) + vòng tròn câu nối tiếp,
  1 hàng flex `overflow-x-auto`; bấm nhãn phần → cuộn tới câu đầu phần đó;
  1 phần → giữ nguyên 1 hàng vòng tròn.
- **Pop-up nộp bài** (`submit-confirm-modal`, `ol-modal` size base 672): chỉ
  khi chưa hết giờ; mascot `submit-mascot.svg` (Frame_2610007, chim xanh +
  nốt nhạc); tiêu đề "Bạn muốn nộp bài ngay?", 3 hàng số liệu từ `TestSummary`,
  nút "Tiếp tục làm bài" (đóng) + "Nộp bài" (sang tổng quan). Hết giờ vẫn tự
  nộp, không pop-up. ~~Giữ luật khóa 2/3 thời gian.~~ **Đã bỏ 2026-11-25:
  nộp được bất cứ lúc nào.**
- **Màn kết quả tổng quan** (`test-result-overview`, route
  `tests/:testId/result`): Thoát góc trên trái, "Hoàn thành bài kiểm tra" +
  tên đề, mascot `result-mascot.svg` (Frame_2610008, cú xanh + confetti),
  thẻ Điểm tổng /10, 4 chip (đúng/sai/bỏ qua/thời gian), bảng "Kết quả theo
  từng phần" CHỈ khi nhiều phần (`ol-table`, thanh progress brand), nút chính
  "Xem chi tiết" → `result/detail`, nút phụ "Làm lại" → mở lại modal hướng
  dẫn. Chi tiết chuyển sang `result/detail`, nút "Quay lại" về tổng quan.
- **Chi tiết thêm footer 6 trạng thái**: đúng/sai (nền đặc), đúng/sai đang
  chọn (ring-2), đúng/sai đã lưu (chấm bookmark góc trên-phải); "đã lưu" =
  câu đã đánh dấu (flag) lúc làm bài (`TestResult.flaggedStepIds` từ
  `session.flags`, `ReviewCell.saved`).
- **Đề mẫu 1 phần**: `TOANTHPT-2` ("Đề kiểm tra 15 phút…", 15 phút, 10 MCQ,
  chỉ Phần 1) để cả 2 trường hợp đi được luồng thật.
- Số liệu trong ảnh mẫu là placeholder — tính từ data thật, không copy số.
- Bẫy gặp khi làm: icon symbol import từ `@edmicro/olkit-icons/solar` (root
  chỉ export `OlIcon`/`provideOlIcons`); `ol-table-row` là host
  `display: table-row` nên test query `tbody ol-table-row`, không phải
  `tbody tr`; `PageState` dùng `state`/`emptyTitle`/`emptyDescription`,
  không có nút primary; `now()` của store tính bằng giây.

## 10. Code lại theo thiết kế Stitch (2026-11-23)

Spec: `docs/pages/exam-stitch-spec.md` (quyết định Q1–Q20, user duyệt
2026-11-23). Nguồn: export `stitch_onluyen_testing_flow_ux.zip` (6 màn
SC01/SC02/SC03/SC05×2/SC06) + `~/workspace/stitch-exam/RESEARCH.md`.
KHÔNG copy HTML Stitch nguyên khối — code lại bằng component ol-* của thư
viện, giữ nguyên logic thật phía dưới (timer, scoring, flags~~, khóa nộp 2/3~~ —
đã bỏ 2026-11-25).

- **SC01** (`test-guide-modal`): quy tắc 14px, badge số tròn 24px
  `bg-brand-soft`, mascot lên trước trên mobile (`order-first`, `w-28
  md:w-52`). KHÔNG thêm thẻ thông tin đề (Q4); mascot giữ
  `guide-mascot.svg` (file user gửi 04/11, KHÔNG dùng file SVG trong Stitch).
- **SC02** (`test-player`, `player-header`, `question-view`,
  `question-navigator`, `exam-watermark`): header chip email/clock
  `bg-brand-800`, hàng 2 nối bằng "·", đồng hồ KHÔNG đổi màu khi sắp hết giờ
  (bỏ cảnh báo đỏ ≤ 5 phút); watermark nhạt 0.05, tile 220×140, xoay −25°;
  thẻ câu có trạng thái lưu ("Đang lưu…" ~400ms rồi "Đã lưu"), nút "Báo lỗi"
  dạng text + nút bookmark pill, TF nhắc "Còn N ý chưa chọn"; tiêu đề phần
  trước câu đầu mỗi phần (`shared/utils/section-label.ts`); nút Nộp luôn bấm
  được — ~~bấm trước mốc 2/3 hiện toast vàng "Bạn có thể nộp bài sau MM:SS
  nữa." (tự ẩn 4s, div riêng không qua `NotifyService`)~~ **toast nộp sớm đã
  bỏ 2026-11-25: bấm lúc nào cũng mở pop-up xác nhận**; rời bài mở
  `exam-confirm-modal` "Rời khỏi bài làm?" (mới, dùng chung với xác nhận làm
  lại); footer: pill đáp án nền đặc brand, chấm vàng đã lưu, ring câu hiện
  tại (IntersectionObserver), nút cuộn ±240px + "Mở rộng" sheet theo phần
  (max-h 368px).
- **SC03** (`submit-confirm-modal`): nhãn "Số câu đã làm/chưa làm", icon
  linear 20px, mascot `h-28 w-32 md:h-36 md:w-44`, câu phụ 14px, hộp số liệu
  có viền/divide-y, hàng 3 nền `bg-neutral-secondary`.
- **SC05** (`test-result-overview`): biến thể pháo hoa cho CẢ 2 loại đề
  (Q2) — 4 starburst góc + 2 dải confetti (SVG verbatim từ Stitch, ẩn dưới
  lg/md), top bar `bg-white/85 backdrop-blur`, căn giữa dọc
  (`md:grid md:grid-rows-[1fr_auto_1fr]`, mascot `md:self-end`, nút
  `md:self-start`); vòng tròn trắng sau mascot + 2 tia sáng; câu động viên
  theo điểm (Q17: < 5 "Cố gắng thêm ở lần sau nhé!", 5–<8 "Tốt lắm! Cố thêm
  một chút nữa nhé!", ≥ 8 "Xuất sắc! Bạn làm rất tốt!"); thẻ điểm viền vàng
  2px `#ffc800`, điểm cam `#e59300` 30/36px; 4 thẻ Duolingo hardcode (Q3 —
  CHỈ màn này, ngoài token DS); bảng `<table>` thường (không `ol-table`),
  cột Điểm "x/y", thanh `#1cb0f6`, header `#f7fbff`; nút 3D `<button>` thường
  (ol-button không có biến thể 3D); "Làm lại" → pop-up xác nhận
  `exam-confirm-modal` (Q11) → modal hướng dẫn → màn làm bài.
- **SC06** (`test-result`, `result-sidebar`): BỎ footer navigator (Q1 —
  đảo ngược quyết định 17:19 "chỉ footer"); điều hướng CHỈ qua lưới sidebar
  (ô 32px, ring câu hiện tại, chấm vàng đã lưu, mờ 40% khi bị lọc ra);
  sidebar thẻ trắng + viền, điểm căn giữa, BỎ thanh tỉ lệ theo phần (Q15),
  thống kê dd `font-medium`, nhãn "Tổng điểm đạt x/y" (Q13, không hậu tố
  "điểm"); chip lọc dính dưới top bar (Tất cả/Câu đúng/Câu sai/Chưa làm/Đã
  đánh dấu + số lượng); thẻ tóm tắt mobile + nút "Xem thống kê" mở sidebar;
  layout `max-w-[1440px]`, `lg:grid-cols-12` (sidebar 3, nội dung 9); thẻ câu
  icon trạng thái bold 20px, badge "Đã đánh dấu", pill TF review dạng span
  (thư viện không có pill h-8/viền 2px), "Giải đáp" bỏ dấu ✦; "Báo lỗi" ở màn
  chi tiết mở hộp báo lỗi thật.
- Bẫy gặp khi làm: `[name]="..."` động trên `ol-icon` KHÔNG phản ánh thành
  attribute HTML (chỉ `name="..."` tĩnh mới có) — test đọc tên icon phải qua
  component instance (`debugElement.queryAll(By.css('ol-icon'))`); `class`
  đặt lên `<ol-button>` rơi vào host bọc ngoài, không đổi padding nút trong
  (ol-button không có input class phụ — nút SC03 giữ px-4 mặc định, lệch 4px
  so với Stitch); `ol-icon` chấp nhận `[size]="22"` (số, `IconSize` gồm
  `number`); `question-view` và `result-sidebar` tự `provideOlIcons` cho
  icon mình dùng (không dựa vào lazy-load của `OlIconService`, chỉ là
  fallback cho localhost dev); `afterNextRender` trong effect của
  `test-result` phải truyền `{ injector }` tường minh để quan sát lại thẻ câu
  sau khi lọc đổi DOM.
- Bẫy verify v5 (vòng fix 3): ring ô đang xem không theo khi bấm ô/pill cuối —
  câu cuối không cuộn lên tới band của `IntersectionObserver` được vì đáy
  trang chặn (dừng ở top=409 trong khi band chỉ tới 40% viewport) nên
  observer nhận nhầm câu phía trên. Fix: `shared/utils/visible-question.ts`
  (`pickVisibleQuestion`) — tính lại từ toàn bộ thẻ câu, đã tới đáy trang
  thì câu cuối là câu đang xem; dùng chung cho `test-player` (SC02) và
  `test-result` (SC06).
