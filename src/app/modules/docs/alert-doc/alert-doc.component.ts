import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlAlert } from '@edmicro/olkit/alert';
import { OlButton } from '@edmicro/olkit/button';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiEvent,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';

@Component({
  selector: 'app-alert-doc',
  standalone: true,
  imports: [
    DocPlaygroundComponent,
    CommonModule,
    FormsModule,
    OlAlert,
    OlButton,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocVariantMatrixComponent,
    DocWhenToUseComponent,
    OlIcon,
  ],
  templateUrl: './alert-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class AlertDocComponent {
  /**
   * Năm `AlertType`, đo DOM trên /alerts — **không giá trị nào trùng màu**:
   * info #F5F8FF · success #ECFDF5 · warning #FFFBEB · danger #FEF0F2 ·
   * neutral #F9FAFB. Khác `BadgeTheme` (khai 11, thật 6).
   */
  readonly matrixTypes = ['info', 'success', 'warning', 'danger', 'neutral'];

  /** Bốn kiểu tô, đo DOM: subtle nền nhạt · solid nền đặc · bordered nền trắng viền màu · accent-left vạch trái. */
  readonly matrixVariants = ['subtle', 'solid', 'bordered', 'accent-left'];

  readonly matrixLayouts = ['default', 'complex', 'small', 'border-top'];

  readonly typeHints: Record<string, string> = {
    info: 'Thông tin trung tính, không đòi hành động',
    success: 'Việc đã xong, đã lưu, đã duyệt',
    warning: 'Cần chú ý nhưng chưa hỏng',
    danger: 'Lỗi, mất dữ liệu, thao tác nguy hiểm',
    neutral: 'Ghi chú nền, không mang sắc thái',
  };

  /**
   * `layout="small"` **cố ý không render `title`** — nhánh
   * `@else if (layout() !== 'small')` loại nó ra. Truyền title vào thì cảnh báo
   * hiện ra rỗng mà build vẫn xanh, nên ma trận này đưa chữ qua nội dung lồng.
   */
  readonly layoutHints: Record<string, string> = {
    default: 'Icon + tiêu đề + nội dung',
    complex: 'Thêm hàng nút hành động',
    small: 'Một dòng — KHÔNG render title, chữ phải đi qua nội dung lồng',
    'border-top': 'Vạch màu ở cạnh trên thay vì viền quanh',
  };

  /** Thuộc tính đem ra chỉnh — khớp API thật của ol-alert. */
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'type',
      type: 'select',
      options: ['info', 'success', 'warning', 'danger', 'neutral'],
      value: 'info',
      default: 'info',
    },
    {
      name: 'variant',
      type: 'select',
      options: ['subtle', 'solid', 'bordered', 'accent-left'],
      value: 'subtle',
      default: 'subtle',
    },
    { name: 'title', type: 'text', value: 'Tiêu đề thông báo', default: '' },
    {
      name: 'rounded',
      type: 'select',
      options: ['none', 'sm', 'md', 'lg', 'xl', 'full'],
      value: 'lg',
      default: 'lg',
    },
    { name: 'dismissible', type: 'boolean', value: false, default: false },
    {
      name: 'layout',
      type: 'select',
      options: ['default', 'complex', 'small', 'border-top'],
      value: 'default',
      default: 'default',
    },
    { name: 'badge', type: 'text', value: '', default: '' },
    { name: 'icon', type: 'boolean', value: true, default: true },
    { name: 'headingLevel', type: 'text', value: '', default: '' },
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

  // Playground controls
  readonly alertType = signal<'info' | 'success' | 'warning' | 'danger' | 'neutral'>('success');
  readonly alertVariant = signal<'subtle' | 'solid' | 'bordered' | 'accent-left'>('subtle');
  readonly alertTitle = signal<string>('Thành công!');
  readonly alertMessage = signal<string>('Đã lưu bài tập vào hệ thống thành công.');
  readonly showIcon = signal<boolean>(true);
  readonly dismissible = signal<boolean>(true);
  readonly dismissLogs = signal<string[]>([]);

  handleDismiss(name: string = 'Demo Alert'): void {
    const time = new Date().toLocaleTimeString();
    this.dismissLogs.update((logs) => [`[${time}] Đã đóng cảnh báo: ${name}`, ...logs.slice(0, 4)]);
  }

  // 1. Basic Alert
  readonly basicHtml = `<ol-alert type="success" title="Nộp bài thành công!">
  Kết quả bài thi Đánh giá năng lực của bạn đã được ghi nhận với điểm số 9.2/10.
</ol-alert>`;

  readonly basicTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlAlert } from '@edmicro/olkit/alert';

@Component({
  selector: 'app-basic-alert-demo',
  standalone: true,
  imports: [CommonModule, OlAlert],
  templateUrl: './basic-alert-demo.html',
})
export class BasicAlertDemoComponent {}`;

  // 2. Alert Types
  readonly typesHtml = `<!-- Info (Thông tin) -->
