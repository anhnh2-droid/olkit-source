# Spec — Code lại màn kiểm tra theo thiết kế Stitch (SC01–SC06)

**Ngày:** 2026-11-23 · **Trạng thái:** đã duyệt 2026-11-23 (user chốt đủ Q1–Q20 + ủy quyền quy tắc câu động viên)
**Nguồn thiết kế:** `~/workspace/stitch-exam/stitch_onluyen_testing_flow_ux/` (zip `stitch_onluyen_testing_flow_ux.zip`) — 6 file `code.html` (SC01, SC02, SC03, SC05 chính, SC05 pháo hoa, SC06).
**Nghiên cứu đối chiếu:** `~/workspace/stitch-exam/RESEARCH.md` (411 dòng, 24 ảnh render thật 1440/390, mascot verify bằng md5).
**Base code:** nhánh `QLSP`, HEAD `383de225` (= `22d2aa92` màn kiểm tra v4 + `383de225` sửa wording spec). Chưa push lên `origin/QLSP` (đang chờ duyệt push — xem §10).
**Phạm vi:** CHỈ trong `src/app/modules/onluyenv4/` (+ asset SVG mới trong `src/assets/images/onluyenv4/`). TUYỆT ĐỐI không merge vào `master`. Không sửa logic nghiệp vụ ngoài những điểm ghi trong spec này. **Stitch là HTML tĩnh — KHÔNG copy HTML nguyên khối:** code lại bằng component ol-* của thư viện olkit (theo skill `olkit_library_first`), giữ nguyên logic thật phía dưới (đồng hồ, chấm điểm, đánh dấu, khóa nộp 2/3, tự nộp khi hết giờ). Text hiển thị lấy nguyên văn từ file Stitch. Số liệu mẫu trong Stitch chỉ là placeholder — số liệu thật tính từ bài làm.

## 1. Quyết định đã chốt (Q1–Q20, user trả lời 2026-11-23)

| # | Câu hỏi | Quyết định |
|---|---|---|
| Q1 | SC06: footer hay lưới sidebar? | **Theo Stitch: chỉ lưới câu hỏi ở sidebar trái, KHÔNG có footer ở SC06.** Đảo ngược quyết định 17:19 (footer-only). Code v4 đã thêm footer vào chi tiết → Dev PHẢI BỎ footer khỏi màn chi tiết. Sidebar lưới giữ lại. |
| Q2 | SC05: biến thể nào? | **Biến thể pháo hoa cho CẢ 2 loại đề** (nhiều phần + 1 phần). **Bố cục căn giữa dọc áp dụng cho cả 2 bản.** Nền trắng bản chính không dùng nữa. |
| Q3 | Màu Duolingo SC05 | **Dùng nguyên mã màu Stitch** (hardcode, chỉ dùng ở SC05). Không map về token. |
| Q4 | SC01: thẻ thông tin đề + mascot? | **KHÔNG thêm thẻ thông tin đề.** Mascot: **giữ `guide-mascot.svg` — file user đã gửi (04/11), KHÔNG dùng file SVG trong Stitch** (user chốt 2026-11-23: "lấy mascot t đã gửi"). |
| Q5 | SC02 footer (4 điểm) | **Làm giống Stitch:** (a) pill đã làm = **nền đặc brand-700, chữ trắng**; (b) đã đánh dấu = **chấm vàng 10px `#FFC022` ở góc trên-phải pill** (không tô cả pill); (c) **có vòng ring** cho câu đang xem; (d) **có nút mũi tên cuộn + nút "Mở rộng"** mở sheet lưới theo phần. Dải chính vẫn liệt kê 1 hàng (không tab). |
| Q6 | "Còn N ý chưa chọn" (TF) | Thêm, theo Stitch (§4). |
| Q7 | Trạng thái lưu từng câu | Thêm "Đã lưu / Đang lưu…" ở header thẻ câu (§4). |
| Q8 | Toast nộp sớm | Theo Stitch: toast vàng, text "Bạn có thể nộp bài sau {mm:ss} nữa.", tự ẩn 4s (§4). |
| Q9 | Modal rời bài | Theo Stitch: "Rời khỏi bài làm?" / "Rời đi" (phụ) + "Ở lại làm bài" (chính) (§4). |
| Q10 | SC03 nhãn + icon | Nhãn **"Số câu đã làm / Số câu chưa làm"** (thay "đã trả lời"); icon **linear** 20px (§5). |
| Q11 | "Làm lại" ở SC05 | **Theo Stitch: mở modal xác nhận** "Làm lại bài kiểm tra?" (§6). Xác nhận xong → reset session + mở lại modal hướng dẫn SC01 (như quyết định Q3 ngày 20/11). |
| Q12 | Thuật ngữ "Chưa làm" vs "Bỏ qua" | Dùng **"Chưa làm"** thống nhất (chip SC05, cột bảng SC05, chip lọc SC06). |
| Q13 | Định dạng "Điểm" | Bảng SC05: **"2/44" (đạt/tổng)**. Thống kê SC06: **"Tổng điểm đạt 3.5/48"** (không hậu tố "điểm"). |
| Q14 | Chip lọc + tóm tắt mobile SC06 | Thêm cả hai (§7). |
| Q15 | Sidebar SC06: thanh theo phần + legend + link in | **Thanh theo phần là thanh tỉ lệ đúng/sai, không phải thanh tiến độ → TRƯỚC MẮT BỎ ĐI** (không vẽ thanh theo phần ở sidebar nữa). Legend + 3 link in **giữ nguyên** (Stitch không có, nhưng là chức năng hiện có — không bỏ khi chưa có quyết định). |
| Q16 | Dữ liệu mẫu | **Giữ bộ mock hiện tại** (câu hỏi, mã câu `#13531556…`). Stitch chỉ có 3 câu mẫu, không đủ 24 câu. |
| Q17 | Câu động viên SC05 | **Hiển thị theo điểm số** (user chốt 2026-11-23, quy tắc tạm thời do agent đề xuất — user có thể sửa lại sau): điểm < 5 → "Cố gắng thêm ở lần sau nhé!" (câu gốc trong Stitch); 5 – < 8 → "Tốt lắm! Cố thêm một chút nữa nhé!"; ≥ 8 → "Xuất sắc! Bạn làm rất tốt!". Kiểu chữ giữ nguyên Stitch (headline-lg 24/32 bold `#e59300`) cho cả 3 mức. |
| Q18 | Nút 3D SC05 | Làm đúng style 3D Stitch bằng CSS riêng (viền dưới 4px, active lún xuống) — không dùng `ol-button` mặc định cho 2 nút này (§6). |
| Q19 | Trạng thái Stitch không có | **Giữ hành vi hiện tại:** loading, lỗi tải đề, hết giờ tự nộp không hỏi, mất mạng, nộp lỗi. |
| Q20 | Watermark SC02 | Theo Stitch: "hs1" `#101828` opacity **0.05**, 22px bold, xoay −25°, tile 220×140 (§4). Quyết định F12 (watermark mờ/rõ) chốt bằng lựa chọn này: lấy bản nhạt của Stitch. |

