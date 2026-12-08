# Spec — Màn kết quả v2 (layout theo ảnh image-8.png)

Nhánh: `QLSP`, trên commit `296eb9d5` (KHÔNG push riêng commit đó — đợt này xong

- QE pass rồi đẩy chung). Không merge `master`. Phạm vi: chỉ
  `src/app/modules/onluyenv4/`. Ảnh mẫu: `~/workspace/user/media_library/image/image-8.png`.
  Review SC01–SC06: `docs/pages/exam-review-sc01-sc06.md`.

> Số liệu trong ảnh mẫu KHÔNG nhất quán (sidebar "8.0/10" nhưng thống kê "Điểm số 6.0",
> "1 câu đúng / 29 câu sai / 30 câu") — đó là số minh họa. Mọi số trong v2 phải
> **tính từ data thật**, không copy số ảnh.

## 1. Layout mới (thay layout v1)

Màn `tests/:testId/result` bỏ layout v1 (header navy + card tóm tắt + câu xếp dọc

- footer vòng tròn + watermark) và dùng layout ảnh mẫu. Player (màn làm bài) giữ
  nguyên theo ảnh image-7 (header navy, watermark).

* **Top bar sáng** (không navy): trái nút "‹ Quay lại" (về danh sách đề), giữa là
  tên bài kiểm tra lấy từ `TestInfo.title` (không hard-code "Bài kiểm tra số 01" —
  đó là text mẫu trong ảnh).
* **Sidebar trái** (desktop ~200–240px, sticky; mobile 390: xếp trên nội dung,
  gọn lại — Dev quyết theo DS, verify bằng mắt):
  - Điểm lớn: `X.X / 10` (điểm đạt / tổng điểm × 10, 1 chữ số thập phân).
  - "ĐIỂM THEO PHẦN": mỗi phần 1 dòng — tên phần + `x/y` + thanh progress nhỏ màu cam
    (`warning`) duy nhất cho mọi phần, cỡ `base` (10px) — khớp ảnh mẫu; điểm thấp không
    phải lỗi nên không tô màu trạng thái theo ngưỡng điểm.
  - "THỐNG KÊ": Số câu đúng / Số câu sai / Tổng số câu / Điểm số / Thời gian
    (phút làm bài, tính từ lúc bắt đầu tới lúc nộp) / Tốc độ (câu/phút) /
    Độ chính xác (% đúng / tổng).
  - Lưới câu hỏi theo từng phần: tiêu đề "Phần N" + grid ô vuông số câu —
    xanh = đúng, đỏ = sai, xám = chưa làm; ô đang xem viền đậm. Bấm ô → cuộn tới câu đó.
  - Legend: Làm đúng (xanh) / Làm sai (đỏ) / Bỏ qua (xám).
  - Link in: "In đề", "In đề và lời giải", "In đề và bảng đáp án" — hiện đủ 3 link
    theo layout. Hành vi đợt này: bấm → toast "Chưa hỗ trợ in trong bản xem trước".
    Tính năng in đầy đủ (print stylesheet theo từng loại) là hạng mục riêng,
    KHÔNG làm trong đợt này — ghi rõ trong báo cáo.
