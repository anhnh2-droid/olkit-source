# PRD: Làm bài kiểm tra (Màn làm bài — Kết quả — Kết quả chi tiết)

|                   |                                                                                                                                                                                                                                                            |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tính năng**     | Làm bài kiểm tra — học sinh mở đề, làm bài (trắc nghiệm + Đúng/Sai), nộp bài, xem điểm tổng quan rồi xem chi tiết từng câu                                                                                                                                 |
| **Route**         | `/onluyenv4/self-study/tests/:testId/attempt` (làm bài) · `/onluyenv4/self-study/tests/:testId/result` (kết quả) · `/onluyenv4/self-study/tests/:testId/result/detail` (kết quả chi tiết)                                                                  |
| **Vai trò**       | Học sinh (`student`, `roleGuard`)                                                                                                                                                                                                                          |
| **Trạng thái**    | Đã xây dựng trên QLSP (flow SC01–SC06). Doc này là PRD mô tả lại tính năng theo **code hiện tại** để dev mới đọc hiểu và làm theo; chỗ nào spec cũ đã lỗi thời thì PRD viết theo code và ghi chú ở §10                                                     |
| **Doc liên quan** | Danh sách đề: `tests-listing-feature.md` · Spec gốc theo Stitch: `exam-stitch-spec.md` · Spec tổng quan: `exam-overview-spec.md` · Spec kết quả v2: `exam-result-v2-spec.md` · Tài liệu kỹ thuật: `self-study-tests.md` (§9–§10 tóm tắt các vòng thay đổi) |

## 1. Bối cảnh & vấn đề

Sau khi chọn được đề ở trang danh sách (`tests-listing-feature.md`), học sinh
cần một nơi làm bài trọn vẹn: đọc hướng dẫn rồi làm bài trên một trang cuộn
duy nhất, nộp bài bất cứ lúc nào, xem điểm ngay sau khi nộp, rồi xem lại từng
câu đúng/sai kèm lời giải để học lại. Trước đây ba màn này rời rạc (màn kết
quả v1 gộp tổng quan + chi tiết, chưa có màn tổng quan riêng, chưa chia phần
thi); flow hiện tại tách thành 3 màn rõ ràng theo thiết kế Stitch (SC01–SC06)
và các vòng chỉnh của user sau đó.

Nguồn thiết kế: export Stitch `stitch_onluyen_testing_flow_ux.zip` (SC01,
SC02, SC03, SC05, SC06) + file `index.html` user gửi 2026-11-26 (thiết kế lại
SC05: nền trời + sóng) + 2 file SVG mascot user gửi 2026-11-27 (`0-5.svg`,
`9-10.svg`). Figma cho flow này: trang thi `431:3607` (làm bài).

## 2. Mục tiêu & không làm

### Mục tiêu

- G1. Học sinh mở đề chưa làm → đọc 5 quy tắc → bấm "Bắt đầu" là làm bài
  ngay, không bước thừa.
- G2. Làm bài không bị gián đoạn: tất cả câu trên một trang cuộn, chọn đáp án
  là lưu ngay, đánh dấu câu chưa chắc để quay lại, luôn biết mình đang ở câu
  nào và còn bao nhiêu câu chưa làm.
- G3. Nộp bài được bất cứ lúc nào trước khi hết giờ; hết giờ tự nộp, không
  mất bài.
- G4. Nộp xong thấy điểm ngay (điểm /10, đúng/sai/bỏ qua, thời gian) + câu
  động viên theo điểm, rồi xem chi tiết từng câu để học lại (đáp án đúng,
  điểm từng câu, lời giải).
- G5. Đề 1 phần và đề nhiều phần đều đúng: đề 1 phần không hiện nhãn "Phần"
  ở đâu cả; đề nhiều phần giữ đầy đủ.

### Không làm (ngoài phạm vi PRD này)

- NG1. Trang danh sách đề (có PRD riêng: `tests-listing-feature.md`).
- NG2. API thật — bản này dùng dữ liệu mẫu trong bộ nhớ; chưa có trạng thái
  đang tải / lỗi mạng / đang gửi bài / nộp thất bại / thử lại.
- NG3. In đề thật (màn chi tiết không còn link in; in là hạng mục riêng).
- NG4. Dạng câu Tin học (`typeAnswer=1`) và tự luận trên web.
- NG5. Chấm tự luận / trạng thái "đang chấm" / "chưa công bố kết quả".

## 3. Đối tượng người dùng

| Người dùng                       | Nhu cầu chính                                                           |
| -------------------------------- | ----------------------------------------------------------------------- |
| Học sinh THPT (người dùng chính) | Làm đề đã chọn, nộp bài, xem điểm, xem lại từng câu để học lại          |
| (Gián tiếp) Giáo viên            | Không dùng flow này — đề của giáo viên nằm ở route riêng `/assessments` |

**Lối vào flow:**

- Trang danh sách đề: đề "Chưa làm" → modal hướng dẫn (SC01) → "Bắt đầu" →
  màn làm bài; đề "Đang làm" / "Làm tiếp" → vào thẳng màn làm bài; đề "Đã
  làm" → màn kết quả.
- Khung thi (`chrome: 'exam'`): route attempt/result dùng
  `header: { variant: 'none', chrome: 'exam' }` — khung ẩn sidebars + navbar
  đáy, khe cột về 0; các màn tự vẽ header/footer của mình.

## 4. User stories

- US1. Là học sinh mở đề chưa làm, tôi muốn **đọc quy tắc làm bài trước**
  rồi mới bắt đầu, để không vi phạm quy định (giờ giấc, nộp bài).
- US2. Là học sinh đang làm bài, tôi muốn **thấy tất cả câu trên một trang
  và cuộn đọc liền mạch**, để không phải bấm chuyển từng câu.
- US3. Là học sinh, tôi muốn **chọn đáp án là lưu ngay** và thấy trạng thái
  "Đã lưu", để yên tâm đáp án không mất khi chuyển câu.
- US4. Là học sinh gặp câu khó, tôi muốn **đánh dấu câu đó** để quay lại
  sau, và nhận ra nó ở dải câu hỏi (chấm vàng) lẫn ở màn chi tiết (badge
  "Đã đánh dấu").
- US5. Là học sinh, tôi muốn **nộp bài bất cứ lúc nào** trước khi hết giờ,
  để không bị kẹt vì chưa đủ thời gian tối thiểu.
- US6. Là học sinh hết giờ, tôi muốn **bài tự nộp và báo rõ** cho tôi biết,
  để không tưởng bài chưa nộp.
- US7. Là học sinh vừa nộp, tôi muốn **thấy điểm /10 + đúng/sai/bỏ qua +
  thời gian ngay**, để biết mình làm tới đâu.
- US8. Là học sinh xem điểm, tôi muốn **làm lại đề** (reset rồi làm từ đầu)
  hoặc **xem chi tiết từng câu**, để học lại phần sai.
- US9. Là học sinh xem chi tiết, tôi muốn **lọc chỉ xem câu sai / câu bỏ
  qua / câu đã đánh dấu**, để ôn đúng chỗ yếu.
- US10. Là học sinh làm đề 1 phần, tôi muốn **không thấy nhãn "Phần 1" thừa
  thãi** ở đâu cả (đề chỉ có 1 phần thì nhãn đó vô nghĩa).

## 5. Yêu cầu chức năng

### 5.1. SC01 — Modal hướng dẫn làm bài (FR-01)

- FR-01.1. Modal `ol-modal size="base"` (rộng tối đa 672px), tiêu đề
  "Hướng dẫn làm bài kiểm tra". Mở khi học sinh bấm đề "Chưa làm" ở danh
  sách; đề đang làm / "Làm tiếp" thì vào thẳng màn làm bài, không mở modal.
- FR-01.2. Lề **20px** cả header/body/footer (class `guide-modal-roomy`,
  override scoped trong `test-guide-modal.css`) — **lệch DS có chủ đích**,
  user chốt 2026-11-23 (DS modal mặc định là 12px; modal nộp bài SC03 cũng
  đã theo 20px cho nhất quán, xem FR-03.1).
- FR-01.3. Bố cục: mobile mascot lên trước (`order-first`), desktop
  quy tắc bên trái, mascot bên phải (`md:order-2`, `md:w-40` = 160px).
  Mascot là file user gửi `guide-mascot.svg` (cú xanh đang viết bài) —
  KHÔNG dùng SVG trong file Stitch, KHÔNG thêm thẻ thông tin đề.
