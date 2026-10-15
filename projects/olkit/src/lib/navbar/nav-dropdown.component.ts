import {
  ChangeDetectionStrategy,
  computed,
  Component,
  ElementRef,
  HostListener,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon } from '@edmicro/olkit-icons';
import { OlOverlayContainer } from '../shared/services/overlay-container.service';

@Component({
  selector: 'ol-nav-dropdown',
  standalone: true,
  imports: [CommonModule, OlIcon],
  templateUrl: './nav-dropdown.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlNavDropdown {
  readonly label = input<string>('');
  readonly icon = input<string | null>(null);
  readonly alignRight = input<boolean>(false);
  /**
   * Đang ở một trang CON của menu này (ví dụ "Lớp học" khi đang xem 10A1).
   * Cùng hình với `ol-navbar-item` active — nền brand nhạt, chữ brand đậm —
   * để thanh điều hướng luôn chỉ ra người dùng đang ở phân hệ nào.
   */
  readonly active = input<boolean>(false);

  protected readonly triggerClasses = computed(() =>
    [
      'inline-flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-subtle cursor-pointer whitespace-nowrap shrink-0',
      this.active()
        ? 'bg-brand-soft text-fg-brand font-semibold hover:bg-brand-medium'
        : 'font-medium text-body hover:text-fg-brand hover:bg-brand-softer',
    ].join(' '),
  );

  /**
   * Số cột của panel. `1` (mặc định) là menu thường; từ `2` là mega-menu.
   *
   * Mega-menu dùng cho menu có nhiều nhóm mục — thay vì một cột dài phải cuộn,
   * chia thành cột đứng cạnh nhau và người dùng quét mắt một lượt là thấy hết.
   *
   * Dưới `md` LUÔN về một cột bất kể giá trị: hai cột trên màn 390px là mỗi
   * cột 150px, chữ vỡ dòng giữa từ. Ngưỡng theo breakpoint chứ không theo bề
   * ngang panel vì panel treo tự do, không có container để đo.
   */
  readonly columns = input<1 | 2 | 3 | 4>(1);

  /**
   * Panel rộng bằng cả navbar thay vì bám mép nút.
   *
   * Mega-menu nhiều cột mà vẫn bám mép nút thì nửa panel tràn ra ngoài màn
   * hình khi nút nằm bên phải. Trải hết chiều ngang thì luôn nằm trong khung.
   */
  readonly fullWidth = input<boolean>(false);

  readonly isOpen = signal<boolean>(false);

  /**
   * Class của panel.
   *
   * Gom vào MỘT chuỗi thay vì nhiều `[class.x]` rời: hai class cùng thuộc tính
   * thì trình duyệt chọn theo thứ tự luật trong file CSS chứ không theo thứ tự
   * viết, kết quả đổi theo bản build.
   */
  protected readonly panelClasses = computed(() => {
    const cols = this.columns();
    /**
     * Vỏ theo Figma `ol-dropdown` Type=Default (node 1149:39908): lề 8px bốn
     * cạnh, các dòng cách nhau 6px, bóng `shadow-lg`, bo 12px — CÙNG vỏ với
     * `ol-dropdown`. Bản trước `py-2` không lề ngang (nền mục đang chọn chạm
     * sát mép khung), các dòng dính nhau, `shadow-2xl` — lệch cả Figma lẫn
     * `ol-dropdown` (báo 2026-09-28).
     */
    const base =
      'absolute mt-2 bg-neutral-primary rounded-md shadow-lg border border-default p-2 z-dropdown focus:outline-none transition-all duration-150';

    // Một cột: rộng tối thiểu 64, bám mép nút. `space-y` chứ không `flex gap`:
    // dòng là khối `block`, và không đụng `display` của vỏ.
    if (cols === 1) {
      const anchor = this.fullWidth() ? 'inset-x-0' : this.alignRight() ? 'right-0' : 'left-0';
      return `${base} space-y-1.5 min-w-64 ${anchor}`;
    }

    // Nhiều cột: lưới, nhưng dưới `md` về một cột. Hai cột trên màn 390px là
    // mỗi cột 150px — chữ vỡ dòng giữa từ.
    const grid = { 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-4' }[cols];
    const anchor = this.fullWidth() ? 'inset-x-0' : this.alignRight() ? 'right-0' : 'left-0';
    const width = this.fullWidth()
      ? ''
      : { 2: 'md:w-[32rem]', 3: 'md:w-[44rem]', 4: 'md:w-[56rem]' }[cols];

    return `${base} grid grid-cols-1 gap-x-6 gap-y-1 px-3 ${grid} ${anchor} ${width} min-w-64`;
  });

  private readonly elementRef: ElementRef;
  private readonly overlayContainer: OlOverlayContainer;

  constructor() {


    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build


    this.elementRef = inject(ElementRef);


    this.overlayContainer = inject(OlOverlayContainer);
    /**
     * Đăng ký vào ngăn xếp Escape dùng chung — như các overlay còn lại.
     *
     * Bản cũ dùng `@HostListener('keydown.escape')`, tức chỉ nhận phím khi
     * focus đang nằm TRONG chính nó. Mở menu này rồi bấm ra vùng khác của
     * navbar là Escape không tới nơi. Ngược lại, khi có lớp khác mở đè lên,
     * ngăn xếp gọi `stopPropagation()` nên listener cũ cũng không nhận được.
     */
    effect((onCleanup) => {
      if (!this.isOpen()) return;
      const release = this.overlayContainer.register(() => this.close());
      onCleanup(release);
    });
  }

  toggle(): void {
    this.isOpen.update((v) => !v);
  }

  close(): void {
    this.isOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  handleClickOutside(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.close();
    }
  }
}
