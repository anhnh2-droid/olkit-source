# Spec: Màn kiểm tra — tên đề ở header, footer theo phần, pop-up nộp bài, màn kết quả tổng quan + chi tiết 6 trạng thái

Ngày: 2026-11-20. Nhánh: `QLSP` (HEAD `fb8add61`, đã push). Không merge `master`.

## 0. Bối cảnh / hiện trạng (đã kiểm chứng trên debian)

- Player: header navy 2 hàng (hàng 1: ← · mã hs + chip email · đồng hồ · Đang trực tuyến ·
  Nộp bài · toàn màn hình; hàng 2: `môn | Ngày thi: …`) — **KHÔNG có tên đề**. Footer: 1 hàng
  vòng tròn phẳng 24 câu (`question-navigator`). Submit: `DialogService.confirm` "Nộp bài?"
  (hết giờ tự nộp, không hỏi). Result: route `result` = chi tiết v2 (top bar sáng + sidebar +
  thẻ câu); **KHÔNG có màn tổng quan**.
- Store: `TestSummary { attempted, unAttempted, totalQuestion }` đã có sẵn;
  `TestResult` có `sections`, `correct/total`, `earnedPoints/totalPoints`,
  `startedAt/submittedAt`; `buildResult()` **KHÔNG lưu flags**. Data: 1 đề mẫu 2 phần
  (Phần 1: 22 MCQ; Phần 2: 2 Đúng/Sai), 24 câu, mỗi câu 2 điểm.
- Mascot trong repo: `src/assets/images/onluyenv4/` (`guide-mascot.svg`,
  `test-hero-mascot.svg`, `mascot-owl.svg`).
- File user gửi 2026-11-20: `image-b7cd8336.png` (pop-up nộp bài),
  `Frame_2610007.svg` (mascot 1 — **đã render kiểm chứng: chim xanh + nốt nhạc**),
  `image-302c021a.png` (màn kết quả tổng quan),
  `Frame_2610008.svg` (mascot 2 — **đã render kiểm chứng: cú xanh + confetti**).
  Hai file SVG đều là mascot chim/cú, KHÔNG phải hình học sinh ngồi bàn hay cú đội mũ
  tốt nghiệp trong ảnh chụp màn hình. Số liệu trong 2 ảnh là placeholder
  (0/22/22; 8.5/10, 17 đúng / 2 sai / 1 bỏ qua, 12 phút, 3 phần) — tính từ dữ liệu
  thật, không copy số.

## 1. Header làm bài: thêm tên đề

- Thêm input `title` (`TestInfo.title`) vào `player-header`; hàng 2 thành
  `{title} · {subjectName} | Ngày thi: {examDate}` — 1 dòng, truncate (tên đề cắt
  trước). Màn hẹp vẫn truncate, không xuống dòng.
- Không đổi hàng 1, không đổi chiều cao header.

## 2. Footer: 2 thiết kế theo số phần thi

- Dữ liệu quyết định: `sections.length === 1` → footer 1 phần; `> 1` → footer nhiều phần.
- 1 phần: giữ nguyên — 1 hàng vòng tròn số câu (hiện tại).
- Nhiều phần: **liệt kê 1 hàng** (user chốt 2026-11-20, theo ảnh trang thi image-7:
  footer là 1 hàng vòng tròn số câu) — 1 hàng flex `overflow-x-auto`: mỗi phần gồm
  nhãn phần ("Phần 1", "Phần 2", …) + các vòng tròn câu của phần đó, nối tiếp nhau.
  Bấm nhãn phần → cuộn tới câu đầu của phần đó. Bấm vòng tròn → cuộn tới câu đó
  (như hiện tại). Nhãn phần chỉ tên phần (không thêm số liệu), kiểu chữ DS
  (`text-sm font-bold text-heading`).
- Component: mở rộng `question-navigator` (input: `sections` — mảng các phần, mỗi phần
  gồm tên + các ô câu của nó; output: `select` như hiện tại). Không cần state phần
  đang chọn (không có tab). Chi tiết dùng chung component (mục 5).
- Để kiểm chứng cả 2 trường hợp: thêm đề mẫu 1 phần (user chốt Q2: OK).

## 3. Pop-up nộp bài (chỉ khi chưa hết giờ)

- Thay `DialogService.confirm` hiện tại ở `test-player.submit()` bằng component mới
  `submit-confirm-modal` (`ol-modal`, size `"base"` = 672px).