- FR-01.4. 5 quy tắc, nguyên văn (giữ hệt trong code):

  1. "Thời gian làm bài kiểm tra sẽ được đếm ngược cho đến khi kết thúc."
  2. "Hãy bỏ qua câu hỏi khó, bạn vẫn có thể quay lại làm tiếp khi còn thời gian."
  3. "Hãy đánh dấu xem lại sau vào câu hỏi nếu bạn chưa chắc chắn về đáp án."
  4. "Bài làm sẽ kết thúc khi hết thời gian hoặc bạn chọn nộp bài."
  5. "Bạn có thể nộp bài bất cứ lúc nào trước khi hết giờ."

  Badge số tròn 24px `bg-brand-100 text-brand-700`; nội dung quy tắc 14px
  `#4A5565`. (Quy tắc #1 từng ghi "đếm lùi dần" — user đổi thành "đếm
  ngược" 2026-11-25. Quy tắc #5 từng là luật khóa nộp 2/3 — đã đổi theo
  quyết định bỏ luật khóa, xem FR-02.9.)

- FR-01.5. Footer: "Thoát" (secondary — đóng modal, chưa tính giờ, ở lại
  danh sách) + "Bắt đầu" (primary — vào màn làm bài, bắt đầu tính giờ).
  Nút đóng X của `ol-modal` là X thường hardcode của thư viện (xem §11.1).

### 5.2. SC02 — Màn làm bài (FR-02)

Route `tests/:testId/attempt`. Khung thi `chrome: 'exam'`.

#### 5.2.1. Header (FR-02.1)

- Header navy `bg-brand-700 #2B4182`, sticky đỉnh, 2 hàng:
  - **Hàng 1:** nút back 40×40 (về danh sách đề) · mã học sinh "hs1"
    (ẩn dưới `sm`) · chip email `hs177@onluyen.edu.vn` (ẩn dưới `lg`,
    `bg-brand-800` viền `brand-200/20`, chữ `brand-100`).
  - **Hàng 2:** tên môn **`font-semibold`** + "|" + tên đề (truncate 1
    dòng), thụt `pl-12` thẳng dưới mã học sinh; **không có ngày thi**.
    Hàng 2 ẩn hẳn dưới `sm`.
  - **Bên phải (thứ tự):** đồng hồ **chữ trơn, không khung** (icon đồng hồ +
    chữ trắng `tabular-nums`, dạng `HH:MM:SS`) → nút fullscreen 40×40
    (ẩn dưới `sm`) → nút **"Nộp bài"** trắng (`color="tertiary"`, chữ
    brand-700). **Không còn** pill "Đang trực tuyến" + chấm xanh.
    **Đồng hồ không đổi màu khi sắp hết giờ** (đã bỏ cảnh báo ≤ 5 phút).
  - **Mobile (< `sm`):** header chỉ còn nút back + đồng hồ + "Nộp bài";
    đồng hồ **căn giữa** (`absolute left-1/2 -translate-x-1/2`, về
    `static` từ `sm`).
- Đồng hồ = `endTimeByTest − giờ máy chủ` (độ lệch giờ máy chủ lưu lúc nhận
  câu, `tick` đặt lại cùng lúc; xem `shared/utils/countdown.ts`:
  `clockOffset`, `serverNow`, `remainingSeconds`, `formatClock`).

#### 5.2.2. Thân bài — câu hỏi xếp dọc (FR-02.2)

- Tất cả câu xếp dọc trên một trang cuộn (`max-w-896`, mỗi câu một
  `ol-card` `question-view`); **không** có nút Câu trước/Câu sau trong
  từng thẻ.
- Watermark: mã học sinh "hs1" chéo mờ trên nền — SVG data-URI tile
  220×140, chữ 22px bold `#101828` opacity **0.05**, xoay −25°,
  `fixed inset-0 pointer-events-none` (không che nội dung, không chặn bấm).
- Nhãn phần + caption **cùng 1 dòng**: pill `bg-brand-100 text-brand-900`
  "Phần 1: Câu hỏi Trắc nghiệm" / "Phần 2: Câu hỏi Đúng / Sai" + caption
  12px `#6B7280` ("Hãy chọn một đáp án đúng nhất cho mỗi câu hỏi." /
  "Trong mỗi ý a, b, c, d ở mỗi câu, hãy chọn Đúng hoặc Sai."). Ở màn hẹp
  caption tự gãy xuống dòng dưới pill. **Đề 1 phần: ẩn pill, chỉ giữ
  caption** (FR-07.1).
- Thẻ câu hỏi: header "Câu N" + "(X điểm)" (điểm màu `text-fg-danger`) ·
  nút text "Báo lỗi" (icon cờ, mở modal báo lỗi) · nút bookmark pill
  ("Đánh dấu" / "Đã đánh dấu", đã đánh dấu = nền vàng nhạt + icon bookmark
  đặc). Chế độ làm bài **không hiện mã câu `#…`** trong tiêu đề.
- Trạng thái lưu từng câu (hiện ở header thẻ, bên phải): câu đã có đáp án
  được lưu → "Đã lưu" (icon check xanh lá); vừa đổi đáp án → "Đang lưu…"
  (icon xoay, thoáng qua ~400ms rồi chuyển "Đã lưu" — store lưu đồng bộ
  nên chỉ mang tính hiển thị); câu chưa có đáp án → không hiện.
- Đáp án trắc nghiệm: radio dạng card; **đã chọn: viền brand-700 +
  `bg-brand-50` + chữ brand-900**. Chọn là lưu ngay vào
  `TestSessionStore`, đổi được khi còn giờ, không có nút Lưu riêng.
- Câu Đúng/Sai: mỗi ý a–d một hàng — câu phát biểu + 2 pill "Đúng"/"Sai"
  (`rounded-full`); đã chọn = `bg-brand-700` chữ trắng. Chưa chọn đủ ý →
  dòng nhắc "Còn N ý chưa chọn" (chữ vàng `#8F5F00` + icon info).

#### 5.2.3. Footer — dải câu hỏi (FR-02.3)

- Dải sticky đáy (`question-navigator`, `bg-white`, viền trên, shadow):
  nút mũi tên cuộn 32×32 hai đầu (cuộn dải ±240px) + dải pill câu hỏi
  cuộn ngang + nút "Mở rộng" / "Thu gọn" (32px, tròn) cố định góc dưới
  phải.
- Dải thu gọn: **liệt kê 1 hàng, không tab**. Đề nhiều phần: mỗi phần gồm
  nhãn phần (`bg-brand-100`, "Phần 1"/"Phần 2" — bấm nhãn cuộn tới câu đầu
  phần) + các pill câu của phần đó, nối tiếp nhau. Đề 1 phần: chỉ pill câu,
  **không nhãn phần**.
- Pill câu 32×32 (`ol-button [pill]="true"`, ép `h-8!` thắng `h-9` của
  `size="sm"`): **đã làm = nền đặc brand-700, chữ trắng**; chưa làm = nền
  trắng, viền `outline-variant`; **đang xem = `ring-2 ring-brand-700
ring-offset-2`** (ring đặt lên nút trong `[&>button]`, không đặt lên
  host — host vuông sẽ vẽ viền vuông); **đã đánh dấu = chấm vàng 10px
  `#FFC022` + `ring-2 ring-white`** ở góc trên-phải pill.
- Nút "Mở rộng": thay dải thu gọn bằng sheet lưới theo phần (`max-h
368px`, cuộn dọc): mỗi phần một khối (nhãn phần + pill xếp nhiều hàng,
  cùng trạng thái pill như dải thu gọn). Đề 1 phần: sheet không có nhãn
  phần. Bấm "Thu gọn" trở lại dải 1 hàng.
- Nút "Nộp bài" **chỉ có ở header** — footer không có nút nộp.

#### 5.2.4. Rời khỏi bài làm (FR-02.4)

- Rời trang lúc chưa nộp (bấm back, đổi route — `leavePlayerGuard`) →
  modal xác nhận (component `exam-confirm-modal`): tiêu đề "Rời khỏi bài
  làm?", mô tả "Đồng hồ vẫn tiếp tục chạy khi bạn rời đi. Các đáp án đã
  chọn đã được lưu.", nút "Rời đi" (secondary) + "Ở lại làm bài" (primary).
  Đồng hồ chạy tiếp trong lúc rời; đáp án đã chọn đã lưu nên quay lại vẫn
  còn.

