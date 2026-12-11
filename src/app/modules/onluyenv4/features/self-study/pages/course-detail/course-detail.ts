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
import { ExamConfirmModal } from '../../components/exam-confirm-modal/exam-confirm-modal';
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
 *
 * ## Hỏi trước khi rời mục đang xem dở
 *
 * Chuyển mục và Thoát khoá đều đi qua `askBeforeLeave()`: đang xem dở thì mở
 * hộp xác nhận, chưa xem gì / đã xem hết / mục không có trình phát thì đi
 * thẳng (người dùng chốt 2026-12-08). Hỏi mọi lần bấm sẽ biến mục lục 31 hàng
 * thành 31 cái bẫy — duyệt mục lục là thao tác thường xuyên nhất của màn này.
 *
 * Điều kiện "dở" do CHÍNH trình phát trả lời (`CourseVideo.inProgress`), trang
 * này không tự suy từ thời lượng: đồng hồ nằm trong trình phát, suy lại ở đây
 * là hai nơi cùng định nghĩa một khái niệm rồi lệch nhau.
 *
 * ## Hộp dùng `ExamConfirmModal`, KHÔNG dùng `DialogService`
 *
 * Người dùng chốt kiểu hộp 2026-12-08: giống hệt hộp "Rời khỏi bài làm?" của
 * màn thi — thẻ trắng, tiêu đề đậm, nút X ở góc, một đoạn mô tả xám, hai nút
 * dồn phải (phụ viền + chính nền xanh đậm).
 *
 * `DialogService` (bản đầu dùng nó) mở `ol-alert-dialog`: hộp CẢNH BÁO có
 * vòng icon màu theo `tone` và nút chính đổi màu theo đó — đúng cho hành động
 * phá huỷ, nhưng khác hẳn mẫu trên. `ExamConfirmModal` vốn đã là đúng hình đó
 * và đã dùng ở hai màn khác, nên dựng lại một hộp nữa chỉ để giống nó là nhân
 * bản. Đổi lại, hộp nằm trong template màn này chứ không ở `MainLayout`, nên
 * trang phải tự giữ trạng thái mở (`leaveOpen`) và việc đang chờ
 * (`pendingLeave`) — xem `askBeforeLeave`.
 *
 * ## CÒN NỢ: nút Back của trình duyệt và đóng tab KHÔNG hỏi
 *
 * Hộp xác nhận chỉ chặn hai lối ra do màn tự vẽ. Rời màn bằng Back, bằng gõ
 * đường dẫn khác hay bằng đóng tab thì đi thẳng, không hỏi gì.
 *
 * Chưa làm vì hai lối đó cần hai cơ chế khác hẳn và đều có bẫy: `CanDeactivate`
 * cho Back (mặc định KHÔNG chạy khi chỉ đổi tham số truy vấn, tức là phải tự
 * phân biệt "đổi mục" với "rời màn"), và `beforeunload` cho đóng tab (trình
 * duyệt chỉ cho hiện câu chữ của CHÍNH nó, không hiện được hộp này). Dựng khi
 * nào trình phát lưu tiến độ thật — lúc này chỗ đang xem vốn chưa được lưu ở
 * đâu cả.
 */