**Mặc định theo Stitch (user không phản đối):** dấu phân cách hàng 2 header SC02 là "·" (thay "|"); chip email `bg-brand-800` viền brand-200/20 text-brand-100; **đồng hồ KHÔNG đổi màu khi sắp hết giờ** (bỏ cảnh báo icon đỏ ≤ 5 phút hiện tại); tiêu đề cột bảng SC05 14 semibold không IN HOA; Đúng/Sai trong bảng SC05 có màu; SC06 max-w-1440, sidebar col-span-3 (~330px), nội dung col-span-9; thẻ câu SC06 dùng icon trạng thái Iconify bold 20 thay ký tự text ✓/✗; SC06 sidebar: thẻ điểm nền trắng (thay `bg-brand-soft`).

## 2. Token chung (khối config giống hệt trong cả 6 file Stitch — đã verify khớp token olkit)

Font **Inter** 400/500/600/700 (Google Fonts). Brand: 50 `#F5F8FF`, 100 `#E3EAFF`, 200 `#D2DCFA`, **700 `#2B4182`**, 800 `#203165`, 900 `#152147`. Success `#007A55` (soft `#ECFDF5`, border `#A4F4CF`, strong `#004F3B`). Danger `#EC003F` (soft `#FEF0F2`, border `#FFCCD3`, strong `#8B0836`). Warning `#FFC022` (soft `#FFFBEB`, border `#FFE79A`, text `#8F5F00`). Nền trang `#F9FAFB`, mặt `#FFFFFF`, muted `#F3F4F6`, chữ `#101828`, chữ phụ `#4A5565`, outline `#6B7280`, viền `#E5E7EB`. Bo góc: 4/6/8/12/16/24/full. Cỡ chữ: display-lg 36/40 bold (mobile 30/36), headline-lg 24/32 bold, headline-md 18/28 semibold, title-md 16/24 semibold, body-md 14/20, label-lg 14/20 medium, label-sm 12/16 medium, caption 12/16. Khoảng cách gutter 4/8/12/16/20/24, section 32, lề trang 16. Icon: Iconify `solar:*` (linear + bold) — app dùng `ol-icon` cùng bộ solar.

**Bảng màu Duolingo (CHỈ SC05, hardcode theo Q3):** xanh lá `#58cc02` (số `#46a302`), đỏ `#ff4b4b` (số `#ea2b2b`), vàng `#ffb800` (số `#b87500`, chữ đầu thẻ `#5c3d00`), xanh dương `#1cb0f6` (số `#1899d6`), cam `#e59300`, viền thẻ điểm `#ffc800`, nền icon cúp `#fff8dc`, tia sáng tím `#ce82ff`, nền header bảng `#f7fbff`. Pháo hoa: `#F59E0B`, `#0EA5E9`, `#10B981`, `#8B5CF6`, `#EC4899`.

## 3. SC01 — Popup hướng dẫn làm bài