### 5.3. SC03 — Pop-up xác nhận nộp bài (FR-03)

- FR-03.1. Modal `ol-modal size="base"` (672px), class
  `submit-modal-roomy` — lề **20px** như modal hướng dẫn (user chốt
  2026-11-25; DS mặc định 12px). Chỉ hiện khi chưa hết giờ.
- FR-03.2. Tiêu đề "Bạn muốn nộp bài ngay?" + nút đóng X (X thường của
  `ol-modal`, xem §11.1).
- FR-03.3. Mascot `submit-mascot.svg` (file user gửi `Frame_2610007.svg` —
  chim xanh + nốt nhạc), phụ đề "Bạn vẫn còn thời gian làm bài. Hãy kiểm
  tra lại trước khi nộp nhé!".
- FR-03.4. Khối thống kê 3 hàng (viền, `divide-y`): "Số câu đã làm" (icon
  check, số màu brand-700) · **"Số câu chưa làm" (icon minus, SỐ MÀU ĐỎ
  `text-fg-danger`)** · "Tổng số câu" (icon tài liệu, nền xám nhạt). Ba số
  luôn cộng khớp: đã làm + chưa làm = tổng. Icon bản linear 20px.
- FR-03.5. Footer: "Tiếp tục làm bài" (secondary — đóng, không nộp) +
  "Nộp bài" (primary — nộp thật → màn kết quả). Hiện cả khi đã trả lời hết
  lẫn khi chưa trả lời câu nào.

### 5.4. SC04 — Nộp bài & hết giờ (FR-04)

- FR-04.1. **Nộp được ở BẤT CỨ lúc nào trước khi hết giờ** — không còn
  luật khóa nộp 2/3 thời gian (user bỏ 2026-11-25; helper luật 2/3 trong
  `countdown.ts` đã gỡ; toast vàng nộp sớm "Bạn có thể nộp bài sau … nữa."
  đã gỡ hẳn). Bấm "Nộp bài" lúc nào cũng mở pop-up SC03; bấm "Nộp bài"
  trong pop-up mới nộp thật.
- FR-04.2. Nộp tay xong → toast xanh **"Bài thi đã nộp thành công."**
  (tự ẩn sau 4s) → điều hướng màn kết quả. (Spec cũ `exam-stitch-spec.md`
  §8 từng ghi toast "Đã nộp bài." — **đã lỗi thời, viết theo code**.)
- FR-04.3. **Hết giờ tự nộp, không hỏi**: khi đồng hồ về 0, bài tự nộp
  (effect theo dõi đồng hồ trong `test-player`), toast **"Đã hết giờ, bài
  đã được nộp."** → màn kết quả. Không mở pop-up SC03 khi hết giờ.
- FR-04.4. Nộp xong, `submit()` snapshot kết quả vào `lastResults` (đúng/
  sai từng câu + điểm từng câu + danh sách phần + giờ bắt đầu/nộp) rồi mới
  xóa phiên; đề chuyển "Đã làm" ở danh sách. **Tải lại trình duyệt là mất
  phiên** (dữ liệu mẫu trong bộ nhớ, không có máy chủ).

### 5.5. SC05 — Màn kết quả tổng quan (FR-05)

Route `tests/:testId/result`. Thiết kế hiện tại theo file `index.html` user
gửi 2026-11-26 (thay thế biến thể pháo hoa + thẻ Duolingo của Stitch Q2/Q3 —
xem §10.3).

#### 5.5.1. Khung & nền (FR-05.1)

- Topbar **trong suốt, không sticky**: nút "Thoát" (icon X + chữ, bên
  trái) + tên đề căn giữa (`h1`, fallback "Hoàn thành bài kiểm tra" khi
  chưa có tên) + spacer phải. Bấm "Thoát" → danh sách đề
  (`/onluyenv4/self-study/tests`).
- Nền trời + sóng: lớp nền fixed (gradient xanh nhạt `#dbe6ff → #e3eaff →
#f5f8ff → #e9f0ff`, orbs, mây trôi, chấm + tia sáng ✦ `#ffc022`) +
  sóng SVG 2 lớp fixed ở đáy viewport, cao 220px, `pointer-events-none`.
  Nền đứng yên khi cuộn; sóng không chặn nút (kể cả nút sticky đáy ở
  mobile).
- Nội dung rộng tối đa **760px**, căn giữa. Thẻ chính trắng, bo **32px**,
  margin-top 56px, padding 24px 32px 32px; mascot trồi lên khỏi đỉnh thẻ
  (`.head` margin-top −96px). Font **Baloo 2** cho nhãn điểm (đã thêm vào
  `src/index.html`).

#### 5.5.2. Mascot + câu động viên theo điểm (FR-05.2)

- Mascot là **2 file SVG user gửi** (copy byte-identical vào
  `src/assets/images/onluyenv4/`), chọn theo điểm:
  - Điểm **< 5** → `result-mascot-low.svg` (bản gốc `0-5.svg` — cú xanh
    mặt buồn, không confetti vẽ trong hình).
  - Điểm **≥ 5** → `result-mascot-high.svg` (bản gốc `9-10.svg` — cú há
    mỏ reo hò, **có confetti + ngôi sao vẽ sẵn trong SVG**).
  - Mascot là `<img>` tĩnh + nhún nhẹ CSS (`sc05-mascot-bob` 2.4s, lên
    ~6px); khung stage 200px, chừa 5px thở cho tai cú (bài học cụt tai
    2026-11-26); reduced-motion = tĩnh. Canvas cú vẫy tay (`waving-owl.ts`)
    đã **xóa hẳn** 2026-11-27.
- Câu động viên theo điểm số (tính 1 lần mỗi lần xem, ổn định trong một
  lượt xem):

  | Điểm    | Câu nói                                                                           |
  | ------- | --------------------------------------------------------------------------------- |
  | 0 – < 5 | "Hãy ôn tập thêm và thử lại bạn nhé!"                                             |
  | 5 – < 7 | "Hãy cố gắng thêm chút nhé!"                                                      |
  | 7 – < 9 | "Giỏi quá, giữ vững phong độ nhé!"                                                |
  | 9 – 10  | **Ngẫu nhiên** 1 trong 2 câu: "Tuyệt vời, giỏi quá!" / "Xuất sắc, quá giỏi luôn!" |

  (Quy tắc cũ 3 mức <5 / 5–<8 / ≥8 trong `exam-stitch-spec.md` Q17 đã
  **lỗi thời**, thay bằng bảng này 2026-11-27.)

#### 5.5.3. Điểm + 4 ô thống kê (FR-05.3)

- Hàng điểm: icon cúp tròn `#fff6d6`/`#e0a100` + nhãn "Điểm của bạn"
  (Baloo 2, 22px, `#5b6386`) bên trái; điểm **48px, weight 800** bên phải,
  dạng `X / 10`, **màu theo mốc**:

  | Điểm  | Màu                  |
  | ----- | -------------------- |
  | ≥ 8   | xanh lá `#007a55`    |
  | ≥ 6,5 | xanh dương `#2b4182` |
  | ≥ 5   | vàng `#b87a00`       |
  | < 5   | đỏ `#ec003f`         |

  Format `toLocaleString("vi-VN", { maximumFractionDigits: 2 })` — dấu
  phẩy, tối đa 2 thập phân, **không giữ số 0 cuối** ("8", "6,5", "5,83").
  Điểm đếm tăng (count-up) 1000ms khi mở màn.

- 4 ô thống kê pastel (bo 20px, bóng dưới 4px theo màu ô): **Câu đúng**
  (xanh lá `#22c55e`/`#15803d`/`#e8f8ee`/`#d2f0dd`) · **Câu sai** (đỏ
  `#f0525a`/`#e0303a`/`#fde9ec`/`#f8d3d9`) · **Bỏ qua** (vàng `#f6b324`/
  `#d18a00`/`#fff5df`/`#fbe8bd`) · **Thời gian** (xanh dương `#4f74e0`/
  `#3a5bc4`/`#e8eeff`/`#d4defa`). Mỗi ô: nhãn trên + icon tròn + số dưới.
  Xếp 2×2 ở 390/768, 4 ô một hàng ở 1440. Nhãn là **"Bỏ qua"**, không phải
  "Chưa làm" (chỉ màn tổng quan dùng "Bỏ qua" — màn chi tiết dùng "Bỏ qua"
  ở chip lọc nhưng thẻ tóm tắt mobile vẫn ghi "Chưa làm", xem §11.5).

