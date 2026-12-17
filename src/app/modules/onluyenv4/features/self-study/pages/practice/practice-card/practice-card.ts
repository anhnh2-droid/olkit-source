import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OlAspectRatio } from '@edmicro/olkit/aspect-ratio';
import { OlCard } from '@edmicro/olkit/card';
import { OlProgress } from '@edmicro/olkit/progress';
import { OlIcon } from '@edmicro/olkit-icons';
import type { PracticeCourse } from '../../../../../shared/models/practice.types';

/**
 * Dãy lớp chung của nút CTA — phần KHÔNG đổi theo trạng thái.
 *
 * Số đo chép từ `ol-button` cỡ `xs` (h-7 · px-3 · text-xs, icon 14 — xem
 * `buttonClasses()` trong `button.component.ts`). Bản đầu dùng cỡ `sm` (h-9 ·
 * text-sm · icon 16); người dùng cho nhỏ lại một bậc 2026-12-16. Đi đúng nấc
 * của thư viện chứ không tự pha một cỡ ở giữa: cỡ tự chế thì không tra ra ở
 * đâu được, lần sau ai sửa cũng phải đoán.
 *
 * `w-28` (7rem = 112px) GHIM bề ngang để bốn nhãn ra cùng một cỡ nút (người
 * dùng yêu cầu 2026-12-16). Để nút tự co theo chữ thì mười hai thẻ có bốn cỡ
 * khác nhau và mép trái của nút — thứ mắt dóng theo khi lướt dọc danh sách —
 * so le từng hàng.
 *
 * Con số 7rem có hai mốc chặn, và phải ĐO ở CẢ HAI cỡ gốc vì icon trong nút
 * cố định 14px, KHÔNG co theo `rem` (`src/styles.css` hạ cỡ gốc còn 13.6px
 * trong khoảng 1024–1279px):
 *
 * - SÀN là nhãn rộng nhất ("Luyện ngay"); hụt sàn thì chữ tràn ra ngoài viền
 *   vì `whitespace-nowrap`;
 * - TRẦN là 136px: thẻ một cột ở màn 390px có cột chữ rộng 240px, cụm tiến độ
 *   cần tối thiểu `min-w-24` (96px) cộng `gap-2` (8px) — quá trần thì hàng tự
 *   xuống dòng và thẻ cao hơn hàng xóm một bậc.
 *
 * KHÔNG dùng `min-w-*`: nhãn dài hơn vẫn nở ra, tức là lại không bằng nhau —
 * đúng thứ đang sửa.
 */
const CTA_BASE =
  'flex h-7 w-28 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-md border px-3 text-xs font-medium leading-none shadow-xs transition-colors select-none';