@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CourseOutline, CoursePlayerBar, CourseVideo, ExamConfirmModal],
  templateUrl: './course-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CourseDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  /**
   * Trình phát — đọc để biết mục hiện tại có đang xem dở không.
   *
   * `viewChild` chứ không một output bơm ngược lên: trang cha chỉ cần HỎI lúc
   * người dùng bấm, mỗi vài phút một lần. Bơm `elapsed` lên bằng output thì
   * đồng hồ chạy mỗi giây là mỗi giây trang cha đổi trạng thái và dựng lại cả
   * mục lục 31 hàng.
   */
  private readonly video = viewChild(CourseVideo);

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
    console.log('Update 11/12/2026');

    afterNextRender(() => {
      const el = this.playerBar()?.nativeElement;
      if (!el || typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.playerBarHeight.set(el.offsetHeight));
      observer.observe(el);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  /**
   * Bấm một mục trong mục lục — ghi vào đường dẫn, không giữ riêng.
   *
   * Bấm lại CHÍNH mục đang mở thì không hỏi và cũng không điều hướng: hộp
   * "bạn có muốn bỏ chỗ đang xem không" cho một thao tác chẳng đi đâu là hộp
   * vô nghĩa, mà bấm Xác nhận lại nạp lại đúng mục đó và mất thật.
   */
  selectLesson(lessonId: string): void {
    if (lessonId === this.active()?.lesson.id) return;

    this.askBeforeLeave(
      {
        title: 'Chuyển sang mục khác?',
        confirmText: 'Chuyển mục',
      },
      () =>
        void this.router.navigate([], {
          relativeTo: this.route,
          queryParams: { lesson: lessonId },
          queryParamsHandling: 'merge',
        }),
    );
  }

  /** Thoát về danh sách khoá học. */
  exit(): void {
    this.askBeforeLeave(
      {
        title: 'Thoát khoá học?',
        confirmText: 'Thoát khoá học',
      },
      () => void this.router.navigate(['/onluyenv4/self-study/lessons']),
    );
  }

  /** Hộp xác nhận rời mục đang mở hay không. */
  protected readonly leaveOpen = signal<boolean>(false);

  /**
   * Chữ của hộp đang mở.
   *
   * Phải có giá trị mặc định vì `ExamConfirmModal` khai `input.required` và
   * hộp nằm sẵn trong template (`[(isOpen)]`, lối dùng `ol-modal` của cả app)
   * chứ không bọc trong `@if`. Giá trị này không bao giờ hiện ra: `leaveOpen`
   * chỉ bật sau khi `askBeforeLeave` đã đặt chữ thật.
   */
  protected readonly leavePrompt = signal<LeavePrompt>({
    title: 'Thoát khoá học?',
    confirmText: 'Thoát khoá học',
  });

  /**
   * Việc sẽ chạy nếu người học bấm nút xác nhận.
   *
   * Biến thường chứ không signal: không có gì trong template đọc nó, để
   * signal chỉ thêm một nguồn dựng lại view mà không ai cần.
   */
  private pendingLeave: (() => void) | null = null;

  /**
   * Câu mô tả trong hộp — mang TÊN MỤC đang mở.
   *
   * Không một câu chung chung: người học mở 36 mục trong một buổi, hộp nào
   * cũng giống hộp nào thì đọc xong vẫn không biết mình sắp bỏ cái gì.
   */
  protected readonly leaveDescription = computed(
    () =>
      `Bạn đang xem dở "${this.active()?.lesson.title ?? 'mục này'}". ` +
      `Rời đi bây giờ thì chỗ đang xem sẽ không được lưu lại.`,
  );

  /**
   * Chạy `leave()` — hỏi trước nếu mục hiện tại đang xem dở.
   *
   * Nhánh "không hỏi" chạy ĐỒNG BỘ, cố ý: đường đi thường gặp (chưa xem gì,
   * bấm chuyển mục) giữ nguyên hành vi như khi màn chưa có hộp nào, nên ca
   * thử của nó không phải thêm nhịp chờ cho một hộp không mở.
   */
  private askBeforeLeave(prompt: LeavePrompt, leave: () => void): void {
    if (!this.video()?.inProgress()) {
      leave();
      return;
    }

    this.pendingLeave = leave;
    this.leavePrompt.set(prompt);
    this.leaveOpen.set(true);
  }

  /** Bấm nút xác nhận trong hộp — đóng hộp rồi đi. */
  protected confirmLeave(): void {
    const leave = this.pendingLeave;
    this.pendingLeave = null;
    this.leaveOpen.set(false);
    leave?.();
  }

  /**
   * Hộp đổi trạng thái mở/đóng từ BÊN TRONG — nút "Ở lại", nút X, phím Esc,
   * bấm nền.
   *
   * Mọi đường đóng đều phải bỏ việc đang chờ: còn giữ `pendingLeave` thì lần
   * mở hộp sau (ví dụ bấm Thoát) mà bấm xác nhận sẽ chạy việc của LẦN TRƯỚC —
   * bấm Thoát mà lại nhảy sang mục khác.
   */
  protected onLeaveOpenChange(open: boolean): void {
    this.leaveOpen.set(open);
    if (!open) this.pendingLeave = null;
  }
}

/** Phần chữ đổi theo từng lối ra; mô tả và nút huỷ thì dùng chung. */
interface LeavePrompt {
  title: string;
  confirmText: string;
}
