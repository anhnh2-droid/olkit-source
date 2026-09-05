import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RatingComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

@Component({
  selector: 'app-rating-doc',
  standalone: true,
  imports: [CommonModule, RatingComponent, DocExampleComponent],
  templateUrl: './rating-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RatingDocComponent {
  readonly ratingCode = `<div class="flex items-center gap-2">
  <ol-rating [rating]="4" [max]="5" />
  <span class="text-sm font-semibold text-heading">4.0 / 5 sao</span>
</div>`;
}