- Kích hoạt: nút "Nộp bài" ở header (~~vẫn giữ luật khóa 2/3 thời gian~~ —
  **đã bỏ 2026-11-25: nộp được bất cứ lúc nào**). Hết giờ → tự
  nộp, không pop-up (giữ nguyên SC04).
- Nội dung (chỉ lấy TEXT + BUTTON từ ảnh, KHÔNG lấy thiết kế ảnh — không thanh header
  navy "Xác nhận nộp bài"):
  - Mascot 1: `Frame_2610007.svg` → copy vào
    `src/assets/images/onluyenv4/submit-mascot.svg`.
  - Tiêu đề: "Bạn muốn nộp bài ngay?"
  - Phụ: "Bạn vẫn còn thời gian làm bài. Hãy kiểm tra lại trước khi nộp nhé!"
  - 3 hàng số liệu (từ `TestSummary` — đã có sẵn): "Số câu đã trả lời" = attempted;
    "Số câu chưa trả lời" = unAttempted; "Tổng số câu" = totalQuestion. Icon DS:
    check-circle / minus-circle / document.
  - Nút: "Tiếp tục làm bài" (secondary — đóng pop-up) + "Nộp bài" (primary brand —
    nộp → màn kết quả tổng quan).
  - Hiện cả khi đã trả lời hết (24/0/24) và khi chưa trả lời câu nào (0/22/22 như ảnh).
- Sau khi nộp: toast "Đã nộp bài." (giữ nguyên) + điều hướng tới màn tổng quan (mục 4).

## 4. Màn kết quả tổng quan (mới, SC05) — 2 trường hợp

- Route mới: `tests/:testId/result` = tổng quan (mới); chi tiết chuyển sang
  `tests/:testId/result/detail` (component `TestResult` hiện tại, chỉ đổi route + nút
  "Quay lại" → về tổng quan). Nộp xong → tổng quan. Vào thẳng tổng quan khi chưa nộp →
  empty state "Chưa có kết quả" (như chi tiết hiện tại).
- Layout (theo ảnh `image-302c021a`, dùng DS):
  - Góc trên trái: nút "Thoát" (ghost + icon arrow-left) → danh sách đề. Nền sáng,
    không navy.
  - Tiêu đề "Hoàn thành bài kiểm tra" (text như ảnh) + phụ = tên đề
    (`TestInfo.title`, truncate).
  - Mascot 2: `Frame_2610008.svg` → `src/assets/images/onluyenv4/result-mascot.svg`
    (kiểm tra trước: nếu trùng `mascot-owl.svg` đã có thì dùng lại file cũ).
  - Thẻ "Điểm tổng": `X.X / 10` (earned/total × 10, 1 chữ số thập phân — cùng công
    thức sidebar v2).
  - 4 chip thống kê: Câu đúng (✓ xanh) / Câu sai (✗ đỏ) / Bỏ qua (⊖ xám) / Thời gian
    (đồng hồ) — đúng = `TestResult.correct`; sai = total − correct − unanswered;
    bỏ qua = unanswered; thời gian = submittedAt − startedAt (phút).
  - Bảng "Kết quả theo từng phần" (CHỈ khi nhiều phần): cột Phần thi | thanh progress |
    Điểm | Đúng | Sai | Bỏ qua. Mỗi hàng = 1 phần: tên phần; thanh bar = earned/total
    điểm của phần, màu brand (xanh như ảnh); Điểm = điểm đạt được của phần, theo luật fmtPoints (số nguyên giữ nguyên, số lẻ 1 thập
    phân — như sidebar v2); Đúng/Sai/Bỏ qua = số câu trong phần. Số liệu tính từ questions theo
    sectionId (không thêm field mới vào `TestResult`).
  - 1 phần: giống hệt, BỎ bảng "Kết quả theo từng phần".
  - Nút: chính "Xem chi tiết" (brand) → `result/detail`; phụ "Làm lại" (outline) →
    reset phiên (xóa đáp án + timer) rồi mở lại modal hướng dẫn (SC01) để bắt đầu
    lại từ đầu (Q3: user chưa chọn hướng — làm theo đề xuất này, sửa sau nếu user
    muốn vào thẳng màn làm bài).
  - Không vẽ blob trang trí nền như ảnh (giữ nền neutral theo DS).

