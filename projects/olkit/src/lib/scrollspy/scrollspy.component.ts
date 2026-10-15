import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

/** Một mục trong mục lục. */
export interface OlScrollspyItem {
  /** `id` của phần tử trên trang mà mục này trỏ tới. */
  id: string;
  label: string;
  /** Cấp thụt lề: 1 là mục chính, 2 là mục con. */
  level?: 1 | 2;
}

export type OlScrollspyOrientation = 'vertical' | 'horizontal';

/**
 * Mục lục tự đánh dấu phần đang xem.
 *
 * Chưa có node Figma — dựng theo design system, mục đang xem dùng
 * `text-fg-brand` và một vạch `bg-brand` bên trái (dọc) hoặc dưới (ngang).
 *
 * ## Vì sao `IntersectionObserver` chứ không nghe sự kiện `scroll`
 *
 * Nghe `scroll` thì mỗi lần cuộn là một lần chạy tay tính `getBoundingClientRect()`
 * cho MỌI phần — trang 63 mục như docs olkit là 63 phép đo mỗi khung hình.
 * `IntersectionObserver` để trình duyệt tự báo, và chỉ báo phần nào đổi trạng
 * thái.
 *
 * ## `rootMargin` quyết định "đang xem" nghĩa là gì
 *
 * Mặc định `-20% 0px -70% 0px` thu vùng quan sát thành một dải ngang mỏng ở
 * khoảng 1/4 trên màn hình. Không thu thì phần nào chạm mép dưới màn hình cũng
 * tính là đang xem, và cuộn một nhịp có thể sáng ba mục cùng lúc.
 *
 * Dải mỏng cũng xử lý được phần NGẮN hơn màn hình: nếu đợi phần chiếm trọn
 * viewport mới tính, mục ngắn không bao giờ được đánh dấu.
 *
 * ## Phần cuối trang không bao giờ chạm dải
 *
 * Cuộn hết cỡ mà phần cuối vẫn nằm dưới dải quan sát thì nó không sáng. Nên
 * khi chạm đáy trang, component đánh dấu thẳng mục cuối — `atBottom()`.
 *
 * ## Lưu ý khi viết test
 *
 * jsdom KHÔNG có `IntersectionObserver` (đo 2026-09-26: `typeof` trả
 * `'undefined'`). Component tự bảo vệ bằng cách kiểm trước khi dùng, nên spec
 * dựng được và khoá được phần hiển thị; còn việc đánh dấu theo cuộn phải
 * nghiệm thu trên trình duyệt. Đừng giả lập `IntersectionObserver` rồi tưởng
 * đã kiểm hành vi thật.
 */
