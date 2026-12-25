import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  contentChild,
  effect,
  forwardRef,
  inject,
  input,
  model,
  output,
  untracked,
  viewChild,
} from '@angular/core';

import { OlFocusTrapService } from '@edmicro/olkit/core';
import {
  OlCloseGuard,
  OlOverlayContainer,
  type OlBeforeClose,
  type OlHeaderSize,
} from '@edmicro/olkit/core';
import { OlDrawerHeader } from './drawer-header.component';
import { OL_DRAWER } from './drawer-context';
import { OlIcon, provideOlIcons, type IconShapeColor } from '@edmicro/olkit-icons';

/** Cạnh màn hình mà drawer trượt vào. Khớp Figma: Default/Navigation menu/
 *  With forms/Advanced/With alert/With list dùng cạnh trái–phải, Bottom dùng
 *  cạnh dưới. */
export type DrawerPlacement = 'left' | 'right' | 'top' | 'bottom';

/** Bề rộng (với left/right) hoặc chiều cao (với top/bottom). */
export type DrawerSize = 'sm' | 'base' | 'lg' | 'xl' | 'full';

/** Nơi treo lớp phủ + panel: tại chỗ, hay chuyển ra `.ol-overlay-container`. */
export type DrawerAppendTo = 'self' | 'body';

let nextId = 0;

