import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  inject,
  input,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon } from '../icon/icon.component';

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

  readonly isOpen = signal<boolean>(false);

  private readonly elementRef = inject(ElementRef);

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

  @HostListener('keydown.escape')
  handleEscape(): void {
    this.close();
  }
}
