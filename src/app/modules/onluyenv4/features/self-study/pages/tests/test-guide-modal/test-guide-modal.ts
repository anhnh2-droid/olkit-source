import { ChangeDetectionStrategy, Component, model, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlModal } from '@edmicro/olkit/modal';

/**
 * "Hướng dẫn làm bài kiểm tra" — Stitch SC01 (Q4: KHÔNG thêm thẻ thông tin
 * đề; mascot giữ `src/assets/images/onluyenv4/guide-mascot.svg`, file user
 * gửi 2026-11-04 — KHÔNG dùng file SVG trong Stitch):
 * 5 luật bên trái, mascot cú bên phải (mobile: mascot lên trước), nút
 * Thoát / Bắt đầu. Hiện trước khi bắt đầu một đề CHƯA làm; đề đang làm thì
 * vào thẳng.
 *
 * Luật #5 (quy định mới — user chốt 2026-11-25): nộp được ở bất kỳ thời
 * điểm nào, không còn mốc 2/3 thời gian. Bản gốc Figma ghi "chỉ có thể nộp
 * bài khi đã trôi qua 2/3 thời gian" — đã thay bằng câu mới cho đúng quy
 * định hiện hành.
 *
 * Kích thước + lề (user chốt 2026-11-23): `size="base"` (672px — thu hẹp
 * ~30% ngang từ lg 896px; size base là cỡ DS gần 627px nhất, không sửa thư
 * viện); lề 20px chuẩn card thay vì 12px của `ol-modal` (ghi đè trong
 * `test-guide-modal.css`, chỉ riêng modal này — xem chú thích ở đó);
 * mascot desktop `md:w-40` (160px) cho cân với modal hẹp.
 */
@Component({
  selector: 'app-test-guide-modal',
  standalone: true,
  imports: [OlModal, OlButton],
  templateUrl: './test-guide-modal.html',
  styleUrl: './test-guide-modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestGuideModal {
  readonly isOpen = model<boolean>(false);
  readonly start = output<void>();

  /** 5 luật — luật #1 "đếm ngược" (user 2026-11-25, thay cho "đếm lùi dần"
   * trong Figma); luật #5 theo quy định mới (user 2026-11-25: nộp được bất kỳ
   * lúc nào); luật #2–#4 nguyên văn Figma `452:22031`. */
  protected readonly rules = [
    'Thời gian làm bài kiểm tra sẽ được đếm ngược cho đến khi kết thúc.',
    'Hãy bỏ qua câu hỏi khó, bạn vẫn có thể quay lại làm tiếp khi còn thời gian.',
    'Hãy đánh dấu xem lại sau vào câu hỏi nếu bạn chưa chắc chắn về đáp án.',
    'Bài làm sẽ kết thúc khi hết thời gian hoặc bạn chọn nộp bài.',
    'Bạn có thể nộp bài bất cứ lúc nào trước khi hết giờ.',
  ];
}
