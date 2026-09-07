import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RatingComponent, IconComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocApiProperty, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-rating-doc',
  standalone: true,
  imports: [CommonModule, RatingComponent, IconComponent, DocExampleComponent, DocApiTableComponent],
  templateUrl: './rating-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RatingDocComponent {
  readonly currentRating = signal<number>(4);

  readonly commonTs = `import { Component, signal } from '@angular/core';
import { RatingComponent } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [RatingComponent],
  template: \`<ol-rating [rating]="4.5" [max]="5" />\`
})
export class MyRatingComponent {}`;

  readonly ratingCode = `<!-- Đánh giá số sao chuẩn -->
<div class="flex items-center gap-2">
  <ol-rating [rating]="4" [max]="5" />
  <span class="text-sm font-semibold text-heading">4.0 / 5 sao (128 đánh giá)</span>
</div>`;

  readonly reviewBreakdownCode = `<!-- Thẻ đánh giá chất lượng bài giảng khóa học -->
<div class="p-4 bg-neutral-secondary border border-default rounded-xl max-w-md space-y-3">
  <div class="flex items-center justify-between">
    <div>
      <h4 class="text-sm font-bold text-heading">Khóa học Toán 12 Nâng Cao</h4>
      <p class="text-xs text-body-subtle">Thầy Nguyễn Văn Nam</p>
    </div>
    <div class="text-right">
      <span class="text-xl font-extrabold text-heading">4.9</span>
      <span class="text-xs text-body-subtle">/5</span>
    </div>
  </div>
  <div class="flex items-center gap-2">
    <ol-rating [rating]="5" [max]="5" />
    <span class="text-xs text-emerald-600 font-medium">98% học sinh hài lòng</span>
  </div>
</div>`;

  readonly ratingApiProperties: DocApiProperty[] = [
    {
      name: 'rating',
      type: 'input<number>',
      default: '5',
      description: 'Số điểm sao được đánh giá (ví dụ: 1, 2, 3, 4, 5).',
    },
    {
      name: 'max',
      type: 'input<number>',
      default: '5',
      description: 'Số lượng sao tối đa của thang điểm (mặc định: 5 sao).',
    },
  ];
}
