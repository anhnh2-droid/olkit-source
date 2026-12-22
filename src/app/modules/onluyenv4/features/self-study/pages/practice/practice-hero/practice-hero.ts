import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { OlIcon } from '@edmicro/olkit-icons';

/**
 * Đầu trang màn Tự luyện — khối nền SÁNG chứa tiêu đề và chip khối lớp.
 *
 * ## Vì sao KHÔNG chép đầu trang của màn Bài giảng
 *
 * Yêu cầu người dùng (2026-12-16): giữ MOTIP (đầu trang + danh sách khoá) mà
 * đổi THIẾT KẾ. Ba màn con của nhóm Tự học vì thế mỗi màn một tông:
 *
 * | màn       | nền                              | hoạ tiết       | phần bên phải            |
 * | --------- | -------------------------------- | -------------- | ------------------------ |
 * | Bài giảng | chuyển màu TỐI `brand-800→600`   | ba hình tròn   | chip khối lớp            |
 * | Kiểm tra  | phẳng `#DBEAFE`                  | SVG từ Figma   | thẻ "đề đang làm"/mascot |
 * | Tự luyện  | phẳng `brand-soft` (SÁNG)        | lưới chấm      | chip khối lớp            |
 *
 * ## KHÔNG còn hàng ba ô số liệu, cũng KHÔNG còn dòng mô tả
 *
 * Bản đầu có thêm một hàng ba ô (môn đang mở · chuyên đề · câu đã luyện) dưới
 * tiêu đề, và một dòng mô tả "Luyện theo chuyên đề của từng môn…". Người dùng
 * bỏ cả hai (2026-12-16, hai lượt). Hệ quả đã dọn theo, đừng dựng lại một nửa:
 *
 * - component không còn nhận `openSubjects` / `topicTotal` / `practicedTotal`;
 * - `Practice` không còn cộng ba con số ấy;
 * - khối nội dung không còn lớp bọc `flex-col gap-5` cho hai hàng;
 * - cột chữ còn đúng hai dòng, nên hàng căn `items-center` chứ không
 *   `items-start` và chip lớp bỏ `self-start`.
 *
 * ## Vì sao là `section` chứ không `ol-card`
 *
 * Cùng lý do với `app-lessons-hero` và `app-test-hero`: `ol-card` giữ nền ở
 * thẻ BÊN TRONG (`bg-neutral-primary`) nên không đổi được nền khối.
 *
 * ## Nền dùng TOKEN ngữ nghĩa, ngược với màn Bài giảng
 *
 * `bg-brand-soft` lật theo chế độ (`brand-100` sáng → `brand-900` tối) và
 * `text-heading` lật cùng chiều, nên khối đọc được ở cả hai mà không phải khai
 * tay một cặp `dark:`. Đậm hơn một bậc so với bản đầu (`brand-softer`) theo
 * yêu cầu người dùng 2026-12-16 — ở `brand-50` khối gần như chìm vào nền
 * trang. Màn Bài giảng phải ghim bậc màu số vì khối đó BUỘC tối
 * ở cả hai chế độ (chữ trắng); ở đây không có ràng buộc ấy.
 *
 * HỆ QUẢ: chip khối lớp ở màn này DÙNG ĐƯỢC token (`bg-neutral-primary` +
 * `text-fg-brand`) — thứ mà `app-lessons-hero` phải ghim cứng.
 *
 * ## Hoạ tiết là LƯỚI CHẤM, không phải hình tròn
 *
 * SVG nội tuyến (một `<pattern>` chấm lặp) chứ không phải file trong `assets`:
 * rẻ hơn một lượt tải. Lưới chấm cố ý KHÁC ba hình tròn của màn Bài giảng —
 * hình tròn ở đó nhắc lại ảnh bìa khoá học, còn lưới chấm ở đây nhắc lại việc
 * đếm từng câu một.
 */
@Component({
  selector: 'app-practice-hero',
  standalone: true,
  imports: [OlIcon],
  templateUrl: './practice-hero.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PracticeHero {
  /** Khối lớp hiện tại của người dùng, ví dụ "Lớp 12". */
  readonly gradeLabel = input.required<string>();
}
