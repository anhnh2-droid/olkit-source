import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon } from '../icon/icon.component';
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

  readonly isOpen = signal<boolean>(false);

  private readonly elementRef = inject(ElementRef);
  private readonly overlayContainer = inject(OlOverlayContainer);

  constructor() {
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