/**
 * Một thẻ gói tự luyện: ảnh bìa VUÔNG bên trái, bên phải là tên môn, dòng
 * thông tin (chương · bài), thanh tiến độ và nút CTA.
 *
 * ## Thẻ NGANG, không phải thẻ dọc như màn Bài giảng
 *
 * Yêu cầu người dùng 2026-12-16: giữ motip (đầu trang + danh sách khoá, mỗi
 * khoá có tiêu đề, ảnh bìa, CTA) nhưng thiết kế phải khác màn Bài giảng. Hai
 * màn vì thế đi hai hướng:
 *
 * | khía cạnh | Bài giảng (`app-course-card`)  | Tự luyện (thẻ này)             |
 * | --------- | ------------------------------ | ------------------------------ |
 * | hướng     | dọc — ảnh 16:9 trên, chữ dưới  | ngang — ảnh 1:1 trái, chữ phải |
 * | lưới      | 2 → 3 cột                      | 1 → 2 cột                      |
 * | số đo     | sao đánh giá + số bài          | chương + bài + % đã luyện      |
 * | CTA       | cỡ `xs`, chữ cố định "Vào học" | cỡ `xs` GHIM ngang, chữ đổi    |
 * | ổ khoá    | GIỮA ảnh, đĩa 40px             | GÓC ảnh, đĩa 24px              |
 *
 * Thẻ ngang KHÔNG chỉ để cho khác: nội dung ở đây là mấy con số chứ không
 * phải một ảnh bìa — ảnh chỉ còn việc nhận ra môn. Thẻ dọc dành hơn nửa chiều
 * cao cho ảnh 16:9, đúng phần ít thông tin nhất; thẻ ngang hạ ảnh xuống ô
 * vuông 80–96px và trả chỗ cho thanh tiến độ, thứ người học vào màn này để
 * xem.
 *
 * ## Ổ khoá ở GÓC ảnh, không ở giữa
 *
 * Ảnh ở đây chỉ rộng 80–96px — đĩa 40px như màn Bài giảng sẽ che gần nửa ảnh
 * và không còn nhận ra môn nào nữa. Đĩa 24px nép góc dưới-phải đủ thấy trên
 * một ô bé, và phần còn lại của ảnh vẫn làm được việc của nó.
 *
 * Vẫn giữ BA dấu hiệu khoá như màn Bài giảng, vì mỗi cái hỏng ở một hoàn
 * cảnh: hạ tông ảnh (không thấy trên ảnh vốn đã tối), ổ khoá (nhỏ), nút xám
 * đổi chữ thành "Mở khoá" (mất tác dụng ở chế độ tương phản cao của hệ điều
 * hành). Người dùng trình đọc màn hình không thấy cái nào trong ba — nên chữ
 * "chưa có gói" phải nằm trong `aria-label`, xem `ariaLabel()`.
 *
 * ## Thanh tiến độ thay chỗ dãy sao
 *
 * Dùng `ol-progress` của thư viện (khác `app-course-card` phải tự dựng dãy sao
 * vì `ol-rating` tra nhầm icon). Thanh nằm trong một khối `aria-hidden`: thẻ
 * bọc ngoài đã có `aria-label` che hết chữ bên trong, nên `role="progressbar"`
 * của nó chỉ còn là một phần tử trống với trình đọc màn hình — phần trăm được
 * ghép thẳng vào `aria-label` đó.
 *
 * Màu thanh đổi sang `success` khi đủ 100%: "xong" là một trạng thái khác
 * "đang làm dở", mà một thanh brand đầy kín trông y hệt một thanh brand 98%.
 * Nút CTA đổi màu THEO thanh (người dùng yêu cầu 2026-12-16) — xem
 * `ctaClass()`.
 *
 * ## Chữ nút đổi theo tiến độ
 *
 * "Luyện ngay" (chưa làm câu nào) · "Luyện tiếp" (đang dở) · "Luyện lại"
 * (xong) · "Mở khoá" (chưa có gói). Màn Bài giảng để chữ cố định "Vào học" vì
 * ở đó không có tiến độ để mà nói; ở đây chữ nút là chỗ RẺ NHẤT để nói tiếp
 * điều thanh tiến độ vừa vẽ, không tốn thêm một dòng nào.
 *
 * ## Ảnh luôn chiếm đúng ô vuông, kể cả khi hỏng
 *
 * Như `app-course-card`: `ol-aspect-ratio` giữ khung, `object-cover` cắt phần
 * thừa, ô dự phòng dùng CHUNG khung đó nên thẻ thiếu ảnh cao đúng bằng thẻ có
 * ảnh. Hai lối rơi về ô dự phòng: `thumbnailUrl` rỗng, và ảnh 404 — lối thứ
 * hai chỉ biết được lúc chạy nên phải bắt `(error)`.
 */
