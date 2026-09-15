import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocKhiNaoDungComponent } from '../../../common/doc-khi-nao-dung/doc-khi-nao-dung.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlSpinner, OlButton, OlIcon } from '@edmicro/olkit';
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
    DocKhiNaoDungComponent,
  ],
  templateUrl: './spinner-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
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
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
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
  readonly matrixSizes = ['xs', 'sm', 'md', 'lg', 'xl'];
  readonly matrixColors = ['brand', 'white', 'success', 'warning', 'danger', 'gray'];

  readonly variantHints: Record<string, string> = {
    circle: 'Vòng tròn quay — mặc định',
    dots: 'Ba chấm nhấp nháy lệch pha',
    pulse: 'Khối đập theo nhịp',
  };

  // TS Code Snippets
  readonly sizesTs = `import { Component } from '@angular/core';
import { OlSpinner } from '@edmicro/olkit';

@Component({
  selector: 'app-spinner-sizes-demo',
  standalone: true,
  imports: [OlSpinner],
  template: \`
    <div class="flex items-center gap-6">
      <ol-spinner size="xs" color="brand" />
      <ol-spinner size="sm" color="brand" />
      <ol-spinner size="md" color="brand" />
      <ol-spinner size="lg" color="brand" />
      <ol-spinner size="xl" color="brand" />
    </div>
  \`,
})
export class SpinnerSizesDemoComponent {}`;

  readonly colorsTs = `import { Component } from '@angular/core';
import { OlSpinner } from '@edmicro/olkit';

@Component({
  selector: 'app-spinner-colors-demo',
  standalone: true,
  imports: [OlSpinner],
  template: \`
    <div class="flex items-center gap-6">
      <ol-spinner size="md" color="brand" />
      <ol-spinner size="md" color="success" />
      <ol-spinner size="md" color="warning" />
      <ol-spinner size="md" color="danger" />
      <ol-spinner size="md" color="gray" />
    </div>
  \`,
})
export class SpinnerColorsDemoComponent {}`;

  readonly buttonLoadingTs = `import { Component, signal } from '@angular/core';
import { OlSpinner, OlButton } from '@edmicro/olkit';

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

  readonly sizesCode = `<!-- 5 Cấp kích thước: xs (12px), sm (16px), md (24px), lg (36px), xl (48px) -->
<ol-spinner size="xs" color="brand" />
<ol-spinner size="sm" color="brand" />
<ol-spinner size="md" color="brand" />
<ol-spinner size="lg" color="brand" />
<ol-spinner size="xl" color="brand" />`;

  readonly colorsCode = `<!-- Bảng màu sắc tương ứng với ngữ cảnh sử dụng -->
<ol-spinner size="md" color="brand" />
<ol-spinner size="md" color="success" />
<ol-spinner size="md" color="warning" />
<ol-spinner size="md" color="danger" />
<ol-spinner size="md" color="gray" />`;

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
      // `md`, KHÔNG phải `base`: `ol-spinner.size` khai
      // `'xs' | 'sm' | 'md' | 'lg' | 'xl'`. Ghi `base` là dạy sai — truyền vào
      // Angular coi là attribute HTML, build vẫn xanh mà cỡ ra mặc định.
      type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'",
      default: "'md'",
      description: 'Kích cỡ đường kính: xs (12px), sm (16px), md (24px), lg (36px), xl (48px).',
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
