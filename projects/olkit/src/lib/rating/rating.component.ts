import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { OlIcon } from '../icon/icon.component';

/**
 * Trục `Type` của Figma `ol-rating` (#1149:82444). Code trước đây chỉ làm
 * được `Default`, hai kiểu kia Figma vẽ đủ mà code chưa có.
 *
 * - `default`     — dãy sao + chữ điểm ("5.0")
 * - `with-badge`  — dãy sao + huy hiệu ("4,8 trên 5")
 * - `radio-input` — nhãn hai đầu + dãy nút số 0..max dính liền nhau
 *
 * Figma KHÔNG có trục Size cho component này: sao đo 17×16px ở cả ba kiểu,
 * đúng bằng `w-4 h-4` code đang dùng. Vì vậy không thêm input `size`.
 */
export type RatingType = 'default' | 'with-badge' | 'radio-input';

@Component({
  selector: 'ol-rating',
  standalone: true,
  imports: [NgTemplateOutlet, OlIcon],
  templateUrl: './rating.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlRating {
  readonly rating = input<number>(5);
  readonly max = input<number>(5);
  readonly type = input<RatingType>('default');

  /** Chữ điểm cạnh dãy sao ở `default` — Figma hiển thị "5.0". */
  readonly score = input<string>('');
  /** Chữ trong huy hiệu ở `with-badge` — Figma hiển thị "4,8 trên 5". */
  readonly badgeText = input<string>('');

  /** Nhãn hai đầu ở `radio-input` — Figma: "Không hài lòng" / "Rất hài lòng". */
  readonly minLabel = input<string>('');
  readonly maxLabel = input<string>('');
  /**
   * Tên trợ năng cho nhóm chấm điểm (`role="radiogroup"` ở nhánh
   * `radio-input`).
   *
   * Trước đây nhóm lấy tên từ `minLabel()` — sai ngữ nghĩa: đó là nhãn ĐẦU
   * THANG ("Rất tệ"), không phải tên của thang, và nó ĐÃ hiện thành chữ ngay
   * bên cạnh nên trình đọc màn hình đọc lặp. `minLabel()` giữ làm dự phòng để
   * mã đang chạy không mất tên khi chưa kịp đổi.
   */
  readonly ariaLabel = input<string>('');
  /** Tên nhóm radio; tự sinh khi nơi gọi không truyền. */
  readonly name = input<string>('');
  /** Giá trị đang chọn ở `radio-input`; `null` là chưa chọn. */
  readonly value = model<number | null>(null);

  private readonly uid = `ol-rating-${++uniqueRatingId}`;
  readonly groupName = computed(() => this.name() || this.uid);

  /**
   * `max` đã làm sạch TRƯỚC khi dựng mảng.
   *
   * `Array(n)` NÉM "Invalid array length" với n âm hoặc n lẻ (1.5), và
   * `undefined` từ binding cũng lọt xuống đây. Đo /rating: đặt `max = -1` một
   * lần là component HỎNG VĨNH VIỄN — Angular ngừng cập nhật computed sau lỗi,
   * nên đặt lại `max = 3` hợp lệ vẫn ném và bề rộng kẹt ở 29px.
   *
   * Cũng chặn số quá lớn: `max = 999999` dựng gần một triệu phần tử và treo
   * trang. Trần 50 sao là quá đủ cho mọi thang đánh giá.
   */
  private readonly safeMax = computed(() => {
    const n = Math.floor(Number(this.max()));
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.min(n, 50);
  });

  readonly stars = computed(() => [...Array(this.safeMax()).keys()]);
  /** Figma vẽ 0..max, tức max + 1 nút. */
  readonly radioValues = computed(() => [...Array(this.safeMax() + 1).keys()]);

  /**
   * Gom lớp của một nút số vào MỘT chuỗi: nền và viền của trạng thái chọn /
   * chưa chọn phải loại trừ nhau ngay từ chỗ sinh, nếu để class tĩnh rồi chồng
   * `[class.X]` thì trình duyệt chọn theo thứ tự luật CSS, không theo class.
   *
   * Màu lấy từ Figma `ol-checkbox-radio-form` Type=Simple (#1149:54756/54787/54818):
   * Initial nền `bg-neutral-primary-soft` viền `border-default`; Hover nền
   * `bg-neutral-secondary-medium` viền `border-default-medium`; Checked nền
   * `bg-brand-softer` viền `border-brand-subtle`.
   */
  radioClass(v: number): string {
    return this.value() === v
      ? 'bg-brand-softer border-brand-subtle text-fg-brand-strong'
      : 'bg-neutral-primary-soft border-default text-heading hover:bg-neutral-secondary-medium hover:border-default-medium';
  }

  select(v: number): void {
    this.value.set(v);
  }
}

let uniqueRatingId = 0;