#### 5.5.4. Bảng theo phần (FR-05.4)

- **Chỉ hiện khi đề nhiều phần** — đề 1 phần bỏ hẳn khối bảng.
- Cột: **Phần thi | Đúng | Sai | Bỏ qua** — **không có cột "Tổng số câu"**,
  không có cột "Điểm" riêng (quyết 2026-11-25/26; đề xuất thêm cột "Tổng
  số câu" trong `exam-check-spec.md` §3c đã **không được chọn**).
- Ô "Phần thi": tên phần (190px) + thanh tiến độ (fill `#a9bdf5`, rộng =
  điểm đạt / điểm tối đa của phần) + chỉ số `"x/y"` ở cuối thanh (vd
  "2/44", format vi-VN như điểm tổng). Đúng/Sai/Bỏ qua = số câu trong phần.
- Confetti canvas: bắn **160 mảnh chỉ khi điểm ≥ 8** (số sao = 3); điểm
  **< 5 = 0 mảnh confetti canvas**. Lưu ý: mascot high có confetti vẽ
  sẵn trong SVG nên band 5–<9 vẫn thấy giấy confetti trong hình mascot —
  chỉ confetti canvas mới theo ngưỡng ≥8 (xem §11.7).

#### 5.5.5. Nút hành động (FR-05.5)

- Hai nút pill **cao 52px**, bo tròn, kiểu 3D (viền dưới 4px): "Làm lại"
  (secondary, bóng `#e5e7eb`) + "Xem chi tiết" (primary brand, bóng
  `#203165`). Mobile: nút sticky đáy.
- "Xem chi tiết" → màn chi tiết (`result/detail`).
- "Làm lại" → modal xác nhận "Làm lại bài kiểm tra?" (mô tả ghi điểm hiện
  tại: "Kết quả hiện tại (X / 10) sẽ bị xóa. Hệ thống chỉ lưu kết quả của
  lần làm gần nhất."; nút "Hủy" / "Làm lại") → xác nhận → reset session +
  mở lại modal hướng dẫn SC01 → "Bắt đầu" → làm bài mới.
- Chưa nộp mà vào thẳng route kết quả → trạng thái trống "Chưa có kết quả"
  thay toàn bộ số liệu, kèm đường quay lại danh sách đề.

#### 5.5.6. Reduced-motion (FR-05.6)

- `prefers-reduced-motion: reduce` → không confetti, không animation
  (mascot tĩnh, số gán thẳng giá trị cuối, không count-up), các box/hàng
  ép hiện ngay.

### 5.6. SC06 — Màn kết quả chi tiết (FR-06)

Route `tests/:testId/result/detail`. Chế độ chỉ xem (không chọn đáp án,
không đánh dấu). Top bar sáng (`bg-neutral-primary`): nút "Quay lại" (về màn
tổng quan SC05) bên trái + tên đề căn giữa + spacer phải. Bố cục
`max-w-[1440px]`, grid 12 cột (`lg:grid-cols-12`, gap 24): sidebar 3 cột,
nội dung 9 cột.

#### 5.6.1. Sidebar (~240px, sticky) (FR-06.1)

- Thẻ trắng (`bg-neutral-primary`, bo `rounded-md`, đệm 20px), sticky
  `top-20`. Ẩn dưới `lg` (mở bằng thẻ tóm tắt mobile, xem FR-06.4).
- **Điểm tổng** căn giữa: nhãn "Điểm tổng" + số **`text-5xl` 48px**
  brand-700 `X.X / 10` (1 chữ số thập phân).
- **Thống kê** (7 mục, theo đúng thứ tự này): **Điểm tổng · Số câu đúng ·
  Số câu sai · Số câu bỏ qua · Thời gian · Tốc độ · Độ chính xác**. (Đã bỏ
  "Tổng số câu" và "Tổng điểm đạt" 2026-11-26; đã thêm "Số câu bỏ qua".
  Spec cũ `exam-result-v2-spec.md` §1 từng ghi 7 mục gồm "Tổng số câu" +
  "Tổng điểm đạt" — **đã lỗi thời**.)
- **Lưới câu hỏi theo phần** ("Danh sách câu hỏi"): tiêu đề nhóm theo phần
  ("Phần 1: Câu hỏi Trắc nghiệm" / "Phần 2: Câu hỏi Đúng / Sai") + số câu
  đúng của phần **cùng hàng tên phần, căn phải, màu xanh lá**
  (`text-fg-success`, dạng "14/22" — số câu đúng / tổng số câu của phần,
  KHÔNG phải điểm). **Đề 1 phần: ẩn hàng tiêu đề nhóm** (chỉ giữ lưới ô).
- Ô câu 32×32 (`ol-button [pill]="true"`, ép `h-8!` thắng `h-9` của
  `size="sm"`): đúng = nền xanh đặc `#007A55` chữ trắng · sai = nền đỏ đặc
  `#EC003F` chữ trắng · chưa làm = nền xám chữ phụ, viền `outline-variant`.
  **Đang xem = ring trên nút trong** (`[&>button]:ring-2
[&>button]:ring-brand-700 [&>button]:ring-offset-2` — ring đặt lên host
  vuông sẽ vẽ viền vuông, đã bắt lỗi bằng mắt 2026-11-25).
  **Đã đánh dấu = chấm vàng 10px `bg-warning` + `ring-2 ring-white`** ở góc
  trên-phải ô. Bấm ô → cuộn tới câu đó (scroll-spy, xem FR-06.3).
- **Không có** thanh tỉ lệ đúng/sai theo phần, **không có** legend, **không
  có** 3 link in ("In đề" / "In đề và lời giải" / "In đề và bảng đáp án") —
  đã bỏ theo Stitch 2026-11-23 (in là hạng mục riêng sau này).
- **Không có footer điều hướng ở SC06** (Stitch Q1): chỉ lưới sidebar, màn
  chi tiết không có dải vòng tròn dính đáy. (Bản v4 từng thêm footer vào
  chi tiết — đã gỡ.)

#### 5.6.2. Dải chip lọc (FR-06.2)

- Dải chip sticky `top-16 z-20` trong cột nội dung (`bg-page`, cuộn ngang):
  **"Tất cả (24)" / "Câu đúng" / "Câu sai" / "Bỏ qua" / "Đã đánh dấu"**,
  kèm số lượng thật trong ngoặc. Chip đang chọn = `bg-brand-700` chữ
  trắng; chưa chọn = nền trắng, viền.
- Bấm chip: ẩn/hiện thẻ câu + tiêu đề phần theo bộ lọc; ô sidebar không
  khớp bộ lọc bị mờ (`opacity-40`). "Đã đánh dấu" lọc theo câu đã flag lúc
  làm bài. Nhãn chip là **"Bỏ qua"** (khôi phục 2026-11-26 sau khi user đổi
  ý — trước đó từng bỏ dải lọc rồi khôi phục lại).

#### 5.6.3. Thẻ câu hỏi (FR-06.3)

- Header thẻ: icon trạng thái 20px bold (✓ xanh lá / ✗ đỏ) + "Câu N" +
  `#<numberQuestion>` + **"(Điểm số: x/y)"** tô màu theo điểm đạt:
  đủ điểm = `text-fg-success`, 0 điểm = `text-fg-danger`, đúng một phần =
  màu chữ mặc định (`text-heading`, quy tắc F3). **Không có dấu "|"**
  trong tiêu đề ("Câu 1 #104821 (Điểm số: 2/2)"). Bên phải: nút text "Báo
  lỗi" + badge **"Đã đánh dấu"** (span, không phải nút — chỉ hiện khi câu
  đã được đánh dấu lúc làm bài).
- Nhãn dạng câu (caption 12px): "Hãy chọn đáp án đúng" (MCQ) / "Trong mỗi
  ý ở câu dưới đây, hãy chọn đúng hoặc sai." (Đúng/Sai).
- MCQ review: đáp án đã chọn tô theo đúng/sai; đáp án đúng tô xanh +
  nhãn "Đáp án đúng"; đáp án đã chọn sai tô đỏ + nhãn "Bạn đã chọn".
- Đúng/Sai review: mỗi ý a–d một hàng — câu phát biểu + 2 pill
  "Đúng"/"Sai" + icon trạng thái: chọn đúng → pill "Đúng" xanh nhạt +
  ✓; chọn sai → pill "Đúng" đỏ nhạt + ✗ (kèm pill đáp án đúng xanh);
  chưa chọn → pill "Đúng" trắng viền 2px xanh (đáp án đúng được tô) +
  pill "Sai" trắng viền + icon minus.
- **"✦ Giải đáp" + lời giải** dưới đáp án. Câu không có lời giải (câu 6
  trong mock) → ẩn hẳn khối giải đáp.
- **Đúng/Sai đúng một phần tính là "sai"** ở thống kê/lọc/chấm: câu TF chỉ
  tính đúng khi đúng cả 4 ý; điểm câu = số ý đúng × (điểm câu / 4).
- Scroll-spy: thẻ câu có `scroll-mt-36`; band nhận diện câu đang xem là
  **130px** (khớp `rootMargin '-130px 0px -60% 0px'`: top bar 64px + dải
  chip dính ~52px = mép dưới dải lọc ở 116px). Bấm ô sidebar → cuộn tới
  câu, ring tô đúng ô (kể cả ô cuối trang — xem
  `shared/utils/visible-question.ts`).
- Trạng thái ô (sidebar + navigator review mode): đúng / sai / chưa làm ×
  đang xem (ring) × đã lưu (chấm vàng) — tức các tổ hợp correct,
  wrong, correct-current, wrong-current, correct-saved, wrong-saved.
  **"Đã lưu" = câu đã đánh dấu (flag) lúc làm bài** (`TestResult.
flaggedStepIds` lấy từ `session.flags` trong `buildResult`).

#### 5.6.4. Thẻ tóm tắt mobile (FR-06.4)

- Chỉ hiện dưới `lg`: thẻ trắng tóm tắt "**X.X / 10** · Đúng a · Sai b ·
  **Chưa làm** c" (điểm brand-700 bold) + link "Xem thống kê" (bật/tắt
  sidebar; khi mở thì link thành "Ẩn thống kê"). Nhãn trong thẻ tóm tắt
  vẫn là **"Chưa làm"** trong khi chip lọc dùng "Bỏ qua" — chưa đồng bộ
  (xem §11.5).

