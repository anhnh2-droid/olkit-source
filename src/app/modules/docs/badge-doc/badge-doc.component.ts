import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlBadge, type BadgeColor } from '@edmicro/olkit/badge';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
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
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';

@Component({
  selector: 'app-badge-doc',
  standalone: true,
  imports: [
    DocPlaygroundComponent,
    CommonModule,
    OlBadge,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocVariantMatrixComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './badge-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class BadgeDocComponent {
  /**
   * `BadgeTheme` khai **11** giá trị nhưng chỉ **6** ra màu khác nhau —
   * `normalizedTheme()` gộp `red→danger`, `green→success`, `yellow→warning`,
   * `default→brand`, `dark→gray`. Đo DOM 39 badge trên trang: đúng 6 cặp
   * nền/chữ phân biệt. Ma trận bày 6 cột thật, năm alias ghi ở bảng API.
   */
  readonly matrixThemes = ['brand', 'gray', 'white', 'danger', 'warning', 'success', 'ghost'];
  /**
   * `BadgeSize` khai ba giá trị nhưng đo DOM chỉ ra **hai** kích thước: `xs` và
   * `sm` cùng sinh `h-5` + chữ 12px + class y hệt nhau; chỉ `lg` khác (`h-7`,
   * chữ 14px). Ma trận vẫn bày đủ ba cột để người đọc thấy sự trùng lặp đó,
   * thay vì giấu đi.
   */
  readonly matrixSizes = ['xs', 'sm', 'lg'];
  readonly matrixTypes = ['default', 'dot', 'avatar', 'loader', 'secondary'];

  readonly matrixShapes = ['square', 'pill'];

  /** Gợi ý cho từng hàng của ma trận theme × size. */
  readonly themeHints: Record<string, string> = {
    brand: 'Nhãn chính, cùng màu thương hiệu',
    gray: 'Trung tính — mặc định khi không truyền theme',
    white: 'Nền trắng, dùng trên vùng đã tô màu',
    danger: 'Lỗi, quá hạn, bị từ chối',
    warning: 'Cảnh báo, sắp đến hạn',
    success: 'Hoàn thành, đã duyệt',
  };

  readonly typeHints: Record<string, string> = {
    default: 'Chỉ chữ',
    dot: 'Chấm tròn dẫn đầu',
    icon: 'Icon dẫn đầu',
    avatar: 'Ảnh đại diện dẫn đầu',
    loader: 'Vòng quay — đang xử lý',
    secondary: 'Hai mức chữ trong một nhãn',
  };

  /** Thuộc tính đem ra chỉnh — khớp API thật của ol-badge. */
  /**
   * KHÔNG đưa `color` vào playground: nó là **bí danh** của `theme`, và
   * `normalizedTheme()` chỉ đọc `color` khi `theme === 'gray'`. Đặt cả hai thì
   * `theme` luôn thắng — đo DOM: đổi đủ 6 giá trị `color` mà DOM chỉ ra **một**
   * dạng, tức control chết gây hiểu nhầm.
   */
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'color',
      type: 'select',
      options: [
        'brand',
        'gray',
        'white',
        'danger',
        'warning',
        'success',
        'ghost',
        'dark',
        'red',
        'yellow',
        'green',
      ],
      value: 'gray',
      default: 'gray',
    },
    { name: 'size', type: 'select', options: ['xs', 'sm', 'lg'], value: 'sm', default: 'sm' },
    {
      name: 'shape',
      type: 'select',
      options: ['square', 'pill'],
      value: 'square',
      default: 'square',
    },
    { name: 'leftIcon', type: 'icon', value: '', default: '', hint: 'Icon trước chữ' },
    { name: 'rightIcon', type: 'icon', value: '', default: '', hint: 'Icon sau chữ' },
    { name: 'dot', type: 'boolean', value: false, default: false, hint: 'Chấm trạng thái' },
    {
      name: 'type',
      type: 'select',
      options: ['default', 'dot', 'avatar', 'loader', 'secondary'],
      value: 'default',
      default: 'default',
    },
    { name: 'rounded', type: 'boolean', value: false, default: false },
    { name: 'bordered', type: 'boolean', value: true, default: true, hint: 'Bỏ viền, giữ màu' },
    { name: 'avatarText', type: 'text', value: '', default: '' },
    { name: 'secondaryText', type: 'text', value: '', default: '' },
    { name: 'loading', type: 'boolean', value: false, default: false },
    { name: 'removable', type: 'boolean', value: false, default: false },
    { name: 'href', type: 'text', value: '', default: '' },
    { name: 'avatar', type: 'icon', value: '', default: '' },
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

  readonly visibleBadges = signal<Record<string, boolean>>({
    badge1: true,
    badge2: true,
    badge3: true,
    badge4: true,
  });

  // TS Code Snippets
  readonly badgeTs = `import { Component } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';

@Component({
  selector: 'app-badge-demo',
  standalone: true,
  imports: [OlBadge],
  templateUrl: './badge-demo.component.html',
})
export class BadgeDemoComponent {}`;

  readonly removableTs = `import { Component, signal } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-removable-badge-demo',
  standalone: true,
  imports: [OlBadge],
  templateUrl: './removable-badge-demo.component.html',
})
export class RemovableBadgeDemoComponent {
  readonly visible = signal<boolean>(true);

  handleDismiss(): void {
    this.visible.set(false);
  }
}`;

  // Additional TypeScript Snippets
  readonly themesTs = `import { Component } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';

@Component({
  selector: 'app-badge-themes-demo',
  standalone: true,
  imports: [OlBadge],
  templateUrl: './badge-themes-demo.component.html',
})
export class BadgeThemesDemoComponent {}`;

  readonly sizesTs = `import { Component } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';

@Component({
  selector: 'app-badge-sizes-demo',
  standalone: true,
  imports: [OlBadge],
  templateUrl: './badge-sizes-demo.component.html',
})
export class BadgeSizesDemoComponent {}`;

  readonly shapesTs = `import { Component } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';

@Component({
  selector: 'app-badge-shapes-demo',
  standalone: true,
  imports: [OlBadge],
  templateUrl: './badge-shapes-demo.component.html',
})
export class BadgeShapesDemoComponent {}`;

  readonly withDotTs = `import { Component } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';

@Component({
  selector: 'app-badge-dot-demo',
  standalone: true,
  imports: [OlBadge],
  templateUrl: './badge-dot-demo.component.html',
})
export class BadgeDotDemoComponent {
  status = 'Đã nộp bài';
}`;

  readonly withIconTs = `import { Component } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';

@Component({
  selector: 'app-badge-icon-demo',
  standalone: true,
  imports: [OlBadge, OlIcon],
  templateUrl: './badge-icon-demo.component.html',
})
export class BadgeIconDemoComponent {
  timeLeft = '15 phút';
}`;

  readonly withAvatarTs = `import { Component } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';

@Component({
  selector: 'app-badge-avatar-demo',
  standalone: true,
  imports: [OlBadge],
  templateUrl: './badge-avatar-demo.component.html',
})
export class BadgeAvatarDemoComponent {
  userName = 'Nguyễn Hoàng';
  userInitials = 'NH';
}`;

  readonly withLoaderTs = `import { Component } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';

@Component({
  selector: 'app-badge-loader-demo',
  standalone: true,
  imports: [OlBadge],
  templateUrl: './badge-loader-demo.component.html',
})
export class BadgeLoaderDemoComponent {
  syncStatus = 'Đang đồng bộ';
}`;

  readonly withSecondaryTs = `import { Component } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';

@Component({
  selector: 'app-badge-secondary-demo',
  standalone: true,
  imports: [OlBadge],
  templateUrl: './badge-secondary-demo.component.html',
})
export class BadgeSecondaryDemoComponent {
  subject = 'Môn Toán';
  grade = 'Khối 12';
}`;

  dismissBadge(id: string): void {
    this.visibleBadges.update((state) => ({ ...state, [id]: false }));
  }

  resetBadges(): void {
    this.visibleBadges.set({
      badge1: true,
      badge2: true,
      badge3: true,
      badge4: true,
    });
  }

  readonly themesCode = `<ol-badge color="brand">Brand</ol-badge>
<ol-badge color="gray">Gray</ol-badge>
<ol-badge color="white">White</ol-badge>
<ol-badge color="success">Success</ol-badge>
<ol-badge color="warning">Warning</ol-badge>
<ol-badge color="danger">Danger</ol-badge>
<ol-badge color="ghost">Ghost</ol-badge>`;

  readonly sizesCode = `<ol-badge color="brand" size="xs">Cỡ xs</ol-badge>
<ol-badge color="brand" size="sm">Cỡ sm (20px)</ol-badge>
<ol-badge color="brand" size="lg">Cỡ lg (28px)</ol-badge>
<ol-badge color="success" size="xs">Hoàn thành</ol-badge>
<ol-badge color="success" size="sm">Hoàn thành</ol-badge>
<ol-badge color="success" size="lg">Hoàn thành</ol-badge>`;

  readonly shapesCode = `<ol-badge color="brand" shape="square">Square (6px)</ol-badge>
<ol-badge color="brand" shape="pill">Pill (Rounded-full)</ol-badge>
<ol-badge color="danger" shape="square">Square</ol-badge>
<ol-badge color="danger" shape="pill">Pill</ol-badge>`;

  readonly withDotCode = `<ol-badge color="success" [dot]="true">Đã nộp bài</ol-badge>
<ol-badge color="warning" [dot]="true">Đang chấm</ol-badge>
<ol-badge color="danger" [dot]="true">Quá hạn</ol-badge>
<ol-badge color="brand" [dot]="true">Mới giao</ol-badge>
<ol-badge color="gray" [dot]="true">Chưa bắt đầu</ol-badge>`;

  readonly withIconCode = `<ol-badge color="brand" leftIcon="clock">15 phút</ol-badge>
<ol-badge color="success" leftIcon="check">Chính xác 100%</ol-badge>
<ol-badge color="warning" leftIcon="danger-circle">Cần xem lại</ol-badge>
<ol-badge color="gray" rightIcon="alt-arrow-right">Xem chi tiết</ol-badge>`;

  readonly withAvatarCode = `<ol-badge color="brand" size="sm" avatarText="NH">Nguyễn Hoàng</ol-badge>
<ol-badge color="success" size="sm" avatar="https://flowbite.com/docs/images/people/profile-picture-5.jpg">Bonnie Green</ol-badge>
<ol-badge color="gray" size="sm" avatarText="GV">Giáo viên chấm</ol-badge>
<ol-badge color="brand" size="lg" avatarText="NH">Cỡ Lg: Nguyễn Hoàng</ol-badge>
<ol-badge color="success" size="lg" avatar="https://flowbite.com/docs/images/people/profile-picture-5.jpg">Cỡ Lg: Bonnie Green</ol-badge>`;

  readonly withLoaderCode = `<ol-badge color="brand" [loading]="true">Đang đồng bộ</ol-badge>
<ol-badge color="warning" [loading]="true">Đang nộp bài...</ol-badge>
<ol-badge color="success" [loading]="true">Đang lưu đề</ol-badge>`;

  readonly withSecondaryCode = `<ol-badge color="brand" secondaryText="Khối 12">Môn Toán</ol-badge>
<ol-badge color="warning" secondaryText="2 ngày">Hết hạn</ol-badge>
<ol-badge color="success" secondaryText="40/40">Đạt điểm tối đa</ol-badge>`;

  readonly removableCode = `<ol-badge color="brand" [removable]="true" (dismiss)="dismissBadge('badge1')">Toán học</ol-badge>
<ol-badge color="success" [removable]="true" (dismiss)="dismissBadge('badge2')">Đã duyệt</ol-badge>
<ol-badge color="danger" [removable]="true" (dismiss)="dismissBadge('badge3')">Bộ lọc: Lớp 10A1</ol-badge>
<ol-badge color="warning" [removable]="true" (dismiss)="dismissBadge('badge4')">Sắp thi</ol-badge>`;

  readonly badgeApiProperties: DocApiProperty[] = [
    {
      name: 'color',
      type: "'brand' | 'gray' | 'white' | 'danger' | 'warning' | 'success' | 'ghost'",
      default: "'gray'",
      description:
        'Màu nền, chữ và viền theo bảng màu ngữ cảnh Figma. Sáu màu đầu lấy từ Figma ' +
        '#1146:22250; ghost là màu thứ bảy chưa có trong Figma, bê khuôn từ ol-button ' +
        '(nền trong suốt, chữ text-heading). Kiểu còn nhận năm bí danh nữa — red→danger, ' +
        'green→success, yellow→warning, default→brand, dark→gray — nên 12 giá trị khai ' +
        'báo chỉ ra 7 màu phân biệt (đo DOM).',
    },
    {
      name: 'bordered',
      type: 'boolean',
      default: 'true',
      description:
        'Có vẽ viền không. Tắt thì GIỮ nguyên nền và màu chữ của color — dùng được với ' +
        'cả 12 giá trị màu. Khác color="ghost": ghost bỏ cả nền lẫn viền và ép chữ về ' +
        'text-heading, tức nó là một màu, còn bordered là thuộc tính độc lập. Độ dày ' +
        'viền vẫn giữ (đổi thành trong suốt) vì badge tính chiều cao theo hộp viền — bỏ ' +
        'hẳn là badge thấp hơn badge thường đúng 2px khi đặt cạnh nhau.',
    },
    {
      name: 'size',
      type: "'sm' | 'lg' | 'xs'",
      default: "'sm'",
      description:
        'Ba giá trị nhưng chỉ HAI kích thước thật: xs và sm cùng ra h-5 (cao 20px, ' +
        'chữ 12px), lg ra h-7 (cao 28px, chữ 14px). Số đo lấy từ DOM.',
    },
    {
      name: 'shape',
      type: "'square' | 'pill'",
      default: "'square'",
      description: 'Hình dạng bo góc: square (bo góc 6px) hoặc pill (bo tròn hoàn toàn).',
    },
    {
      name: 'dot',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị chấm tròn trạng thái bên trái nội dung.',
    },
    {
      name: 'leftIcon / rightIcon',
      type: 'input<string | null>',
      default: 'null',
      description: 'Tên icon hiển thị ở đầu hoặc cuối nhãn.',
    },
    {
      name: 'avatar / avatarText',
      type: 'input<string | null>',
      default: 'null',
      description: 'Ảnh đại diện hoặc chữ viết tắt hiển thị trong nhãn.',
    },
    {
      name: 'secondaryText',
      type: 'input<string | null>',
      default: 'null',
      description: 'Văn bản phụ nằm trong khung viền tách biệt bên trong nhãn.',
    },
    {
      name: 'loading',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị spinner xoay tròn biểu thị trạng thái đang xử lý.',
    },
    {
      name: 'removable',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị nút x đóng nhãn.',
    },
    {
      name: 'href',
      type: 'input<string | null>',
      default: 'null',
      description: 'Liên kết chuyển trang khi nhãn hoạt động như một link.',
    },
    {
      name: 'type',
      type: "'default' | 'dot' | 'avatar' | 'loader' | 'secondary'",
      default: "'default'",
      description:
        'Kiểu nhãn theo trục Type của Figma: chấm tròn, kèm ảnh đại diện, kèm vòng quay tải hoặc kèm chữ phụ.',
    },
    {
      name: 'theme',
      type: 'BadgeColor',
      default: "''",
      description:
        'Bí danh cũ của color, giữ để tương thích ngược. Nên dùng color — đó là tên ' +
        'ol-button và 9 component khác dùng cho cùng trục này. Truyền cả hai thì cái ' +
        'nào được truyền tường minh sẽ thắng, không cái nào bị nuốt im lặng.',
    },
    {
      name: 'rounded',
      type: 'boolean',
      default: 'false',
      description: "Bí danh của shape === 'pill', giữ để tương thích ngược. Nên dùng shape.",
    },
  ];

  readonly badgeEvents: DocApiEvent[] = [
    {
      name: 'dismiss',
      type: 'output<MouseEvent>',
      description: 'Phát ra khi người dùng bấm vào nút x xóa nhãn.',
    },
  ];
}
