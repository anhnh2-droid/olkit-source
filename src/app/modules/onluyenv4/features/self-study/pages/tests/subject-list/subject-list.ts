import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  viewChild,
} from '@angular/core';
import { OlCard } from '@edmicro/olkit/card';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlSidebarItem } from '@edmicro/olkit/sidebar';
import { OlIcon } from '@edmicro/olkit-icons';
import type { TestSubject } from '../../../../../shared/models/subject.types';
import { subjectIconName } from '../../../../../shared/utils/subject-key';

/**
 * Hình dạng CHUNG của một dòng môn ở cột trái.
 *
 * Chép từ `itemClasses()` của `ol-sidebar-item` (`sidebar-item.component.ts`)
 * — phần hình học, bỏ phần màu. Dòng môn khoá KHÔNG dùng được chính component
 * đó (xem chú thích lớp), nhưng hai loại dòng nằm chồng nhau trong một cột nên
 * cỡ chữ, đệm và bo góc phải khớp từng pixel: lệch một bậc đệm là cả cột so le.
 *
 * ĐỔI Ở ĐÂY THÌ PHẢI ĐỐI CHIẾU LẠI `ol-sidebar-item` — và ngược lại.
 */
const ROW_SHAPE =
  'group flex w-full items-center justify-between gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-150';

/**
 * Lớp của dòng môn CHƯA CÓ GÓI.
 *
 * KHÔNG tô nền (quyết 2026-12-15, người dùng — sửa lại bản đầu có
 * `bg-neutral-tertiary`): dấu hiệu "chưa có gói" nằm ở CHỮ NHẠT + ổ khoá, còn
 * ô nền thì để trống như mọi dòng khác. Bốn môn khoá nằm liền nhau ở cuối cột
 * nên nền xám gộp chúng thành một mảng đặc, trông như một nhóm riêng của danh
 * sách chứ không như bốn môn cùng hàng với tám môn trên.
 *
 * Chữ `text-body-subtle` (gray-500) — nhạt hơn `text-body` (gray-600) của dòng
 * thường đúng một bậc. KHÔNG xuống tiếp `text-fg-disabled` (gray-400): trên
 * nền trắng của thẻ, gray-500 đạt ~4,8:1 (WCAG AA) còn gray-400 chỉ ~2,9:1 —
 * dưới ngưỡng. Tên môn là thứ người học phải đọc được để biết mình đang thiếu
 * gói môn nào.
 *
 * Rê chuột thì chữ ĐẬM LẠI về `text-body` chứ không đổi nền: dòng này bấm được
 * (mở hộp thông báo) nên phải có phản hồi, nhưng phản hồi không được là nền
 * `brand-softer` như dòng thường — màu thương hiệu hứa một đường vào không có
 * thật — và cũng không được là nền xám, vì nền là thứ vừa bỏ đi.
 */
const LOCKED_ROW =
  `${ROW_SHAPE} cursor-pointer text-body-subtle hover:text-body ` +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