<ol-alert type="info" title="Thông tin kỳ thi">
  Hệ thống sẽ mở cổng thi thử THPT Quốc Gia từ ngày 15/09 đến hết ngày 20/09.
</ol-alert>

<!-- Success (Thành công) -->
<ol-alert type="success" title="Hoàn thành bài luyện">
  Chúc mừng bạn đã hoàn thành 20/20 câu hỏi phần Hàm số!
</ol-alert>

<!-- Warning (Cảnh báo) -->
<ol-alert type="warning" title="Sắp hết thời gian làm bài">
  Bạn còn 5 phút để hoàn thành và nộp bài kiểm tra 45 phút.
</ol-alert>

<!-- Danger (Lỗi / Nguy hiểm) -->
<ol-alert type="danger" title="Mất kết nối máy chủ">
  Đường truyền mạng bị gián đoạn. Câu trả lời đang được lưu tạm trên thiết bị.
</ol-alert>

<!-- Neutral (Trung tính) -->
<ol-alert type="neutral" title="Lưu ý làm bài">
  Thí sinh được phép sử dụng máy tính bỏ túi nằm trong danh mục Bộ GD&ĐT quy định.
</ol-alert>`;

  readonly typesTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlAlert } from '@edmicro/olkit/alert';

@Component({
  selector: 'app-alert-types-demo',
  standalone: true,
  imports: [CommonModule, OlAlert],
  templateUrl: './alert-types-demo.html',
})
export class AlertTypesDemoComponent {}`;

  // 2b. Layout — khớp property Type của Figma
  readonly layoutHtml = `<!-- Default: icon, tiêu đề và nội dung xếp ngang -->
<ol-alert type="info" title="Thông tin kỳ thi">
  Cổng thi thử mở từ 15/09 đến hết 20/09.
</ol-alert>

<!-- Small: dải hẹp một dòng, có nhãn tròn ở đầu -->
<ol-alert type="warning" layout="small" badge="Mới">
  Còn 5 phút để nộp bài.
</ol-alert>

<!-- Border top: viền dày ở cạnh trên -->
<ol-alert type="danger" layout="border-top" title="Mất kết nối">
  Câu trả lời đang được lưu tạm trên thiết bị.
</ol-alert>

<!-- Complex: tiêu đề, nội dung và hàng nút hành động -->
<ol-alert type="success" layout="complex" title="Đã nộp bài" dismissible>
  Bài làm của bạn đã được ghi nhận lúc 14:32.
  <div alertActions>
    <ol-button size="xs" color="success">Xem kết quả</ol-button>
  </div>
</ol-alert>`;

  readonly layoutTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlAlert } from '@edmicro/olkit/alert'
import { OlButton } from '@edmicro/olkit/button';

@Component({
  selector: 'app-alert-layout-demo',
  standalone: true,
  imports: [CommonModule, OlAlert, OlButton],
  templateUrl: './alert-layout-demo.html',
})
export class AlertLayoutDemoComponent {}`;

  // 3. Alert Variants
  readonly variantsHtml = `<!-- Subtle (Mặc định - Nền pastel dịu nhẹ) -->
<ol-alert type="info" variant="subtle" title="Subtle Variant">
  Nền nhạt dịu mắt, tương phản cao, phù hợp cho hầu hết thông báo trên trang học tập.
</ol-alert>

<!-- Solid (Nền đậm nổi bật) -->
<ol-alert type="success" variant="solid" title="Solid Variant">
  Nền màu đậm nổi bật tối đa, thu hút sự chú ý ngay lập tức của học sinh.
</ol-alert>

<!-- Bordered (Viền sắc nét) -->
<ol-alert type="warning" variant="bordered" title="Bordered Variant">
  Nền trong suốt kèm viền màu sắc nét, thích hợp đặt bên trong các khối nội dung bài giảng.
</ol-alert>

<!-- Accent Left (Thanh viền trái nhấn mạnh) -->
<ol-alert type="danger" variant="accent-left" title="Accent Left Variant">
  Viền trái dày 4px tạo điểm nhấn mạnh mẽ cho các thông báo quan trọng khẩn cấp.
</ol-alert>`;

  readonly variantsTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlAlert } from '@edmicro/olkit/alert';

@Component({
  selector: 'app-alert-variants-demo',
  standalone: true,
  imports: [CommonModule, OlAlert],
  templateUrl: './alert-variants-demo.html',
})
export class AlertVariantsDemoComponent {}`;

  // 4. Dismissible Alert
  readonly dismissibleHtml = `<ol-alert
  type="warning"
  title="Cảnh báo phiên đăng nhập"
  [dismissible]="true"
  (onDismiss)="onDismissAlert()">
  Tài khoản đang đăng nhập trên một thiết bị khác. Nhấn nút [X] để bỏ qua.
</ol-alert>`;

  readonly dismissibleTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlAlert } from '@edmicro/olkit/alert';

