import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { OlAspectRatio } from '@edmicro/olkit/aspect-ratio';
import { OlProgress } from '@edmicro/olkit/progress';
import { OlIcon } from '@edmicro/olkit-icons';
import type { CourseLessonKind } from '../../../../../shared/models/course-detail.types';
import { COURSE_LESSON_KIND_META } from '../../../../../shared/models/course-lesson-kind';
import { formatPlayerTime } from '../../../../../shared/utils/course-outline';

/**
 * Khung phát của màn học — `features/self-study/pages/course-detail/`.
 * Tài liệu: `docs/pages/self-study-lessons.md`.
 *
 * ## Đây là trình phát GIẢ, cố ý
 *
 * Chưa có API bài giảng nên KHÔNG có đường dẫn video nào để đưa cho `<video>`.
 * Thẻ `<video>` không nguồn chỉ là một ô đen không bấm được, nên khung này vẽ
 * lại phần vỏ (ảnh nền · nút phát · thanh tiến trình · đồng hồ · toàn màn
 * hình) và chạy đồng hồ bằng `setInterval`. Đổi sang video thật: bỏ `tick()`,
 * thay bằng `(timeupdate)` của `<video>` — phần vỏ giữ nguyên.
 *
 * Nói rõ ở đây vì nhìn màn hình KHÔNG phân biệt được: bấm phát thì đồng hồ
 * chạy và thanh tiến trình tiến, y như video thật.
 *
 * ## Sáu loại mục KHÔNG có trình phát
 *
 * Trong bảy loại (`shared/models/course-lesson-kind.ts`) chỉ `video` có đồng
 * hồ; Tự luyện · Kiểm tra · Tài liệu · Tương tác · Speaking · Media đều là
 * thứ khác và chưa dựng màn riêng. Vẽ trình phát rồi để nút phát chết là nói
 * dối người học; khung này đổi sang một tấm thông báo mang đúng icon và tên
 * của loại đó — TRA BẢNG, không viết cứng tên loại nào vào đây.
 *
 * ## Toàn màn hình phóng CHÍNH khung này
 *
 * `requestFullscreen()` gọi trên khối sân khấu (`stage`) chứ không trên
 * `document.documentElement` như màn thi: ở đây phóng cả trang thì mục lục
 * bên phải cũng phóng theo, chiếm 1/3 màn hình trong khi người học bấm toàn
 * màn hình là để xem video to hơn.
 */
@Component({
  selector: 'app-course-video',
  standalone: true,
  imports: [OlAspectRatio, OlProgress, OlIcon],
  templateUrl: './course-video.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CourseVideo implements OnDestroy {
  /** Tên mục đang mở — nhãn trợ năng của nút phát. */
  readonly title = input<string>('');
  readonly kind = input<CourseLessonKind>('video');
  /** Ảnh nền khi chưa phát; `null` thì vẽ nền tối trơn. */
  readonly posterUrl = input<string | null>(null);
  readonly durationSeconds = input<number>(0);

  private readonly stage = viewChild<ElementRef<HTMLElement>>('stage');

  /** Nhãn + icon của loại mục đang mở — nguồn chung với mục lục. */
  protected readonly kindMeta = computed(() => COURSE_LESSON_KIND_META[this.kind()]);
  /** Chỉ `video` mới dựng trình phát; sáu loại kia hiện tấm "đang xây dựng". */
  protected readonly hasPlayer = computed(() => this.kindMeta().hasPlayer);

  protected readonly playing = signal<boolean>(false);
  /** Số giây đã xem của mục đang mở. */
  protected readonly elapsed = signal<number>(0);

  protected readonly clock = computed(
    () => `${formatPlayerTime(this.elapsed())} / ${formatPlayerTime(this.durationSeconds())}`,
  );

  protected readonly percent = computed(() => {
    const total = this.durationSeconds();
    return total > 0 ? Math.min(100, Math.floor((this.elapsed() / total) * 100)) : 0;
  });

  private timer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    /**
     * Đổi mục thì đồng hồ về 0 và dừng phát. Thiếu nhánh này thì chọn mục
     * khác trong mục lục vẫn thấy đồng hồ của mục cũ chạy tiếp — và với mục
     * ngắn hơn, đồng hồ sẽ vượt quá thời lượng của chính nó.
     */
    effect(() => {
      this.title();
      this.stop();
      this.elapsed.set(0);
    });
  }

  ngOnDestroy(): void {
    this.stop();
  }

  protected toggle(): void {
    if (this.playing()) this.stop();
    else this.start();
  }

  /** Bật/tắt toàn màn hình cho riêng khung phát. */
  protected toggleFullscreen(): void {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void this.stage()?.nativeElement.requestFullscreen();
  }

  private start(): void {
    if (!this.hasPlayer() || this.durationSeconds() <= 0) return;
    this.playing.set(true);
    this.timer = setInterval(() => {
      const next = this.elapsed() + 1;
      if (next >= this.durationSeconds()) {
        this.elapsed.set(this.durationSeconds());
        this.stop();
        return;
      }
      this.elapsed.set(next);
    }, 1000);
  }

  private stop(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    this.playing.set(false);
  }
}