/**
 * Cột "MÔN HỌC" — Figma `458:35096`, hàng `448:3375`.
 *
 * Hai hình dạng, trang chọn qua `layout`:
 * - `list`: cột dọc `ol-sidebar-item`, mỗi môn là một liên kết (Tab tới được,
 *   mở tab mới được). Không hiện số đề của môn.
 * - `select`: `ol-select` một dòng cho màn hẹp — cột 238px ăn mất nửa bề ngang.
 *
 * LỆCH FIGMA: `ol-sidebar-item` cắt tên môn một dòng (`truncate`), Figma cho
 * xuống hai dòng. Hai môn tên dài ("Giáo dục kinh tế và Pháp luật", "Giáo dục
 * quốc phòng và an ninh") bị cắt — tên đầy đủ nằm trong `title` để rê chuột
 * đọc được. Không hiện số đề của môn.
 *
 * ## Môn CHƯA CÓ GÓI (quyết 2026-12-15, người dùng)
 *
 * `subject.isAccess === false` nghĩa là người học chưa mua gói mở môn này. Môn
 * đó KHÔNG bị lọc khỏi cột và cũng không bị dồn xuống cuối — người học tìm môn
 * theo đúng thứ tự quen thuộc, xáo lại thì họ tưởng môn biến mất — mà đổi sang
 * ba dấu hiệu:
 *
 * - tên môn NHẠT đi một bậc, ô nền để trống như mọi dòng khác (xem
 *   `LOCKED_ROW`);
 * - một ổ khoá ở MÉP PHẢI dòng;
 * - bấm vào thì phát `lockedSubject` để trang mở hộp thông báo, thay vì đi tới
 *   danh sách đề của môn.
 *
 * Ba dấu hiệu chứ không một, vì mỗi cái đều hỏng ở một hoàn cảnh: chữ nhạt mất
 * tác dụng ở chế độ tương phản cao của hệ điều hành, ổ khoá thì nhỏ và nằm ở
 * mép người ta không nhìn, còn việc bấm vào mới biết thì đã muộn. Người dùng
 * trình đọc màn hình không thấy cái nào trong ba — nên chữ "chưa có gói" phải
 * nằm trong `aria-label`, xem `lockedLabel()`.
 *
 * Icon môn GIỮ NGUYÊN MÀU (quyết 2026-12-15, người dùng): icon môn là hình
 * nhiều màu xuất từ Figma (`subject.icons.ts`), mỗi môn chỉ có MỘT bản — không
 * có bản xám để đổi sang. Làm mờ bằng `opacity` thì hình vốn đã nhiều màu sẽ
 * nhoè thành một vệt khó nhận ra môn, mà nhận ra môn mới là việc của nó.
 *
 * ### Vì sao dòng khoá KHÔNG phải `ol-sidebar-item`
 *
 * Hai lý do, mỗi lý do đủ một mình:
 *
 * 1. `ol-sidebar-item` có `routerLink` thì dựng `<a>`. Liên kết không dẫn đi
 *    đâu vẫn hiện địa chỉ ở thanh trạng thái, vẫn mở được bằng chuột giữa hay
 *    "Mở ở tab mới" — tức là người học vẫn vào được danh sách đề bằng đường
 *    vòng — và trình đọc màn hình vẫn đọc nó là "liên kết". Bỏ `routerLink`
 *    thì nó dựng `<div>`: Tab không tới được, Enter không bấm được. `<button>`
 *    nói đúng việc nó làm (mở hộp thông báo) và bàn phím dùng được.
 * 2. Màu rê chuột của nó là `hover:bg-brand-softer` + chữ brand — đúng thứ
 *    hứa "bấm vào là vào học được". Input `[disabled]` cũng không thay được:
 *    nó kèm `pointer-events-none`, mà dòng khoá phải bấm được thì mới mở nổi
 *    hộp thông báo; `opacity-50` của nó còn làm mờ CẢ DÒNG — kéo tên môn
 *    xuống dưới ngưỡng đọc và làm nhoè luôn icon môn nhiều màu, hai thứ phải
 *    giữ nguyên.
 *
 * Phần bù lại là `ROW_SHAPE` ở trên — hình học phải tự giữ cho khớp.
 *
 * ### Dạng `select` cũng chặn, bằng một lối khác
 *
 * Mục khoá KHÔNG đặt `disabled: true`: `OlSelect.selectItem()` bỏ qua hẳn mục
 * disabled, không phát sự kiện nào, nên người học bấm vào mà màn hình đứng im
 * — không có chỗ nào nói cho họ biết vì sao. Thay vào đó mục vẫn chọn được,
 * `pick()` nhận ra môn khoá, trả ô chọn về môn đang xem rồi phát
 * `lockedSubject`. Ổ khoá trong danh sách là `icon` ĐẦU mục vì `ol-select`
 * không có chỗ cho icon cuối mục (cuối là dấu tích của mục đang chọn).
 */
