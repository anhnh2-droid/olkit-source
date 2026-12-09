import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlProgress } from '@edmicro/olkit/progress';
import { OlSkeleton } from '@edmicro/olkit/skeleton';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_chart_bar, lucide_info } from '@edmicro/olkit-icons/lucide';
import { OlProgressBarTop, OlLoadingOverlay, OlProgressBarService } from '@edmicro/olkit/progress';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-progress-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlProgress,
    OlProgressBarTop,
    OlLoadingOverlay,
    OlIcon,
    OlButton,
    OlBadge,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    DocWhenToUseComponent,
    OlSkeleton,
  ],
  templateUrl: './progress-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_chart_bar, lucide_info })],
})
export class ProgressDocComponent {
  /** Thanh tiến trình mép trên + lớp phủ chặn thao tác (BUG-019 mục 4). */
  readonly progressBar = inject(OlProgressBarService);
  readonly regionLoading = signal<boolean>(false);
  readonly fullscreenLoading = signal<boolean>(false);

  /** Chạy thử top bar: bật rồi tự tắt sau 2,5 giây. */
  runTopBarDemo(): void {
    this.progressBar.start();
    setTimeout(() => this.progressBar.done(), 2500);
  }

  /** Chạy thử HAI việc song song — chứng minh thanh không tắt sớm. */
  runParallelDemo(): void {
    this.progressBar.start();
    this.progressBar.start();
    setTimeout(() => this.progressBar.done(), 1200);
    setTimeout(() => this.progressBar.done(), 3000);
  }

  runRegionOverlayDemo(): void {
    this.regionLoading.set(true);
    setTimeout(() => this.regionLoading.set(false), 2000);
  }

  runFullscreenOverlayDemo(): void {
    this.fullscreenLoading.set(true);
    setTimeout(() => this.fullscreenLoading.set(false), 1800);
  }

  readonly topBarCode = `// Service — gọi từ router guard hay HTTP interceptor
private pb = inject(OlProgressBarService);

pb.start();   // bắt đầu một việc
pb.done();    // kết thúc một việc

// HTTP interceptor: done() trong finalize để lỗi cũng tắt thanh
intercept(req: HttpRequest<unknown>, next: HttpHandler) {
  this.pb.start();
  return next.handle(req).pipe(finalize(() => this.pb.done()));
}`;

  readonly topBarHtml = `<!-- Đặt MỘT LẦN ở app root -->
<ol-progress-bar-top />
<router-outlet />`;

  readonly regionOverlayHtml = `<!-- Phủ MỘT VÙNG: cha PHẢI có class relative -->
<div class="relative">
  <ol-loading-overlay [loading]="dangTai()" text="Đang tải danh sách..." />
  <ol-table ... />
</div>`;

  readonly fullscreenOverlayHtml = `<!-- Phủ TOÀN MÀN: chặn mọi thao tác -->
<ol-loading-overlay [loading]="dangLuu()" [fullscreen]="true" text="Đang lưu bài làm..." />`;

  readonly overlayTs = `import { Component, signal } from '@angular/core';
import { OlLoadingOverlay } from '@edmicro/olkit';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlLoadingOverlay],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly dangTai = signal(false);
  readonly dangLuu = signal(false);

  async taiDanhSach() {
    this.dangTai.set(true);
    try {
      await this.api.layDanhSach();
    } finally {
      // \`finally\` để lỗi cũng tắt lớp phủ — thiếu nó là màn hình kẹt mãi
      this.dangTai.set(false);
    }
  }
}`;