- Modal `ol-modal size="lg"` (max-w 896px), `rounded-lg` (16), viền outline-variant, shadow-xl; overlay `bg-light-on-surface/50`, padding 16.
- Header (p-24, border-b): "Hướng dẫn làm bài kiểm tra" headline-md 18/28 semibold; nút đóng 40×40 icon `solar:close-circle-linear` 22. Đóng → về danh sách đề, chưa tính giờ.
- Body (p-24, gap-24): flex-col trên mobile (mascot lên trước quy tắc nhờ `order-first`), flex-row từ md trở lên — quy tắc bên TRÁI (flex-1), mascot bên PHẢI (`md:order-2`, `md:w-52`). (User chốt 2026-11-23: mascot sang bên phải ở desktop.)
- **KHÔNG thêm thẻ thông tin đề** (Q4).
- 5 quy tắc nguyên văn (giữ hệt bản hiện tại): (1) "Thời gian làm bài kiểm tra sẽ được đếm lùi dần cho đến khi kết thúc." (2) "Hãy bỏ qua câu hỏi khó, bạn vẫn có thể quay lại làm tiếp khi còn thời gian." (3) "Hãy đánh dấu xem lại sau vào câu hỏi nếu bạn chưa chắc chắn về đáp án." (4) "Bài làm sẽ kết thúc khi hết thời gian hoặc bạn chọn nộp bài." (5) "Đối với bài kiểm tra, bạn chỉ có thể nộp bài khi đã trôi qua 2/3 thời gian." Badge số: tròn 24×24 `bg-brand-100 text-brand-700` label-sm 12/500; nội dung quy tắc **body-md 14px `#4A5565`** (hiện tại `text-base` 16px → đổi sang 14px).
- Mascot: **giữ `guide-mascot.svg` hiện tại** (file user đã gửi — cú xanh đang viết bài trên laptop; KHÔNG dùng file SVG trong Stitch, file đó khác nét vẽ). Hiển thị: mobile `w-28 h-24`, desktop `md:w-52 md:h-44`.
- Footer (p-24, border-t): "Thoát" secondary h-10 px-20; "Bắt đầu" primary h-10 px-24 `bg #2B4182` hover brand-800; mobile mỗi nút flex-1.

## 4. SC02 — Màn làm bài

- Watermark (Q20): lớp `.watermark-layer` — SVG data-URI tile 220×140, chữ "hs1" 22px bold fill `#101828` opacity **0.05**, xoay −25°, repeat; `fixed inset-0 z-10 pointer-events-none`. Thay watermark hiện tại (`#94a3b8` opacity 0.16).
- Header sticky top-0 z-30, `bg-brand-700 #2B4182`, shadow-md; khung `max-w-1440 px-16 md:px-24 py-12 flex-col gap-6`.
  - Hàng 1 (min-h-40): nút back 40×40 `solar:arrow-left-linear` 22; mã HS "hs1" title-md 16/600 (ẩn dưới sm); chip email (ẩn dưới lg) px-2.5 py-1 `rounded-full bg-brand-800` viền brand-200/20, text-brand-100 label-sm; đồng hồ px-12 py-1.5 `rounded-md bg-brand-800` tabular-nums, icon `solar:clock-circle-linear` 18, title-md 16 "00:18:59" — **KHÔNG đổi màu khi sắp hết giờ** (bỏ cảnh báo icon đỏ ≤ 5 phút); trạng thái px-8 py-1 `rounded-full bg-brand-800/70`, chấm xanh `w-2.5 h-2.5 bg-emerald-400`, "Đang trực tuyến" (ẩn chữ dưới sm) label-sm brand-100; nút **"Nộp bài"** h-10 px-16 `rounded-md bg-white text-brand-700` hover bg-brand-50, label-lg semibold; fullscreen 40×40 `solar:maximize-linear` 20 (ẩn dưới sm).
  - Hàng 2: caption 12/400 brand-100, tên đề truncate + phần cố định, dấu phân cách **"·"**: "{title} · {subject} · Ngày thi: {date}" (ví dụ: "Đề kiểm tra cuối học kì 1 - THPT Nguyễn Khuyến - TP. Hồ Chí Minh năm 25-26 · Toán · Ngày thi: 20/11/2026").
- Nội dung chính: `max-w-896 mx-auto px-16 py-24 flex-col gap-20 relative z-20`.
- Nhãn phần: pill px-12 py-1 `rounded-md bg-brand-100 text-brand-900` label-lg 14/600 — "Phần 1: Câu hỏi Trắc nghiệm" / "Phần 2: Câu hỏi Đúng / Sai"; kèm caption 12 `#6B7280`: "Hãy chọn một đáp án đúng nhất cho mỗi câu hỏi." / "Trong mỗi ý a, b, c, d ở mỗi câu, hãy chọn Đúng hoặc Sai."
- Thẻ câu hỏi: `bg-white` viền outline-variant `rounded-md` p-20 shadow-sm.
  - Header thẻ (flex-wrap, justify-between, gap-12, pb-12, mb-16, border-b): trái "Câu N" title-md 16/600 + " (2 điểm)" màu danger semibold; phải: trạng thái lưu (Q7) + "·" + nút text "Báo lỗi" label-sm 12/500 `#6B7280` icon `solar:flag-linear` 16 + nút bookmark pill.
  - **Trạng thái lưu (Q7):** "Đã lưu" (caption 12 `#6B7280` + icon `solar:check-circle-linear` 16 màu success) khi câu đã có đáp án được lưu; "Đang lưu…" (icon `solar:refresh-circle-linear` 16 animate-spin) hiển thị thoáng qua khi vừa đổi đáp án (store lưu đồng bộ nên trạng thái này chỉ mang tính hiển thị, ~400ms rồi chuyển "Đã lưu"). Câu chưa có đáp án: không hiện trạng thái lưu.
  - Nút bookmark pill px-2.5 py-1 `rounded-sm` (6px): đã đánh dấu = `bg-warning-soft` viền warning-border chữ warning-text, icon `solar:bookmark-bold` 16, chữ "Đã đánh dấu"; chưa = `bg-white` viền outline-variant chữ variant, icon `solar:bookmark-linear` 16, chữ "Đánh dấu". Bấm để đánh dấu/bỏ đánh dấu (flag) — trạng thái này mang sang SC06 dưới tên "đã lưu".
  - Nội dung câu: body-md 14 leading-relaxed.
  - Đáp án MCQ: label flex gap-12 p-12 `rounded-md` viền outline-variant, hover bg-page; radio `text-brand-700`; **đã chọn: viền brand-700 + `bg-brand-50` + chữ brand-900**. Chọn là lưu ngay, đổi được khi còn giờ.
  - Câu Đúng/Sai: khối viền `rounded-md` divide-y; mỗi ý flex-col (sm: flex-row) justify-between gap-12 p-12; câu phát biểu body-md; pill h-9 px-3.5 `rounded-full` label-sm: đã chọn = `bg-brand-700` chữ trắng; chưa chọn = `bg-white` viền outline-variant chữ variant.
  - **Dòng nhắc (Q6):** dưới câu Đúng/Sai khi chưa chọn đủ ý: "Còn {N} ý chưa chọn" — label-sm 12/500 chữ warning-text `#8F5F00` + icon `solar:info-circle-linear` 16.
