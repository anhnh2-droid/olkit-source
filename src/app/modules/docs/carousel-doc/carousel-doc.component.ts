import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlCarousel, OlCarouselSlide } from '@edmicro/olkit/carousel';
import { OlSkeleton } from '@edmicro/olkit/skeleton';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

export interface PromoSlide {
  id: string;
  badge: string;
  badgeColor: 'brand' | 'green' | 'yellow' | 'danger';
  title: string;
  description: string;
  bgGradient: string;
}

@Component({
  selector: 'app-carousel-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlCarousel,
    OlCarouselSlide,
    OlBadge,
    OlIcon,
    OlButton,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
    OlSkeleton,
  ],
  templateUrl: './carousel-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class CarouselDocComponent {
  readonly heroSlides = signal<PromoSlide[]>([
    {
      id: '1',
      badge: 'Khóa học nổi bật 2026',
      badgeColor: 'yellow',
      title: 'Luyện Thi THPT Quốc Gia Toàn Diện',
      description: 'Bám sát cấu trúc đề minh họa mới nhất từ Bộ Giáo Dục.',
      bgGradient: 'from-brand-900 via-brand-700 to-indigo-800',
    },
    {
      id: '2',
      badge: 'Chuyên đề 9+',
      badgeColor: 'green',
      title: 'Khảo Sát & Ứng Dụng Đạo Hàm Nâng Cao',
      description: 'Hơn 50 dạng toán thực tế và phương pháp giải nhanh trắc nghiệm.',
      bgGradient: 'from-emerald-900 via-teal-800 to-cyan-800',
    },
    {
      id: '3',
      badge: 'Sự kiện đặc biệt',
      badgeColor: 'brand',
      title: 'Đấu Trường Live Quiz Toàn Quốc',
      description: 'Thi đấu trực tiếp cùng 10.000+ sĩ tử khối A, B, D toàn quốc.',
      bgGradient: 'from-purple-900 via-purple-800 to-fuchsia-800',
    },
  ]);

  readonly heroIndex = signal<number>(0);
  readonly customIndex = signal<number>(0);

  // Methods
  nextSlide(currentSignal: any, maxLength: number): void {
    currentSignal.update((current: number) => (current + 1) % maxLength);
  }

  prevSlide(currentSignal: any, maxLength: number): void {
    currentSignal.update((current: number) => (current - 1 + maxLength) % maxLength);
  }

  goToSlide(currentSignal: any, index: number): void {
    currentSignal.set(index);
  }

  // Code snippets
  readonly heroCarouselHtml = `<div class="max-w-3xl">
  <ol-carousel [(activeIndex)]="heroIndex" [slideCount]="heroSlides().length" [indicators]="true" [controls]="true">
    <!-- KHÔNG cần @if chọn slide: ol-carousel dựng track trượt translateX
         và tự lo việc đó. Bọc mỗi slide trong ol-carousel-slide. -->
    @for (slide of heroSlides(); track slide.id) {
      <ol-carousel-slide>
        <div class="w-full h-full flex items-center justify-center rounded-md bg-linear-to-r {{slide.bgGradient}} text-white p-8 md:p-12">
          <div class="max-w-md space-y-3 text-center sm:text-left">
            <ol-badge [color]="slide.badgeColor" size="xs">{{slide.badge}}</ol-badge>
            <h3 class="text-2xl md:text-3xl font-bold leading-tight">{{slide.title}}</h3>
            <p class="text-xs text-white">{{slide.description}}</p>
            <div class="pt-2">
              <ol-button color="light" size="sm">Xem khóa học ngay</ol-button>
            </div>
          </div>
        </div>
      </ol-carousel-slide>
    }
  </ol-carousel>
</div>`;

  readonly heroCarouselTs = `import { Component, signal } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge'
import { OlButton } from '@edmicro/olkit/button'
import { OlCarousel } from '@edmicro/olkit/carousel';

@Component({
  selector: 'app-carousel-hero-demo',
  standalone: true,
  imports: [OlCarousel, OlCarouselSlide, OlBadge, OlButton],
  templateUrl: './carousel-hero-demo.component.html'
})
export class CarouselHeroDemoComponent {
  readonly heroIndex = signal<number>(0);
  readonly heroSlides = signal([
    {
      id: '1',
      badge: 'Khóa học nổi bật 2026',
      badgeColor: 'yellow',
      title: 'Luyện Thi THPT Quốc Gia Toàn Diện',
      description: 'Bám sát cấu trúc đề minh họa mới nhất từ Bộ Giáo Dục.',
      bgGradient: 'from-brand-900 via-brand-700 to-indigo-800'
    },
    {
      id: '2',
      badge: 'Chuyên đề 9+',
      badgeColor: 'green',
      title: 'Khảo Sát & Ứng Dụng Đạo Hàm Nâng Cao',
      description: 'Hơn 50 dạng toán thực tế và phương pháp giải nhanh trắc nghiệm.',
      bgGradient: 'from-emerald-900 via-teal-800 to-cyan-800'
    },
    {
      id: '3',
      badge: 'Sự kiện đặc biệt',
      badgeColor: 'brand',
      title: 'Đấu Trường Live Quiz Toàn Quốc',
      description: 'Thi đấu trực tiếp cùng 10.000+ sĩ tử toàn quốc.',
      bgGradient: 'from-purple-900 via-purple-800 to-fuchsia-800'
    }
  ]);
}`;

  readonly customCarouselHtml = `<div class="max-w-2xl">
  <ol-carousel [(activeIndex)]="customIndex" [slideCount]="3" [indicators]="true" [controls]="false">
    @if (customIndex() === 0) {
      <div class="w-full h-full flex items-center justify-center bg-brand text-white p-8 rounded-lg">
        <div class="text-center space-y-1">
          <div class="text-3xl font-extrabold">Slide 1</div>
          <p class="text-xs text-white">Chỉ hiển thị Indicator chấm tròn, ẩn nút điều hướng hai bên.</p>
        </div>
      </div>
    }
    @if (customIndex() === 1) {
      <div class="w-full h-full flex items-center justify-center bg-success text-white p-8 rounded-lg">
        <div class="text-center space-y-1">
          <div class="text-3xl font-extrabold">Slide 2</div>
          <p class="text-xs text-white/90">Tự động thích ứng trên mọi kích thước màn hình.</p>
        </div>
      </div>
    }
    @if (customIndex() === 2) {
      <div class="w-full h-full flex items-center justify-center bg-purple-600 text-white p-8 rounded-lg">
        <div class="text-center space-y-1">
          <div class="text-3xl font-extrabold">Slide 3</div>
          <p class="text-xs text-purple-100">Hỗ trợ two-way binding [(activeIndex)].</p>
        </div>
      </div>
    }
  </ol-carousel>
</div>`;

  readonly customCarouselTs = `import { Component, signal } from '@angular/core';
import { OlCarousel } from '@edmicro/olkit/carousel';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-carousel-custom-demo',
  standalone: true,
  imports: [OlCarousel],
  templateUrl: './carousel-custom-demo.component.html'
})
export class CarouselCustomDemoComponent {
  readonly customIndex = signal<number>(0);
}`;

  readonly emptyStateHtml = `<!-- Trạng thái RỖNG -->
<div class="max-w-md mx-auto flex flex-col items-center justify-center p-10 text-center bg-neutral-primary rounded-lg border border-default shadow-sm">
  <div class="w-14 h-14 mb-3 rounded-full bg-neutral-tertiary flex items-center justify-center">
    <ol-icon name="photo" size="base" class="text-fg-disabled" />
  </div>
  <h3 class="text-base font-bold text-heading mb-1">Chưa có banner nào</h3>
  <p class="text-xs text-body-subtle mb-4">
    Các slide quảng bá sự kiện sẽ hiển thị ở đây khi được thiết lập.
  </p>
  <ol-button color="brand" size="sm">Tạo slide mới</ol-button>
</div>

<!-- Trạng thái ĐANG TẢI -->
<!-- Khung chờ: dùng thẻ ol-skeleton, KHÔNG dựng div + animate-pulse.
     Component có sẵn role="status" + aria-busy nên trình đọc màn hình biết
     nội dung đang tải; khối div thô thì im lặng. -->
<ol-skeleton type="card" width="100%" height="14rem" rounded="md" />`;

  // `skeletonStateHtml` đã GỘP vào `emptyStateHtml`: demo dựng CẢ HAI trạng thái
  // (rỗng + đang tải) nhưng `doc-example` nhận đúng MỘT `htmlCode`, nên
  // tách hai chuỗi thì nửa "đang tải" không bao giờ hiện cho người đọc.

  readonly carouselApiProperties: DocApiProperty[] = [
    {
      name: 'activeIndex',
      type: 'model<number>',
      default: '0',
      description: 'Chỉ số slide hiện tại đang được hiển thị (0-based index).',
    },
    {
      name: 'slideCount',
      type: 'input<number>',
      default: '0',
      description:
        'Tổng số slide. Để 0 (mặc định) thì component tự đếm số phần tử chiếu vào — chỉ cần truyền khi dựng slide động mà phép đếm không ra đúng. Giá trị âm bị bỏ qua, trần 200.',
    },
    {
      name: 'indicators',
      type: 'input<boolean>',
      default: 'true',
      description: 'Bật/tắt dải chấm chỉ báo (dots indicator) bên dưới slide.',
    },
    {
      name: 'controls',
      type: 'input<boolean>',
      default: 'true',
      description: 'Bật/tắt cặp nút điều hướng Previous / Next ở hai bên mép carousel.',
    },
    {
      name: 'prev()',
      type: 'method () => void',
      default: '-',
      description: 'Hàm chuyển về slide trước đó.',
    },
    {
      name: 'next()',
      type: 'method () => void',
      default: '-',
      description: 'Hàm chuyển sang slide kế tiếp.',
    },
    {
      name: 'goTo(index)',
      type: 'method (index: number) => void',
      default: '-',
      description: 'Hàm nhảy trực tiếp đến slide có chỉ số chỉ định.',
    },
  ];

  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'indicators', type: 'boolean', value: true, default: true },
    { name: 'controls', type: 'boolean', value: true, default: true },
    { name: 'activeIndex', type: 'number', value: 0, default: 0, min: 0, max: 2 },
    { name: 'slideCount', type: 'number', value: 0, default: 0 },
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