@Component({
  selector: 'app-practice-card',
  standalone: true,
  imports: [NgTemplateOutlet, RouterLink, OlAspectRatio, OlCard, OlProgress, OlIcon],
  templateUrl: './practice-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PracticeCard {
  readonly course = input.required<PracticeCourse>();

  /**
   * Người học bấm vào một môn CHƯA CÓ gói học tập.
   *
   * Thẻ chỉ báo ra, KHÔNG tự mở hộp thoại: một hộp dựng bên trong mỗi thẻ
   * nghĩa là 12 lớp phủ toàn màn nằm sẵn trong cây DOM, và "mỗi lúc chỉ một
   * hộp mở" thì không ai gác được. Xem `Practice`.
   */
  readonly lockedClick = output<PracticeCourse>();

  /** Ảnh đã báo lỗi tải — một chiều, không tự thử lại. */
  private readonly imageFailed = signal<boolean>(false);

  /**
   * Gói chưa mở vì người học chưa có gói học tập.
   *
   * Đọc `hasPackage !== true` chứ không `!hasPackage`: hai cách chỉ khác nhau
   * khi trường vắng mặt (`undefined` — dữ liệu cũ trong cache, bản ghi API
   * thiếu trường). Lúc đó phải KHOÁ chứ không mở: đoán sai theo hướng khoá thì
   * người học thấy hộp "chưa có gói", đoán sai theo hướng mở thì họ luyện được
   * môn chưa trả tiền.
   */
  protected readonly locked = computed(() => this.course().hasPackage !== true);

  /** Đường dẫn ảnh dùng được, `null` thì vẽ ô dự phòng. */
  protected readonly thumbnail = computed(() =>
    this.imageFailed() ? null : (this.course().thumbnailUrl ?? null),
  );

  /**
   * Lớp HẠ TÔNG của khung ảnh khi khoá — cùng hai nấc với `app-course-card`
   * (`saturate-50 brightness-75`), KHÔNG `grayscale` và KHÔNG `opacity`:
   * trắng đen thì mười hai ảnh rơi về cùng một dải xám, còn hạ độ mờ là trộn
   * ảnh với nền gần trắng, tức đúng chiều ngược với việc làm ảnh sậm lại.
   *
   * Đặt trên một khối RIÊNG bên trong khung ảnh: `filter` ăn xuống cả cây con
   * nên ổ khoá nằm chung khối đó sẽ bị dìm theo đúng lúc nó phải nổi lên.
   */
  protected readonly coverClass = computed(() =>
    this.locked() ? 'saturate-50 brightness-75' : '',
  );

  /** Lớp tên môn — khoá thì hạ MỘT bậc màu và bỏ đổi màu khi rê chuột. */
  protected readonly titleClass = computed(() => {
    const base = 'line-clamp-2 text-base font-semibold leading-6';
    return this.locked() ? `${base} text-body` : `${base} text-heading group-hover:text-brand`;
  });

  /**
   * Lớp nút CTA — BA tông, xét theo đúng thứ tự dưới đây.
   *
   * 1. KHOÁ: tông XÁM, đúng bộ màu nút `secondary` của thư viện (`text-body`,
   *    `bg-neutral-tertiary`, viền `border-default`). KHÔNG dùng
   *    `text-fg-disabled`: nút trông như đã tắt thì người học không buồn bấm,
   *    và chẳng bao giờ biết vì sao môn này đóng.
   * 2. XONG: tông XANH LÁ `bg-success-surface` — ĐÚNG token thanh tiến độ
   *    dùng khi đủ 100% (`ol-progress [color]="success"` vẽ ra
   *    `bg-success-surface`). Người dùng yêu cầu 2026-12-16. Thanh và nút nằm
   *    cùng một hàng, cách nhau 12px: lệch màu thì hai thứ nói về cùng một
   *    trạng thái lại trông như hai trạng thái.
   * 3. ĐANG DỞ: tông thương hiệu.
   *
   * Thứ tự KHÔNG đảo được: khoá phải xét trước, vì một môn chưa có gói mà dữ
   * liệu vẫn ghi đã luyện hết (người học từng có gói rồi hết hạn) thì `xong`
   * cũng đúng — và nút sẽ ra xanh lá trong khi chữ trên nó là "Mở khoá".
   *
   * Màu viền tách khỏi `CTA_BASE` chứ không chồng lên nó: `border-transparent`
   * và `border-default` cùng độ ưu tiên CSS nên cái nào thắng là do thứ tự
   * trong file CSS sinh ra quyết định, không phải thứ tự chữ trong `class`.
   */
  protected readonly ctaClass = computed(() => {
    if (this.locked()) return `${CTA_BASE} border-default bg-neutral-tertiary text-body`;
    if (this.completed()) {
      return `${CTA_BASE} border-transparent bg-success-surface text-white group-hover:bg-success-strong`;
    }
    return `${CTA_BASE} border-transparent bg-brand text-white group-hover:bg-brand-strong`;
  });

  /**
   * Phần trăm đã luyện, số nguyên 0–100; `null` khi KHÔNG tính được.
   *
   * `null` khác `0`: gói chưa có câu hỏi nào (`questionCount <= 0`) thì "0%"
   * nói sai — người học không bỏ bê gì cả. Lúc đó thẻ giấu hẳn thanh tiến độ.
   *
   * Kẹp trần 100%: `practicedCount > questionCount` là dữ liệu bẩn có thật
   * (ngân hàng bị rút bớt sau khi người học đã làm), để lọt thì thanh vẽ tràn
   * ra ngoài khung.
   */
  protected readonly percent = computed<number | null>(() => {
    const total = Math.floor(Number(this.course().questionCount));
    if (!Number.isFinite(total) || total <= 0) return null;
    const done = Math.floor(Number(this.course().practicedCount));
    if (!Number.isFinite(done) || done <= 0) return 0;
    return Math.min(100, Math.round((done / total) * 100));
  });

  /** Đã luyện hết — đổi màu thanh và chữ nút. */
  protected readonly completed = computed(() => this.percent() === 100);

  /** Màu thanh: `success` khi xong, để "xong" không trông như "98%". */
  protected readonly progressColor = computed(() => (this.completed() ? 'success' : 'brand'));

  /**
   * Dòng thông tin dưới tên môn, ví dụ "12 chương · 36 bài".
   *
   * Đếm CHƯƠNG và BÀI chứ không "chuyên đề · câu" như bản đầu (người dùng đổi
   * 2026-12-16): đó là cách người học nhìn chương trình, và cũng là đơn vị màn
   * Bài giảng đang dùng ("36 bài học") nên hai màn nói cùng một thứ tiếng.
   * Tổng số câu KHÔNG mất đi — nó vẫn là mẫu số của thanh tiến độ ngay bên
   * dưới, chỉ thôi hiện thành chữ.
   *
   * Mảnh nào không có dữ liệu thì BIẾN MẤT khỏi dòng chứ không in "0 chương".
   */
  protected readonly metaLabel = computed(() => {
    const parts: string[] = [];
    const chapters = positive(this.course().chapterCount);
    if (chapters) parts.push(`${formatNumber(chapters)} chương`);
    const lessons = positive(this.course().lessonCount);
    if (lessons) parts.push(`${formatNumber(lessons)} bài`);
    return parts.join(' · ');
  });

  /**
   * Chữ trên nút. Bốn nhánh, xét theo thứ tự ưu tiên: khoá trước đã, vì môn
   * khoá thì tiến độ không còn nghĩa gì.
   */
  protected readonly ctaLabel = computed(() => {
    if (this.locked()) return 'Mở khoá';
    if (this.completed()) return 'Luyện lại';
    return this.percent() ? 'Luyện tiếp' : 'Luyện ngay';
  });

  /**
   * Icon đứng SAU chữ nút (ổ khoá của nhánh khoá thì đứng TRƯỚC — xem
   * template). `solar:refresh-linear` cho "Luyện lại": mũi tên nói "đi tiếp",
   * mà làm lại là quay vòng.
   */
  protected readonly ctaIcon = computed(() =>
    this.completed() ? 'solar:refresh-linear' : 'solar:arrow-right-linear',
  );

  /**
   * Tên trợ năng của cả thẻ — gồm mọi con số, vì `aria-label` của thẻ bọc che
   * hết chữ bên trong.
   *
   * "Chưa có gói" đứng NGAY SAU tên môn chứ không ở cuối: trình đọc màn hình
   * đọc tuần tự và người dùng thường chuyển phần tử ngay khi nghe xong phần
   * họ cần. Nhét ở cuối thì dấu hiệu quan trọng nhất của thẻ là thứ dễ bị bỏ
   * qua nhất.
   */
  protected readonly ariaLabel = computed(() => {
    const parts = [`Tự luyện ${this.course().name}`];
    if (this.locked()) parts.push('chưa có gói');
    const meta = this.metaLabel();
    if (meta) parts.push(meta.replace(' · ', ', '));
    const pct = this.percent();
    if (!this.locked() && pct !== null) parts.push(`đã luyện ${pct}%`);
    return parts.join(', ');
  });

  /**
   * Đích của thẻ — màn luyện của CHÍNH gói này. Màn đó chưa dựng, route đang
   * trỏ `PlaceholderPage` (xem `self-study.routes.ts`): quy ước của module là
   * không để trang trắng, chứ không phải tắt đường đi.
   *
   * `computed` chứ không hằng như `app-course-card`: ở đó mọi môn dùng chung
   * một màn học mẫu, ở đây mỗi môn một đích.
   */
  protected readonly link = computed(() => ['/onluyenv4/self-study/practice', this.course().id]);

  protected onImageError(): void {
    this.imageFailed.set(true);
  }
}

/** Số nguyên dương, hoặc `0` nếu dữ liệu bẩn/thiếu. */
function positive(value: number): number {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/**
 * Nhóm hàng nghìn bằng dấu chấm: `1240` thành `1.240`.
 *
 * Số chương/bài hôm nay chưa chạm nghìn, nhưng vẫn đi qua hàm này: một gói
 * gộp nhiều khối lớp thì chạm, và lúc đó không ai nhớ ra chỗ này để sửa.
 *
 * KHÔNG dùng `toLocaleString('vi-VN')` — kết quả phụ thuộc dữ liệu ICU của
 * môi trường chạy, Node gọn (`small-icu`) trả về `1,240` và bài kiểm tra sẽ
 * đỏ/xanh tuỳ máy. Đúng cái bẫy `CourseCard.ratingScore` đã dính.
 */
function formatNumber(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