  /** Tám màu · bốn bậc · ba vị trí nhãn — đọc thẳng từ `progress.component.ts`. */
  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'progress', type: 'number', value: 65, default: 0, min: 0, max: 100 },
    {
      name: 'color',
      type: 'select',
      options: ['brand', 'gray', 'dark', 'success', 'danger', 'warning', 'purple', 'indigo'],
      value: 'brand',
      default: 'brand',
    },
    {
      name: 'size',
      type: 'select',
      options: ['sm', 'base', 'lg', 'xl'],
      value: 'base',
      default: 'base',
    },
    {
      name: 'labelPosition',
      type: 'select',
      options: ['top', 'side', 'bottom'],
      value: 'top',
      default: 'top',
      hint: 'Chỉ hiện khi có label',
    },
    { name: 'label', type: 'text', value: 'Tiến độ ôn tập', default: '' },
    {
      name: 'showProgress',
      type: 'boolean',
      value: true,
      default: false,
      hint: 'Hiện số phần trăm',
    },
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

  readonly matrixColors = [
    'brand',
    'gray',
    'dark',
    'success',
    'danger',
    'warning',
    'purple',
    'indigo',
  ];
  readonly matrixSizes = ['sm', 'base', 'lg', 'xl'];
  readonly matrixLabelPositions = ['top', 'side', 'bottom'];

  readonly colorHints: Record<string, string> = {
    brand: 'Mặc định — tiến độ chung',
    gray: 'Trung tính, không mang sắc thái',
    dark: 'Tương phản cao trên nền sáng',
    success: 'Đã hoàn thành, đạt chỉ tiêu',
    danger: 'Quá hạn, dưới ngưỡng',
    warning: 'Sắp đến hạn',
    purple: 'Ngoài thang ngữ nghĩa — phân biệt chuỗi dữ liệu',
    indigo: 'Ngoài thang ngữ nghĩa — như purple',
  };

  // Data for various examples
  readonly courseProgress = signal<number>(68);
  readonly uploadProgress = signal<number>(45);
  readonly mathProgress = signal<number>(85);
  readonly physicsProgress = signal<number>(72);
  readonly chemistryProgress = signal<number>(60);

  increaseProgress(): void {
    this.courseProgress.update((v) => Math.min(100, v + 10));
  }

  decreaseProgress(): void {
    this.courseProgress.update((v) => Math.max(0, v - 10));
  }

  // Code examples
  readonly basicProgressHtml = `<div class="space-y-6 max-w-xl py-2">
  <ol-progress [progress]="courseProgress()" label="Tiến độ khóa học Luyện thi THPT" [showProgress]="true" color="brand" />
</div>`;

  readonly basicProgressTs = `import { Component, inject, signal } from '@angular/core';
import { OlProgress } from '@edmicro/olkit/progress';

@Component({
  selector: 'app-progress-basic-demo',
  standalone: true,
  imports: [OlProgress],
  templateUrl: './progress-basic-demo.component.html',
})
export class ProgressBasicDemoComponent {
  readonly courseProgress = signal(68);
}`;

  readonly interactiveProgressHtml = `<div class="space-y-4 max-w-xl py-2">
  <ol-progress [progress]="courseProgress()" label="Tiến độ ôn thi môn Toán 12" [showProgress]="true" color="brand" />
  
  <div class="flex items-center gap-2 pt-2">
    <ol-button color="secondary" size="xs" (click)="decreaseProgress()">- 10% Giảm</ol-button>
    <ol-button color="brand" size="xs" (click)="increaseProgress()">+ 10% Tăng</ol-button>
  </div>
</div>`;

  readonly interactiveProgressTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlProgress } from '@edmicro/olkit/progress';

@Component({
  selector: 'app-progress-interactive-demo',
  standalone: true,
  imports: [OlProgress, OlButton],
  templateUrl: './progress-interactive-demo.component.html',
})
export class ProgressInteractiveDemoComponent {
  readonly courseProgress = signal(68);

  increaseProgress(): void {
    this.courseProgress.update(v => Math.min(100, v + 10));
  }

  decreaseProgress(): void {
    this.courseProgress.update(v => Math.max(0, v - 10));
  }
}`;

  readonly themeVariantsHtml = `<div class="space-y-5 max-w-xl py-2">
  <ol-progress [progress]="90" label="Màu xanh lá (Đã hoàn thành xuất sắc)" color="success" [showProgress]="true" />
  <ol-progress [progress]="68" label="Màu xanh Navy thương hiệu (Tiến độ chuẩn)" color="brand" [showProgress]="true" />
  <ol-progress [progress]="45" label="Màu vàng (Cảnh báo sắp hết hạn nộp)" color="warning" [showProgress]="true" />
  <ol-progress [progress]="20" label="Màu đỏ (Cần cải thiện tốc độ làm bài)" color="danger" [showProgress]="true" />
  <ol-progress [progress]="75" label="Màu tím (Đang chấm bài tự động AI)" color="purple" [showProgress]="true" />
