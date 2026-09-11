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
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { PositioningService } from '../shared/services/positioning.service';

export type DropdownPlacement =
  'bottom' | 'top' | 'left' | 'right' | 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
export type DropdownTrigger = 'click' | 'hover';
export type DropdownAutoClose = boolean | 'inside' | 'outside';

let nextDropdownId = 0;
const HOVER_HIDE_DELAY_MS = 150;

@Component({
  selector: 'ol-dropdown',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './dropdown.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'relative inline-block text-left',
  },
})
export class DropdownComponent {
  private readonly elementRef = inject(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly positioning = inject(PositioningService);

  private readonly uid = nextDropdownId++;
  readonly buttonId = `ol-dropdown-button-${this.uid}`;
  readonly menuId = `ol-dropdown-menu-${this.uid}`;

  private readonly triggerButtonRef = viewChild<ElementRef<HTMLButtonElement>>('triggerButton');
  private readonly menuRef = viewChild<ElementRef<HTMLElement>>('menu');

  private hideTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private cleanupAutoUpdate: (() => void) | null = null;

  readonly label = input<string | null>(null);
  readonly isOpen = model<boolean>(false);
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
      if (!open || !reference || !floating) return;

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

  /** Neo để đo vị trí: nút trigger nếu có, không thì chính host. */
  private anchorElement(): HTMLElement {
    return this.triggerButtonRef()?.nativeElement ?? this.elementRef.nativeElement;
  }

  private stopAutoUpdate(): void {
    this.cleanupAutoUpdate?.();
    this.cleanupAutoUpdate = null;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen()) return;

    const clickedInside = this.elementRef.nativeElement.contains(event.target);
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

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (this.isOpen()) {
      this.hide();
      this.triggerButtonRef()?.nativeElement.focus();
    }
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