## 5. Màn xem chi tiết = màn làm bài của trường hợp tương ứng

- Chi tiết (v2 hiện tại: top bar sáng + sidebar + thẻ câu) THÊM footer
  `question-navigator` ở dưới cùng (như màn làm bài): 1 phần → vòng tròn phẳng;
  nhiều phần → liệt kê 1 hàng (nhãn phần + vòng tròn). Bấm ô → cuộn tới câu (như hiện
  tại ở sidebar).
- Trạng thái ô ở footer chi tiết (6 trạng thái): đúng / sai / đúng đang chọn /
  sai đang chọn / đúng đã lưu / sai đã lưu.
  - Đúng = nền xanh đặc; sai = nền đỏ đặc; chưa làm = nền xám (giữ như v2);
    đang chọn = vòng `ring-2` quanh ô (khắc phục F6: outline 1px quá mờ);
    đã lưu = chấm bookmark nhỏ ở góc trên-phải ô (cùng tông màu với trạng thái
    đúng/sai của ô).
  - "Đã lưu" = câu đã đánh dấu (flag) lúc làm bài (user chốt Q1 2026-11-20).
    Cần thêm `flaggedStepIds: string[]` vào `TestResult` (lấy từ `session.flags`
    trong `buildResult`) + `ReviewCell` thêm `saved: boolean`.
- Chế độ xem chỉ đọc (không chọn đáp án, không đánh dấu) — giữ như v2.

## 6. Thay đổi dữ liệu / model

- `TestResult` += `flaggedStepIds: string[]` (nếu Q1 = đánh dấu).
- `ReviewCell` += `saved: boolean` (nếu Q1 = đánh dấu); `ReviewCellStatus` giữ nguyên
  (`'correct' | 'wrong' | 'unanswered'`).
- Không đổi đề mẫu 2 phần; thêm đề mẫu 1 phần (user chốt Q2: OK — đề "Kiểm tra
  15 phút" 10 MCQ, 1 phần, tái dùng builder hiện tại).

## 7. Tài sản (assets)

- `Frame_2610007.svg` → `src/assets/images/onluyenv4/submit-mascot.svg` (pop-up nộp bài).
- `Frame_2610008.svg` → `src/assets/images/onluyenv4/result-mascot.svg` (tổng quan).
  Kiểm tra trùng `mascot-owl.svg` trước.
- Xóa file tạm `~/workspace/mascot-*.png` sau khi xong (chỉ là ảnh kiểm chứng).

## 8. Cổng kiểm tra (như mọi task trước)

- Spec cho component mới/sửa; typecheck+lint+unit+build 100% xanh;
  `check:onluyenv4-structure`; browser thật 1440 + 390, luồng đầy đủ cả 2 trường hợp
  (đề 2 phần + đề 1 phần): danh sách → modal → làm bài (header có tên đề; footer liệt
  kê 1 hàng / phẳng) → pop-up nộp (đủ 3 hàng số liệu, 2 nút) → tổng quan (đủ 4 chip, bảng
  phần chỉ khi nhiều phần; nút Thoát / Làm lại / Xem chi tiết) → chi tiết (footer
  6 trạng thái, bấm ô cuộn đúng câu); 0 console.error; screenshot soi bằng mắt;
  commit local trên QLSP (không push, không merge master).

## 9. Quyết định của user (2026-11-20)

- **Q1**: CHỐT — "đã lưu" = câu đã đánh dấu (flag) lúc làm bài.
- **Q2**: CHỐT — thêm đề mẫu 1 phần, OK.
- **Q3**: CHƯA CHỌN — user nhắc lại câu hỏi mà không chọn hướng; làm theo đề xuất
  (mở lại modal hướng dẫn rồi làm từ đầu), sửa sau nếu user muốn vào thẳng màn làm bài.
- **Q4**: CHỐT — tên đề ở hàng 2 cùng môn/ngày thi, OK.
- **Q5**: CHỐT — footer nhiều phần dạng **liệt kê 1 hàng** (như ảnh trang thi
  image-7: 1 hàng gồm nhãn phần + vòng tròn số câu, cuộn ngang), KHÔNG dùng tab.
- **Q6**: CHỐT — dùng đúng 2 file SVG user gửi (pop-up = Frame_2610007 chim xanh +
  nốt nhạc, tổng quan = Frame_2610008 cú xanh + confetti).