@Component({
  selector: 'ol-drawer',
  standalone: true,
  imports: [OlIcon, OlDrawerHeader],
  templateUrl: './drawer.component.html',
  styles: [
    `
      @import './styles/drawer-animations.css';
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: OL_DRAWER, useExisting: forwardRef(() => OlDrawer) },
    provideOlIcons({
      close:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 6L6 18M6 6l12 12"/></svg>',
    }),
  ],
})
export class OlDrawer {
  private readonly focusTrap: OlFocusTrapService;
  private readonly overlayContainer: OlOverlayContainer;
  private readonly destroyRef: DestroyRef;
  private readonly closeGuard = new OlCloseGuard();

  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly backdropEl = viewChild<ElementRef<HTMLElement>>('backdropEl');

  readonly isOpen = model<boolean>(false);
  readonly placement = input<DrawerPlacement>('left');
  readonly size = input<DrawerSize>('base');
  readonly backdrop = input<boolean>(true);
  readonly closeOnBackdrop = input<boolean>(true);
  readonly closeOnEscape = input<boolean>(true);

  /**
   * Hỏi trước khi người dùng đóng bằng Esc, bấm nền, bấm ra ngoài hoặc ✕. Trả
   * `false` (hoặc Promise ra `false`) thì ở lại. Đóng bằng mã (`close()`,
   * `[(isOpen)]`) không hỏi. Dùng cho biểu mẫu đang nhập dở.
   */
  readonly beforeClose = input<OlBeforeClose | null>(null);

  /**
   * Bấm ra NGOÀI panel thì đóng — kể cả khi `backdrop=false`.
   *
   * "Ngoài" xét theo quan hệ sở hữu, không theo cây DOM: panel của
   * `ol-select`, `ol-datepicker`, `ol-dropdown`… mở từ trong ngăn kéo treo ra
   * `body > .ol-overlay-container` (`appendTo="body"` mặc định), nằm ngoài
   * panel về DOM nhưng vẫn thuộc ngăn kéo — bấm vào đó KHÔNG đóng. Hỏi
   * `OlOverlayContainer.isWithin()`, nơi duy nhất biết mọi lần `attach()`.
   *
   * Đi qua ngăn xếp click của `OlOverlayContainer`, nên khi một lớp con có
   * khai vùng của nó (vd `ol-datepicker`) đang mở thì cú bấm ngoài đầu tiên
   * chỉ đóng lớp con, cú sau mới tới ngăn kéo.
   *
   * Mặc định `false` để giữ hành vi cũ: chỉ bấm nền mờ mới đóng
   * (`closeOnBackdrop`). Ngăn kéo chứa BIỂU MẪU nên để `false` và đặt thêm
   * `[closeOnBackdrop]="false"` — lỡ tay bấm ra ngoài là mất dữ liệu đang
   * điền dở. Bật thì nền mờ cũng tính là "ngoài", kể cả khi
   * `closeOnBackdrop=false`.
   *
   * Giới hạn: chỉ lớp con CÓ khai vùng bấm với ngăn xếp (vd `ol-datepicker`)
   * mới được bóc trước. Lớp mở sau ngăn kéo mà không khai — `ol-select` (tự
   * nghe click), modal/alert-dialog khai báo NGOÀI ngăn kéo — thì cú bấm ra
   * ngoài có thể đóng luôn cả ngăn kéo cùng lượt, hoặc bấm vào trong modal đó
   * bị tính là "ngoài" ngăn kéo. Thêm một lý do để biểu mẫu giữ `false`.
   */
  readonly closeOnClickOutside = input<boolean>(false);

  readonly showClose = input<boolean>(true);

  /**
   * Phần trăm (1–100) chiều ngang màn hình với left/right, chiều cao với
   * top/bottom. Có giá trị thì thay `size`. `<= 0` hoặc không phải số hữu hạn
   * thì coi như chưa đặt, dùng `size`; trên 100 kẹp về 100, trong (0, 1) kẹp
   * lên 1.
   */
  readonly width = input<number | null>(null);

  /**
   * Khung nổi: tách khỏi mép màn 8px (từ 768px là 12px), bo bốn góc. Khoảng hở là
   * `--ol-drawer-gap`, đổi qua `panelClass`. `fullScreen` thì bỏ qua.
   */
  readonly floating = input<boolean>(false);

  /** Phủ kín màn hình, bỏ qua `size`, `width` và `placement`. */
  readonly fullScreen = input<boolean>(false);

  /**
   * `false`: không lớp phủ, không bẫy focus (nên cũng không khoá cuộn trang),
   * không `aria-modal` — trang bên dưới vẫn dùng được. Escape vẫn đóng nếu
   * `closeOnEscape`.
   */
  readonly modal = input<boolean>(true);

  /** Tiêu đề phần đầu mặc định. Rỗng thì không dựng phần đầu mặc định. */
  readonly heading = input<string>('');
  readonly description = input<string>('');
  readonly icon = input<string>('');
  readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6>(2);

  /** `size` của phần đầu mặc định. Tên riêng vì `size` đã là bề rộng panel. */
  readonly headerSize = input<OlHeaderSize>('base');

  /** `iconColor` của phần đầu mặc định. Xem `ol-drawer-header`. */
  readonly iconColor = input<IconShapeColor>('white');

  /** Tên truy cập của nút đóng (của drawer và của phần đầu mặc định). */
  readonly closeLabel = input<string>('Đóng');

  /** Class thêm vào panel / lớp phủ, nối sau class sẵn có chứ không thay. */
  readonly panelClass = input<string>('');
  readonly backdropClass = input<string>('');

  /**
   * `'body'`: chuyển lớp phủ + panel vào `.ol-overlay-container` khi mở —
   * thoát khỏi tổ tiên có `transform`/`filter`/`overflow` làm `fixed` lệch
   * hoặc bị cắt.
   */
  readonly appendTo = input<DrawerAppendTo>('self');

  /** Không đệm, không nút đóng, không phần đầu mặc định — nơi dùng tự vẽ hết. */
  readonly headless = input<boolean>(false);

  /**
   * `ol-drawer-header` cũng tự vẽ nút đóng và cũng mặc định bật. Dùng chung
   * hai component là HIỆN HAI CHỮ X chồng nhau — đo DOM /drawer ngày
   * 2026-09-16 đếm được 2 nút trong cùng một ngăn kéo.
   *
   * Có header thì nhường nút đóng cho nó: header đặt nút trong hàng tiêu đề,
   * đúng chỗ người dùng tìm, còn nút của `ol-drawer` neo tuyệt đối vào góc.
   */
  private readonly header = contentChild(OlDrawerHeader);

  /** Dựng `ol-drawer-header` mặc định từ `heading` — khi nơi dùng không tự lắp. */
  protected readonly showDefaultHeader = computed(
    () => !this.headless() && !this.header() && this.heading() !== '',
  );

  protected readonly hienNutDong = computed(
    () => this.showClose() && !this.headless() && !this.header() && !this.showDefaultHeader(),
  );
  /** Nhãn cho trình đọc màn hình khi drawer không có tiêu đề nhìn thấy được. */
  readonly ariaLabel = input<string>('Ngăn kéo');

  readonly opened = output<void>();
  readonly closed = output<void>();

  private readonly uid = nextId++;
  protected readonly defaultHeadingId = `ol-drawer-${this.uid}-heading`;
  protected readonly defaultDescriptionId = `ol-drawer-${this.uid}-description`;

  /** `id` tiêu đề đang hiện (header lắp vào hoặc mặc định), `null` nếu không có. */
  protected readonly labelledBy = computed(() => {
    const h = this.header();
    if (h) return h.heading() ? h.headingId() : null;
    return this.showDefaultHeader() ? this.defaultHeadingId : null;
  });

  protected readonly describedBy = computed(() => {
    const h = this.header();
    if (h) return h.descriptionText() ? h.descriptionId() : null;
    return this.showDefaultHeader() && this.description() ? this.defaultDescriptionId : null;
  });

  protected readonly showBackdrop = computed(() => this.modal() && this.backdrop());

  /** Trạng thái đã phát gần nhất — chặn phát trùng `opened`/`closed`. */
  private lastEmitted = false;

  /** Panel đang bị bẫy focus, `null` khi không bẫy. */
  private trapped: HTMLElement | null = null;

  /** Phần tử đã `attach()` ra container, kèm hàm trả về chỗ cũ. */
  private readonly attached = new Map<HTMLElement, () => void>();

  constructor() {
    this.focusTrap = inject(OlFocusTrapService);
    this.overlayContainer = inject(OlOverlayContainer);
    this.destroyRef = inject(DestroyRef);

    /**
     * Vào ngăn xếp Escape khi mở, ra khi đóng.
     *
     * Bản cũ tự gắn `document.addEventListener('keydown')`. Không ai chặn lan
     * truyền nên một phím Escape đóng MỌI lớp đang mở — mở dropdown trong
     * ngăn kéo rồi nhấn Escape là mất cả hai.
     */
    effect((onCleanup) => {
      if (!this.isOpen()) return;

      /**
       * MỘT lớp trong ngăn xếp cho cả Escape lẫn click-ngoài, để thứ tự lớp
       * đúng với cả hai. Effect CHỈ phụ thuộc `isOpen()`: hai cờ được hỏi
       * qua hàm mỗi lần có phím/cú bấm. Bản trước đọc cờ trong effect, nên
       * đổi `closeOnEscape` khi lịch con đang mở làm effect gỡ rồi đăng ký
       * lại ngăn kéo — lên TRÊN lịch, Escape kế tiếp đóng ngăn kéo trước.
       *
       * Lớp luôn đăng ký khi mở, kể cả khi cả hai cờ tắt: lớp không nhận
       * Escape bị ngăn xếp bỏ qua (phím đi tiếp tới trang), lớp không nhận
       * click-ngoài cũng vậy. Ngăn xếp chỉ gọi `close` khi lớp nhận đường
       * tương ứng, nên `close` không cần đoán lần gọi từ đâu.
       */
      const release = this.overlayContainer.register(
        () => this.requestClose(),
        (target) => this.ownsTarget(target),
        {
          escape: () => this.closeOnEscape(),
          clickOutside: () => this.closeOnClickOutside(),
        },
      );
      onCleanup(release);
    });

    /**
     * `opened`/`closed` theo MỌI lần `isOpen` đổi — kể cả khi cha ghi thẳng
     * `[(isOpen)]`, không chỉ khi gọi `close()`. `open()`/`close()` phát ngay
     * (đồng bộ, như trước); lượt effect sau đó thấy đã phát rồi nên bỏ qua.
     */
    effect(() => {
      const open = this.isOpen();
      untracked(() => this.emitTransition(open));
    });

    /**
     * Treo ra container rồi MỚI bẫy focus: `appendChild` chuyển chỗ một phần tử
     * đang giữ focus là làm nó mất focus.
     */
    effect(() => {
      const panel = this.panel()?.nativeElement ?? null;
      const backdrop = this.backdropEl()?.nativeElement ?? null;
      const toBody = this.appendTo() === 'body';
      const trap = this.isOpen() && this.modal();
      untracked(() => {
        this.syncAttached([backdrop, panel], toBody);
        this.syncFocusTrap(trap ? panel : null);
      });
    });

    this.destroyRef.onDestroy(() => {
      this.syncFocusTrap(null);
      for (const restore of this.attached.values()) restore();
      this.attached.clear();
    });
  }

  /** Lớp định vị + kích thước theo cạnh trượt vào. */
  readonly panelClasses = computed(() => {
    const place = this.placement();
    const size = this.size();
    const percent = this.widthPercent();
    const classes: string[] = [];

    if (!this.headless()) classes.push('p-3 px-[var(--ol-overlay-padding,0.75rem)]');

    const horizontal = place === 'left' || place === 'right';
    const SIZE_X: Record<DrawerSize, string> = {
      sm: 'w-64',
      base: 'w-80',
      lg: 'w-96',
      xl: 'w-[32rem]',
      full: 'w-screen',
    };
    const SIZE_Y: Record<DrawerSize, string> = {
      sm: 'h-48',
      base: 'h-64',
      lg: 'h-96',
      xl: 'h-[32rem]',
      full: 'h-dvh',
    };

    /**
     * Trần `max-w-full`/`max-h-dvh`: `lg` là `w-96` = 384px, rộng hơn màn
     * 375px. Neo `right-0` nên phần thừa thò ra mép TRÁI — đo e2e
     * `drawer-form-overlays` ở 375×812: panel bắt đầu ở x = -9, nhãn và ô nhập
     * bị cắt 9px. Panel `fixed` nên `100%` tính theo khung nhìn.
     */
    if (this.fullScreen()) {
      classes.push('inset-0');
    } else if (this.floating()) {
      classes.push(
        '[--ol-drawer-gap:0.5rem] md:[--ol-drawer-gap:0.75rem] rounded-xl border overscroll-contain',
      );
      if (horizontal) {
        classes.push('inset-y-(--ol-drawer-gap) max-w-[calc(100%-2*var(--ol-drawer-gap))]');
        classes.push(place === 'left' ? 'left-(--ol-drawer-gap)' : 'right-(--ol-drawer-gap)');
        if (percent === null) classes.push(SIZE_X[size]);
      } else {
        classes.push('inset-x-(--ol-drawer-gap) max-h-[calc(100dvh-2*var(--ol-drawer-gap))]');
        classes.push(place === 'top' ? 'top-(--ol-drawer-gap)' : 'bottom-(--ol-drawer-gap)');
        if (percent === null) classes.push(SIZE_Y[size]);
      }
    } else if (horizontal) {
      classes.push('top-0', 'h-dvh', 'max-w-full');
      if (percent === null) classes.push(SIZE_X[size]);
      classes.push(place === 'left' ? 'left-0' : 'right-0');
      classes.push(place === 'left' ? 'border-e' : 'border-s');
    } else {
      classes.push('left-0', 'right-0', 'w-full', 'max-h-dvh');
      if (percent === null) classes.push(SIZE_Y[size]);
      classes.push(place === 'top' ? 'top-0' : 'bottom-0');
      classes.push(place === 'top' ? 'border-b' : 'border-t');
      classes.push(place === 'top' ? 'rounded-b-lg' : 'rounded-t-lg');
    }

    const extra = (this.panelClass() ?? '').trim();
    if (extra) classes.push(extra);

    return classes.join(' ');
  });

  protected readonly backdropClasses = computed(() => (this.backdropClass() ?? '').trim());

  /**
   * `width` đã kiểm: số hữu hạn dương kẹp vào 1–100, còn lại `null`. `0` là
   * chưa đặt — playground phát `0` khi xoá trống ô, kẹp lên 1 là ra ngăn kéo 1%.
   */
  protected readonly widthPercent = computed(() => {
    const w = this.width();
    if (typeof w !== 'number' || !Number.isFinite(w) || w <= 0) return null;
    return Math.min(100, Math.max(1, w));
  });

  /** Theo trục trượt: `vw` cho left/right, `dvh` cho top/bottom. */
  protected readonly panelWidth = computed(() => {
    const p = this.widthPercent();
    if (p === null || this.fullScreen() || !this.isHorizontal()) return null;
    return `${p}vw`;
  });

  protected readonly panelHeight = computed(() => {
    const p = this.widthPercent();
    if (p === null || this.fullScreen() || this.isHorizontal()) return null;
    return `${p}dvh`;
  });

  private readonly isHorizontal = computed(
    () => this.placement() === 'left' || this.placement() === 'right',
  );

  /** Hướng trượt khi ẩn — dùng cho animation vào/ra. */
  readonly hiddenTransform = computed(() => {
    switch (this.placement()) {
      case 'left':
        return '-translate-x-full';
      case 'right':
        return 'translate-x-full';
      case 'top':
        return '-translate-y-full';
      default:
        return 'translate-y-full';
    }
  });

  /** Class `animate.enter` / `animate.leave` — keyframe ở `styles/drawer-animations.css`. */
  protected readonly enterClass = computed(() => `ol-drawer-enter-${this.motionKey()}`);
  protected readonly leaveClass = computed(() => `ol-drawer-leave-${this.motionKey()}`);

  private readonly motionKey = computed(() => (this.fullScreen() ? 'full' : this.placement()));

  open(): void {
    if (this.isOpen()) return;
    this.isOpen.set(true);
    this.emitTransition(true);
  }

  close(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.emitTransition(false);
  }

  toggle(): void {
    this.isOpen() ? this.close() : this.open();
  }

  onBackdropClick(): void {
    if (this.closeOnBackdrop()) this.requestClose();
  }

  /** Đóng theo ý người dùng: qua `beforeClose`. Nút ✕ của header cũng gọi vào đây. */
  requestClose(): void {
    this.closeGuard.request(this.beforeClose(), () => {
      if (!this.destroyRef.destroyed) this.close();
    });
  }

  /**
   * Cú bấm có thuộc ngăn kéo không: trong panel, hoặc trong lớp nổi mở từ
   * panel rồi treo ra `<body>` (đi ngược theo cha logic qua các lần
   * `attach()`). Nền mờ nằm NGOÀI panel nên tính là ngoài.
   */
  private ownsTarget(target: EventTarget | null): boolean {
    const panel = this.panel()?.nativeElement;
    if (!panel) return false;
    return this.overlayContainer.isWithin(panel, target);
  }

  private emitTransition(open: boolean): void {
    if (open === this.lastEmitted) return;
    this.lastEmitted = open;
    if (open) this.opened.emit();
    else this.closed.emit();
  }

  /**
   * Chuyển lớp phủ + panel ra container khi `appendTo="body"`.
   *
   * Phần tử đang ĐÓNG (không còn trong `current`) thì chỉ quên đi, KHÔNG trả về
   * chỗ cũ: nó đang chạy `animate.leave` trong container, Angular tự gỡ khi
   * xong. Trả về host giữa chừng là hoạt họa ra nhảy vào đúng tổ tiên mà
   * `appendTo` muốn tránh.
   */
  private syncAttached(current: (HTMLElement | null)[], toBody: boolean): void {
    for (const [el, restore] of this.attached) {
      if (!current.includes(el)) {
        this.attached.delete(el);
      } else if (!toBody) {
        restore();
        this.attached.delete(el);
      }
    }
    if (!toBody) return;

    const [backdrop, panel] = current;
    for (const el of current) {
      if (el && !this.attached.has(el)) this.attached.set(el, this.overlayContainer.attach(el));
    }
    // `attach()` cấp z-index tăng dần: lớp phủ bật SAU panel (đổi `backdrop`
    // khi đang mở) sẽ đè lên panel. Nâng panel lên lại.
    if (backdrop && panel) {
      const zBackdrop = Number(backdrop.style.zIndex);
      if (Number(panel.style.zIndex) < zBackdrop) {
        panel.style.zIndex = String(this.overlayContainer.nextZIndex());
      }
    }
  }

  /**
   * Bẫy đúng một panel; chỉ `release()` khi chính drawer này đã bẫy.
   *
   * `OlFocusTrapService` dùng chung một bẫy và một bộ đếm khoá cuộn cho cả
   * ứng dụng. Bản cũ gọi `release()` cả khi chưa từng bẫy (nhánh `else` lúc
   * khởi tạo): dựng một drawer đóng trong lúc modal đang mở là nhả bẫy và khoá
   * cuộn của modal kia.
   */
  private syncFocusTrap(el: HTMLElement | null): void {
    if (el === this.trapped) return;
    if (this.trapped) this.focusTrap.release();
    this.trapped = el;
    if (el) this.focusTrap.trap(el);
  }
}
