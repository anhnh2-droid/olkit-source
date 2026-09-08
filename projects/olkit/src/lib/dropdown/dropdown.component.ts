import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  HostListener,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';

export type DropdownPlacement =
  | 'bottom'
  | 'top'
  | 'left'
  | 'right'
  | 'bottom-start'
  | 'bottom-end'
  | 'top-start'
  | 'top-end';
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

  private readonly uid = nextDropdownId++;
  readonly buttonId = `ol-dropdown-button-${this.uid}`;
  readonly menuId = `ol-dropdown-menu-${this.uid}`;

  private readonly triggerButtonRef = viewChild<ElementRef<HTMLButtonElement>>('triggerButton');
  private readonly menuRef = viewChild<ElementRef<HTMLElement>>('menu');

  private hideTimeoutId: ReturnType<typeof setTimeout> | null = null;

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
    this.destroyRef.onDestroy(() => {
      this.clearHideTimeout();
    });
  }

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
    if (!this.isOpen()) return;

    const clickedInside = this.elementRef.nativeElement.contains(event.target);
    const ac = this.autoClose();

    if (!clickedInside) {
      if (ac === true || ac === 'outside') {
        this.hide();
      }
    } else {
      // Clicked inside
      if (ac === true || ac === 'inside') {
        // If clicked on an item or trigger button (handled elsewhere if interactive)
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
