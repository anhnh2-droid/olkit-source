import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ol-gallery',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './gallery.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GalleryComponent {
  readonly cols = input<2 | 3 | 4 | 5>(3);
  readonly gap = input<'sm' | 'md' | 'lg'>('md');
}