### 5.7. Quy tắc chung — đề 1 phần vs nhiều phần (FR-07)

- FR-07.1. **Đề 1 phần KHÔNG hiện nhãn "Phần" ở đâu cả:**
  - Màn làm bài: ẩn pill "Phần 1: …" trên đầu câu (chỉ giữ caption hướng
    dẫn); ẩn nhãn phần trong sheet "Mở rộng" (`showLabels()` = số nhóm > 1).
  - Màn kết quả: bỏ hẳn khối bảng theo phần.
  - Màn chi tiết: ẩn hàng tiêu đề nhóm trong sidebar (tên phần + số câu
    đúng phần); ẩn pill nhãn phần trên đầu nhóm câu (chỉ giữ caption).
  - Cách nhận biết: đếm số phần từ model (`sections.length === 1` / số
    `sectionId` phân biệt === 1), **không** hard-code theo mã đề.
- FR-07.2. Đề nhiều phần giữ đầy đủ nhãn phần ở cả 3 màn.
- FR-07.3. Format điểm thống nhất: điểm /10 = điểm đạt / điểm tối đa × 10;
  hiển thị vi-VN tối đa 2 thập phân, không giữ số 0 cuối (FR-05.3); điểm
  từng câu dạng "(Điểm số: x/y)"; điểm từng phần dạng "x/y".
- FR-07.4. Màu sắc: theo design token olkit, trừ SC05 dùng màu hardcode
  theo file thiết kế user gửi (bảng màu FR-05.3, màu Duolingo cũ của Stitch
  đã bị thay thế 2026-11-26 — xem §10.3).
- FR-07.5. Reduced-motion: tôn trọng `prefers-reduced-motion` ở SC05
  (FR-05.6) và mascot hero/làm bài (animation-duration 0.01ms + 1 lần lặp,
  không dùng `animation: none`).

## 6. Trải nghiệm người dùng (UX)

### 6.1. Bố cục từng màn

**Màn làm bài (SC02):**

```
┌───────────────────────────────────────────────────────────┐
│ Header navy 2 hàng (sticky): hs1 · email │ ⏱ 18:59 ⛶ Nộp bài│
│   Toán | Đề kiểm tra cuối học kì 1 - …                  │
├───────────────────────────────────────────────────────────┤
│  [Phần 1: Câu hỏi Trắc nghiệm] Hãy chọn một đáp án…      │
│  ┌─────────────────────────────────────────────────────┐  │
│  │ Câu 1 (2 điểm)              Đã lưu · Báo lỗi 🔖     │  │
│  │ Nội dung câu hỏi…                                   │  │
│  │ ○ A …  ○ B …  ○ C …  ○ D …                         │  │
│  └─────────────────────────────────────────────────────┘  │
│  … (tất cả câu xếp dọc, watermark "hs1" chéo mờ) …       │
├───────────────────────────────────────────────────────────┤
│ Footer sticky: < [Phần 1 ①②③… Phần 2 ②③④…] >  [Mở rộng] │
└───────────────────────────────────────────────────────────┘
```

**Màn kết quả (SC05):**

```
┌───────────────────────────────────────────────────────────┐
│ (nền trời + mây + sóng 220px, fixed)                      │
│  X Thoát        Đề kiểm tra cuối học kì 1 - …             │
│              (mascot cú trồi lên khỏi đỉnh thẻ)           │
│  ┌───────────────────────────────────────────────────┐    │
│  │ 🏆 Điểm của bạn                      8,33 / 10    │    │
│  │ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐  │    │
│  │ │Câu đúng  │ │Câu sai   │ │Bỏ qua    │ │Thời gian│  │    │
│  │ │   20     │ │    2     │ │    2     │ │ 41 phút │  │    │
│  │ └──────────┘ └──────────┘ └──────────┘ └────────┘  │    │
│  │  Bảng theo phần (chỉ đề nhiều phần)               │    │
│  │  Phần thi | Đúng | Sai | Bỏ qua                  │    │
│  │  [Làm lại]  [Xem chi tiết]                       │    │
│  └───────────────────────────────────────────────────┘    │
└───────────────────────────────────────────────────────────┘
```

**Màn chi tiết (SC06):**

```
┌───────────────────────────────────────────────────────────┐
│ Top bar sáng: < Quay lại    Tên đề (giữa)                │
├──────────────┬────────────────────────────────────────────┤
│ SIDEBAR      │ [Tất cả (24) Câu đúng Câu sai Bỏ qua …]   │
│ Điểm tổng    │ ┌───────────────────────────────────────┐  │
│ 8,33 / 10    │ │ ✓ Câu 1 #… (Điểm số: 2/2)    Báo lỗi │  │
│ Thống kê ×7  │ │ Đáp án… Đáp án đúng…                  │  │
│ Danh sách    │ │ ✦ Giải đáp: …                         │  │
│ câu hỏi      │ └───────────────────────────────────────┘  │
│ Phần 1 14/22 │ …                                          │
│ ①②③…         │                                            │
└──────────────┴────────────────────────────────────────────┘
```

### 6.2. Dính khi cuộn (sticky)

- Màn làm bài: header navy dính đỉnh; footer dải câu hỏi dính đáy.
- Màn kết quả: topbar **không** sticky; nút hành động sticky đáy ở mobile.
- Màn chi tiết: top bar dính đỉnh; sidebar dính `top-20`; dải chip lọc
  dính `top-16` trong cột nội dung (nền `bg-page` phủ kín mép trên).

### 6.3. Responsive

| Cửa sổ | Làm bài                                                                                 | Kết quả                                                         | Chi tiết                                                                      |
| ------ | --------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 390px  | Header chỉ back + đồng hồ (căn giữa) + Nộp bài; hàng 2 ẩn; câu 1 cột; footer cuộn ngang | 4 box 2×2; bảng cuộn ngang trong thẻ (tràn 0px); nút sticky đáy | Sidebar ẩn → thẻ tóm tắt + "Xem thống kê"; chip lọc cuộn ngang; thẻ câu 1 cột |
| 768px  | Header đủ 2 hàng (chip email ẩn < lg); câu 1 cột                                        | 4 box 2×2                                                       | Sidebar ẩn dưới `lg` (1024px); nội dung 1 cột                                 |
| 1440px | Đủ header + footer; nội dung `max-w-896`                                                | 4 box 1 hàng; thẻ 760px                                         | Sidebar 3 cột + nội dung 9 cột (`max-w-[1440px]`)                             |