- **Toast nộp sớm (Q8):** khi bấm "Nộp bài" trước mốc 2/3 thời gian: toast vàng `fixed top-24 right-4 z-50`, `bg #FFFBEB` viền `#FFE79A` chữ `#8F5F00`, `rounded-md` shadow-lg, px-16 py-12, icon `solar:clock-circle-linear` 20; text label-lg 14/500: "Bạn có thể nộp bài sau {mm:ss} nữa." + nút đóng; tự ẩn sau 4 giây. Thay tooltip + `notify.warning` hiện tại. Luật khóa 2/3 giữ nguyên; hết giờ vẫn tự nộp không hỏi.
- **Modal rời bài (Q9):** khi rời trang lúc chưa nộp (route guard `leavePlayerGuard` giữ nguyên trigger): `fixed inset-0 z-50 bg on-surface/50`; dialog `max-w-md rounded-lg` viền shadow-xl; header p-20 border-b: "Rời khỏi bài làm?" headline-md 18/600; body p-20: "Đồng hồ vẫn tiếp tục chạy khi bạn rời đi. Các đáp án đã chọn đã được lưu."; footer p-20 border-t: "Rời đi" secondary h-10 px-16, "Ở lại làm bài" primary h-10 px-16.
- **Footer — dải câu hỏi (Q5):** sticky bottom-0 z-40, `bg-white` border-t outline-variant, shadow-md; khung `max-w-1440 px-12 md:px-24 py-6 flex justify-between gap-6`.
  - Dải thu gọn: nút mũi tên cuộn 32×32 `rounded-md` viền (`solar:alt-arrow-left-linear` / `right-linear` 16) + `#footer-nav` flex-1 overflow-x-auto (ẩn thanh cuộn).
  - Nhãn phần = nút px-2 h-8 `rounded-md bg-light-surface-muted #F3F4F6` label-sm "Phần 1" (Phần 2 thêm `ml-1.5`); bấm nhãn → cuộn tới câu đầu phần.
  - Pill câu w-8 h-8 (32px) `rounded-full` viền label-sm tabular-nums: **đã làm = nền đặc brand-700 chữ trắng viền brand-700**; chưa làm = nền trắng viền outline-variant; **đang xem = `ring-2 ring-brand-700 ring-offset-2`**; **đã đánh dấu = chấm vàng w-2.5 h-2.5 `bg-warning #FFC022 ring-2 ring-white`** ở góc trên-phải pill.
  - Nút **"Mở rộng/Thu gọn"**: h-8 px-2.5 `rounded-md` viền, icon `solar:alt-arrow-up-linear` 15 + label-sm "Mở rộng"; khi mở: `#sheet-grid` max-h-368px (36vh) overflow-y-auto, mỗi phần một hàng (nhãn phần + pill xếp nhiều hàng, cùng trạng thái pill như dải thu gọn).
  - Dải chính vẫn liệt kê 1 hàng, không dùng tab (giữ quyết định Q5 ngày 20/11).

## 5. SC03 — Popup xác nhận nộp bài

- Nền sau là khung SC02 mờ. Modal `max-w-672`, `rounded-lg`, viền, shadow-xl (giữ `ol-modal size="base"`).
- Header (p-24, border-b): "Bạn muốn nộp bài ngay?" headline-md 18/600 + nút đóng 40×40.
- Body (p-24, flex-col, items-center, text-center, gap-20):
  - Mascot: SVG `submit-mascot.svg` (= `Frame_2610007`, md5 đã verify trùng) — mobile `w-32 h-28`, desktop `md:w-44 md:h-36`.
  - Phụ đề: body-md 14 `#4A5565`, max-w-md: "Bạn vẫn còn thời gian làm bài. Hãy kiểm tra lại trước khi nộp nhé!"
  - Khối thống kê (w-full, viền outline-variant, `rounded-md`, divide-y; mỗi hàng px-16 py-12): hàng 1 icon `solar:check-circle-linear` 20 brand-700 + **"Số câu đã làm"** + số title-md 16/600 brand-700; hàng 2 icon `solar:minus-circle-linear` 20 outline + **"Số câu chưa làm"** + số màu on-surface; hàng 3 nền `bg-light-surface-page`, icon `solar:document-text-linear` 20 variant + "Tổng số câu" font-medium + số. Ba số luôn cộng khớp: đã làm + chưa làm = tổng. **Icon dùng bản linear 20px** (thay bold/duotone hiện tại).
- Footer (p-24, border-t): "Tiếp tục làm bài" secondary h-10 px-20 (đóng, không nộp); "Nộp bài" primary h-10 px-24 (nộp → tổng quan). Chỉ hiện khi chưa hết giờ và đã qua mốc 2/3.

## 6. SC05 — Kết quả tổng quan (Q2: biến thể pháo hoa + căn giữa dọc cho CẢ 2 loại đề)