</div>`;

  readonly themeVariantsTs = `import { Component } from '@angular/core';
import { OlProgress } from '@edmicro/olkit/progress';

@Component({
  selector: 'app-progress-theme-demo',
  standalone: true,
  imports: [OlProgress],
  templateUrl: './progress-theme-demo.component.html',
})
export class ProgressThemeDemoComponent {}`;

  readonly sizeVariantsHtml = `<div class="space-y-6 max-w-xl py-2">
  <div>
    <span class="text-xs text-body font-mono block mb-1">Small (sm - 6px)</span>
    <ol-progress [progress]="50" size="sm" color="brand" />
  </div>
  <div>
    <span class="text-xs text-body font-mono block mb-1">Medium (md - 10px)</span>
    <ol-progress [progress]="50" size="base" color="brand" />
  </div>
  <div>
    <span class="text-xs text-body font-mono block mb-1">Large (lg - 16px)</span>
    <ol-progress [progress]="50" size="lg" color="brand" />
  </div>
  <div>
    <span class="text-xs text-body font-mono block mb-1">Extra Large (xl - 24px)</span>
    <ol-progress [progress]="50" size="xl" color="brand" />
  </div>
</div>`;

  readonly sizeVariantsTs = `import { Component } from '@angular/core';
import { OlProgress } from '@edmicro/olkit/progress';

@Component({
  selector: 'app-progress-size-demo',
  standalone: true,
  imports: [OlProgress],
  templateUrl: './progress-size-demo.component.html',
})
export class ProgressSizeDemoComponent {}`;

  readonly multiSubjectHtml = `<div class="grid grid-cols-1 md:grid-cols-3 gap-4 py-2">
  <div class="p-4 rounded-md border border-default bg-neutral-primary shadow-2xs space-y-3">
    <div class="flex items-center justify-between">
      <span class="font-bold text-sm text-heading">Toán Học</span>
      <ol-badge color="green" size="xs">85% Hoàn thành</ol-badge>
    </div>
    <ol-progress [progress]="85" color="success" size="sm" />
  </div>

  <div class="p-4 rounded-md border border-default bg-neutral-primary shadow-2xs space-y-3">
    <div class="flex items-center justify-between">
      <span class="font-bold text-sm text-heading">Vật Lý</span>
      <ol-badge color="brand" size="xs">72% Hoàn thành</ol-badge>
    </div>
    <ol-progress [progress]="72" color="brand" size="sm" />
  </div>

  <div class="p-4 rounded-md border border-default bg-neutral-primary shadow-2xs space-y-3">
    <div class="flex items-center justify-between">
      <span class="font-bold text-sm text-heading">Hóa Học</span>
      <ol-badge color="yellow" size="xs">60% Hoàn thành</ol-badge>
    </div>
    <ol-progress [progress]="60" color="warning" size="sm" />
  </div>