Ngưỡng theo **cửa sổ** cho 3 màn này (khác trang danh sách dùng ngưỡng khối
`@container`). Tràn ngang **0px** ở 390/768/1440 (đã đo QE các vòng).

### 6.4. Luồng tương tác chính

1. **Mở đề chưa làm** → modal hướng dẫn → "Bắt đầu" → màn làm bài, đồng hồ
   chạy.
2. **Làm bài** → chọn đáp án (lưu ngay, "Đã lưu") · đánh dấu câu khó ·
   bấm pill/footer để nhảy câu · bấm "Mở rộng" xem lưới theo phần ·
   bấm "Báo lỗi" nếu đề sai sót.
3. **Rời giữa chừng** → modal "Rời khỏi bài làm?" → "Ở lại làm bài"
   (tiếp tục) / "Rời đi" (đồng hồ chạy tiếp, đáp án đã lưu).
4. **Nộp bài** → pop-up SC03 (kiểm 3 con số) → "Nộp bài" → toast "Bài thi
   đã nộp thành công." → màn kết quả. **Hoặc hết giờ** → tự nộp → toast
   "Đã hết giờ, bài đã được nộp." → màn kết quả.
5. **Màn kết quả** → xem điểm + câu động viên → "Xem chi tiết" (sang SC06)
   / "Làm lại" (modal xác nhận → modal hướng dẫn → làm lại từ đầu) /
   "Thoát" (về danh sách đề).
6. **Màn chi tiết** → lọc chip (Tất cả / Câu đúng / Câu sai / Bỏ qua / Đã
   đánh dấu) · bấm ô sidebar để nhảy câu · đọc đáp án đúng + lời giải →
   "Quay lại" về màn kết quả.

## 7. Dữ liệu

### 7.1. Mô hình (tóm tắt — chi tiết xem `shared/models/test.types.ts`)

```ts
interface QuestionDetail {
  stepId: string;
  stepIndex: number;
  totalStep: number;
  numberQuestion: number; // mã câu "#13531556…"
  question: string; // HTML nội dung câu
  typeAnswer: 'multipleChoice' | 'trueFalse';
  options: { id: string; content: string; correct?: boolean }[];
  userOptionId?: string; // đáp án đã chọn (MCQ)
  userAnswer?: Record<string, boolean>; // lựa chọn từng ý (TF)
  correctOptionId?: string; // CHỈ có ở snapshot kết quả — không trả về lúc làm bài
  explanation?: string; // lời giải; câu 6 = undefined (không có giải thích)
  points: number; // điểm tối đa của câu (2)
  earnedPoints?: number; // điểm đạt được (chỉ ở snapshot kết quả)
  sectionId: string;
  sectionName: string;
}

interface TestResult {
  testId: string;
  title: string;
  sections: {
    id: string;
    name: string;
    correct: number;
    total: number;
    earnedPoints: number;
    totalPoints: number;
  }[];
  correct: number;
  total: number;
  earnedPoints: number;
  totalPoints: number;
  flaggedStepIds: string[]; // câu đã đánh dấu lúc làm bài
  startedAt: number;
  submittedAt: number;
}

type ReviewCellStatus = 'correct' | 'wrong' | 'unanswered';
interface ReviewCell {
  stepId: string;
  number: number;
  status: ReviewCellStatus;
  saved: boolean;
}
```

### 7.2. Dữ liệu mẫu (mock, trong bộ nhớ — chưa có API)

| Đề                                                                         | Mã           | Dạng                                                     | Thời lượng | Ghi chú                                                                      |
| -------------------------------------------------------------------------- | ------------ | -------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------- |
| Đề kiểm tra cuối học kì 1 - THPT Nguyễn Khuyến - TP. Hồ Chí Minh năm 25-26 | `TOANTHPT-1` | 2 phần, **24 câu** (Phần 1: 22 MCQ · Phần 2: 2 Đúng/Sai) | 60 phút    | Đề chính để verify flow 2 phần; sinh bởi `test-builder.ts` (index 1)         |
| Đề kiểm tra 15 phút - THPT Nguyễn Khuyến - An Giang năm 25-26              | `TOANTHPT-2` | 1 phần, **10 MCQ**                                       | 15 phút    | Đề mẫu 1 phần (`oneSectionTest` trong `tests.json`) — verify quy tắc FR-07.1 |
| Đề sinh index 3                                                            | `TOANTHPT-3` | Như đề sinh thường                                       | 120 phút   | Dùng để demo trạng thái rỗng "Chưa có kết quả" (chưa nộp)                    |

- 24 câu hỏi mẫu dùng chung mọi đề (`tests.json: questions[]`): 22 MCQ A–D
  (Phần 1) + 2 Đúng/Sai, mỗi câu 4 ý a–d (Phần 2). Lời giải tự tạo khớp nội
  dung từng câu; **câu 6 không có lời giải** (để hiện trạng thái "không có
  giải thích"). Đáp án đúng KHÔNG trả về lúc làm bài (`store.question()`
  lược bỏ `correctOptionId`/`explanation`); chỉ snapshot kết quả sau khi
  nộp mới có.
- `TestSessionStore` (in-memory, `@Injectable`): giữ phiên làm bài — trả
  lời, đánh dấu, đi câu khác, quay lại vẫn còn; nộp xong snapshot vào
  `lastResults` rồi xóa phiên. **Tải lại trình duyệt là mất.** Không có
  trạng thái đang tải / lỗi mạng.