- Top bar sticky top-0 z-20, `bg-white/85 backdrop-blur-md` (trong suốt, khác bản chính nền trắng đặc), border-b; khung `max-w-5xl px-16 h-16` justify-between; "Thoát" ghost h-10 px-12 icon `solar:arrow-left-linear` 20 + label-lg; tiêu đề giữa h1 headline-md (16 mobile / 18 md) "Hoàn thành bài kiểm tra" truncate; spacer phải w-12 md:w-20.
- **Nền pháo hoa (Q2):** lớp trang trí cố định (z-0, pointer-events-none, **ẩn dưới lg** — mobile 390 không hiện): 4 pháo hoa SVG dạng tia sao — 160px góc trái-trên `#F59E0B` opacity 55, 140px góc phải-trên `#0EA5E9` opacity 50, 110px góc trái-dưới `#10B981` opacity 45, 120px góc phải-dưới `#8B5CF6` opacity 45 — + 2 dải confetti cong (`#0EA5E9`/45, `#F59E0B`/50). Áp dụng cho cả trường hợp nhiều phần và 1 phần.
- **Bố cục căn giữa dọc (Q2):** main `md:grid md:grid-rows-[1fr_auto_1fr]`, py-16; mascot `md:self-end`, nút `md:self-start` (nội dung dồn vào giữa màn hình theo chiều dọc). Áp dụng cho cả 2 bản.
- Nội dung: `max-w-896 px-16 py-24 flex-col gap-20`.
- Mascot: flex-col items-center text-center gap-8 pt-8; **vòng tròn sau mascot:** w-44 h-44 `rounded-full bg-white/80` viền `#FDE68A` shadow-sm; 2 tia sáng SVG 36×36 `#58cc02` (trái) và 32×32 `#ce82ff` (phải); mascot SVG `result-mascot.svg` (= `Frame_2610008`, md5 đã verify trùng), alt "Mascot cú xanh cổ vũ", `w-44 h-36`.
  - **Câu động viên (Q17, theo điểm — quy tắc tạm thời):** headline-lg 24/32 bold màu `#e59300` cho cả 3 mức; điểm < 5 → "Cố gắng thêm ở lần sau nhé!"; 5 – < 8 → "Tốt lắm! Cố thêm một chút nữa nhé!"; ≥ 8 → "Xuất sắc! Bạn làm rất tốt!". Điểm dùng để xếp mức = điểm tổng hiển thị (earned/total × 10, 1 thập phân).
  - Tên đề: body-md 14 `#6B7280` truncate.
- **Thẻ điểm tổng:** `bg-white/95 backdrop-blur-xs`, **viền 2px `#ffc800`**, `rounded-2xl` (24), shadow-sm, flex justify-between gap-16 px-20 py-16; trái: hộp icon w-11 h-11 `rounded-xl bg-#fff8dc` chữ `#e59300` icon `solar:cup-star-bold` 24 + "Điểm tổng" title-md 16/600 bold; phải: display-lg (30 mobile / 36 md) bold `#e59300` tabular-nums "X.X / 10" (điểm = earned/total × 10, 1 chữ số thập phân).
- **4 thẻ thống kê (phong cách Duolingo, Q3):** grid-cols-2 md:grid-cols-4 gap-12; mỗi thẻ `rounded-2xl` **viền 2px** overflow-hidden `bg-white/95 backdrop-blur-xs` flex-col text-center shadow-xs; **dải đầu màu** py-1.5 px-2, chữ label-sm 12/500 **bold trắng IN HOA** tracking-wide; thân py-16 px-8: icon 22 bold + headline-lg 24 bold tabular-nums:
  - **Câu đúng** — viền/đầu `#58cc02`, icon `solar:check-circle-bold` `#58cc02`, số `#46a302`
  - **Câu sai** — viền/đầu `#ff4b4b`, icon `solar:close-circle-bold`, số `#ea2b2b`
  - **Chưa làm** — viền/đầu `#ffb800` (chữ đầu `#5c3d00`), icon `solar:minus-circle-bold` `#e59300`, số `#b87500`
  - **Thời gian** — viền/đầu `#1cb0f6`, icon `solar:clock-circle-bold`, số `#1899d6` ("{N} phút")
  - Câu sai = tổng − đúng − chưa làm; thời gian = submittedAt − startedAt (phút).