@Component({
  selector: 'ol-scrollspy',
  standalone: true,
  template: `
    <nav [class]="navClasses()" [attr.aria-label]="ariaLabel()">
      <ul [class]="listClasses()">
        @for (item of items(); track item.id) {
          <li>
            <a
              [href]="'#' + item.id"
              [class]="linkClasses(item)"
              [attr.aria-current]="item.id === activeId() ? 'true' : null"
              (click)="onClick($event, item)"
            >
              {{ item.label }}
            </a>
          </li>
        }
      </ul>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlScrollspy {
  private readonly elementRef: ElementRef;
  private readonly destroyRef: DestroyRef;

  readonly items = input<OlScrollspyItem[]>([]);
  readonly orientation = input<OlScrollspyOrientation>('vertical');
  readonly ariaLabel = input<string>('Mục lục trang');

  /**
   * Vùng quan sát, theo cú pháp `rootMargin` của `IntersectionObserver`.
   *
   * Đổi giá trị này khi trang có thanh trên cố định: `-80px 0px -70% 0px` đẩy
   * mép trên xuống dưới thanh đó.
   */
  readonly rootMargin = input<string>('-20% 0px -70% 0px');

  /** Cuộn mượt khi bấm mục. Tắt nếu trang tự lo việc cuộn. */
  readonly smoothScroll = input<boolean>(true);

  /**
   * Khung cuộn chứa nội dung. `null` (mặc định) nghĩa là cả trang.
   *
   * BẮT BUỘC truyền khi nội dung nằm trong một khung `overflow-y-auto` riêng:
   * `IntersectionObserver` mặc định quan sát theo VIEWPORT, nên phần nào cũng
   * "đang hiện" khi khung con nằm trong tầm mắt — đo được: cuộn khung con từ
   * đầu tới đáy mà không mục nào sáng.
   */
  readonly scrollRoot = input<HTMLElement | null>(null);

  private readonly currentId = signal<string>('');

  /** `id` của phần đang xem. Rỗng khi chưa phần nào vào vùng quan sát. */
  readonly activeId = this.currentId.asReadonly();

  readonly activeChange = output<string>();

  private observer: IntersectionObserver | null = null;

  constructor() {


    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build


    this.elementRef = inject(ElementRef);


    this.destroyRef = inject(DestroyRef);
    effect(() => {
      const list = this.items();
      const margin = this.rootMargin();
      const root = this.scrollRoot();
      this.stopObserving();
      if (!list.length || typeof IntersectionObserver === 'undefined') return;

      // `queueMicrotask` để phần tử đích đã có trong DOM: component này thường
      // đứng cạnh nội dung nó theo dõi, và effect chạy trước khi anh em render.
      queueMicrotask(() => this.startObserving(list, margin, root));
    });

    this.destroyRef.onDestroy(() => this.stopObserving());
  }

  private startObserving(list: OlScrollspyItem[], margin: string, root: HTMLElement | null): void {
    const targets = list
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!targets.length) return;

    this.observer = new IntersectionObserver(
      (entries) => {
        // Cuộn hết cỡ thì phần CUỐI thường nằm dưới dải quan sát và không bao
        // giờ sáng — đo được: cuộn xuống đáy mà mục áp chót vẫn sáng. Chạm đáy
        // thì đánh dấu thẳng mục cuối, không đợi observer.
        if (this.atBottom(root)) {
          this.setActive(list[list.length - 1].id);
          return;
        }
        for (const entry of entries) {
          if (entry.isIntersecting) this.setActive(entry.target.id);
        }
      },
      { root, rootMargin: margin, threshold: 0 },
    );
    for (const el of targets) this.observer.observe(el);

    // Đánh dấu ngay mục ĐẦU khi chưa cuộn: không có phép này thì lúc tải
    // trang mục lục trống, hoặc sáng nhầm mục thứ hai nếu nó tình cờ chạm dải.
    if (!this.currentId()) this.setActive(list[0].id);
  }

  /** Khung (hoặc trang) đã cuộn tới sát đáy chưa — sai số 4px cho tròn số lẻ. */
  private atBottom(root: HTMLElement | null): boolean {
    const el = root ?? document.documentElement;
    return el.scrollHeight - el.scrollTop - el.clientHeight < 4;
  }

  private stopObserving(): void {
    this.observer?.disconnect();
    this.observer = null;
  }

  private setActive(id: string): void {
    if (id === this.currentId()) return;
    this.currentId.set(id);
    this.activeChange.emit(id);
  }

  /**
   * Bấm mục thì cuộn tới phần tương ứng và đánh dấu NGAY.
   *
   * Không đợi `IntersectionObserver` báo: cuộn mượt mất vài trăm mili giây, và
   * trong quãng đó mục vừa bấm chưa sáng — người dùng tưởng bấm hụt.
   */
  protected onClick(event: MouseEvent, item: OlScrollspyItem): void {
    const target = document.getElementById(item.id);
    if (!target) return;
    event.preventDefault();
    this.setActive(item.id);

    // `scrollIntoView` cuộn MỌI tổ tiên cuộn được, kể cả cả trang — khi nội
    // dung nằm trong khung riêng thì cả trang cũng nhảy theo. Có `scrollRoot`
    // thì cuộn chính khung đó bằng `scrollTo`, trang đứng yên.
    const root = this.scrollRoot();
    const behavior = this.smoothScroll() ? 'smooth' : 'auto';
    if (root) {
      root.scrollTo({ top: target.offsetTop - root.offsetTop, behavior });
      return;
    }
    target.scrollIntoView({ behavior, block: 'start' });
  }

  protected readonly navClasses = computed(() =>
    this.orientation() === 'vertical' ? 'block' : 'block w-full overflow-x-auto',
  );

  protected readonly listClasses = computed(() =>
    this.orientation() === 'vertical'
      ? 'flex flex-col gap-0.5 border-s border-default ps-0'
      : 'flex items-center gap-1 border-b border-default',
  );

  /**
   * Class của một mục.
   *
   * Gom vào MỘT chuỗi qua ba-ngôi thay vì nhiều `[class.x]` rời: hai class
   * cùng thuộc tính thì trình duyệt chọn theo thứ tự luật trong file CSS chứ
   * không theo thứ tự viết, kết quả đổi theo bản build.
   */
  protected linkClasses(item: OlScrollspyItem): string {
    const active = item.id === this.activeId();
    const isVertical = this.orientation() === 'vertical';

    const base = 'block text-sm transition-colors cursor-pointer';
    const space = isVertical
      ? `-ms-px border-s-2 py-1.5 pe-2 ${item.level === 2 ? 'ps-6' : 'ps-3'}`
      : `-mb-px border-b-2 px-3 py-2 whitespace-nowrap`;
    const color = active
      ? 'border-brand font-semibold text-fg-brand'
      : 'border-transparent font-medium text-body-subtle hover:text-heading';

    return `${base} ${space} ${color}`;
  }
}
