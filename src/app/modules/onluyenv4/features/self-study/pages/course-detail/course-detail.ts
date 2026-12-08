import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { COURSE_DETAIL } from '../../../../core/data/course-detail-data';

import { activeLesson, flattenLessons } from '../../../../shared/utils/course-outline';
import { CourseOutline } from './course-outline/course-outline';
import { CoursePlayerBar } from './course-player-bar/course-player-bar';
import { CourseVideo } from './course-video/course-video';

/**
 * Màn học khoá MẪU — `/onluyenv4/self-study/lessons/course-detail`.
 * Tài liệu: `docs/pages/self-study-course-detail.md`.
 *
 * Bố cục theo ảnh thiết kế người dùng gửi 2026-12-02: thanh trên (Thoát · tên
 * mục · công tắc mục lục), khung phát bên trái, mục lục khoá học bên phải.
 *
 * ## MỘT đường dẫn cho mọi môn, không `:courseId`
 *
 * Quyết 2026-12-08 (người dùng): 12 thẻ ở màn danh sách trỏ về cùng đường dẫn
 * này và màn luôn mở khoá mẫu `COURSE_DETAIL`.
 *
 * Vì vậy màn KHÔNG còn nhánh "không tìm thấy khoá học": không có mã khoá trên
 * đường dẫn thì cũng không có mã sai để xử lý, và khoá mẫu là hằng tĩnh nên
 * luôn có nội dung. Gõ sai đường dẫn rơi vào route bắt hết của khung app như
 * mọi trang khác.
 *
 * ## Màn chiếm trọn khung, không có menu trái
 *
 * Route khai `header: { variant: 'none', chrome: 'player' }` — cùng cơ chế
 * với màn làm bài: khung app giấu menu trái và navbar đáy, màn tự vẽ thanh
 * trên. Giữ menu lại thì mục lục bên phải và menu bên trái kẹp khung video
 * còn chưa đầy 600px ở 1280px, mà người học vào đây là để xem video.
 *
 * ## Mục đang học nằm trên ĐƯỜNG DẪN, không phải trong một signal
 *
 * `?lesson=<mã mục>`. Nhờ vậy gửi link cho bạn là mở đúng mục đó, F5 không
 * nhảy về đầu khoá, và nút Back của trình duyệt đi ngược đúng thứ tự các mục
 * đã xem. Mã lạ hoặc thiếu thì `activeLesson()` rơi về mục đầu tiên — màn
 * không bao giờ trống.
 *
 * ## KHÔNG có ô chọn bộ sách
 *
 * Bản đầu có `ol-select` chọn bộ sách trong thẻ khoá học; gỡ theo yêu cầu
 * người dùng 2026-12-02. Dữ liệu mẫu mới có mục lục của MỘT bộ sách nên ô đó
 * chỉ đổi được nhãn của chính nó — một ô chọn bấm vào mà mục lục không đổi
 * gì còn khó hiểu hơn là không có ô nào. Tên bộ sách vẫn nằm trong tên khoá
 * ("Toán - Lớp 12 - KNTT") nên không mất thông tin.
 *
 * `CourseDetail.bookSeries` trong dữ liệu GIỮ NGUYÊN — ngày nối API có mục
 * lục theo từng bộ sách thì ô chọn dựng lại được ngay.
 */
@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CourseOutline, CoursePlayerBar, CourseVideo],
  templateUrl: './course-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CourseDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  /** `?lesson=` — mục đang mở. Tham số DUY NHẤT của màn. */
  private readonly lessonParam = toSignal(
    this.route.queryParamMap.pipe(map((p) => p.get('lesson') ?? '')),
    { initialValue: '' },
  );

  /** Khoá mẫu — hằng tĩnh, mọi môn đều mở ra nó. */
  readonly detail = COURSE_DETAIL;

  /** Mục lục duỗi phẳng — dùng cho mục đang mở và nút bài sau. */
  private readonly lessons = flattenLessons(this.detail);

  /** Mục đang mở: theo đường dẫn, không khớp thì mục đầu tiên. */
  readonly active = computed(() => activeLesson(this.lessons, this.lessonParam()));

  /** Mục lục bên phải đang mở hay không — công tắc "Xem mục lục". */
  readonly outlineOpen = signal<boolean>(true);

  /**
   * Trần bề ngang của khung phát: 896px khi còn mục lục, 1152px khi đã tắt.
   *
   * Phải có TRẦN vì khung 16:9 kéo hết một cột 1460px sẽ cao 820px, đẩy thanh
   * điều khiển xuống dưới vùng nhìn thấy. Nhưng trần CỐ ĐỊNH thì tắt mục lục
   * ở màn rộng chẳng đổi gì — người học bấm công tắc rồi tưởng nó hỏng.
   *
   * Hai chuỗi class viết TRỌN VẸN, không ghép lúc chạy: Tailwind sinh CSS
   * bằng cách đọc mã nguồn, `max-w-${x}` sẽ không có lớp nào được sinh ra.
   */
  readonly videoWidthClass = computed(() => (this.outlineOpen() ? 'max-w-4xl' : 'max-w-6xl'));

  private readonly playerBar = viewChild('playerBar', { read: ElementRef<HTMLElement> });
  private readonly destroyRef = inject(DestroyRef);

  /**
   * Chiều cao THẬT của thanh trên, px. Mục lục dùng nó làm mốc dính cho thẻ
   * khoá học ở bố cục một cột (xem `--player-bar-height` trong template).
   *
   * Đo chứ không ghim số: thanh cao 57px ở 375px và 59px từ 768px (đo Chromium
   * 2026-12-02), mà ghim một số thì hoặc thiếu vài pixel (thanh đè lên thẻ)
   * hoặc dư vài pixel (hở một lát chữ của hàng đang trôi qua) — và số ghim sẽ
   * lệch ngay lần đầu ai đó đổi đệm của thanh.
   *
   * `60` là giá trị khởi tạo cho tới khi đo được: dựng trên máy chủ hoặc
   * trong jsdom thì không có `ResizeObserver`, lấy số gần đúng vẫn hơn 0.
   */
  readonly playerBarHeight = signal<number>(60);

  constructor() {
    afterNextRender(() => {
      const el = this.playerBar()?.nativeElement;
      if (!el || typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.playerBarHeight.set(el.offsetHeight));
      observer.observe(el);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  /** Bấm một mục trong mục lục — ghi vào đường dẫn, không giữ riêng. */
  selectLesson(lessonId: string): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { lesson: lessonId },
      queryParamsHandling: 'merge',
    });
  }

  /** Thoát về danh sách khoá học. */
  exit(): void {
    void this.router.navigate(['/onluyenv4/self-study/lessons']);
  }
}