- **Bảng "Kết quả theo từng phần" (CHỈ khi đề nhiều phần; đề 1 phần bỏ hẳn khối này):** section `bg-white/95 backdrop-blur-xs` **viền 2px outline-variant** `rounded-2xl` overflow-hidden shadow-xs; header px-20 py-16 border-b **nền `#f7fbff`**, icon `solar:chart-square-bold` 20 `#1cb0f6` + title-md 16/600 bold; wrapper overflow-x-auto; bảng body-md 14; thead nền page, border-b; th px-16 py-12 semibold **14px, KHÔNG IN HOA**: **Phần thi | Điểm | Đúng | Sai | Chưa làm**; mỗi hàng td px-16 py-12: tên phần semibold + thanh tiến độ h-2.5 w-24 md:w-44 nền muted `rounded-full`, phần đầy **`bg-#1cb0f6`** (tỉ lệ = điểm đạt / điểm tối đa của phần); **cột Điểm = "X/Y" (đạt/tổng)** — ví dụ "2/44", "1.5/4" (Q13; số nguyên giữ nguyên, số lẻ 1 thập phân theo luật fmtPoints); **Đúng semibold `#46a302`, Sai semibold `#ea2b2b`**, Chưa làm chữ thường.
- **Nút (Q18):** flex-col md:flex-row-reverse justify-center gap-12 pt-8; **"Xem chi tiết" primary** h-12 px-24 `rounded-xl` (16) `bg #2B4182` **viền dưới 4px `#152147`** (nút 3D), hover brand-800, active: mất viền dưới + translate-y-0.5, font-bold label-lg, **không icon**; **"Làm lại" secondary** h-12 px-24 `rounded-xl bg-white` **viền 2px + viền dưới 4px**, font-bold, không icon. (Thứ tự DOM: "Làm lại" trước, "Xem chi tiết" sau — `flex-row-reverse` đảo vị trí hiển thị; mobile flex-col: Xem chi tiết trên, Làm lại dưới.)
- **Modal xác nhận làm lại (Q11):** `fixed inset-0 z-50 bg on-surface/50`; dialog `max-w-md`; header p-20 border-b: "Làm lại bài kiểm tra?" headline-md 18/600; body p-20: "Kết quả hiện tại ({X.X} / 10) sẽ bị xóa. Hệ thống chỉ lưu kết quả của lần làm gần nhất." (số điểm lấy từ kết quả thật); footer p-20 border-t: "Hủy" secondary h-10 px-16 (đóng), "Làm lại" primary h-10 px-16 (xác nhận → reset session + mở lại modal hướng dẫn SC01).
- Trạng thái "Chưa có kết quả": vào thẳng route tổng quan khi chưa nộp bài → hiện trạng thái trống "Chưa có kết quả" thay toàn bộ số liệu, kèm đường quay lại danh sách đề (giữ hành vi v4).

## 7. SC06 — Chi tiết bài làm (Q1: chỉ lưới sidebar, KHÔNG footer)

- Top bar sticky top-0 z-30, `bg-white` border-b; khung `max-w-1440 px-16 md:px-24 h-16`; "Quay lại" ghost h-10 px-12 icon 20 + label-lg → về màn tổng quan SC05; tiêu đề giữa title-md 16 truncate (tên đề); spacer phải w-20 (ẩn dưới sm).
- Bố cục: `max-w-1440 px-16 md:px-24 py-24` grid `lg:grid-cols-12` gap-24 items-start.
- **Thẻ tóm tắt mobile (Q14, chỉ `lg:hidden`):** `bg-white` viền `rounded-md` p-16 justify-between: "**{X.X} / 10** · Đúng {a} · Sai {b} · Chưa làm {c}" (điểm brand-700 bold) + link "Xem thống kê" brand-700 label-sm (bật/tắt sidebar).
- **Sidebar** (ẩn dưới lg, `lg:flex lg:col-span-3`, sticky top-20): thẻ `bg-white` viền `rounded-md` p-20 flex-col gap-16 shadow-xs.
  - **Điểm:** căn giữa, pb-16 border-b: caption "Điểm tổng" + display-lg 36 brand-700 "{X.X} / 10". **Thẻ nền trắng** (thay `bg-brand-soft` v4).
  - **Điểm theo phần:** h2 label-lg "Điểm theo phần"; mỗi hàng label-sm justify-between (tên phần + "X/Y" đạt/tổng, ví dụ "2/44"). **KHÔNG có thanh theo phần** (Q15: bỏ).
  - **Thống kê** (dl, 7 hàng body-md): Số câu đúng / Số câu sai / Tổng số câu / **Tổng điểm đạt 3.5/48** (Q13, không hậu tố "điểm") / Thời gian {N} phút / Tốc độ {x} câu/phút / Độ chính xác {x}%.
  - **"Danh sách câu hỏi":** h2 label-lg + nhóm theo phần (h3 label-sm variant "Phần 1: Câu hỏi Trắc nghiệm" / "Phần 2: Câu hỏi Đúng / Sai"), pill xếp nhiều hàng flex-wrap gap-1.5, w-8 h-8 (32px): đúng `bg-success #007A55` chữ trắng; sai `bg-danger #EC003F` chữ trắng; chưa làm `bg-light-surface-muted` chữ variant viền outline-variant; **đang xem `ring-2 ring-brand-700 ring-offset-2`**; **đã đánh dấu = chấm vàng w-2.5 h-2.5 `bg-warning` ring-2 ring-white** ở góc trên-phải pill; pill không khớp bộ lọc hiện tại: opacity-40.
  - **Legend + 3 link in: GIỮ NGUYÊN** (Q15): legend (Làm đúng/Làm sai/Bỏ qua) + "In đề", "In đề và lời giải", "In đề và bảng đáp án" → toast "Chưa hỗ trợ in trong bản xem trước".
  - **KHÔNG có footer điều hướng ở SC06** (Q1). Dev phải bỏ footer navigator khỏi màn chi tiết (code v4 đã thêm — gỡ đi).
