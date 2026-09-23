import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon } from '../icon/icon.component';
import { OlPositioningService } from '../shared/services/positioning.service';
import { OlOverlayContainer } from '../shared/services/overlay-container.service';

export type DropdownPlacement =
  'bottom' | 'top' | 'left' | 'right' | 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
/**
 * `context` là menu chuột phải. Nó KHÔNG neo vào nút trigger như hai kiểu kia
 * mà neo vào chỗ con trỏ — nên có thêm một mốc ẩn 0×0 di chuyển theo chuột.
 */
export type DropdownTrigger = 'click' | 'hover' | 'context';
export type DropdownAutoClose = boolean | 'inside' | 'outside';

let nextDropdownId = 0;
const HOVER_HIDE_DELAY_MS = 150;

@Component({
  selector: 'ol-dropdown',
  standalone: true,
  imports: [CommonModule, OlIcon],
  templateUrl: './dropdown.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'relative inline-block text-left',
  },
})
export class OlDropdown {
  private readonly elementRef = inject(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly positioning = inject(OlPositioningService);

  private readonly uid = nextDropdownId++;
  readonly buttonId = `ol-dropdown-button-${this.uid}`;
  readonly menuId = `ol-dropdown-menu-${this.uid}`;

  private readonly triggerButtonRef = viewChild<ElementRef<HTMLButtonElement>>('triggerButton');
  private readonly menuRef = viewChild<ElementRef<HTMLElement>>('menu');
  private readonly cursorAnchorRef = viewChild<ElementRef<HTMLElement>>('cursorAnchor');

  private hideTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private readonly overlayContainer = inject(OlOverlayContainer);
  private cleanupAutoUpdate: (() => void) | null = null;
  /** Hàm trả menu về chỗ cũ khi đóng. */
  private detachMenu: (() => void) | null = null;
  /** Hàm gỡ khỏi ngăn xếp Escape. `null` khi đang đóng. */
  private releaseEscape: (() => void) | null = null;

  readonly label = input<string | null>(null);
  readonly isOpen = model<boolean>(false);
  /**
   * Đẩy menu ra `<body>` thay vì để trong cây DOM của component.
   *
   * **Mặc định `'body'`** (từ bản này). Trước đây mặc định `null` — panel nằm
   * trong cây DOM của component, nên hễ đặt vào modal / drawer / bảng có
   * `overflow: hidden` là bị cắt, và người dùng phải tự biết mà bật. Đo
   * /modal: khung modal có `z-index` + `backdrop-filter` nên TẠO STACKING
   * CONTEXT — z-index của lớp nổi không thoát ra được — và `overflow: hidden`
   * CẮT luôn phần tràn. Hai lỗi chồng nhau, z-index một mình không chữa nổi
   * cái thứ hai. Xem chú thích đầy đủ trong `OlOverlayContainer`.
   *
   * Đặt `null` để quay về hành vi cũ: cần khi CSS của nơi dùng nhắm vào panel
   * qua cây DOM (`.form-cua-toi ol-select .panel`) — selector kiểu đó chết khi
   * panel treo ra ngoài. Cùng tên và cùng ý nghĩa với `appendTo` của ng-select
   * và PrimeNG.
   */
  readonly appendTo = input<'body' | null>('body');

  readonly placement = input<DropdownPlacement>('bottom-start');
  readonly trigger = input<DropdownTrigger>('click');
  readonly autoClose = input<DropdownAutoClose>(true);
  readonly disabled = input<boolean>(false);
  readonly triggerClass = input<string>('');
  readonly menuClass = input<string>('');

  readonly opened = output<void>();
  readonly closed = output<void>();

  constructor() {
    // Định vị thật bằng floating-ui thay vì class tĩnh top-full/left-0.
    // Class tĩnh khiến menu gần mép màn hình bị cắt; flip + shift sẽ tự lật
    // hoặc dịch menu vào trong viewport.
    effect(() => {
      const open = this.isOpen();
      const reference = this.anchorElement();
      const floating = this.menuRef()?.nativeElement;

      this.stopAutoUpdate();
      if (!open || !reference || !floating) {
        // Rời ngăn xếp Escape khi đóng.
        this.releaseEscape?.();
        this.releaseEscape = null;
        return;
      }

      // Vào ngăn xếp Escape — chỉ lớp trên cùng đóng, nên dropdown mở trong
      // modal không còn kéo modal đóng theo.
      this.releaseEscape ??= this.overlayContainer.register(() => {
        this.hide();
        this.triggerButtonRef()?.nativeElement.focus();
      });

      // Gắn ra body TRƯỚC khi định vị: floating-ui đo theo vị trí thật trong
      // DOM, đổi cha sau khi tính toạ độ là lệch chỗ.
      if (this.appendTo() === 'body' && !this.detachMenu) {
        this.detachMenu = this.overlayContainer.attach(floating);
      }

      const options = {
        placement: this.placement(),
        offset: 8,
        flip: true,
        shift: true,
      };

      void this.positioning.computeAndApply(reference, floating, options);

      // Giữ đúng vị trí khi cuộn trang hoặc đổi kích thước cửa sổ.
      this.cleanupAutoUpdate = this.positioning.autoUpdate(
        reference,
        floating,
        (coordinates) => this.positioning.applyPosition(floating, coordinates),
        options,
      );
    });

    this.destroyRef.onDestroy(() => {
      this.clearHideTimeout();
      this.stopAutoUpdate();
    });
  }

  /**
   * Neo để đo vị trí: với menu chuột phải là mốc ẩn đặt tại con trỏ, còn lại là
   * nút trigger, không có nút thì chính host.
   *
   * Phải là HTMLElement thật vì `OlPositioningService.computeAndApply` nhận
   * HTMLElement chứ không nhận toạ độ. Dựng mốc ẩn ở đây gọn hơn và không đụng
   * vào service mà năm component khác đang dùng chung.
   */
  private anchorElement(): HTMLElement {
    if (this.trigger() === 'context') {
      const cursor = this.cursorAnchorRef()?.nativeElement;
      if (cursor) return cursor;
    }
    return this.triggerButtonRef()?.nativeElement ?? this.elementRef.nativeElement;
  }

  private stopAutoUpdate(): void {
    this.cleanupAutoUpdate?.();
    this.cleanupAutoUpdate = null;
    this.detachMenu?.();
    this.detachMenu = null;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen()) return;

    /**
     * Phải kiểm CẢ PANEL, không chỉ host — cùng lỗi với năm component kia,
     * xem chú thích đầy đủ ở `append-to-body-click-outside.spec.ts`.
     *
     * `appendTo="body"` chuyển panel ra `.ol-overlay-container` nên panel
     * không còn là con của host; `.contains()` ra false và click vào chính
     * panel bị coi là click ra ngoài.
     */
    const path = event.composedPath();
    const menuEl = this.menuRef()?.nativeElement;
    const clickedInside =
      path.includes(this.elementRef.nativeElement) || (!!menuEl && path.includes(menuEl));
    const ac = this.autoClose();

    if (!clickedInside) {
      if (ac === true || ac === 'outside') {
        this.hide();
      }
      return;
    }

    // Click bên trong: chỉ đóng khi bấm vào một mục của menu, không đóng khi
    // bấm vào trigger (toggle() đã xử lý) hay vùng trống của menu.
    // Trước đây nhánh này rỗng nên autoClose='inside' được khai nhưng vô tác dụng.
    if (ac === true || ac === 'inside') {
      const target = event.target as HTMLElement | null;
      const menuEl = this.menuRef()?.nativeElement;
      if (
        target &&
        menuEl?.contains(target) &&
        target.closest('ol-dropdown-item, [role="menuitem"]')
      ) {
        this.hide();
      }
    }
  }

