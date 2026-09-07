import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  HostListener,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';

export type DropdownPlacement =
  'bottom' | 'top' | 'left' | 'right' | 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
export type DropdownTrigger = 'click' | 'hover';

let nextDropdownId = 0;

/** Delay (ms) before closing a hover-triggered dropdown, to avoid flicker when
 * moving the pointer from the trigger button across the gap into the menu. */
const HOVER_HIDE_DELAY_MS = 150;

@Component({
  selector: 'ol-dropdown',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dropdown.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'relative inline-block text-left',
  },
})
export class DropdownComponent {
  private readonly elementRef = inject(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  private readonly uid = nextDropdownId++;
  readonly buttonId = `ol-dropdown-button-${this.uid}`;
  readonly menuId = `ol-dropdown-menu-${this.uid}`;

  private readonly triggerButtonRef = viewChild<ElementRef<HTMLButtonElement>>('triggerButton');
  private readonly menuRef = viewChild<ElementRef<HTMLElement>>('menu');

  private hideTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private suppressOutsideClickTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private suppressOutsideClick = false;

  readonly label = input<string | null>(null);
  readonly isOpen = model<boolean>(false);
  readonly placement = input<DropdownPlacement>('bottom-start');
  readonly trigger = input<DropdownTrigger>('click');
  readonly triggerClass = input<string>('');

  readonly opened = output<void>();
  readonly closed = output<void>();

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        queueMicrotask(() => this.focusFirstMenuItem());
      }
    });

    this.destroyRef.onDestroy(() => {
      this.clearHideTimeout();
      if (this.suppressOutsideClickTimeoutId !== null) {
        clearTimeout(this.suppressOutsideClickTimeoutId);
      }
    });
  }

  readonly triggerButtonClasses = computed(() => {
    const base = 'inline-flex items-center gap-2 ';
    const hover = 'hover:bg-neutral-secondary-medium';
    const shape = this.label() ? 'px-5 py-2.5 text-center' : 'p-2.5';
    const extra = this.triggerClass();
    return extra ? `${base} ${shape} ${extra}` : `${base} ${hover} ${shape}`;
  });

  readonly menuPlacementClasses = computed(() => {
    switch (this.placement()) {
      case 'top':
      case 'top-start':
        return 'bottom-full left-0 mb-2';
      case 'top-end':
        return 'bottom-full right-0 mb-2';
      case 'left':
        return 'right-full top-0 me-2';
      case 'right':
        return 'left-full top-0 ms-2';
      case 'bottom-end':
        return 'top-full right-0 mt-2';
      case 'bottom':
      case 'bottom-start':
      default:
        return 'top-full left-0 mt-2';
    }
  });

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.suppressOutsideClick) return;
    if (!this.isOpen()) return;
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.hide();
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
    if (this.isOpen()) {
      this.hide();
    } else {
      this.show();
    }
  }

  isVisible(): boolean {
    return this.isOpen();
  }

  private focusFirstMenuItem(): void {
    const firstItem = this.menuRef()?.nativeElement.querySelector<HTMLElement>('[role="menuitem"]');
    firstItem?.focus();
  }

  private clearHideTimeout(): void {
    if (this.hideTimeoutId !== null) {
      clearTimeout(this.hideTimeoutId);
      this.hideTimeoutId = null;
    }
  }
}