- **Cột nội dung** (`lg:col-span-9`):
  - **Chip lọc (Q14):** sticky top-16 z-20 `bg-page` py-8, overflow-x-auto (ẩn thanh cuộn): "Tất cả (24)" đang chọn `bg-brand-700` chữ trắng; "Câu đúng (1)", "Câu sai (2)", "Chưa làm (21)", "Đã đánh dấu (3)" chưa chọn `bg-white` viền; h-9 px-16 `rounded-full` label-sm. Bấm chip: ẩn/hiện `.q-card` + tiêu đề phần; pill sidebar không khớp bị mờ (opacity-40). Số trong chip tính từ kết quả thật.
  - Nhãn phần (giống SC02): pill `bg-brand-100` "Phần 1: Câu hỏi Trắc nghiệm" + caption hướng dẫn.
  - Thẻ câu: `bg-white` viền `rounded-md` p-20 shadow-xs; header flex-wrap justify-between gap-12 pb-12 mb-16 border-b; trái: **icon trạng thái 20 bold** (`solar:check-circle-bold` success / `solar:close-circle-bold` danger) + "Câu N" title-md + "#<mã câu>" body-md outline + "(Điểm số: x/y)" body-md medium — đầy = text-success, 0 = text-danger, đúng một phần = màu chữ mặc định (giữ quy tắc F3); phải: nút text "Báo lỗi" + **badge "Đã đánh dấu"** (span, không phải nút) h-6 px-2 `rounded-sm bg-warning-soft` viền warning-border chữ warning-text label-sm, icon `solar:bookmark-bold` 14 — chỉ hiện khi câu đã được đánh dấu lúc làm bài.
  - Nhãn dạng câu: caption 12 outline mb-2 ("Hãy chọn đáp án đúng" / "Trong mỗi ý ở câu dưới đây, hãy chọn đúng hoặc sai.").
  - Đáp án MCQ (review): div p-12 `rounded-md` viền outline-variant chữ variant; hàng đúng: viền success-border `bg-success-soft` chữ on-success-strong + badge "Bạn đã chọn" (`bg-white` viền success-border chữ success) + badge "Đáp án đúng" (`bg-success` chữ on-success); hàng sai đã chọn: viền danger-border `bg-danger-soft` chữ on-danger-strong + badge "Bạn đã chọn" (`bg-white` viền danger-border chữ danger).
  - Hộp giải đáp: `bg-page` viền outline-variant `rounded-md` p-16: h3 "Giải đáp" label-lg + nội dung body-md variant. Câu không có lời giải → ẩn hẳn khối này (câu 6).
  - Câu Đúng/Sai review: khối divide-y viền `rounded-md` mb-16; mỗi ý: câu phát biểu + bên phải 2 pill h-8 px-3 `rounded-full` label-sm + icon trạng thái 20: chọn đúng → pill "Đúng" `bg-success-soft` viền success-border chữ on-success-strong + pill "Sai" trắng viền + `solar:check-circle-linear` 20 success; chọn sai → pill "Đúng" `bg-danger-soft` viền danger-border chữ on-danger-strong + pill "Sai" `bg-success-soft` + `solar:close-circle-linear` 20 danger; chưa chọn → pill "Đúng" trắng **viền 2px success** chữ success (đáp án đúng được tô) + pill "Sai" trắng viền + `solar:minus-circle-linear` 20 outline.
  - Đúng/Sai đúng một phần đếm là "sai" ở thống kê/lọc (giữ quy ước hiện tại); điểm câu = số ý đúng × (điểm câu / 4).

## 8. Luồng + routes (giữ nguyên v4, trừ điểm ghi dưới)

- Routes giữ nguyên: `tests/:testId/attempt` → player; `tests/:testId/result` → overview (SC05); `tests/:testId/result/detail` → detail (SC06). "Quay lại" ở SC06 → overview; "Thoát" ở SC05 → danh sách đề.
- "Làm lại": SC05 → modal xác nhận (Q11) → xác nhận → reset session + mở modal hướng dẫn SC01 → "Bắt đầu" → player mới.
- Rời trang lúc làm bài: `leavePlayerGuard` → modal rời bài Stitch (Q9) thay cho `DialogService.confirm` cũ.
- Nộp bài: bấm "Nộp bài" khi chưa hết giờ + đã qua 2/3 → popup SC03 → "Nộp bài" → toast "Đã nộp bài." → overview. Bấm trước 2/3 → toast vàng Q8. Hết giờ → tự nộp, toast "Đã hết giờ, bài đã được nộp." → overview (giữ hành vi hiện tại).
- Đề mẫu 1 phần `TOANTHPT-2` (10 MCQ, 15 phút) giữ nguyên để verify cả 2 trường hợp; đề 2 phần giữ bộ mock hiện tại (Q16).

## 9. Những gì từ v4 GIỮ NGUYÊN vs THAY ĐỔI

- Giữ: routes; `TestResult.flaggedStepIds` ("đã lưu" = flag lúc làm bài); đề mẫu 1 phần; khóa nộp 2/3; tự nộp khi hết giờ; tên đề ở header hàng 2; nút chính SC05 "Xem chi tiết"; quy tắc màu điểm số F3; Đúng/Sai đúng một phần = "sai".
- Thay đổi: SC01 (quy tắc 14px, mascot giữ nguyên guide-mascot.svg, không thẻ thông tin đề); SC02 (header chip email + dấu "·", watermark nhạt, trạng thái lưu, nút bookmark pill, nút "Báo lỗi" text, nhắc "Còn N ý chưa chọn", toast vàng nộp sớm, modal rời bài mới, footer pill đặc + chấm vàng + ring + nút cuộn/"Mở rộng" sheet); SC03 (nhãn "đã làm", icon linear); SC05 (restyle toàn bộ: pháo hoa + căn giữa, thẻ điểm viền vàng, 4 thẻ Duolingo, câu động viên theo điểm, bảng "2/44", nút 3D, modal xác nhận làm lại); SC06 (bỏ footer, bỏ thanh theo phần sidebar, thêm chip lọc + tóm tắt mobile, thẻ điểm nền trắng, icon trạng thái bold, badge "Đã đánh dấu", pill TF review mới, nhãn "Tổng điểm đạt").
- Mascot SC03/SC05 giữ nguyên file hiện tại (`submit-mascot.svg`, `result-mascot.svg` — md5 trùng Stitch). Mascot SC01 giữ `guide-mascot.svg` (Q4 — file user đã gửi, KHÔNG dùng file SVG trong Stitch).

