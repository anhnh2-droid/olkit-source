import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OlAspectRatio } from '@edmicro/olkit/aspect-ratio';
import { OlCard } from '@edmicro/olkit/card';
import { OlIcon } from '@edmicro/olkit-icons';
import type { CourseItem } from '../../../../../shared/models/course.types';

/** Thang điểm của dãy sao — 5 sao, cố định. */
const MAX_STARS = 5;

/** Dãy lớp chung của nút "Vào học" — phần KHÔNG đổi theo trạng thái gói. */
const CTA_BASE =
  'flex h-7 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border px-3 text-xs font-medium leading-none shadow-xs transition-colors select-none';

/**
 * Một thẻ khoá học của màn Bài giảng: ảnh bìa 16:9 + tên khoá + số bài học +
 * một hàng gồm dãy sao và nút "Vào học".
 *
 * ## Khoá chưa có gói vẫn là một thẻ đầy đủ, chỉ nhạt đi
 *
 * `course().hasPackage === false` nghĩa là người học chưa mua gói mở môn này
 * (quyết 2026-12-15, người dùng). Thẻ KHÔNG bị giấu — giấu thì người học không
 * biết trường có môn đó để mà mua — mà đổi sang một bộ dấu hiệu:
 *
 * - ảnh bìa hạ tông: vẫn còn màu nhưng sậm tối hẳn (xem `coverClass`);
 * - GIỮA ảnh bìa là một ổ khoá trên đĩa tròn;
 * - tên khoá hạ xuống `text-body`, sao và số bài mờ bớt;
 * - nút "Vào học" chuyển sang XÁM và mang ổ KHOÁ thay cho mũi tên;
 * - cả thẻ không còn là liên kết: bấm vào phát `lockedClick` để màn ngoài mở
 *   hộp thông báo.
 *
 * HAI ổ khoá, cố ý (quyết 2026-12-15, người dùng), vì chúng làm hai việc khác
 * nhau: ổ khoá giữa ảnh bắt mắt từ xa, lúc người học mới lướt qua lưới và chưa
 * đọc chữ nào; ổ khoá trong nút thì nói rõ CÁI GÌ đang bị chặn — không có nó,
 * ô khoá trên ảnh chỉ nói được "khoá này có gì đó khoá".
 *
 * NĂM dấu hiệu chứ không một, vì mỗi cái đều hỏng ở một hoàn cảnh: hạ tông
 * không thấy được trên ảnh bìa vốn đã tối, màu xám mất tác dụng ở chế độ tương
 * phản cao của hệ điều hành, còn ổ khoá thì nhỏ. Người dùng trình đọc màn hình
 * không thấy cái nào trong năm — nên chữ "chưa có gói" phải nằm trong
 * `aria-label`, xem `ariaLabel()`.
 *
 * KHÔNG dùng `[disabled]` của `ol-card` cho việc này: nó kèm
 * `pointer-events-none`, mà thẻ khoá phải bấm được thì mới mở nổi hộp thông
 * báo. Nó cũng kèm `opacity-55` cho CẢ thẻ — mức ấy kéo luôn ổ khoá và tên
 * khoá xuống dưới ngưỡng tương phản, tức là làm hỏng chính thứ đang cần đọc.
 *
 * ## Ảnh luôn chiếm đúng 16:9, kể cả khi hỏng
 *
 * Ảnh bìa do người soạn khoá học tải lên nên tỉ lệ không đoán trước được. Thả
 * `<img>` trần vào thẻ thì mỗi thẻ cao một kiểu và cả hàng so le. `ol-aspect-ratio`
 * giữ khung cố định, `object-cover` cắt phần thừa.
 *
 * Ô dự phòng (nền chuyển màu + icon sách chung) dùng CHUNG khung đó, nên thẻ
 * thiếu ảnh cao đúng bằng thẻ có ảnh — không có cú nhảy bố cục khi ảnh tải
 * xong hay tải hỏng.
 *
 * ## Không có icon môn
 *
 * Khoá học KHÔNG gắn môn (quyết 2026-12-11, người dùng); môn được phân biệt
 * bằng chính ảnh bìa. Nên ô dự phòng dùng một icon sách duy nhất cho mọi
 * khoá, không gọi `subjectIconName()` nữa: hình suy từ `subjectId` sẽ rơi hết
 * về icon chung mà trông vẫn như một dấu hiệu phân loại.
 *
 * ## Hai lối rơi về ô dự phòng
 *
 * `thumbnailUrl` rỗng là một lối (khoá mới chưa có ảnh); ảnh 404 là lối thứ
 * hai và chỉ biết được lúc chạy, nên phải bắt `(error)`. Thiếu nhánh thứ hai
 * thì người học thấy biểu tượng ảnh vỡ của trình duyệt.
 *
 * ## Tên khoá giữ đúng hai dòng
 *
 * `line-clamp-2` + `min-h` để các thẻ cùng hàng cao bằng nhau dù tên dài ngắn
 * khác nhau. Tên đầy đủ nằm trong `title` để rê chuột đọc được.
 *
 * Hai số đi THÀNH CẶP, đổi một thì phải đổi số kia: `text-base` cao dòng
 * `leading-6` (24px) nên khung hai dòng là `min-h-12` (48px). Để lại
 * `min-h-11` của cỡ `text-sm` cũ thì dòng thứ hai bị `overflow: hidden` xén
 * ngang thân chữ.
 *
 * GIÁ PHẢI TRẢ của cỡ `text-base` (đo trên Chrome 2026-12-08): ở màn ≤390px
 * thẻ 2 cột chỉ rộng 173px, và ĐÚNG MỘT tên vượt hai dòng — "Giáo dục quốc
 * phòng và an ninh 12" bị cắt thành "…và an ninh…". Mười một tên còn lại vừa
 * ở mọi bề ngang, và từ 480px trở lên thì không tên nào bị cắt. Muốn cứu tên
 * đó thì phải hoặc giữ `text-sm` riêng cho màn điện thoại, hoặc cho màn điện
 * thoại về một cột — cả hai đều là quyết định của người dùng, chưa chốt.
 *
 * ## Vì sao KHÔNG dùng `ol-rating` của thư viện
 *
 * `ol-rating` vẽ sao bằng `<ol-icon name="star" variant="bold">`, nhưng
 * `variant` KHÔNG tham gia việc tra icon: `OlIconService.getIconSync` dựng
 * danh sách ứng viên chỉ từ `name`, `variant` chỉ vào khoá cache. Kết quả luôn
 * là `CORE_ICONS['star']` — ngôi sao VIỀN RỖNG, `fill="none"`. Sửa tận gốc
 * phải thêm sao đặc vào bộ icon lõi, mà file đó do
 * `scripts/gen-core-icons.mjs` sinh ra và script ấy đang trỏ vào
 * `projects/olkit/src/lib/icon/` — đường dẫn không còn tồn tại trong repo.
 *
 * Nên thẻ tự dựng dãy sao bằng `solar:star-bold` (tên CÓ hậu tố bộ nên tra
 * đúng bản đặc). Đổi lại cũng gỡ được ràng buộc 16px cố định của `ol-rating`,
 * thứ chiếm chỗ mà hàng sao–nút không còn dư.
 *
 * ## Sao và điểm nói hai việc khác nhau
 *
 * Dãy sao làm tròn (4,6 → 5 sao sáng) còn điểm trong `aria-label` giữ nguyên
 * số thật ("4,6"). Dữ liệu mẫu hiện để MỌI khoá 5 sao tròn (quyết 2026-12-08,
 * người dùng), nhưng phần làm tròn và các nhánh điểm thiếu/bẩn vẫn giữ: ngày
 * nối API thật thì điểm lẻ quay lại ngay.
 *
 * ## Dãy sao KHÔNG đọc được bằng trình đọc màn hình
 *
 * Sao mang `aria-hidden`, và `aria-label` của liên kết bao ngoài che hết chữ
 * bên trong thẻ. Nên điểm phải được ghép vào chính `aria-label` đó, nếu không
 * người dùng trình đọc màn hình mất hẳn thông tin này.
 */
