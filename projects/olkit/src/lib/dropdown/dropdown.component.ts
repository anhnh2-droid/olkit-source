import { ChangeDetectionStrategy, Component, computed, ElementRef, HostListener, inject, input, model, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type DropdownPlacement = 'bottom' | 'top' | 'left' | 'right' | 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
export type DropdownTrigger = 'click' | 'hover';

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

  readonly label = input<string>('Dropdown button');
  readonly isOpen = model<boolean>(false);
  readonly placement = input<DropdownPlacement>('bottom-start');
  readonly trigger = input<DropdownTrigger>('click');

  readonly opened = output<void>();
  readonly closed = output<void>();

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
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.hide();
    }
  }

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (this.isOpen()) {
      this.hide();
    }
  }

  onMouseEnter(): void {
    if (this.trigger() === 'hover') {
      this.show();
    }
  }

  onMouseLeave(): void {
    if (this.trigger() === 'hover') {
      this.hide();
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
}