* **Cột chi tiết**: từng câu là 1 card:
  - Dòng đầu: icon trạng thái (✓ xanh / ✗ đỏ / ○ xám) + `Câu N | #<numberQuestion>`
    - `(Điểm số: x/y)` — điểm đạt được / điểm tối đa của câu (MỚI: v1 chỉ có điểm tối đa);
      màu theo trạng thái điểm: đủ điểm xanh (`text-fg-success`), 0 điểm đỏ
      (`text-fg-danger`), đúng một phần chữ thường (`text-heading`).
  - Nhãn dạng câu (vd "Hãy chọn đáp án đúng" / "Trong mỗi ý ở câu dưới đây, hãy
    chọn đúng hoặc sai.") — suy từ `typeAnswer`, thêm label vào model hoặc map trong component.
  - Nội dung câu hỏi (HTML như hiện tại).
  - MCQ: options radio plain như hiện tại; đáp án đã chọn tô theo đúng/sai,
    đáp án đúng tô xanh + nhãn "Đáp án đúng".
  - **Dạng Đúng/Sai (MỚI)**: mỗi ý a/b/c/d là 1 dòng — nội dung ý + 2 pill
    "Đúng | Sai" + ✓/✗ ở cuối dòng. Quy ước hiển thị: pill thể hiện lựa chọn của
    học sinh (đã chọn = filled theo DS); ý đúng → ✓ xanh + pill đáp án đúng tô
    xanh nhạt; ý sai → ✗ đỏ + pill đã chọn tô đỏ nhạt + pill đáp án đúng tô xanh nhạt.
    (Ảnh mẫu chỉ có ✓/✗ mà không tô rõ đáp án đúng của ý sai — v2 tô thêm để học lại được.)
  - "✦ Giải đáp" + lời giải (như hiện tại). Câu không có lời giải → không hiện block
    (để có trường hợp "không có giải thích" theo doc SC06).
* **Footer vòng tròn dính đáy của v1: BỎ** ở màn kết quả (đã thay bằng lưới trong sidebar).
* **Watermark: KHÔNG dùng** ở màn kết quả v2 (ảnh mẫu không có; player vẫn giữ).
* **Chưa có kết quả** (vào thẳng khi chưa nộp): giữ empty state hiện tại.

## 2. Dữ liệu (mock)

- **Phần thi (section) — MỚI**: thêm `sectionId`/`sectionName` cho câu hỏi
  (hoặc field tương đương trong model). Chia mock thành 2 phần:
  - **Phần 1 — Trắc nghiệm**: 22 câu MCQ hiện tại, giữ nguyên nội dung + đáp án + lời giải.
  - **Phần 2 — Đúng/Sai**: 2 câu mới (câu 23–24, nội dung toán thật, mỗi câu 4 ý a–d).
  - Tổng thành 24 câu. Cập nhật `tests.json` + test-builder + store + các test
    đang hard-code 22 câu cho khớp.
- **Dạng câu Đúng/Sai — MỚI**: `typeAnswer` thêm `'trueFalse'`; mỗi ý là 1 option
  với đáp án đúng (`correct: true/false`) + lựa chọn của học sinh (`userAnswer`).
  Điểm từng ý = điểm câu / 4; điểm câu = số ý đúng × điểm từng ý.
  Hiển thị "(Điểm số: x/y)" theo quy tắc này.
- **Player cũng phải render được dạng Đúng/Sai** (pill Đúng/Sai từng ý, chọn/đổi
  được, lưu vào store) — nếu không, luồng làm bài → kết quả sẽ không nhất quán.
  Phạm vi player: chỉ thêm render + chọn đáp án cho `trueFalse`; navigator/status dùng chung.
- **Thống kê sidebar**: tính từ `lastResults` (snapshot đã có): đúng/sai/chưa làm,
  tổng điểm, điểm đạt, thời gian làm, tốc độ, độ chính xác. Điểm /10 như mục 1.
- **1 câu mẫu không có lời giải** (để thể hiện trạng thái "không có giải thích"):
  bỏ `explanation` của 1 câu MCQ trong mock (ghi rõ câu nào trong báo cáo).

## 3. DS + QA (bắt buộc)

- Component `ol-*` của lib trước — đọc API thật (skill `olkit_library_first`),
  không tự chế khi lib đã có. Token DS, không hard-code màu ngoài precedent.
- Typecheck + lint + unit test + build xanh 100% mới commit. Spec (`*.spec.ts`)
  cho component mới/sửa, chạy ngay sau khi viết.
- Không chạy `prettier --write` trên file TS của module.
- Verify browser thật 1440 + 390, luồng đầy đủ: danh sách → modal → làm bài
  (trả lời cả 2 dạng câu, gồm 1 câu Đúng/Sai) → nộp → kết quả v2; kiểm tra bằng mắt:
  sidebar (điểm, thống kê, lưới 2 phần, legend, link in), card câu (điểm x/y,
  pill Đúng/Sai, lời giải, câu không lời giải), responsive 390. Chụp screenshot.
- Commit local trên `QLSP` (KHÔNG push, KHÔNG merge master). Cập nhật docs
  `docs/pages/self-study-tests.md` + append vào `docs/pages/exam-screens-redesign.md`.
- Tối đa 3 vòng fix; quá 3 vòng chưa xanh → DỪNG, báo cáo kèm bằng chứng để xin quyết định.