- Đề đang làm dở mẫu: `TOANTHPT-0` ("Đề kiểm tra cuối học kì 1 - THPT
  Nguyễn Khuyến - An Giang năm 25-26", đã làm 13/24 câu, còn 42 phút) —
  vào thẳng màn làm bài, không qua modal hướng dẫn.

### 7.3. Chấm điểm

- Mỗi câu **2 điểm**; tổng điểm tối đa 48 (22 MCQ × 2 + 2 TF × 2). Điểm
  tổng /10 = điểm đạt / 48 × 10.
- MCQ: đúng = 2 điểm, sai/không làm = 0.
- Đúng/Sai: mỗi ý đúng = 0,5 điểm (điểm câu / 4); điểm câu = số ý đúng ×
  0,5. **Câu TF chỉ tính là "đúng" khi đúng cả 4 ý** — đúng một phần tính
  là "sai" ở thống kê/lọc (quy ước đã chốt, giữ từ v2).
- Số câu đúng = số câu đạt đủ điểm; số câu sai = tổng − đúng − bỏ qua;
  bỏ qua = số câu chưa trả lời. Tốc độ = tổng câu / số phút làm; độ chính
  xác = đúng / tổng × 100%.

## 8. Yêu cầu phi chức năng (NFR)

- NFR-01. **Responsive:** tràn ngang **0px** ở 390 · 768 · 1440px, cả 3
  màn; 0 nút ra ngoài khung; 0 lỗi console; bảng kết quả 390 tràn 0px.
- NFR-02. **Hiệu năng:** tính toán đồng bộ từ dữ liệu mẫu (không gọi
  mạng); chọn đáp án phản hồi ngay; confetti canvas chỉ bắn 1 lần khi mở
  màn kết quả (160 mảnh, ≥8 điểm).
- NFR-03. **Trợ năng:** pill câu có `aria-label` + `aria-current` (câu
  đang xem); icon trạng thái ở màn chi tiết có text ẩn (sr-only "Câu này
  đúng/sai/chưa làm"); nút "Mở rộng" có `aria-label` ("Mở rộng/Thu gọn
  danh sách câu hỏi"); modal có tiêu đề rõ; đồng hồ có `aria-label` "Thời
  gian còn lại …".
- NFR-04. **Nhất quán DS:** dùng component olkit (`ol-modal`, `ol-button`,
  `ol-card`, `ol-icon`, `ol-progress`, `ol-badge`, `ol-empty`); CSS riêng
  chỉ khi thư viện không đáp ứng (ghi rõ: nút 3D SC05, màu SC05 theo file
  thiết kế, pill footer, pháo hoa/sóng, watermark).
- NFR-05. **Không lộ đáp án:** đáp án đúng + lời giải không xuất hiện ở
  màn làm bài (kể cả trong DOM/network của phiên làm bài) — chỉ có ở
  snapshot sau khi nộp.
- NFR-06. **Ngân sách CSS:** `angular.json` `anyComponentStyle`
  maximumError = **8kB** — CSS component dùng giá trị literal, không dùng
  token `:root` (token biên dịch ra > 8kB và làm build lỗi).

## 9. Tiêu chí nghiệm thu (dev + QE kiểm theo checklist này)

### SC01 — Modal hướng dẫn

- [ ] Modal 672px (size base), lề 20px cả 3 vùng, 5 quy tắc nguyên văn
      (quy tắc #1 "đếm ngược", #5 "nộp bất cứ lúc nào"), mascot
      `guide-mascot.svg` 160px bên phải desktop / lên trước ở mobile, không
      có thẻ thông tin đề.
- [ ] "Thoát" đóng modal, chưa tính giờ; "Bắt đầu" vào màn làm bài.
- [ ] Đề đang làm / "Làm tiếp" không mở modal.

### SC02 — Màn làm bài

- [ ] Header 2 hàng đúng bố cục (hàng 1: back + hs1 + chip email; hàng 2:
      môn semibold | tên đề, không ngày thi; phải: đồng hồ chữ trơn →
      fullscreen → Nộp bài cuối cùng; không pill "Đang trực tuyến"); đồng hồ
      không đổi màu khi sắp hết giờ.
- [ ] Mobile 390: header chỉ back + đồng hồ (căn giữa) + Nộp bài; hàng 2 ẩn.
- [ ] Tất cả câu xếp dọc 1 trang; watermark "hs1" mờ 0.05, không chặn bấm.
- [ ] Nhãn phần + caption cùng 1 dòng; đề 1 phần ẩn pill, giữ caption.
- [ ] Thẻ câu: "Câu N (X điểm)" điểm đỏ; "Báo lỗi" mở modal; bookmark
      "Đánh dấu"/"Đã đánh dấu"; trạng thái "Đã lưu"/"Đang lưu…" đúng lúc.
- [ ] TF: pill Đúng/Sai từng ý chọn được; chưa đủ ý hiện "Còn N ý chưa chọn".
- [ ] Footer: pill đã làm nền đặc brand-700; đang xem có ring; đã đánh dấu
      có chấm vàng; nhãn phần bấm được (cuộn tới câu đầu phần); "Mở rộng" mở
      sheet theo phần (max-h 368px), "Thu gọn" trở lại; đề 1 phần không nhãn phần.
- [ ] Rời trang chưa nộp → modal "Rời khỏi bài làm?" đúng chữ/nút; "Ở lại
      làm bài" tiếp tục, "Rời đi" thoát (đồng hồ chạy tiếp).

### SC03 + SC04 — Nộp bài & hết giờ

- [ ] Pop-up nộp: 672px, lề 20px, mascot chim, 3 hàng số liệu cộng khớp,
      "Số câu chưa làm" số đỏ; "Tiếp tục làm bài" đóng, "Nộp bài" nộp thật.
- [ ] Nộp được bất cứ lúc nào (không còn khóa 2/3); nộp tay → toast "Bài
      thi đã nộp thành công." → màn kết quả.
- [ ] Hết giờ tự nộp, không hỏi → toast "Đã hết giờ, bài đã được nộp." →
      màn kết quả.

### SC05 — Màn kết quả

- [ ] Topbar trong suốt, không sticky; "Thoát" về danh sách; tên đề căn giữa.
- [ ] Nền trời + sóng 220px đầy đủ; thẻ trắng 760px bo 32px; mascot trồi
      lên khỏi đỉnh thẻ.
- [ ] Mascot theo điểm: < 5 cú buồn (`0-5.svg`), ≥ 5 cú reo hò (`9-10.svg`).
- [ ] Câu động viên đúng 4 mức (0–<5 / 5–<7 / 7–<9 / 9–10 ngẫu nhiên 1
      trong 2 câu).
- [ ] Điểm 48px đúng màu theo mốc (≥8 xanh lá · ≥6,5 xanh dương · ≥5 vàng ·
      <5 đỏ); format vi-VN không giữ số 0 cuối; count-up 1000ms.
- [ ] 4 box pastel đúng nhãn (Câu đúng / Câu sai / Bỏ qua / Thời gian),
      2×2 ở 390/768, 4 ô ở 1440.
- [ ] Bảng chỉ khi đề nhiều phần; cột Phần thi | Đúng | Sai | Bỏ qua (không
      cột Tổng số câu, không cột Điểm); chỉ số "x/y" ở cuối thanh.
- [ ] Confetti canvas chỉ khi ≥ 8 điểm; < 5 = 0 mảnh canvas.
- [ ] "Xem chi tiết" → chi tiết; "Làm lại" → modal xác nhận → modal hướng
      dẫn → làm lại; "Thoát" → danh sách.
- [ ] Chưa nộp vào thẳng → "Chưa có kết quả" + đường về danh sách.
- [ ] Reduced-motion: không confetti, không animation, số gán thẳng.

### SC06 — Màn chi tiết

- [ ] Không có footer; sidebar có lưới câu hỏi theo phần; không thanh theo
      phần, không legend, không link in.
- [ ] Sidebar: Điểm tổng 48px; đủ 7 mục thống kê đúng thứ tự; số câu đúng
      mỗi phần màu xanh dạng "14/22" cùng hàng tên phần; đề 1 phần ẩn hàng
      tiêu đề nhóm.
- [ ] Ô sidebar: đúng xanh / sai đỏ / chưa làm xám; đang xem có ring tròn
      (không ring vuông); đã đánh dấu có chấm vàng; bấm ô cuộn đúng câu (kể cả
      ô cuối).
- [ ] Chip lọc đủ 5 chip + số lượng thật; bấm chip lọc đúng thẻ câu +
      làm mờ ô sidebar không khớp (opacity-40).
- [ ] Thẻ câu: icon trạng thái + "Câu N #… (Điểm số: x/y)" đúng màu F3
      (đủ = xanh, 0 = đỏ, một phần = màu chữ mặc định), không dấu "|"; badge
      "Đã đánh dấu" chỉ khi câu đã flag; "✦ Giải đáp" ẩn khi câu 6 (không lời
      giải); TF review đúng 3 trạng thái pill; đúng một phần tính là "sai".
- [ ] Mobile: thẻ tóm tắt + "Xem thống kê" bật/tắt sidebar; chip lọc cuộn
      ngang.
- [ ] "Quay lại" về màn tổng quan; vào thẳng khi chưa nộp → "Chưa có kết
      quả".
- [ ] Responsive 390/768/1440: tràn ngang 0px, 0 lỗi console.

## 10. Rủi ro & lệch đã biết

### 10.1. Spec cũ đã lỗi thời — PRD này viết theo code (đối chiếu 2026-11-30)

| #   | Spec cũ ghi                                                                                                                                                                          | Code hiện tại (PRD viết theo)                                                                                                                                                                                                                                                             |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1  | `exam-stitch-spec.md` §4/§8: khóa nộp 2/3 + toast vàng nộp sớm "Bạn có thể nộp bài sau … nữa."                                                                                       | **Đã bỏ 2026-11-25**: nộp bất cứ lúc nào; toast nộp sớm đã gỡ; helper luật 2/3 trong `countdown.ts` đã gỡ                                                                                                                                                                                 |
| R2  | `exam-stitch-spec.md` §3 quy tắc #1 "đếm lùi dần"                                                                                                                                    | "…sẽ được **đếm ngược** cho đến khi kết thúc." (user đổi 2026-11-25)                                                                                                                                                                                                                      |
| R3  | `exam-stitch-spec.md` §8: toast nộp tay "Đã nộp bài."                                                                                                                                | Toast nộp tay là **"Bài thi đã nộp thành công."** (`test-player.ts:348`); toast hết giờ "Đã hết giờ, bài đã được nộp." giữ nguyên                                                                                                                                                         |
| R4  | `exam-stitch-spec.md` §5/§6: SC03 chỉ hiện khi "đã qua mốc 2/3"                                                                                                                      | SC03 hiện khi bấm "Nộp bài" bất cứ lúc nào (chưa hết giờ); chỉ hết giờ mới không mở pop-up                                                                                                                                                                                                |
| R5  | `exam-stitch-spec.md` §6: SC05 biến thể pháo hoa + căn giữa dọc, 4 thẻ Duolingo, bảng có cột Điểm "2/44", câu động viên 3 mức (<5 / 5–<8 / ≥8), mascot `happy.svg` + vòng tròn trắng | **Thiết kế lại 2026-11-26/27 theo file user gửi**: nền trời + sóng, thẻ trắng 760px, 4 box pastel, bảng 3 cột (không cột Điểm/Tổng số câu), mascot 2 SVG theo điểm, câu động viên 4 mức (9–10 random), confetti canvas chỉ ≥8; vòng tròn trắng sau mascot đã bỏ; canvas cú vẫy tay đã xóa |
| R6  | `exam-stitch-spec.md` §7: sidebar có "Tổng điểm đạt 3.5/48", "Tổng số câu", thanh tỉ lệ đúng/sai, legend, 3 link in; chip lọc nhãn "Chưa làm"; số phần dạng điểm "2/44"              | Sidebar 7 mục (bỏ "Tổng số câu"/"Tổng điểm đạt", thêm "Số câu bỏ qua"); bỏ thanh theo phần, legend, link in; chip lọc nhãn **"Bỏ qua"**; số phần = **số câu đúng** dạng "14/22" màu xanh                                                                                                  |
| R7  | `exam-overview-spec.md` §4/§5: màn tổng quan chip "Bỏ qua (⊖ xám)", bảng có cột Điểm + thanh progress màu brand; chi tiết **có footer 6 trạng thái**                                 | Tổng quan đã thiết kế lại (§5.5); chi tiết **không còn footer** (Stitch Q1) — chỉ lưới sidebar; 6 trạng thái ô (correct/wrong × current × saved) hiện thể hiện ở **ô sidebar**, và `question-navigator` có input review `[review]` nhưng **hiện không nơi nào dùng** (xem §11.8)          |
| R8  | `exam-result-v2-spec.md` §1: sidebar có legend + 3 link in (bấm → toast "Chưa hỗ trợ in")                                                                                            | Legend + link in đã bỏ 2026-11-23 theo Stitch; không còn toast in                                                                                                                                                                                                                         |
| R9  | `self-study-tests.md` §1: route `result` = "màn kết quả v2"; §5: "Modal Làm bài cỡ lớn 896px"; §7: modal "cỡ base 672px"                                                             | Route `result` = **màn tổng quan** (SC05), chi tiết ở `result/detail`; modal hướng dẫn chốt **base 672px** (2026-11-23, thu từ lg 896px) — §5 của doc đó còn ghi quyết định cũ 2026-11-16                                                                                                 |
| R10 | `exam-check-spec.md` §3c đề xuất: bảng SC05 bỏ cột Điểm + thêm cột "Tổng số câu"                                                                                                     | User chốt bảng **3 cột Phần thi \| Đúng \| Sai \| Bỏ qua** (không cột Tổng số câu) 2026-11-26; chỉ số "x/y" đặt cuối thanh trong ô "Phần thi"                                                                                                                                             |
| R11 | `exam-check-spec.md` §3a đề xuất bỏ toast nộp tay                                                                                                                                    | User chốt **giữ** toast nộp tay, chữ "Bài thi đã nộp thành công." (2026-11-25)                                                                                                                                                                                                            |

### 10.2. Lệch đã biết khác

- L1. Mascot 5 trạng thái WebP (`result-mascot-{sad,smile,happy,excited,
celebrate}.webp`) còn nằm trong `src/assets/images/onluyenv4/` nhưng
  **không còn chỗ nào dùng** (đã bị thay 2 lần: 5 mức → 2 SVG theo điểm).
- L2. Đề 1 phần: caption hướng dẫn ở màn làm bài sau khi bỏ pill bắt đầu ở
  x=0 (sát mép trái) ở 768px — layout có sẵn từ trước, user chưa chốt có
  thụt caption vào không (xem §11.4).
- L3. Dữ liệu mẫu trong bộ nhớ: tải lại trang mất phiên làm bài (chưa có
  máy chủ) — chấp nhận ở bản xem trước.
- L4. Màn làm bài chưa có trạng thái đang tải / lỗi tải đề / nộp thất bại /
  thử lại — ngoài phạm vi (NG2).

## 11. Câu hỏi mở (chưa quyết — dev không tự quyết)

1. **C3 — Nút đóng X khoanh tròn (SC01 + SC03):** Stitch dùng X khoanh tròn
   (`solar:close-circle-linear` 22). `ol-modal` hardcode SVG X thường, không
   có input đổi icon — đổi = sửa thư viện `projects/olkit/` (ngoài phạm vi
   module). Giữ X thường hay duyệt sửa thư viện?
2. **C5 — Nút QR nổi che "Mở rộng" @1440:** nút `app-qr-floating-button` ở
   app root (ngoài module) che ~56px mép phải nút "Mở rộng" ở 1440 (đo
   2026-11-23; ở 390 không che). Ẩn/di dời nút QR trên trang thi hay giữ
   nguyên?
3. **N1 — Nhãn lưới sidebar SC06:** hiện chỉ "Phần 1"/"Phần 2" (tên phần
   ngắn) trong khi Stitch ghi nhãn đầy đủ ("Phần 1: Câu hỏi Trắc nghiệm").
   Giữ nhãn ngắn hay đổi sang nhãn đầy đủ?
4. **N1 — Caption @768 sau khi bỏ pill:** caption hướng dẫn ở màn làm bài
   đề 1 phần bắt đầu sát mép trái (x=0) ở 768px vì pill đã bỏ. Thụt caption
   vào hay giữ nguyên?
5. **Đồng bộ chữ "Chưa làm" vs "Bỏ qua":** chip lọc SC06 + bảng SC05 dùng
   "Bỏ qua", nhưng thẻ tóm tắt mobile SC06 vẫn ghi "Chưa làm". Đồng bộ
   thành "Bỏ qua" hay giữ "Chưa làm" ở thẻ tóm tắt?
6. **Ring lệch 1 ô sau khi bấm (SC06):** đôi lúc ring sau khi bấm ô lưới
   lệch 1 ô (đã có `pickVisibleQuestion` + band 130 để khắc phục). Có đầu
   tư sửa triệt để hay chấp nhận?
7. **Mascot high có confetti vẽ sẵn trong SVG:** band 5–<9 vẫn thấy giấy
   confetti trong hình mascot dù confetti canvas chỉ bắn từ ≥8. Có tách
   confetti khỏi SVG high (để band 5–<9 không thấy confetti) hay giữ
   nguyên file user gửi?
8. **`question-navigator` review mode ([review]) hiện không nơi nào dùng:**
   component đã có sẵn input review + 6 trạng thái ô (correct/wrong ×
   current × saved) từ đợt v4, nhưng màn chi tiết đã bỏ footer (Q1) nên
   không còn chỗ render. Giữ lại làm dự phòng, xóa đi, hay dùng lại ở đâu?
9. **Badge "Bạn đã chọn"/"Đáp án đúng" ngắt dòng chồng chữ @390** ở thẻ
   câu chi tiết (ghi chú không chặn từ QE25). Có sửa hay giữ nguyên?

## 12. Tham chiếu

- Danh sách đề (PRD mẫu cho doc này): `tests-listing-feature.md` +
  `tests-listing-mobile.md`.
- Spec gốc theo Stitch (Q1–Q20, đã duyệt 2026-11-23 — **lưu ý các mục đã
  lỗi thời ở §10.1**): `exam-stitch-spec.md`.
- Spec tổng quan (2026-11-20, **đã lỗi thời phần lớn sau vòng redesign
  2026-11-26**): `exam-overview-spec.md`.
- Spec kết quả v2 (2026-11-16, **đã lỗi thời: legend/link in/thống kê cũ**):
  `exam-result-v2-spec.md`.
- Tài liệu kỹ thuật (cấu trúc file, quyết định đã chốt, luật khi sửa):
  `self-study-tests.md` (§9–§10).
- Nghiên cứu Stitch (24 ảnh render, đối chiếu mascot):
  `~/workspace/stitch-exam/RESEARCH.md`.
- Spec kiểm tra 2026-11-25 (đo nút "Mở rộng", lề modal nộp, header SC05,
  bảng SC05, ô sidebar bo tròn — đã sửa xong, QE14 PASS):
  `~/workspace/exam-check-spec.md`.