@Component({
  selector: 'app-dismissible-alert-demo',
  standalone: true,
  imports: [CommonModule, OlAlert],
  templateUrl: './dismissible-alert-demo.html',
})
export class DismissibleAlertDemoComponent {
  onDismissAlert(): void {
    console.log('Người dùng đã đóng cảnh báo');
  }
}`;

  // 5. Actions Alert
  readonly actionsHtml = `<ol-alert type="danger" variant="accent-left" title="Tài khoản sắp hết hạn gói VIP Pro">
  <p class="text-sm">
    Gói luyện thi VIP của bạn sẽ hết hạn sau 2 ngày nữa. Hãy gia hạn ngay để không bị gián đoạn lộ trình ôn luyện.
  </p>
  <div alertActions class="flex items-center gap-2 mt-3">
    <ol-button size="sm" color="danger">Gia hạn ngay</ol-button>
    <ol-button size="sm" color="secondary" [outline]="true">Xem chi tiết gói</ol-button>
  </div>
</ol-alert>`;

  readonly actionsTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlAlert } from '@edmicro/olkit/alert'
import { OlButton } from '@edmicro/olkit/button';

@Component({
  selector: 'app-actions-alert-demo',
  standalone: true,
  imports: [CommonModule, OlAlert, OlButton],
  templateUrl: './actions-alert-demo.html',
})
export class ActionsAlertDemoComponent {}`;

  // 6. Custom Icon
  readonly customIconHtml = `<!-- Icon tự động theo type (mặc định) -->
<ol-alert type="success" [icon]="true" title="Tự động hiển thị Icon">
  Hệ thống tự nhận diện và hiển thị biểu tượng tương ứng với trạng thái thành công.
</ol-alert>

<!-- Icon tùy chỉnh theo tên SVG -->
<ol-alert type="info" icon="star" title="Icon tùy chỉnh">
  Sử dụng biểu tượng ngôi sao thông qua thuộc tính icon="star".
</ol-alert>

<!-- Ẩn biểu tượng hoàn toàn -->
<ol-alert type="neutral" [icon]="false" title="Không hiển thị Icon">
  Tắt hiển thị icon bằng cách truyền [icon]="false".
</ol-alert>`;

  readonly customIconTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlAlert } from '@edmicro/olkit/alert';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-custom-icon-alert-demo',
  standalone: true,
  imports: [CommonModule, OlAlert],
  templateUrl: './custom-icon-alert-demo.html',
})
export class CustomIconAlertDemoComponent {}`;

  // API Properties
  readonly alertApiProperties: DocApiProperty[] = [
    {
      name: 'type',
      type: "'info' | 'success' | 'warning' | 'danger' | 'neutral'",
      default: "'info'",
      description:
        'Phân loại mức độ cảnh báo (Thông tin, Thành công, Cảnh báo, Nguy hiểm, Trung tính).',
    },
    {
      name: 'variant',
      type: "'subtle' | 'solid' | 'bordered' | 'accent-left'",
      default: "'subtle'",
      description: 'Phong cách trực quan hiển thị màu nền, viền và đường kẻ nhấn.',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description: 'Tiêu đề in đậm đầu thông báo.',
    },
    {
      name: 'icon',
      type: 'string | boolean',
      default: 'true',
      description: 'Tên icon tùy chỉnh hoặc bật/tắt (true = auto icon theo type, false = ẩn icon).',
    },
    {
      name: 'dismissible',
      type: 'boolean',
      default: 'false',
      description: 'Hiển thị nút đóng [X] ở góc phải cho phép người dùng tắt thông báo.',
    },
    {
      name: 'rounded',
      type: "'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full'",
      default: "'lg'",
      description: 'Mức độ bo cong góc viền của khung cảnh báo.',
    },
    {
      name: 'layout',
      type: "'default' | 'complex' | 'small' | 'border-top'",
      default: "'default'",
      description: 'Bố cục khối cảnh báo theo trục Type của Figma.',
    },
    {
      name: 'headingLevel',
      type: '1 | 2 | 3 | 4 | 5 | 6',
      default: '4',
      description: 'Bậc thẻ tiêu đề HTML của tiêu đề cảnh báo, đặt theo thứ bậc h1–h6 của trang.',
    },
    {
      name: 'badge',
      type: 'string',
      default: "''",
      description: 'Chữ trên huy hiệu nhỏ hiển thị cạnh tiêu đề.',
    },
  ];

  // API Events
  readonly alertApiEvents: DocApiEvent[] = [
    {
      name: 'onDismiss',
      type: 'output<void>()',
      description: 'Sự kiện kích hoạt khi người dùng nhấn nút đóng [X] kèm hiệu ứng fade-out.',
    },
  ];
}