## 10. Quy tắc code + cổng kiểm tra

- Áp dụng quy trình Autopilot + Definition of Done 7 điều (xem `~/workspace/harness/brief-template.md`): typecheck + lint + unit test + build pass 100% mới commit; test viết xong chạy ngay; merge master = E2E trình duyệt thật (không merge ở đợt này — chỉ làm trên QLSP, không push khi chưa duyệt); cấm đổ lỗi hạ tầng; tự verify bằng browser thật; deploy xong verify ngay (không áp dụng đợt này — dev server, không deploy production).
- Trước khi code: đọc skill `olkit_library_first` — check component ol-* có sẵn (ol-button, ol-modal, ol-table, ol-progress, ol-badge, ol-icon…) và đọc API thật của nó; chỉ dùng class/CSS riêng khi thư viện không đáp ứng được (ghi rõ trong commit/docs: nút 3D SC05, màu Duolingo SC05, pill footer, pháo hoa). Không copy HTML Stitch nguyên khối vào Angular.
- Phạm vi: chỉ `src/app/modules/onluyenv4/` + asset SVG mới. Không sửa ngoài module khi chưa cho phép. Không commit `.serena/`, không commit `dist/`. Commit local trên nhánh `QLSP`, KHÔNG push, KHÔNG merge master.
- Lưu ý: 2 commit v4 (`22d2aa92` + `383de225`) vẫn đang CHỜ user duyệt push — đợt Stitch này commit tiếp lên trên chúng trên cùng nhánh QLSP; khi đẩy sẽ đẩy cả chùm (chờ user duyệt sau QE).
- Test: mở rộng spec hiện có cho các component chạm tới (player-header, question-navigator, submit-confirm-modal, test-result-overview, test-result, test-player, test-session.store); test mới cho: modal xác nhận làm lại, chip lọc SC06, sheet "Mở rộng" footer, trạng thái lưu, toast nộp sớm, dòng nhắc TF. Chạy theo `--include` từng khu vực như trước (full suite đỏ sẵn ở base — 3 spec hỏng ngoài phạm vi, đã đối chứng ở v4).
- Verify browser thật (`exam-verify-v5.cjs`, mở rộng từ `exam-verify-v4.cjs`): 1440 + 390, CẢ 2 trường hợp (đề 2 phần + đề 1 phần `TOANTHPT-2`), 0 console.error; bấm thật: nhãn phần footer, nút "Mở rộng" sheet, chip lọc SC06, "Xem thống kê" mobile, "Làm lại" → modal xác nhận → xác nhận → modal hướng dẫn, "Quay lại" → tổng quan, "Thoát" → danh sách; kiểm tra pháo hoa chỉ hiện ở desktop, ẩn ở 390; kiểm tra số liệu tính tay (0.7/10, chip 1/2/21, bảng 2/44 + 1.5/4).
- Docs: cập nhật `docs/pages/exam-screens-redesign.md` (append) + `self-study-tests.md` (mục mới); spec này commit cùng code.

## 11. Acceptance criteria (checklist — Dev tự check, QE kiểm tra lại độc lập)

- [ ] SC01: modal 896, 5 quy tắc nguyên văn 14px, mascot `guide-mascot.svg` (giữ file user gửi, Q4) ở bên PHẢI trên desktop, không thẻ thông tin đề, nút Thoát/Bắt đầu đúng vị trí; mobile mascot lên trước.
- [ ] SC02: header 2 hàng (tên đề + "·" + môn + ngày thi), chip email kiểu mới, đồng hồ không đổi màu; watermark nhạt 0.05; thẻ câu có trạng thái lưu + nút bookmark pill + "Báo lỗi" text; TF có dòng "Còn N ý chưa chọn"; footer pill đặc/ring/chấm vàng + nút cuộn + "Mở rộng" sheet theo phần; toast vàng nộp sớm đúng text + tự ẩn 4s; modal rời bài đúng text/nút; khóa 2/3 còn nguyên.
- [ ] SC03: nhãn "đã làm/chưa làm", icon linear, mascot chim, 3 hàng số liệu cộng khớp, 2 nút đúng hành vi.
- [ ] SC05 (cả 2 trường hợp): pháo hoa 4 góc chỉ ở desktop + căn giữa dọc; thẻ điểm viền vàng + điểm cam; 4 thẻ Duolingo đúng màu/chữ IN HOA; câu động viên đúng theo mức điểm (< 5 / 5–< 8 / ≥ 8); bảng chỉ khi nhiều phần, cột Điểm "2/44"; nút 3D đúng style; "Làm lại" → modal xác nhận → xác nhận → modal hướng dẫn.
- [ ] SC06: KHÔNG có footer; sidebar có lưới câu hỏi theo phần + chip lọc + tóm tắt mobile, KHÔNG có thanh theo phần, CÓ legend + link in; thẻ điểm nền trắng; thẻ câu icon bold + badge "Đã đánh dấu"; TF review đúng 3 trạng thái pill; "Giải đáp" ẩn khi không có lời giải.
- [ ] Số liệu tính tay khớp (2 phần: 0.7/10, 1/2/21, 41 phút; 1 phần: 1.0/10, 1/1/8, 11 phút).
- [ ] Unit test phạm vi chạm tới xanh, build xanh, structure 18/18, browser 0 console.error, 1440 + 390.
