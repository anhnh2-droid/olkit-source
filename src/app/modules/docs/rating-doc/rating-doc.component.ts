import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlRating } from '@edmicro/olkit/rating';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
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
    OlRating,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './rating-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class RatingDocComponent {
  // Interactive rating values
  readonly interactiveRating = signal<number | null>(null);
  readonly courseRating = signal<number>(4.5);

  /** Kiểu `radio-input` vẽ 0..max nên thang 10 cho ra 11 nút. */
  readonly satisfaction = signal<number | null>(null);

  // Sample data
  readonly readonlyRating = 4.0;
  readonly reviewCount = 128;
  readonly averageRating = 4.9;
  readonly totalReviews = 2450;

  // Code examples & standalone TS components
  readonly readonlyCode = `<!-- Hiển thị điểm đánh giá -->
<div class="flex items-center gap-2">
  <ol-rating [rating]="4" [max]="5" />
  <span class="text-sm font-semibold text-heading">
    4.0 / 5 sao (128 đánh giá)
  </span>
</div>`;

  readonly readonlyTs = `import { Component } from '@angular/core';
import { OlRating } from '@edmicro/olkit/rating';

@Component({
  selector: 'app-rating-readonly-demo',
  standalone: true,
  imports: [OlRating],
  templateUrl: './rating-readonly-demo.component.html',
})
export class RatingReadonlyDemoComponent {
  readonly readonlyRating = 4.0;
  readonly reviewCount = 128;
}`;

  readonly interactiveCode = `<!-- Điểm đánh giá lấy từ signal, đổi khi dữ liệu đổi -->
<div class="space-y-2">
  <!-- type="radio-input" mới nhận được đầu vào; type mặc định chỉ hiển thị. -->
  <ol-rating
    type="radio-input"
    [(value)]="interactiveRating"
    [max]="5"
    minLabel="Khó hiểu"
    maxLabel="Rất dễ hiểu"
    name="chatLuongBaiGiang"
  />
  <span class="text-sm text-body-subtle">
    {{ interactiveRating() !== null ? interactiveRating() + ' điểm' : 'Chưa có đánh giá' }}
  </span>
</div>`;

  readonly interactiveTs = `import { Component, signal } from '@angular/core';
import { OlRating } from '@edmicro/olkit/rating';

@Component({
  selector: 'app-rating-interactive-demo',
  standalone: true,
  imports: [OlRating],
  templateUrl: './rating-interactive-demo.component.html',
})
export class RatingInteractiveDemoComponent {
  // [(value)] ràng buộc hai chiều nên không cần hàm xử lý riêng.
  readonly interactiveRating = signal<number | null>(null);
}`;

  readonly halfStarCode = `<!-- Điểm lẻ: 4.5 làm tròn xuống, bốn sao đầy -->
<div class="flex items-center gap-2">
  <ol-rating [rating]="4.5" [max]="5" />
  <span class="text-sm font-semibold text-heading">4.5 / 5</span>
</div>`;

  readonly halfStarTs = `import { Component } from '@angular/core';
import { OlRating } from '@edmicro/olkit/rating';

@Component({
  selector: 'app-rating-half-star-demo',
  standalone: true,
  imports: [OlRating],
  templateUrl: './rating-half-star-demo.component.html',
})
export class RatingHalfStarDemoComponent {
  readonly ratingValue = 4.5;
}`;

  readonly typeVariantsCode = `<!-- Ba kiểu theo trục Type của Figma -->
<ol-rating [rating]="5" [max]="5" score="5.0" />

<ol-rating [rating]="5" [max]="5" type="with-badge" badgeText="4,8 trên 5" />

<ol-rating
  type="radio-input"
  [max]="10"
  [(value)]="satisfaction"
  minLabel="Không hài lòng"
  maxLabel="Rất hài lòng"
/>`;

  readonly typeVariantsTs = `import { Component, signal } from '@angular/core';
import { OlRating } from '@edmicro/olkit/rating';

@Component({
  selector: 'app-rating-types-demo',
  standalone: true,
  imports: [OlRating],
  templateUrl: './rating-types-demo.component.html',
})
export class RatingTypesDemoComponent {
  // radio-input vẽ 0..max nên thang 10 có 11 nút
  readonly satisfaction = signal<number | null>(null);
}`;

  readonly withCountCode = `<!-- Rating with Count/Reviews Text -->
<div class="space-y-3">
  <!-- Compact format -->
  <div class="flex items-center gap-2">
    <ol-rating [rating]="4.9" [max]="5" />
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
        <ol-rating [rating]="4.9" [max]="5" />
      </div>
    </div>
    <div class="text-xs text-body-subtle">
      <div class="font-semibold text-heading">2,450 đánh giá</div>
      <div>98% học sinh hài lòng</div>
    </div>
  </div>
</div>`;

  readonly withCountTs = `import { Component } from '@angular/core';
import { OlRating } from '@edmicro/olkit/rating';

@Component({
  selector: 'app-rating-with-count-demo',
  standalone: true,
  imports: [OlRating],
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
    <button type="button" class="flex flex-col items-center gap-1 p-2 rounded-md hover:bg-neutral-secondary transition cursor-pointer">
      <span class="text-2xl">😢</span>
      <span class="text-xs text-body-subtle">Rất khó</span>
    </button>
    <button type="button" class="flex flex-col items-center gap-1 p-2 rounded-md hover:bg-neutral-secondary transition cursor-pointer">
      <span class="text-2xl">😕</span>
      <span class="text-xs text-body-subtle">Khó</span>
    </button>
    <button type="button" class="flex flex-col items-center gap-1 p-2 rounded-md hover:bg-neutral-secondary transition cursor-pointer">
      <span class="text-2xl">😐</span>
      <span class="text-xs text-body-subtle">Trung bình</span>
    </button>
    <button type="button" class="flex flex-col items-center gap-1 p-2 rounded-md hover:bg-neutral-secondary transition cursor-pointer">
      <span class="text-2xl">🙂</span>
      <span class="text-xs text-body-subtle">Dễ</span>
    </button>
    <button type="button" class="flex flex-col items-center gap-1 p-2 rounded-md hover:bg-neutral-secondary transition cursor-pointer">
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
<div class="p-4 bg-neutral-secondary border border-default rounded-md max-w-md space-y-3">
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
    <span class="text-xs text-fg-success font-medium">98% học sinh hài lòng</span>
  </div>
</div>`;

  readonly courseReviewCardTs = `import { Component } from '@angular/core';
import { OlRating } from '@edmicro/olkit/rating';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-course-review-card-demo',
  standalone: true,
  imports: [OlRating],
  templateUrl: './course-review-card-demo.component.html',
})
export class CourseReviewCardDemoComponent {
  readonly courseName = 'Khóa học Toán 12 Nâng Cao';
  readonly teacherName = 'Thầy Nguyễn Văn Nam';
  readonly score = 4.9;
}`;

  /**
   * Bảng này trước đây khai bảy thuộc tính, năm cái KHÔNG tồn tại:
   * `[readonly]`, `[size]`, `[color]`, `[allowHalf]`, `(ratingChange)`. Truyền
   * chúng không báo lỗi — Angular coi thuộc tính tĩnh không khớp input là
   * attribute HTML thường — nên trang vẫn dựng được và dạy sai một API không
   * có thật. Kèm theo đó là hai mục demo "Size Variants" và "Color Variants"
   * mà mọi biến thể hiển thị y hệt nhau.
   *
   * Figma `ol-rating` (#1149:82444) KHÔNG có trục Size: sao đo 17×16px ở cả ba
   * kiểu, khớp `w-4 h-4` của component. Đừng thêm `[size]` lại.
   */
  readonly ratingApiProperties: DocApiProperty[] = [
    {
      name: 'rating',
      type: 'number',
      default: '5',
      description:
        'Số sao được tô. Điểm lẻ làm tròn xuống — 4.5 tô bốn sao đầy, component không vẽ nửa sao.',
    },
    {
      name: 'max',
      type: 'number',
      default: '5',
      description: 'Số lượng sao tối đa của thang điểm.',
    },
    {
      name: 'type',
      type: "'default' | 'with-badge' | 'radio-input'",
      default: "'default'",
      description: 'Trục Type của Figma: dãy sao kèm điểm, kèm huy hiệu, hoặc dãy nút số 0..max.',
    },
    {
      name: 'score',
      type: 'string',
      default: "''",
      description: 'Chữ điểm cạnh dãy sao ở kiểu default. Figma hiển thị "5.0". Rỗng thì ẩn.',
    },
    {
      name: 'badgeText',
      type: 'string',
      default: "''",
      description: 'Chữ trong huy hiệu ở kiểu with-badge. Figma hiển thị "4,8 trên 5".',
    },
    {
      name: 'minLabel',
      type: 'string',
      default: "''",
      description: 'Nhãn đầu thang ở kiểu radio-input. Figma: "Không hài lòng".',
    },
    {
      name: 'maxLabel',
      type: 'string',
      default: "''",
      description: 'Nhãn cuối thang ở kiểu radio-input. Figma: "Rất hài lòng".',
    },
    {
      name: 'name',
      type: 'string',
      default: "''",
      description: 'Tên nhóm radio ở kiểu radio-input. Bỏ trống thì component tự sinh tên riêng.',
    },
    {
      name: 'value',
      type: 'number | null',
      default: 'null',
      description:
        'Giá trị đang chọn ở kiểu radio-input, hai chiều. null là chưa chọn. Dãy nút chạy 0..max nên có max + 1 nút.',
    },
    {
      name: 'ariaLabel',
      type: 'input<string>',
      default: "''",
      description: 'Tên trợ năng cho nhóm chấm điểm. Không truyền thì lùi về `minLabel`.',
    },
  ];

  /**
   * KHÔNG có control `name`: nó chỉ là thuộc tính `name` của radio, và radio
   * chỉ xuất hiện khi `type="radio-input"`. Đo DOM ở mẫu mặc định: đổi `name`
   * không sinh radio nào để mang thuộc tính đó.
   */
  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'rating', type: 'number', value: 4, default: 5, min: 0, max: 5 },
    { name: 'max', type: 'number', value: 5, default: 5, min: 3, max: 10 },
    {
      name: 'type',
      type: 'select',
      options: ['default', 'with-badge', 'radio-input'],
      value: 'default',
      default: 'default',
    },
    { name: 'score', type: 'text', value: '4,2', default: '' },
    { name: 'badgeText', type: 'text', value: '128 đánh giá', default: '' },
    { name: 'minLabel', type: 'text', value: 'Khó hiểu', default: '' },
    { name: 'maxLabel', type: 'text', value: 'Rất dễ hiểu', default: '' },
  ];

  /**
   * Suy từ `playgroundControls`, KHÔNG viết tay: hai danh sách lệch nhau thì
   * khoá thiếu ra `undefined`, và binding `$any(...)` trong template đẩy
   * `undefined` ĐÈ MẤT giá trị mặc định của input — Angular chỉ dùng default
   * khi input KHÔNG được bind. Xem BUG-009.
   */
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );
}
