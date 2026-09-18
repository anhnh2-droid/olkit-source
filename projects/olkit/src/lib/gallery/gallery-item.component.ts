import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type OlGalleryRatio = 'square' | 'video' | 'portrait' | 'auto';

@Component({
  selector: 'ol-gallery-item',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './gallery-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlGalleryItem {
  readonly src = input.required<string>();
  readonly alt = input<string>('');
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly ratio = input<OlGalleryRatio>('square');

  readonly itemClick = output<void>();

  handleClick(): void {
    this.itemClick.emit();
  }
}