</div>`;

  readonly multiSubjectTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlBadge } from '@edmicro/olkit/badge'
import { OlProgress } from '@edmicro/olkit/progress';

interface SubjectProgress {
  name: string;
  progress: number;
  badgeColor: 'green' | 'brand' | 'yellow';
  color: 'success' | 'brand' | 'warning';
}

@Component({
  selector: 'app-progress-multi-subject-demo',
  standalone: true,
  imports: [CommonModule, OlProgress, OlBadge],
  templateUrl: './progress-multi-subject-demo.component.html',
})
export class ProgressMultiSubjectDemoComponent {
  readonly subjects: SubjectProgress[] = [
    { name: 'Toán Học', progress: 85, badgeColor: 'green', color: 'success' },
    { name: 'Vật Lý', progress: 72, badgeColor: 'brand', color: 'brand' },
    { name: 'Hóa Học', progress: 60, badgeColor: 'yellow', color: 'warning' },
  ];
}`;

  readonly emptyStateHtml = `<!-- Trạng thái RỖNG -->
<div class="max-w-md mx-auto flex flex-col items-center justify-center p-8 text-center bg-neutral-primary rounded-lg border border-default shadow-sm">
  <div class="w-12 h-12 mb-3 rounded-full bg-neutral-tertiary flex items-center justify-center">
    <ol-icon name="chart-bar" size="base" class="text-fg-disabled" />
  </div>
  <h3 class="text-sm font-bold text-heading mb-1">Chưa có tiến độ học tập</h3>
  <p class="text-xs text-body-subtle mb-3">
    Thanh tiến độ sẽ bắt đầu khi bạn làm bài học đầu tiên.
  </p>
  <ol-button color="brand" size="xs">Bắt đầu học ngay</ol-button>
</div>

<!-- Trạng thái ĐANG TẢI -->
<!-- Khung chờ: dùng thẻ ol-skeleton, KHÔNG dựng div + animate-pulse.
     Component có sẵn role="status" + aria-busy nên trình đọc màn hình biết
     nội dung đang tải; khối div thô thì im lặng. -->
<div class="w-full max-w-xl space-y-3 p-6 bg-neutral-primary rounded-lg border border-default">
  <ol-skeleton type="text" width="33%" height="0.75rem" />
  <ol-skeleton type="text" width="100%" height="0.625rem" rounded="full" />
</div>`;

  readonly emptyStateTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;
import { lucide_chart_bar, lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-progress-empty-demo',
  standalone: true,
  imports: [OlIcon, OlButton],
  templateUrl: './progress-empty-demo.component.html',
})
export class ProgressEmptyDemoComponent {}`;

  // `skeletonStateHtml` đã GỘP vào `emptyStateHtml`: demo dựng CẢ HAI trạng thái
  // (rỗng + đang tải) nhưng `doc-example` nhận đúng MỘT `htmlCode`, nên
  // tách hai chuỗi thì nửa "đang tải" không bao giờ hiện cho người đọc.

  // API Properties
  readonly progressApiProperties: DocApiProperty[] = [
    {
      name: 'progress',
      type: 'input<number>',
      default: '0',
      description: 'Giá trị phần trăm tiến độ hoàn thành (từ 0 đến 100).',
    },
    {
      name: 'color',
      type: "'brand' | 'gray' | 'dark' | 'success' | 'danger' | 'warning' | 'purple' | 'indigo'",
      default: "'brand'",
      description:
        'Màu thanh tiến độ. Sáu tên đầu là trục Color của Figma; purple và indigo nằm ngoài thiết kế.',
    },
    {
      name: 'labelPosition',
      type: "'top' | 'side' | 'bottom'",
      default: "'top'",
      description: 'Vị trí nhãn so với thanh, theo trục Type của Figma.',
    },
    {
      name: 'size',
      type: "'sm' | 'base' | 'lg' | 'xl'",
      default: "'base'",
      description: 'Độ dày thanh tiến độ: sm (6px), base (10px), lg (16px), xl (24px).',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề hiển thị phía trên thanh tiến độ.',
    },
    {
      name: 'showProgress',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị số phần trăm % hoàn thành ở góc trên bên phải.',
    },
  ];

  readonly barTopApiProperties: DocApiProperty[] = [
    {
      name: 'color',
      type: "input<'brand' | 'success' | 'warning' | 'danger'>",
      default: "'brand'",
      description: 'Màu thanh. Theo Figma ol-progress (#3283:24173).',
    },
  ];

  readonly loadingOverlayApiProperties: DocApiProperty[] = [
    {
      name: 'loading',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bật lớp phủ. Tắt thì component không render gì.',
    },
    {
      name: 'text',
      type: 'input<string>',
      default: "''",
      description: 'Chữ dưới spinner. Rỗng thì chỉ hiện spinner.',
    },
    {
      name: 'fullscreen',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Phủ toàn màn thay vì phủ vùng cha. Phủ vùng dùng cho bảng đang tải hay form đang lưu; phủ toàn màn dùng khi không được cho bấm bất cứ gì khác.',
    },
    {
      name: 'ariaLabel',
      type: 'input<string>',
      default: "'Đang tải'",
      description: 'Nhãn trợ năng của vùng phủ, theo nếp ol-table-loading.',
    },
  ];
}
