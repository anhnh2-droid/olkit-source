import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  contentChild,
  effect,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';

import { OlFocusTrapService } from '../shared/services/focus-trap.service';
import { OlOverlayContainer } from '../shared/services/overlay-container.service';
import { OlDrawerHeader } from './drawer-header.component';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';

/** Cạnh màn hình mà drawer trượt vào. Khớp Figma: Default/Navigation menu/
 *  With forms/Advanced/With alert/With list dùng cạnh trái–phải, Bottom dùng
 *  cạnh dưới. */
export type DrawerPlacement = 'left' | 'right' | 'top' | 'bottom';

/** Bề rộng (với left/right) hoặc chiều cao (với top/bottom). */
export type DrawerSize = 'sm' | 'base' | 'lg' | 'xl' | 'full';

@Component({
  selector: 'ol-drawer',
  standalone: true,
  imports: [OlIcon],
  templateUrl: './drawer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      'close': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 6L6 18M6 6l12 12"/></svg>',
    }),
  ],
})
export class OlDrawer {
  private readonly focusTrap: OlFocusTrapService;
  private readonly overlayContainer: OlOverlayContainer;
  private readonly destroyRef: DestroyRef;

  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  readonly isOpen = model<boolean>(false);
  readonly placement = input<DrawerPlacement>('left');
  readonly size = input<DrawerSize>('base');
  readonly backdrop = input<boolean>(true);
  readonly closeOnBackdrop = input<boolean>(true);
  readonly closeOnEscape = input<boolean>(true);
  readonly showClose = input<boolean>(true);

  /**
   * `ol-drawer-header` cũng tự vẽ nút đóng và cũng mặc định bật. Dùng chung
   * hai component là HIỆN HAI CHỮ X chồng nhau — đo DOM /drawer ngày
   * 2026-09-16 đếm được 2 nút trong cùng một ngăn kéo.
   *
   * Có header thì nhường nút đóng cho nó: header đặt nút trong hàng tiêu đề,
   * đúng chỗ người dùng tìm, còn nút của `ol-drawer` neo tuyệt đối vào góc.
   */
  private readonly header = contentChild(OlDrawerHeader);

  protected readonly hienNutDong = computed(() => this.showClose() && !this.header());
  /** Nhãn cho trình đọc màn hình khi drawer không có tiêu đề nhìn thấy được. */
  readonly ariaLabel = input<string>('Ngăn kéo');

  readonly closed = output<void>();

  constructor() {


    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build


    this.focusTrap = inject(OlFocusTrapService);


    this.overlayContainer = inject(OlOverlayContainer);


    this.destroyRef = inject(DestroyRef);
    // Escape đóng drawer — chỉ gắn listener khi đang mở.
    /**
     * Vào ngăn xếp Escape khi mở, ra khi đóng.
     *
     * Bản cũ tự gắn `document.addEventListener('keydown')`. Không ai chặn lan
     * truyền nên một phím Escape đóng MỌI lớp đang mở — mở dropdown trong
     * ngăn kéo rồi nhấn Escape là mất cả hai.
     */
    effect((onCleanup) => {
      if (!this.isOpen() || !this.closeOnEscape()) return;
      const release = this.overlayContainer.register(() => this.close());
      onCleanup(release);
    });

    // Giữ focus trong drawer khi mở, trả focus về chỗ cũ khi đóng.
    effect(() => {
      const el = this.panel()?.nativeElement;
      if (this.isOpen() && el) {
        this.focusTrap.trap(el);
      } else {
        this.focusTrap.release();
      }
    });

    this.destroyRef.onDestroy(() => this.focusTrap.release());
  }

  /** Lớp định vị + kích thước theo cạnh trượt vào. */
  readonly panelClasses = computed(() => {
    const place = this.placement();
    const size = this.size();
    const classes: string[] = [];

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
      full: 'h-screen',
    };

    if (horizontal) {
      classes.push('top-0', 'h-screen', SIZE_X[size]);
      classes.push(place === 'left' ? 'left-0' : 'right-0');
      classes.push(place === 'left' ? 'border-e' : 'border-s');
    } else {
      classes.push('left-0', 'right-0', 'w-full', SIZE_Y[size]);
      classes.push(place === 'top' ? 'top-0' : 'bottom-0');
      classes.push(place === 'top' ? 'border-b' : 'border-t');
    }

    return classes.join(' ');
  });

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

  open(): void {
    if (this.isOpen()) return;
    this.isOpen.set(true);
  }

  close(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.closed.emit();
  }

  toggle(): void {
    this.isOpen() ? this.close() : this.open();
  }

  onBackdropClick(): void {
    if (this.closeOnBackdrop()) this.close();
  }
}
