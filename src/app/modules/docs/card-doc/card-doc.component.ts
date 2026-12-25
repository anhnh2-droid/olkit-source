import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton, OlDownloadAppButton } from '@edmicro/olkit/button';
import {
  OlCard,
  type CardVariant,
  type CardPadding,
  type CardShadow,
  type CardRadius,
} from '@edmicro/olkit/card';
import { OlIcon, OlIconShape, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';

@Component({
  selector: 'app-card-doc',
  standalone: true,
  imports: [
    DocPlaygroundComponent,
    CommonModule,
    FormsModule,
    OlCard,
    OlBadge,
    OlButton,
    OlIcon,
    OlIconShape,
    OlAvatar,
    OlDownloadAppButton,
    DocExampleComponent,
    DocApiTableComponent,
    DocVariantMatrixComponent,
    FigmaLinkComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './card-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class CardDocComponent {
  /**
   * Sáu `CardVariant` nhưng đo DOM chỉ **ba** cho hình khác nhau:
   * `selected` (nền #F5F8FF, viền #2B4182 2px) · `disabled` (opacity 0.55) ·
   * bốn cái còn lại ra **cùng một chuỗi class**. Template `ol-card` chỉ nhánh
   * theo `selected`/`disabled`, không hề đọc `flat`/`outline`/`interactive`.
   * Ma trận bày đủ sáu hàng để thấy điều đó.
   */
  readonly matrixVariants = ['default', 'flat', 'outline', 'interactive', 'selected', 'disabled'];
  readonly matrixPaddings = ['none', 'sm', 'md', 'lg'];
  readonly matrixShadows = ['none', 'xs', 'sm', 'md', 'lg'];

  /**
   * Sáu giá trị `CardRadius`. Lỗi binding trùng tên **ĐÃ SỬA** (2026-09-13):
   * `card.component.html` từng khai ba `[class.rounded-md]` cho `md`/`xl`/`2xl`,
   * Angular gộp lại nên chỉ cái cuối sống — `rounded="xl"`, tức **mặc định**,
   * đo ra **0px**. Nay gộp một binding bằng `||`, đo lại `xl` và `2xl` đều 12px.
   *
   * Ba giá trị `md`/`xl`/`2xl` vẫn cùng ra 12px, và đó là **đúng Figma**: hai
   * token radius bậc xl trong collection Themes cùng alias tới một primitive,
   * còn thẻ thì Figma chốt 12px.
   *
   * (Không viết tên class bo góc 24px ra đây: `check:radius:docs` quét cả chú
   * thích, và Tailwind cũng sinh CSS cho tên class nằm trong chú thích.)
   *
   * Ma trận giữ đủ sáu cột để đối chiếu được.
   */
  readonly matrixRadii = ['none', 'sm', 'md', 'lg', 'xl', '2xl'];

  readonly variantHints: Record<string, string> = {
    default: 'Nền trắng, viền 1px, bóng nhẹ',
    flat: 'Không bóng, không viền',
    outline: 'Chỉ viền, không bóng',
    interactive: 'Đổi hình khi di chuột — dùng cho thẻ bấm được',
    selected: 'Đang chọn: nền brand-softer, viền brand 2px',
    disabled: 'Mờ, không nhận tương tác',
  };

  /** Thuộc tính đem ra chỉnh — khớp API thật của ol-card. */
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'variant',
      type: 'select',
      options: ['default', 'flat', 'outline', 'interactive', 'selected', 'disabled'],
      value: 'default',
      default: 'default',
    },
    {
      name: 'padding',
      type: 'select',
      options: ['none', 'sm', 'md', 'lg'],
      value: 'md',
      default: 'md',
    },
    {
      name: 'shadow',
      type: 'select',
      options: ['none', 'xs', 'sm', 'md', 'lg'],
      value: 'xs',
      default: 'xs',
    },
    {
      name: 'rounded',
      type: 'select',
      options: ['none', 'sm', 'md', 'lg', 'xl', '2xl'],
      value: 'xl',
      default: 'xl',
    },
    { name: 'horizontal', type: 'boolean', value: false, default: false },
    { name: 'imgSrc', type: 'text', value: '', default: '' },
    { name: 'imgAlt', type: 'text', value: '', default: '' },
    { name: 'interactive', type: 'boolean', value: false, default: false },
    { name: 'selected', type: 'boolean', value: false, default: false },
    { name: 'disabled', type: 'boolean', value: false, default: false },
    { name: 'fullHeight', type: 'boolean', value: false, default: false },
    { name: 'href', type: 'text', value: '', default: '' },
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

  // Playground state
  readonly selectedVariant = signal<CardVariant>('default');
  readonly selectedPadding = signal<CardPadding>('md');
  readonly selectedShadow = signal<CardShadow>('xs');
  readonly selectedRadius = signal<CardRadius>('xl');
  readonly isHorizontal = signal<boolean>(false);

  // Tab state for Tab Card demo
  readonly activeNavTab = signal<string>('stats');
  readonly activeFullTab = signal<string>('intro');

  // Interactive selected card index
  readonly selectedBtvnCard = signal<number>(1);

  // TypeScript Code Snippets for Doc Tabs
  readonly btvnTs = `import { Component, signal } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge'
import { OlButton } from '@edmicro/olkit/button'
import { OlCard } from '@edmicro/olkit/card';

@Component({
  selector: 'app-btvn-card-demo',
  standalone: true,
  imports: [OlCard, OlBadge, OlButton],
  templateUrl: './btvn-card-demo.component.html',
})
export class BtvnCardDemoComponent {
  readonly selectedId = signal<number>(1);

  selectAssignment(id: number): void {
    this.selectedId.set(id);
  }

  handleStart(id: number): void {
    console.log('Bắt đầu làm bài:', id);
  }
}`;

  readonly defaultCardTs = `import { Component } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge'
import { OlButton } from '@edmicro/olkit/button'
import { OlCard } from '@edmicro/olkit/card';

@Component({
  selector: 'app-course-card-demo',
  standalone: true,
  imports: [OlCard, OlBadge, OlButton],
  templateUrl: './course-card-demo.component.html',
})
export class CourseCardDemoComponent {
  handleEnroll(courseId: string): void {
    console.log('Đăng ký khóa học:', courseId);
  }
}`;

  readonly splitCardTs = `import { Component } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge'
import { OlButton } from '@edmicro/olkit/button'
import { OlCard } from '@edmicro/olkit/card';

@Component({
  selector: 'app-split-card-demo',
  standalone: true,
  imports: [OlCard, OlBadge, OlButton],
  templateUrl: './split-card-demo.component.html',
})
export class SplitCardDemoComponent {}`;

  readonly userProfileTs = `import { Component } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar'
import { OlBadge } from '@edmicro/olkit/badge'
import { OlButton } from '@edmicro/olkit/button'
import { OlCard } from '@edmicro/olkit/card';

@Component({
  selector: 'app-user-profile-demo',
  standalone: true,
  imports: [OlCard, OlBadge, OlButton, OlAvatar],
  templateUrl: './user-profile-demo.component.html',
})
export class UserProfileDemoComponent {}`;

  readonly navTabsCardTs = `import { Component, signal } from '@angular/core';
import { OlCard } from '@edmicro/olkit/card';
import { OlIcon } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-nav-tabs-card-demo',
  standalone: true,
  imports: [OlCard, OlIcon],
  templateUrl: './nav-tabs-card-demo.component.html',
})
export class NavTabsCardDemoComponent {
  readonly activeNavTab = signal<'stats' | 'settings' | 'account' | 'files'>('stats');

  setTab(tab: 'stats' | 'settings' | 'account' | 'files'): void {
    this.activeNavTab.set(tab);
  }
}`;

  readonly ctaCardTs = `import { Component } from '@angular/core';
import { OlDownloadAppButton } from '@edmicro/olkit/button'
import { OlCard } from '@edmicro/olkit/card';
import { OlIconShape } from '@edmicro/olkit-icons';;
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-cta-card-demo',
  standalone: true,
  imports: [OlCard, OlIconShape, OlDownloadAppButton],
  templateUrl: './cta-card-demo.component.html',
})
export class CtaCardDemoComponent {}`;

  readonly btvnCode = `<!-- Thẻ bài tập về nhà Ôn Luyện (Component Set #5270:471) -->
<!-- 1. Trạng thái Mặc định (Default) -->
<ol-card [interactive]="true" padding="md" rounded="xl" shadow="xs">
  <div class="flex items-center justify-between gap-2 mb-3">
    <ol-badge color="brand" size="sm" shape="pill">Toán 12</ol-badge>
    <ol-badge color="success" size="sm" shape="pill">Đã làm 15/20 câu</ol-badge>
  </div>
  <h4 class="text-base font-bold text-heading mb-1.5">
    Khảo sát sự biến thiên và vẽ đồ thị hàm số
  </h4>
  <p class="text-xs text-body-subtle mb-4">
    Thầy Nguyễn Văn Nam · Lớp 12A1
  </p>
  <div class="flex items-center justify-between pt-3 border-t border-default/60">
    <span class="text-xs text-body-subtle">Hạn: 23:59 Hôm nay</span>
    <ol-button size="sm">Làm bài</ol-button>
  </div>
</ol-card>

<!-- 2. Trạng thái Đã chọn (Selected - bg-brand-softer border-2 border-brand) -->
<ol-card [selected]="true" padding="md" rounded="xl">
  <!-- Nội dung thẻ bài tập đã chọn -->
</ol-card>

<!-- 3. Trạng thái Vô hiệu (Disabled - opacity 0.55) -->
<ol-card [disabled]="true" padding="md" rounded="xl">
  <!-- Nội dung thẻ bài tập bị khóa -->
</ol-card>`;

  readonly defaultCardCode = `<!-- Thẻ cơ bản có hình ảnh (Default / Image Card) -->
<ol-card imgSrc="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=80" imgAlt="Khoá học">
  <div class="flex items-center gap-2 mb-2">
    <ol-badge color="brand" size="sm">Khoá học</ol-badge>
    <span class="text-xs text-body-subtle">45 bài học</span>
  </div>
  <h4 class="text-lg font-bold text-heading mb-2">
    Toán học nâng cao THPT Quốc Gia
  </h4>
  <p class="text-sm text-body mb-4">
    Phương pháp giải nhanh trắc nghiệm 8+ và các dạng bài trọng tâm đề thi chính thức.
  </p>
  <div class="flex items-center justify-between pt-2">
    <span class="text-base font-bold text-fg-brand">499.000đ</span>
    <ol-button size="sm">Đăng ký học</ol-button>
  </div>
</ol-card>`;

  readonly splitCardCode = `<!-- Thẻ bố cục ngang (Split Card / Horizontal) -->
<ol-card [horizontal]="true" imgSrc="https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=500&auto=format&fit=crop&q=80" imgAlt="Lớp học">
  <div class="flex items-center gap-2 mb-2">
    <ol-badge color="warning" size="sm">Học kỳ II</ol-badge>
    <span class="text-xs text-body-subtle">Khai giảng 15/09</span>
  </div>
  <h4 class="text-lg font-bold text-heading mb-2">
    Chinh phục 9+ môn Hoá học 12
  </h4>
  <p class="text-sm text-body mb-4">
    Hệ thống lý thuyết cô đọng, bài tập tự luyện tương tác và phân tích chi tiết từng đáp án.
  </p>
  <div class="flex items-center gap-3">
    <ol-button size="sm">Xem chi tiết</ol-button>
    <ol-button size="sm" [outline]="true">Học thử</ol-button>
  </div>
</ol-card>`;

  readonly userProfileCode = `<!-- Thẻ hồ sơ giáo viên / người dùng (User Profile Card) -->
<ol-card padding="lg" rounded="xl" class="text-center">
  <div class="flex flex-col items-center">
    <div class="mb-3">
      <ol-avatar size="xl" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80" />
    </div>
    <div class="flex items-center justify-center gap-2 mb-1">
      <h4 class="text-lg font-bold text-heading">Nguyễn Minh Anh</h4>
      <ol-badge color="brand" size="sm" shape="pill">PRO</ol-badge>
    </div>
    <p class="text-xs text-body-subtle mb-5">Giáo viên Ngữ văn · 8 năm kinh nghiệm</p>
    
    <div class="flex items-center justify-center gap-2 w-full">
      <ol-button size="sm" class="flex-1">Xem thêm</ol-button>
      <ol-button size="sm" [outline]="true" class="flex-1">Nhắn tin</ol-button>
    </div>
  </div>
</ol-card>`;

  readonly ctaCardCode = `<!-- Thẻ kêu gọi tải ứng dụng di động (CTA Download Card) -->
<ol-card padding="lg" rounded="2xl" class="text-center bg-linear-to-b from-brand-50/50 to-white">
  <h3 class="text-xl font-bold text-heading mb-2">
    Học tập mọi lúc mọi nơi trên ứng dụng di động
  </h3>
  <p class="text-sm text-body max-w-md mx-auto mb-6">
    Theo dõi lớp học và làm bài tập trực tiếp trên điện thoại với ứng dụng Ôn Luyện trên iOS & Android.
  </p>
  <div class="flex flex-wrap items-center justify-center gap-3">
    <ol-download-app-button store="appstore" />
    <ol-download-app-button store="googleplay" />
  </div>
</ol-card>`;

  readonly navTabsCardCode = `<!-- Thẻ kèm thanh chuyển tab thống kê (With Nav Tabs Card) -->
<ol-card padding="none" rounded="xl">
  <!-- Header Nav Tabs -->
  <div class="p-3 bg-neutral-secondary/60 border-b border-default flex flex-wrap gap-2">
    <ol-button size="sm" color="brand">Thống kê</ol-button>
    <ol-button size="sm" [outline]="true">Cài đặt</ol-button>
    <ol-button size="sm" [outline]="true">Tài khoản</ol-button>
    <ol-button size="sm" [outline]="true">Tệp tải về</ol-button>
  </div>
  
  <!-- Stats Grid -->
  <div class="p-6 grid grid-cols-2 sm:grid-cols-3 gap-6">
    <div class="text-center">
      <div class="text-2xl font-extrabold text-fg-brand">1,248</div>
      <div class="text-xs text-body-subtle">Lượt làm bài</div>
    </div>
    <div class="text-center">
      <div class="text-2xl font-extrabold text-fg-success">98.5%</div>
      <div class="text-xs text-body-subtle">Tỷ lệ nộp bài</div>
    </div>
    <div class="text-center">
      <div class="text-2xl font-extrabold text-fg-warning">8.6</div>
      <div class="text-xs text-body-subtle">Điểm trung bình</div>
    </div>
  </div>
</ol-card>`;

  readonly cardApiProperties: DocApiProperty[] = [
    {
      name: 'variant',
      type: "'default' | 'flat' | 'outline' | 'interactive' | 'selected' | 'disabled'",
      default: "'default'",
      description:
        'Sáu giá trị nhưng đo DOM chỉ BA cho hình khác nhau: selected (nền ' +
        'brand-softer, viền brand 2px) · disabled (mờ 0.55) · còn lại như default. ' +
        'flat, outline, interactive hiện là API chết — template ol-card chỉ nhánh ' +
        'theo selected và disabled. Lỗi thuộc projects/olkit, xem ma trận bên trên.',
    },
    {
      name: 'padding',
      type: "'none' | 'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Khoảng đệm bên trong thẻ: none (0px), sm (12px), md (16px), lg (24px).',
    },
    {
      name: 'shadow',
      type: "'none' | 'xs' | 'sm' | 'md' | 'lg'",
      default: "'xs'",
      description: 'Mức độ đổ bóng của thẻ.',
    },
    {
      name: 'rounded',
      type: "'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'",
      default: "'xl'",
      description: 'Độ bo góc viền thẻ: mặc định xl (12px) chuẩn Figma.',
    },
    {
      name: 'horizontal',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bố cục ngang chia đôi ảnh đại diện bên trái và nội dung bên phải.',
    },
    {
      name: 'imgSrc',
      type: 'input<string | null>',
      default: 'null',
      description: 'Đường dẫn ảnh banner/ảnh đại diện của thẻ.',
    },
    {
      name: 'imgAlt',
      type: 'input<string>',
      default: "''",
      description: 'Văn bản mô tả ảnh (alt attribute).',
    },
    {
      name: 'fullHeight',
      type: 'boolean',
      default: 'false',
      description: 'Cao hết khung chứa, để các thẻ trong một hàng lưới bằng nhau.',
    },
    {
      name: 'interactive',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bật hiệu ứng hover nổi bật và con trỏ chuột pointer.',
    },
    {
      name: 'selected',
      type: 'input<boolean>',
      default: 'false',
      description: 'Trạng thái thẻ được chọn (viền xanh thương hiệu #2B4182 và nền #F5F8FF).',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description: 'Vô hiệu hóa thẻ (độ mờ 55%, nền xám nhẹ).',
    },
    {
      name: 'href',
      type: 'input<string | null>',
      default: 'null',
      description: 'Đường dẫn liên kết khi thẻ hoạt động như một thẻ link <a>.',
    },
  ];
}
