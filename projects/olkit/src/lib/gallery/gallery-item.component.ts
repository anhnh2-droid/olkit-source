import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ol-gallery-item',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './gallery-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GalleryItemComponent {
  readonly src = input.required<string>();
  readonly alt = input<string>('');
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly ratio = input<'square' | 'video' | 'portrait' | 'auto'>('square');

  readonly itemClick = output<void>();

  handleClick(): void {
    this.itemClick.emit();
  }
}
