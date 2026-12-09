import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlButton } from '@edmicro/olkit/button';
import { OlSpinner } from '@edmicro/olkit/spinner';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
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
  selector: 'app-spinner-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlSpinner,
    OlButton,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './spinner-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class SpinnerDocComponent {
  /** `ol-spinner` đã có sẵn `ariaLabel` — hiếm component nào trong bộ này có. */
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'variant',
      type: 'select',
      options: ['circle', 'dots', 'pulse'],
      value: 'circle',
      default: 'circle',
    },
    {
      name: 'size',
      type: 'select',
      options: ['xs', 'sm', 'base', 'lg', 'xl'],
      value: 'md',
      default: 'md',
    },
    {
      name: 'color',
      type: 'select',
      options: ['brand', 'white', 'success', 'warning', 'danger', 'gray'],
      value: 'brand',
      default: 'brand',
    },
    { name: 'ariaLabel', type: 'text', value: 'Đang tải', default: 'Đang tải' },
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

  readonly matrixVariants = ['circle', 'dots', 'pulse'];
  readonly matrixSizes = ['xs', 'sm', 'base', 'lg', 'xl'];
  readonly matrixColors = ['brand', 'white', 'success', 'warning', 'danger', 'gray'];

  readonly variantHints: Record<string, string> = {
    circle: 'Vòng tròn quay — mặc định',
    dots: 'Ba chấm nhấp nháy lệch pha',
    pulse: 'Khối đập theo nhịp',
  };

  // TS Code Snippets
  readonly sizesTs = `import { Component } from '@angular/core';
import { OlSpinner } from '@edmicro/olkit/spinner';

@Component({
  selector: 'app-spinner-sizes-demo',
  standalone: true,
  imports: [OlSpinner],
  template: \`
    <div class="flex items-center gap-6">
      <ol-spinner size="xs" color="brand" />
      <ol-spinner size="sm" color="brand" />
      <ol-spinner size="base" color="brand" />
      <ol-spinner size="lg" color="brand" />
      <ol-spinner size="xl" color="brand" />
    </div>
  \`,
})
export class SpinnerSizesDemoComponent {}`;

  readonly colorsTs = `import { Component } from '@angular/core';
import { OlSpinner } from '@edmicro/olkit/spinner';

@Component({
  selector: 'app-spinner-colors-demo',
  standalone: true,
  imports: [OlSpinner],
  template: \`
    <div class="flex items-center gap-6">
      <ol-spinner size="base" color="brand" />
      <ol-spinner size="base" color="success" />
      <ol-spinner size="base" color="warning" />
      <ol-spinner size="base" color="danger" />
      <ol-spinner size="base" color="gray" />
    </div>
  \`,
})
export class SpinnerColorsDemoComponent {}`;

  readonly buttonLoadingTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlSpinner } from '@edmicro/olkit/spinner';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-button-loading-demo',
  standalone: true,
  imports: [OlSpinner, OlButton],
  template: \`
    <ol-button color="brand" size="base" [disabled]="loading()" (btnClick)="submit()">
      @if (loading()) {
        <ol-spinner size="sm" color="white" class="me-2 inline" />
      }
      <span>{{ loading() ? 'Đang lưu bài làm...' : 'Nộp bài thi' }}</span>
    </ol-button>
  \`,
})
export class ButtonLoadingDemoComponent {
  readonly loading = signal(false);

  submit(): void {
    this.loading.set(true);
    setTimeout(() => this.loading.set(false), 2000);
  }
}`;

  readonly sizesCode = `<!-- 5 Cấp kích thước: xs (12px), sm (16px), base (24px), lg (36px), xl (48px) -->
<ol-spinner size="xs" color="brand" />
<ol-spinner size="sm" color="brand" />
<ol-spinner size="base" color="brand" />
<ol-spinner size="lg" color="brand" />
<ol-spinner size="xl" color="brand" />`;

  readonly colorsCode = `<!-- Bảng màu sắc tương ứng với ngữ cảnh sử dụng -->
<ol-spinner size="base" color="brand" />
<ol-spinner size="base" color="success" />
<ol-spinner size="base" color="warning" />
<ol-spinner size="base" color="danger" />
<ol-spinner size="base" color="gray" />`;

  readonly buttonLoadingCode = `<!-- Spinner lồng ghép bên trong nút bấm gửi dữ liệu -->
<ol-button color="brand" size="base">
  <ol-spinner size="sm" color="white" class="me-2 inline" />
  <span>Đang lưu bài làm...</span>
</ol-button>`;

  readonly spinnerApiProperties: DocApiProperty[] = [
    {
      name: 'variant',
      type: "'circle' | 'dots' | 'pulse'",
      default: "'circle'",
      description:
        'Kiểu dáng hiển thị spinner: vòng tròn xoay khuyết (circle), ba chấm nảy (dots), xung nhịp mở rộng (pulse).',
    },
    {
      name: 'size',
      type: "'xs' | 'sm' | 'base' | 'lg' | 'xl'",
      default: "'base'",
      description: 'Kích cỡ đường kính: xs (12px), sm (16px), base (24px), lg (36px), xl (48px).',
    },
    {
      name: 'color',
      type: "'default' | 'brand' | 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'white' | 'success' | 'warning' | 'danger' | 'gray' | 'purple' | 'dark' | 'light'",
      default: "'brand'",
      description: 'Màu sắc biểu tượng xoay phù hợp với ngữ cảnh nhận diện.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Đang tải'",
      description: 'Nhãn aria-label hỗ trợ khả năng tiếp cận (Accessibility / Screen Readers).',
    },
  ];
}