@Component({
  selector: 'app-subject-list',
  standalone: true,
  imports: [OlCard, OlIcon, OlSidebarItem, OlSelect],
  templateUrl: './subject-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubjectList {
  readonly subjects = input<TestSubject[]>([]);
  readonly activeId = input<string>('');
  readonly layout = input<'list' | 'select'>('list');
  /** Chọn môn ở `ol-select` — trang điều hướng. Dạng `list` tự đi bằng liên kết. */
  readonly subjectChange = output<string>();

  /**
   * Người học chạm vào một môn CHƯA CÓ GÓI — ở cả hai hình dạng.
   *
   * Cột chỉ báo ra, KHÔNG tự mở hộp thoại: cột này được dựng HAI lần trên màn
   * (ô chọn cho màn hẹp + cột dọc cho màn rộng, một cái ẩn bằng CSS). Hộp dựng
   * bên trong thì có hai bản nằm sẵn trong cây DOM, hai lớp phủ toàn màn và
   * hai bẫy tiêu điểm — mà "mỗi lúc chỉ một hộp mở" lại không ai gác. Xem
   * `Tests`.
   */
  readonly lockedSubject = output<TestSubject>();

  /** Lớp của dòng môn khoá — hằng, template đọc thẳng. */
  protected readonly lockedRowClass = LOCKED_ROW;

  /**
   * `ol-select` của dạng `select`. Cần tham chiếu để TRẢ ô chọn về môn đang
   * xem khi người học chọn phải môn khoá — `value` của nó là `model()`, chọn
   * xong là nó tự đổi, mà `[value]="activeId()"` thì không đổi nên binding
   * không đẩy giá trị cũ ngược xuống. Thiếu bước này thì ô chọn hiện tên môn
   * khoá trong khi màn vẫn đứng ở môn cũ.
   */
  private readonly select = viewChild(OlSelect);

  /**
   * Mục của `ol-select`. Môn khoá mang thêm ổ khoá ở đầu mục.
   *
   * Tên TRẦN `lock` chứ không `solar:lock-…`: tên trần tra được trong
   * `CORE_ICONS` nên vẽ ngay, tên có tiền tố bộ kéo theo cả gói icon của bộ
   * đó và ổ khoá hiện trễ hơn danh sách (xem AGENTS.md, mục E2E gotchas).
   */
  protected readonly options = computed<SelectOption[]>(() =>
    this.subjects().map((s) =>
      this.isLocked(s)
        ? { label: s.name, value: s.id, icon: 'lock' }
        : { label: s.name, value: s.id },
    ),
  );

  /**
   * Môn chưa mở vì người học chưa có gói.
   *
   * Đọc `isAccess !== true` chứ không `!isAccess`: hai cách chỉ khác nhau khi
   * trường vắng mặt (`undefined`) — dữ liệu cũ còn trong cache, bản ghi API
   * thiếu trường. Lúc đó phải KHOÁ chứ không mở: đoán sai theo hướng khoá thì
   * người học thấy hộp "chưa có gói" và đi mua, đoán sai theo hướng mở thì họ
   * làm được đề của môn chưa trả tiền.
   */
  protected isLocked(subject: TestSubject): boolean {
    return subject.isAccess !== true;
  }

  protected linkOf(subjectId: string): string {
    return `/onluyenv4/self-study/tests/${subjectId}`;
  }

  protected iconOf(subjectId: string): string {
    return subjectIconName(subjectId);
  }

  /**
   * Tên trợ năng của dòng khoá.
   *
   * Ổ khoá mang `aria-hidden` (nó là hình, không phải chữ) còn chữ nhạt chỉ là
   * màu — trình đọc màn hình không thấy cái nào, nên chữ "chưa có gói" phải
   * nằm trong nhãn,
   * NGAY SAU tên môn: người dùng trình đọc màn hình thường chuyển phần tử ngay
   * khi nghe xong phần họ cần.
   */
  protected lockedLabel(subject: TestSubject): string {
    return `${subject.name}, chưa có gói`;
  }

  protected pick(value: unknown): void {
    if (typeof value !== 'string' || value === this.activeId()) return;
    const subject = this.subjects().find((s) => s.id === value);
    if (subject && this.isLocked(subject)) {
      // Trả ô chọn về môn đang xem TRƯỚC khi báo ra: `value.set()` phát lại
      // `valueChange` → `pick()` chạy lần nữa, nhưng lần đó `value` đúng bằng
      // `activeId()` nên dừng ngay ở dòng đầu — không có vòng lặp.
      this.select()?.value.set(this.activeId());
      this.lockedSubject.emit(subject);
      return;
    }
    this.subjectChange.emit(value);
  }
}