  /** Toạ độ con trỏ lần bấm chuột phải gần nhất, đổ vào mốc ẩn. */
  readonly cursorX = signal(0);
  readonly cursorY = signal(0);

  onContextMenu(event: MouseEvent): void {
    if (this.trigger() !== 'context' || this.disabled()) return;

    // Chặn menu mặc định của trình duyệt, nếu không hai menu chồng lên nhau.
    event.preventDefault();

    this.cursorX.set(event.clientX);
    this.cursorY.set(event.clientY);

    // Đang mở sẵn mà bấm chỗ khác thì phải nhảy sang chỗ mới, không phải đóng.
    if (this.isOpen()) this.hide();
    this.show();
  }

  /**
   * Chuột trái không mở menu chuột phải. Trước đây template gọi thẳng
   * `toggle()`, nên nếu không chặn thì kiểu `context` sẽ mở bằng cả hai nút.
   */
  onTriggerClick(): void {
    if (this.trigger() === 'context') return;
    this.toggle();
  }

  onMouseEnter(): void {
    if (this.disabled()) return;
    if (this.trigger() === 'hover') {
      this.clearHideTimeout();
      this.show();
    }
  }

  onMouseLeave(): void {
    if (this.trigger() === 'hover') {
      this.clearHideTimeout();
      this.hideTimeoutId = setTimeout(() => {
        this.hideTimeoutId = null;
        this.hide();
      }, HOVER_HIDE_DELAY_MS);
    }
  }

  show(): void {
    if (this.disabled()) return;
    if (!this.isOpen()) {
      this.isOpen.set(true);
      this.opened.emit();
    }
  }

  hide(): void {
    if (this.isOpen()) {
      this.isOpen.set(false);
      this.closed.emit();
    }
  }

  toggle(): void {
    if (this.disabled()) return;
    if (this.isOpen()) {
      this.hide();
    } else {
      this.show();
    }
  }

  private clearHideTimeout(): void {
    if (this.hideTimeoutId !== null) {
      clearTimeout(this.hideTimeoutId);
      this.hideTimeoutId = null;
    }
  }
}
