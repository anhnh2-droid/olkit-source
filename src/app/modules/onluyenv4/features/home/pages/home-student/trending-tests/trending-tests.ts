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
  /**
   * Ảnh bìa. Rỗng thì component tự gán một trong các ảnh bìa mẫu
   * (`TRENDING_COVERS`) — xem `assignCoverImages`.
   */
  thumbnailUrl: string;
  subject: string;
  route: string;
}

/**
 * 10 ảnh bìa mẫu cho dải "thịnh hành" — 3 ảnh user gửi 2026-11-24 nền be
 * (sách mở, bút chì, puzzle) + 7 ảnh tạo thêm cùng style lean nền be
 * (địa cầu, mũ tốt nghiệp, ba lô, kính hiển vi, máy tính, đồng hồ báo thức,
 * tên lửa), user duyệt 2026-11-25. Đã tối ưu về 604px WebP (mỗi file 4–9 KB,
 * thẻ chỉ hiển thị 302×142px).
 *
 * Đường dẫn tương đối `assets/...` theo quy ước của module (xem
 * `explore-card.ts`): Angular chép nguyên `src/assets` ra `assets/`.
 */
export const TRENDING_COVERS: readonly string[] = [
  'assets/images/onluyenv4/trending/trending-book-open.webp',
  'assets/images/onluyenv4/trending/trending-pencil.webp',
  'assets/images/onluyenv4/trending/trending-puzzle.webp',
  'assets/images/onluyenv4/trending/trending-globe.webp',
  'assets/images/onluyenv4/trending/trending-graduation.webp',
  'assets/images/onluyenv4/trending/trending-backpack.webp',
  'assets/images/onluyenv4/trending/trending-microscope.webp',
  'assets/images/onluyenv4/trending/trending-calculator.webp',
  'assets/images/onluyenv4/trending/trending-alarm-clock.webp',
  'assets/images/onluyenv4/trending/trending-rocket.webp',
];

/**
 * Gán ảnh bìa cho danh sách ĐANG HIỂN THỊ — bài nào chưa có ảnh thì nhận một
 * ảnh mẫu, KHÔNG để hai ảnh kề nhau trùng nhau.
 *
 * Cách làm: xáo trộn thứ tự 10 ảnh (Fisher–Yates) rồi gán xoay vòng theo thứ
 * tự đã xáo, bỏ qua ảnh trùng với ảnh của bài ngay trước đó. Vì thứ tự đã
 * xáo là một hoán vị nên hai vị trí kề nhau luôn nhận hai ảnh khác nhau — với
 * MỌI độ dài danh sách, kể cả sau khi lọc môn.
 *
 * Gán ở đây (sau lọc môn) chứ không gán cứng vào `home.json`: gán vào dữ liệu
 * gốc thì hai bài kề nhau sau khi lọc vẫn có thể trùng (vị trí 0 và 5 trong
 * danh sách đầy đủ nhận cùng một ảnh xoay vòng), còn gán ở tầng hiển thị thì
 * tính chất "không kề trùng" đúng với đúng thứ người dùng đang nhìn. Dữ liệu
 * mẫu giữ `"thumbnail": ""`.
 *
 * Ảnh thật trong dữ liệu (nếu sau này backend trả về) được giữ nguyên.
 */
export function assignCoverImages<T extends { thumbnailUrl: string }>(
  tests: readonly T[],
  covers: readonly string[],
): T[] {
  if (tests.length === 0 || covers.length === 0) return [...tests];
  const shuffled = [...covers];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  let next = 0;
  let prev = '';
  return tests.map((test) => {
    if (test.thumbnailUrl) {
      prev = test.thumbnailUrl;
      return test;
    }
    let cover = shuffled[next % shuffled.length];
    // Bỏ qua ảnh trùng với ảnh của bài ngay trước — tối đa một ảnh trong
    // `shuffled` bằng `prev` (các ảnh mẫu khác nhau từng đôi một) nên vòng
    // lặp luôn dừng.
    let guard = 0;
    while (cover === prev && guard < shuffled.length) {
      next++;
      cover = shuffled[next % shuffled.length];
      guard++;
    }
    next++;
    prev = cover;
    return { ...test, thumbnailUrl: cover };
  });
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
 *
 * ## Ảnh bìa mẫu gán ở component này, sau khi lọc môn
 *
 * Xem `assignCoverImages`: xáo 10 ảnh rồi gán xoay vòng trên danh sách ĐANG
 * HIỂN THỊ nên không hai ảnh kề nhau nào trùng — kể cả sau khi lọc môn.
 * Pool 10 ảnh mà trang chỉ hiện 6 thẻ nên mỗi lần tải 6 thẻ nhận 6 ảnh
 * khác nhau từng đôi một.
 * Gán qua `displayTests` (computed) nên chỉ chạy lại khi danh sách hiển thị
 * đổi, ổn định trong một lượt xem, không xáo lại mỗi lần change detection.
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

  /**
   * Danh sách để VẼ — `visibleTests()` cộng ảnh bìa mẫu cho bài chưa có ảnh.
   *
   * Template duyệt danh sách này, không duyệt `visibleTests()` trực tiếp.
   */
  protected readonly displayTests = computed(() =>
    assignCoverImages(this.visibleTests(), TRENDING_COVERS),
  );

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected pickSubject(subject: string): void {
    this.activeSubject.set(subject);
    this.menuOpen.set(false);
  }
}