@Component({
  selector: 'app-course-card',
  standalone: true,
  imports: [NgTemplateOutlet, RouterLink, OlAspectRatio, OlCard, OlIcon],
  templateUrl: './course-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CourseCard {
  readonly course = input.required<CourseItem>();

  /**
   * Người học bấm vào một khoá CHƯA CÓ GÓI.
   *
   * Thẻ chỉ báo ra, KHÔNG tự mở hộp thoại: một hộp thoại dựng bên trong mỗi
   * thẻ nghĩa là 12 bản sao của cùng một hộp nằm sẵn trong cây DOM của màn,
   * và `@if` lồng trong `@for` thì cái nào đang mở cũng là chuyện riêng của
   * thẻ đó — màn ngoài không khoá được "mỗi lúc chỉ một hộp". Xem `Lessons`.
   */
  readonly lockedClick = output<CourseItem>();

  /** Vị trí 0..4 của dãy sao — hằng, `@for` cần một mảng để lặp. */
  protected readonly starSlots = [...Array(MAX_STARS).keys()];

  /** Ảnh đã báo lỗi tải — một chiều, không tự thử lại. */
  private readonly imageFailed = signal<boolean>(false);

  /**
   * Khoá chưa mở vì người học chưa có gói.
   *
   * Đọc `hasPackage !== true` chứ không `!hasPackage`: hai cách chỉ khác nhau
   * khi trường vắng mặt (`undefined`) — dữ liệu cũ còn trong cache, bản ghi
   * API thiếu trường. Lúc đó phải KHOÁ chứ không mở: đoán sai theo hướng khoá
   * thì người học thấy hộp "chưa có gói" và đi mua, đoán sai theo hướng mở thì
   * họ vào được khoá chưa trả tiền.
   */
  protected readonly locked = computed(() => this.course().hasPackage !== true);

  /** Đường dẫn ảnh dùng được, `null` thì vẽ ô dự phòng. */
  protected readonly thumbnail = computed(() =>
    this.imageFailed() ? null : (this.course().thumbnailUrl ?? null),
  );

  /**
   * Lớp HẠ TÔNG của khung ảnh khi khoá. Đặt trên KHUNG chứ không trên `<img>`
   * để ô dự phòng (khoá chưa có ảnh bìa) cũng nhạt đi y hệt — nếu không thì
   * khoá thiếu ảnh là khoá duy nhất giữ nguyên màu tươi.
   *
   * KHÔNG dùng `grayscale` (quyết 2026-12-15, người dùng): ảnh bìa là thứ
   * người học nhận ra môn trước khi kịp đọc tên, mà trắng đen hẳn thì mười hai
   * ảnh rơi về cùng một dải xám. Hai nấc giữ lại màu mà vẫn đẩy ảnh ra sau
   * phần chữ: còn nửa độ bão hoà (`saturate-50`) và tối hẳn đi
   * (`brightness-75`).
   *
   * KHÔNG còn `opacity-70` (quyết 2026-12-15, người dùng): nền khung là
   * `bg-neutral-secondary` gần trắng, nên hạ độ mờ là trộn ảnh VỚI MÀU TRẮNG —
   * đúng chiều ngược với việc làm ảnh sậm lại, hai lớp triệt tiêu nhau. Muốn
   * ảnh tối thì chỉ `brightness` làm được việc đó.
   *
   * Đặt trên một khối RIÊNG bên trong khung, không gộp vào chính khung:
   * `filter` ăn xuống cả cây con, nên ổ khoá giữa ảnh nằm chung khối đó sẽ bị
   * `brightness-75` dìm theo đúng lúc nó phải nổi bật lên trên.
   */
  protected readonly coverClass = computed(() =>
    this.locked() ? 'saturate-50 brightness-75' : '',
  );

  /**
   * Lớp của ảnh bìa — khoá thì bỏ cú phóng to khi rê chuột: phóng to là tín
   * hiệu "mời vào", để lại thì nó hứa một đường vào không có thật.
   */
  protected readonly thumbnailClass = computed(() =>
    this.locked() ? '' : 'transition-transform duration-200 group-hover:scale-105',
  );

  /** Lớp của tên khoá — khoá thì hạ một bậc màu và bỏ đổi màu khi rê chuột. */
  protected readonly titleClass = computed(() => {
    const base = 'line-clamp-2 min-h-12 text-base font-semibold leading-6';
    return this.locked() ? `${base} text-body` : `${base} text-heading group-hover:text-brand`;
  });

  /**
   * Lớp của nút "Vào học" — khoá thì chuyển sang tông XÁM (quyết 2026-12-15,
   * người dùng).
   *
   * Dùng đúng bộ màu nút `secondary` của thư viện (`text-body`,
   * `bg-neutral-tertiary`, viền `border-default` — xem `buttonClasses()`
   * trong `button.component.ts`): xám là màu của một nút VẪN BẤM ĐƯỢC nhưng
   * không phải việc chính — đúng với nút này, nó mở hộp thông báo chứ không
   * dẫn vào bài. KHÔNG dùng `text-fg-disabled`: nút trông như đã tắt thì
   * người học không buồn bấm, và chẳng bao giờ biết vì sao môn này đóng.
   *
   * Màu viền tách khỏi `CTA_BASE` chứ không chồng lên nó: `border-transparent`
   * và `border-default` cùng độ ưu tiên CSS, nên cái nào thắng là do thứ tự
   * trong file CSS sinh ra quyết định, không phải thứ tự chữ trong `class`.
   */
  protected readonly ctaClass = computed(() =>
    this.locked()
      ? `${CTA_BASE} border-default bg-neutral-tertiary text-body`
      : `${CTA_BASE} border-transparent bg-brand text-white group-hover:bg-brand-strong`,
  );

  /**
   * Điểm đã làm sạch: số hữu hạn trong khoảng (0; 5]. Ngoài khoảng đó coi như
   * CHƯA CÓ điểm.
   *
   * Dữ liệu đánh giá là thứ người dùng sinh ra và sẽ đến từ API, nên không tin
   * được: `0` (khoá chưa ai chấm, API trả 0 thay vì null), số âm và số > 5 đều
   * đã gặp ở các nguồn tương tự. Để lọt thì thẻ vẽ 0 sao — trông như "khoá bị
   * chê" trong khi sự thật là "chưa có ai đánh giá" — hoặc 7 sao.
   */
  private readonly safeRating = computed(() => {
    const n = Number(this.course().rating);
    return Number.isFinite(n) && n > 0 && n <= MAX_STARS ? n : null;
  });

  /** Số sao sáng, làm tròn về số nguyên gần nhất; `0` khi chưa có điểm. */
  protected readonly ratingStars = computed(() => Math.round(this.safeRating() ?? 0));

  /**
   * Chữ điểm cho `aria-label`, ví dụ "4,6". Chuỗi RỖNG khi chưa có điểm.
   *
   * Tự thay dấu chấm bằng dấu phẩy chứ KHÔNG dùng `toLocaleString('vi-VN')`:
   * kết quả của hàm đó phụ thuộc dữ liệu ICU của môi trường chạy, Node gọn
   * (`small-icu`) trả về "4.6" và bài kiểm tra sẽ đỏ/xanh tuỳ máy.
   */
  protected readonly ratingScore = computed(() => {
    const value = this.safeRating();
    return value === null ? '' : value.toFixed(1).replace('.', ',');
  });

  /**
   * Nhãn số bài học ("36 bài học"). Chuỗi RỖNG khi khoá chưa có mục nào —
   * template dùng `@if` trên chính giá trị này nên không phải kiểm tra hai nơi.
   *
   * Số âm, số lẻ và `undefined` từ API đều bị chặn tại đây: "−3 bài học" hay
   * "12,5 bài học" lọt ra màn thì nhìn như lỗi dữ liệu của người học.
   */
  protected readonly lessonCountLabel = computed(() => {
    const n = Math.floor(Number(this.course().lessonCount));
    return Number.isFinite(n) && n > 0 ? `${n} bài học` : '';
  });

  /**
   * Tên trợ năng của cả thẻ — gồm điểm và số bài vì cả hai đều bị che.
   *
   * Phần "Chưa có gói" đứng NGAY SAU tên khoá chứ không ở cuối: trình đọc màn
   * hình đọc tuần tự và người dùng thường chuyển phần tử ngay khi nghe xong
   * phần họ cần (tên khoá). Nhét ở cuối thì dấu hiệu quan trọng nhất của thẻ
   * là thứ dễ bị bỏ qua nhất.
   */
  protected readonly ariaLabel = computed(() => {
    const parts = [`Khoá học ${this.course().name}`];
    if (this.locked()) parts.push('chưa có gói');
    const lessons = this.lessonCountLabel();
    if (lessons) parts.push(lessons);
    const score = this.ratingScore();
    if (score) parts.push(`đánh giá ${score} trên ${MAX_STARS} sao`);
    return parts.join(', ');
  });

  /**
   * Đích của thẻ — MỘT đường dẫn dùng chung cho mọi môn, không mang mã khoá
   * (quyết 2026-12-08, người dùng: màn chi tiết chỉ cần một khoá mẫu).
   *
   * Hằng chứ không `computed`: không còn gì phụ thuộc `course()` nữa.
   */
  protected readonly link = ['/onluyenv4/self-study/lessons', 'course-detail'];

  protected onImageError(): void {
    this.imageFailed.set(true);
  }
}
