import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OlSkeleton } from '@edmicro/olkit/skeleton';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { solar_lightbulb_bold } from '@edmicro/olkit-icons/solar';

/** Một ô số liệu trong hero: "6 bài tập cần nộp" + liên kết "Làm ngay". */
export interface HeroStat {
  id: string;
  count: number;
  label: string;
  /** Chữ trên liên kết — "Làm ngay", "Vào học", "Vào thi". */
  action: string;
  route: string;
}

/**
 * Hero trang chủ học sinh — ảnh, hoạt hoạ và bố cục gom TRỌN trong thư mục này.
 *
 * Gom một chỗ là có chủ ý: sau này sửa hero, hoặc mang hero sang màn khác, chỉ
 * cần đụng bốn file cạnh nhau (`.ts` · `.html` · `.css` · thư mục ảnh) chứ
 * không phải lần theo ảnh nằm rải trong `assets`, hoạt hoạ nằm trong CSS toàn
 * cục, và bố cục nằm trong trang cha.
 *
 * ## Ảnh
 *
 * Năm file SVG ở `src/assets/images/onluyenv4/` (tổng 12,7 KB), xuất từ Figma
 * `OckDRYqRuFcR2w0itFWLS6` node `286:27155`. SVG chứ không PNG: hero phải nét
 * ở mọi bề ngang từ 390px tới 1440px, mà mascot riêng đã 305px.
 *
 * ## Hoạt hoạ
 *
 * Bốn lớp, xem `home-hero.css`. Dùng `styleUrl` (không `styles`) để
 * `@keyframes` nằm trong file CSS thật — viết trong mảng `styles` thì Angular
 * vẫn chạy nhưng khó đọc và prettier không định dạng được.
 *
 * ## LỆCH FIGMA CÓ CHỦ Ý (2026-09-23)
 *
 * Figma dùng `--colors/brand/600 = #155dfc` (xanh dương rực), code dùng token
 * brand của olkit `#5168ac` (xanh xám). Đo ngày 2026-09-23, hai màu khác hẳn
 * nhau bằng mắt. Anh Vinh chốt giữ MỘT sắc xanh cho toàn ứng dụng, nên chữ tên
 * và các liên kết ở đây sẽ xỉn hơn ảnh Figma.
 *
 * CÒN NỢ: hỏi thiết kế xem hệ brand nào là chuẩn. Đừng "sửa" thành `#155dfc`
 * mà chưa hỏi.
 */
@Component({
  selector: 'app-home-hero',
  standalone: true,
  imports: [RouterLink, OlIcon, OlSkeleton],
  templateUrl: './home-hero.html',
  styleUrl: './home-hero.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ solar_lightbulb_bold })],
})
export class HomeHero {
  /** Tên hiển thị của học sinh. */
  readonly displayName = input<string>('');

  /** Số bài tập chưa nộp. */
  readonly assignmentCount = input<number>(0);

  /** Số lịch học trực tuyến hôm nay. */
  readonly liveClassCount = input<number>(0);

  /** Số lịch thi trực tuyến hôm nay. */
  readonly examCount = input<number>(0);

  /**
   * Ba số liệu đang tải hay đã có.
   *
   * Không có cờ này thì trong ~1,5 giây đầu hero hiện "0 bài tập cần nộp" rồi
   * nhảy sang "6 bài tập cần nộp" — đo được trên trình duyệt. Số 0 trông y hệt
   * dữ liệu thật nên người dùng đọc phải con số SAI, tệ hơn một khung xương
   * nói rõ "đang tải".
   *
   * Chỉ ba số liệu cần cờ này, KHÔNG phải cả hero: tên hiển thị lấy từ
   * `AuthService` (đã có sẵn trong cấu hình, không qua mạng) nên vẽ
   * khung xương cho nó là bắt người dùng chờ một thứ đã sẵn sàng.
   */
  readonly loadingStats = input<boolean>(false);

  /** Thư mục ảnh — gom một hằng để đổi đường dẫn chỉ sửa một chỗ. */
  protected readonly assetBase = 'assets/images/onluyenv4/';

  /**
   * Ba ô số liệu.
   *
   * Dựng trong `computed()` chứ không viết thẳng ba khối vào template: ba ô
   * khác nhau đúng bốn giá trị, chép tay là ba lần sửa mỗi lần đổi bố cục.
   */
  protected readonly stats = computed<HeroStat[]>(() => [
    {
      id: 'assignment',
      count: this.assignmentCount(),
      label: 'bài tập cần nộp',
      action: 'Làm ngay',
      route: '/onluyenv4/classes',
    },
    {
      id: 'live-class',
      count: this.liveClassCount(),
      label: 'lịch học trực tuyến',
      action: 'Vào học',
      route: '/onluyenv4/live-classes',
    },
    {
      id: 'exam',
      count: this.examCount(),
      label: 'lịch thi trực tuyến',
      action: 'Vào thi',
      route: '/onluyenv4/self-study/tests',
    },
  ]);
}
