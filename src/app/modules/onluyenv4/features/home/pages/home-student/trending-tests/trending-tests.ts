import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { OlSkeleton } from '@edmicro/olkit/skeleton';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { mynaui_chevron_down, mynaui_fire } from '@edmicro/olkit-icons/mynaui';
import { solar_clock_circle_bold } from '@edmicro/olkit-icons/solar';

/** Một bài kiểm tra trong dải "thịnh hành". */
export interface TrendingTest {
  id: string;
  title: string;
  /** Thời lượng làm bài, tính bằng **phút**. */
  durationMinutes: number;
  /** Ảnh bìa. Rỗng thì hiện nền gradient trơn. */
  thumbnailUrl: string;
  subject: string;
  route: string;
}

/**
 * Khối "Bài kiểm tra thịnh hành" — dải thẻ cuộn ngang, kèm bộ lọc theo môn.
 *
 * Figma node `161:1972` (header) và `243:3633` (thẻ). Số đo thẻ: rộng 302px,
 * bo góc 27px, viền 1,5px `#e5e7eb`, đệm `15px 15px 21px`; ảnh bìa cao 142px
 * bo 18px; tiêu đề 18px/28px; hàng dưới có đồng hồ 24px + "60 phút" 16px và
 * nút "Làm bài" nền `#eef6ff` chữ `#1c398e`.
 *
 * ## Vì sao cuộn ngang ở MỌI bề ngang, không xuống dòng
 *
 * Figma vẽ bốn thẻ tràn khỏi mép phải — đó là chủ ý: dải này để lướt xem, thứ
 * tự có nghĩa (thịnh hành nhất trước). Xuống dòng thành lưới thì thẻ thứ tư
 * tụt xuống hàng hai và mất thứ hạng, mà trên màn rộng lại thừa chỗ trống.
 *
 * ## Lọc môn nằm ở component này, không ở trang cha
 *
 * Bộ lọc chỉ ảnh hưởng đúng dải này. Đưa lên trang cha thì trang phải giữ một
 * signal mà chỉ một khối dùng, và khối này hết tự dùng lại được ở màn khác.
 */
@Component({
  selector: 'app-trending-tests',
  standalone: true,
  imports: [OlIcon, OlSkeleton],
  templateUrl: './trending-tests.html',
  styleUrl: './trending-tests.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ mynaui_chevron_down, mynaui_fire, solar_clock_circle_bold })]
})
export class TrendingTests {
  /** Danh sách bài kiểm tra, đã sắp theo độ thịnh hành. */
  readonly tests = input<TrendingTest[]>([]);

  /** Đang tải thì hiện khung xương. */
  readonly loading = input<boolean>(false);

  /** Người dùng chọn một bài — trang cha lo điều hướng. */
  readonly selectTest = output<TrendingTest>();

  /** Môn đang lọc. Rỗng = tất cả. */
  protected readonly activeSubject = signal<string>('');

  /** Trạng thái mở của menu chọn môn. */
  protected readonly menuOpen = signal<boolean>(false);

  /**
   * Danh sách môn rút TỪ DỮ LIỆU, không ghim cứng.
   *
   * Ghim cứng thì môn nào backend thêm sau sẽ không lọc được, và môn nào
   * không còn bài vẫn hiện trong menu rồi bấm vào ra danh sách rỗng.
   */
  protected readonly subjects = computed(() => [...new Set(this.tests().map((t) => t.subject))]);

  /** Nhãn trên nút lọc. */
  protected readonly filterLabel = computed(() => this.activeSubject() || 'Tất cả môn');

  protected readonly visibleTests = computed(() => {
    const subject = this.activeSubject();
    return subject ? this.tests().filter((t) => t.subject === subject) : this.tests();
  });

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected pickSubject(subject: string): void {
    this.activeSubject.set(subject);
    this.menuOpen.set(false);
  }
}
