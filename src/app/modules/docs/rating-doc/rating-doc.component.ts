import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { RatingComponent, IconComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-rating-doc',
  standalone: true,
  imports: [
    CommonModule,
    RatingComponent,
    IconComponent,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
  ],
  templateUrl: './rating-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RatingDocComponent {
  // Interactive rating values
  readonly interactiveRating = signal<number>(0);
  readonly courseRating = signal<number>(4.5);

  // Sample data
  readonly readonlyRating = 4.0;
  readonly reviewCount = 128;
  readonly averageRating = 4.9;
  readonly totalReviews = 2450;

  // Methods
  onRatingChange(value: number): void {
    this.interactiveRating.set(value);
    console.log('Rating changed to:', value);
  }

  onCourseRatingChange(value: number): void {
    this.courseRating.set(value);
  }

  // Code examples & standalone TS components
  readonly readonlyCode = `<!-- Read-only Rating Display -->
<div class="flex items-center gap-2">
  <ol-rating [rating]="4" [max]="5" [readonly]="true" />
  <span class="text-sm font-semibold text-heading">
    4.0 / 5 sao (128 đánh giá)
  </span>
</div>`;

  readonly readonlyTs = `import { Component } from '@angular/core';
import { RatingComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-rating-readonly-demo',
  standalone: true,
  imports: [RatingComponent],
  templateUrl: './rating-readonly-demo.component.html',
})
export class RatingReadonlyDemoComponent {
  readonly readonlyRating = 4.0;
  readonly reviewCount = 128;
}`;

  readonly interactiveCode = `<!-- Interactive Rating (Clickable Stars) -->
<div class="space-y-2">
  <div class="flex items-center gap-2">
    <ol-rating 
      [rating]="interactiveRating()" 
      [max]="5" 
      [readonly]="false"
      (ratingChange)="onRatingChange($event)"
    />
    <span class="text-sm text-body-subtle">
      {{ interactiveRating() > 0 ? interactiveRating() + ' sao' : 'Chọn số sao' }}
    </span>
  </div>
  <p class="text-xs text-body-subtle">
    Nhấp vào sao để đánh giá chất lượng bài giảng
  </p>
</div>`;

  readonly interactiveTs = `import { Component, signal } from '@angular/core';
import { RatingComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-rating-interactive-demo',
  standalone: true,
  imports: [RatingComponent],
  templateUrl: './rating-interactive-demo.component.html',
})
export class RatingInteractiveDemoComponent {
  readonly interactiveRating = signal<number>(0);

  onRatingChange(value: number): void {
    this.interactiveRating.set(value);
  }
}`;

  readonly halfStarCode = `<!-- Half-star Rating (4.5 stars) -->
<div class="flex items-center gap-2">
  <ol-rating [rating]="4.5" [max]="5" [allowHalf]="true" />
  <span class="text-sm font-semibold text-heading">4.5 / 5</span>
</div>`;

  readonly halfStarTs = `import { Component } from '@angular/core';
import { RatingComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-rating-half-star-demo',
  standalone: true,
  imports: [RatingComponent],
  templateUrl: './rating-half-star-demo.component.html',
})
export class RatingHalfStarDemoComponent {
  readonly ratingValue = 4.5;
}`;

  readonly sizeVariantsCode = `<!-- Size Variants -->
<div class="space-y-3">
  <!-- Extra Small -->
  <div class="flex items-center gap-2">
    <ol-rating [rating]="5" [max]="5" size="xs" />
    <span class="text-xs text-body-subtle">Size: xs</span>
  </div>

  <!-- Small -->
  <div class="flex items-center gap-2">
    <ol-rating [rating]="5" [max]="5" size="sm" />
    <span class="text-xs text-body-subtle">Size: sm</span>
  </div>

  <!-- Medium (Default) -->
  <div class="flex items-center gap-2">
    <ol-rating [rating]="5" [max]="5" size="md" />
    <span class="text-xs text-body-subtle">Size: md (default)</span>
  </div>

  <!-- Large -->
  <div class="flex items-center gap-2">
    <ol-rating [rating]="5" [max]="5" size="lg" />
    <span class="text-xs text-body-subtle">Size: lg</span>
  </div>

  <!-- Extra Large -->
  <div class="flex items-center gap-2">
    <ol-rating [rating]="5" [max]="5" size="xl" />
    <span class="text-xs text-body-subtle">Size: xl</span>
  </div>
</div>`;

  readonly sizeVariantsTs = `import { Component } from '@angular/core';
import { RatingComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-rating-sizes-demo',
  standalone: true,
  imports: [RatingComponent],
  templateUrl: './rating-sizes-demo.component.html',
})
export class RatingSizesDemoComponent {}`;

  readonly colorVariantsCode = `<!-- Color Variants -->
<div class="space-y-3">
  <!-- Yellow (Default - Design System Standard) -->
  <div class="flex items-center gap-2">
    <ol-rating [rating]="5" [max]="5" color="yellow" />
    <span class="text-xs text-body-subtle">Yellow (standard)</span>
  </div>

  <!-- Brand Color -->
  <div class="flex items-center gap-2">
    <ol-rating [rating]="5" [max]="5" color="brand" />
    <span class="text-xs text-body-subtle">Brand color</span>
  </div>

  <!-- Custom Color (text-amber-400) -->
  <div class="flex items-center gap-2">
    <ol-rating [rating]="5" [max]="5" color="amber" />
    <span class="text-xs text-body-subtle">Amber color</span>
  </div>
</div>`;

  readonly colorVariantsTs = `import { Component } from '@angular/core';
import { RatingComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-rating-colors-demo',
  standalone: true,
  imports: [RatingComponent],
  templateUrl: './rating-colors-demo.component.html',
})
export class RatingColorsDemoComponent {}`;

  readonly withCountCode = `<!-- Rating with Count/Reviews Text -->
<div class="space-y-3">
  <!-- Compact format -->
  <div class="flex items-center gap-2">
    <ol-rating [rating]="4.9" [max]="5" [allowHalf]="true" />
    <span class="text-sm font-bold text-heading">4.9</span>
    <span class="text-sm text-body-subtle">(2,450 đánh giá)</span>
  </div>

  <!-- Detailed format -->
  <div class="flex items-center gap-3">
    <div class="flex flex-col">
      <div class="flex items-center gap-1">
        <span class="text-2xl font-extrabold text-heading">4.9</span>
        <span class="text-xs text-body-subtle">/5</span>
      </div>
      <div class="flex items-center gap-1">
        <ol-rating [rating]="4.9" [max]="5" size="sm" [allowHalf]="true" />
      </div>
    </div>
    <div class="text-xs text-body-subtle">
      <div class="font-semibold text-heading">2,450 đánh giá</div>
      <div>98% học sinh hài lòng</div>
    </div>
  </div>
</div>`;

  readonly withCountTs = `import { Component } from '@angular/core';
import { RatingComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-rating-with-count-demo',
  standalone: true,
  imports: [RatingComponent],
  templateUrl: './rating-with-count-demo.component.html',
})
export class RatingWithCountDemoComponent {
  readonly averageRating = 4.9;
  readonly totalReviews = 2450;
}`;

  readonly emojiRatingCode = `<!-- Emoji Rating (Alternative to Stars) -->
<div class="space-y-3">
  <div class="text-sm font-semibold text-heading mb-2">
    Đánh giá mức độ khó của bài tập này:
  </div>
  <div class="flex items-center gap-3">
    <button type="button" class="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-neutral-secondary transition cursor-pointer">
      <span class="text-2xl">😢</span>
      <span class="text-xs text-body-subtle">Rất khó</span>
    </button>
    <button type="button" class="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-neutral-secondary transition cursor-pointer">
      <span class="text-2xl">😕</span>
      <span class="text-xs text-body-subtle">Khó</span>
    </button>
    <button type="button" class="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-neutral-secondary transition cursor-pointer">
      <span class="text-2xl">😐</span>
      <span class="text-xs text-body-subtle">Trung bình</span>
    </button>
    <button type="button" class="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-neutral-secondary transition cursor-pointer">
      <span class="text-2xl">🙂</span>
      <span class="text-xs text-body-subtle">Dễ</span>
    </button>
    <button type="button" class="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-neutral-secondary transition cursor-pointer">
      <span class="text-2xl">😄</span>
      <span class="text-xs text-body-subtle">Rất dễ</span>
    </button>
  </div>
</div>`;

  readonly emojiRatingTs = `import { Component } from '@angular/core';

@Component({
  selector: 'app-emoji-rating-demo',
  standalone: true,
  templateUrl: './emoji-rating-demo.component.html',
})
export class EmojiRatingDemoComponent {
  onSelectDifficulty(level: string): void {
    console.log('Selected difficulty:', level);
  }
}`;

  readonly courseReviewCardCode = `<!-- Course Review Card -->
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
    <ol-rating [rating]="5" [max]="5" size="sm" />
    <span class="text-xs text-emerald-600 font-medium">98% học sinh hài lòng</span>
  </div>
</div>`;

  readonly courseReviewCardTs = `import { Component } from '@angular/core';
import { RatingComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-course-review-card-demo',
  standalone: true,
  imports: [RatingComponent],
  templateUrl: './course-review-card-demo.component.html',
})
export class CourseReviewCardDemoComponent {
  readonly courseName = 'Khóa học Toán 12 Nâng Cao';
  readonly teacherName = 'Thầy Nguyễn Văn Nam';
  readonly score = 4.9;
}`;

  // API Properties
  readonly ratingApiProperties: DocApiProperty[] = [
    {
      name: '[rating]',
      type: 'number',
      default: '0',
      description: 'Số điểm sao được đánh giá (ví dụ: 1, 2, 3, 4, 5 hoặc 4.5 nếu hỗ trợ nửa sao).',
    },
    {
      name: '[max]',
      type: 'number',
      default: '5',
      description: 'Số lượng sao tối đa của thang điểm (mặc định: 5 sao).',
    },
    {
      name: '[readonly]',
      type: 'boolean',
      default: 'true',
      description:
        'Chế độ chỉ hiển thị (không cho phép tương tác). Đặt thành false để cho phép người dùng nhấp chọn sao.',
    },
    {
      name: '[size]',
      type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'",
      default: "'md'",
      description: 'Kích thước hiển thị của các ngôi sao.',
    },
    {
      name: '[color]',
      type: "'yellow' | 'amber' | 'brand' | string",
      default: "'yellow'",
      description:
        'Màu sắc của các ngôi sao đã được đánh giá. Sử dụng "yellow" hoặc "amber" (text-amber-400) theo Design System.',
    },
    {
      name: '[allowHalf]',
      type: 'boolean',
      default: 'false',
      description: 'Cho phép hiển thị nửa sao (ví dụ: 4.5 sao) để đánh giá chính xác hơn.',
    },
    {
      name: '(ratingChange)',
      type: 'EventEmitter<number>',
      default: '-',
      description:
        'Sự kiện phát ra khi người dùng nhấp chọn một số sao mới (chỉ hoạt động khi readonly=false).',
    },
  ];
}
