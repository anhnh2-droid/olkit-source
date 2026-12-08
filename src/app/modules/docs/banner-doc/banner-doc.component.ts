import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlBanner } from '@edmicro/olkit/banner';
import { OlButton } from '@edmicro/olkit/button';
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
  DocApiEvent,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-banner-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    OlBanner,
    OlButton,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    DocWhenToUseComponent,
    OlIcon,
  ],
  templateUrl: './banner-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class BannerDocComponent {
  /**
   * KHÔNG đưa `position` vào playground: `top-fixed` và `bottom-floating` dùng
   * `position: fixed` nên banner sẽ nhảy ra khỏi khung xem trước và dán vào mép
   * màn hình. Bày riêng ở ma trận với chú thích.
   */
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'variant',
      type: 'select',
      options: ['brand', 'gradient', 'warning', 'dark', 'subtle'],
      value: 'brand',
      default: 'brand',
    },
    { name: 'icon', type: 'icon', value: 'lucide:megaphone', default: '' },
    { name: 'showBadge', type: 'boolean', value: true, default: false },
    { name: 'badgeText', type: 'text', value: 'Mới', default: 'Mới' },
    { name: 'dismissible', type: 'boolean', value: true, default: true },
    {
      name: 'position',
      type: 'select',
      options: ['top-fixed', 'top-sticky', 'inline', 'bottom-floating'],
      value: 'top-sticky',
      default: 'top-sticky',
    },
    { name: 'storageKey', type: 'text', value: '', default: '' },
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

  readonly matrixVariants = ['brand', 'gradient', 'warning', 'dark', 'subtle'];

  readonly bannerVariantHints: Record<string, string> = {
    brand: 'Nền thương hiệu đặc — thông báo chính',
    gradient: 'Nền chuyển sắc — chiến dịch, sự kiện',
    warning: 'Nền vàng — cần chú ý',
    dark: 'Nền tối — tương phản mạnh',
    subtle: 'Nền nhạt — ghi chú nền, ít gây chú ý',
  };

  // Playground controls
  variant = signal<'brand' | 'gradient' | 'warning' | 'dark' | 'subtle'>('brand');
  position = signal<'top-fixed' | 'top-sticky' | 'inline' | 'bottom-floating'>('top-sticky');
  showBadge = signal(true);
  badgeText = signal('Mới');
  showIcon = signal(true);
  // `bullhorn` KHÔNG có trong registry — ô xem trước trống suốt mà không ai
  // thấy; đo DOM /banner ra 73/74. Tên đúng nghĩa là `lucide:megaphone`.
  iconName = signal('lucide:megaphone');
  dismissible = signal(true);
  bannerText = signal('Ôn Luyện ra mắt kho học liệu số mới cho giáo viên!');

  // Persistence demo
  showPersistentBanner = signal(true);

  resetPersistence(): void {
    localStorage.removeItem('ol-banner-dismissed-demo');
    this.showPersistentBanner.set(true);
  }

  // Code examples
  readonly basicExample = `<ol-banner>
  Ôn Luyện ra mắt kho học liệu số mới
</ol-banner>`;

  readonly variantsExample = `<!-- Brand (default) -->
<ol-banner variant="brand">
  Thông báo với màu brand
</ol-banner>

<!-- Gradient -->
<ol-banner variant="gradient">
  Gradient từ brand sang purple
</ol-banner>

<!-- Warning -->
<ol-banner variant="warning">
  Cảnh báo quan trọng
</ol-banner>

<!-- Dark -->
<ol-banner variant="dark">
  Banner tối cho contrast
</ol-banner>

<!-- Subtle -->
<ol-banner variant="subtle">
  Banner nhẹ nhàng
</ol-banner>`;

  readonly positionsExample = `<!-- Top Fixed -->
<ol-banner position="top-fixed">
  Luôn ở top, che content
</ol-banner>

<!-- Top Sticky (default) -->
<ol-banner position="top-sticky">
  Sticky khi scroll
</ol-banner>

<!-- Inline -->
<ol-banner position="inline">
  Trong flow content
</ol-banner>

<!-- Bottom Floating -->
<ol-banner position="bottom-floating">
  Nổi ở cuối màn hình
</ol-banner>`;

  readonly withBadgeExample = `<ol-banner
  variant="gradient"
  [showBadge]="true"
  badgeText="Hot"
  icon="notification-unread">
  Flash Sale 50% - Chỉ còn 2 giờ!
</ol-banner>`;

  readonly withCTAExample = `<ol-banner variant="warning" position="bottom-floating">
  <span>Tài khoản sẽ hết hạn sau 3 ngày</span>
  <button bannerCta class="px-4 py-1.5 bg-yellow-600 text-yellow-950 rounded-lg text-sm font-semibold hover:bg-yellow-700 transition-colors">
    Gia hạn ngay
  </button>
</ol-banner>`;

  readonly persistenceExample = `<ol-banner
  variant="subtle"
  storageKey="maintenance-2024-09"
  [dismissible]="true"
  (onDismiss)="handleDismiss()">
  Hệ thống bảo trì 20:00 tối nay
</ol-banner>

// Banner sẽ không hiện lại sau khi dismiss
// Clear để test:
localStorage.removeItem('ol-banner-dismissed-maintenance-2024-09');`;

  readonly nonDismissibleExample = `<ol-banner
  variant="dark"
  position="top-fixed"
  [dismissible]="false">
  🎉 Chúc mừng năm học mới 2024-2025!
</ol-banner>`;

  readonly basicTs = `import { Component } from '@angular/core';
import { OlBanner } from '@edmicro/olkit/banner';

@Component({
  selector: 'app-banner-demo',
  standalone: true,
  imports: [OlBanner],
  template: \`
    <ol-banner>
      Ôn Luyện ra mắt kho học liệu số mới
    </ol-banner>
  \`,
})
export class BannerDemoComponent {}`;

  readonly variantsTs = `import { Component } from '@angular/core';
import { OlBanner } from '@edmicro/olkit/banner';

@Component({
  selector: 'app-banner-variants-demo',
  standalone: true,
  imports: [OlBanner],
  template: \`
    <div class="space-y-3">
      <ol-banner variant="brand">Thông báo với màu brand</ol-banner>
      <ol-banner variant="gradient">Gradient từ brand sang purple</ol-banner>
      <ol-banner variant="warning">Cảnh báo quan trọng</ol-banner>
      <ol-banner variant="dark">Banner tối cho contrast</ol-banner>
      <ol-banner variant="subtle">Banner nhẹ nhàng</ol-banner>
    </div>
  \`,
})
export class BannerVariantsDemoComponent {}`;

  readonly positionsTs = `import { Component } from '@angular/core';
import { OlBanner } from '@edmicro/olkit/banner';

@Component({
  selector: 'app-banner-positions-demo',
  standalone: true,
  imports: [OlBanner],
  template: \`
    <ol-banner position="top-sticky" variant="brand">Sticky khi scroll</ol-banner>
    <ol-banner position="inline" variant="subtle">Trong flow content</ol-banner>
  \`,
})
export class BannerPositionsDemoComponent {}`;

  readonly withBadgeTs = `import { Component } from '@angular/core';
import { OlBanner } from '@edmicro/olkit/banner';

@Component({
  selector: 'app-banner-badge-demo',
  standalone: true,
  imports: [OlBanner],
  template: \`
    <ol-banner
      variant="gradient"
      [showBadge]="true"
      badgeText="Hot"
      icon="notification-unread">
      Flash Sale 50% - Chỉ còn 2 giờ!
    </ol-banner>
  \`,
})
export class BannerBadgeDemoComponent {}`;

  readonly withCtaTs = `import { Component } from '@angular/core';
import { OlBanner } from '@edmicro/olkit/banner';

@Component({
  selector: 'app-banner-cta-demo',
  standalone: true,
  imports: [OlBanner],
  template: \`
    <ol-banner variant="warning" position="inline">
      <span>Tài khoản sẽ hết hạn sau 3 ngày</span>
      <button bannerCta class="px-4 py-1.5 bg-yellow-600 text-yellow-950 rounded-lg text-sm font-semibold hover:bg-yellow-700 transition-colors">
        Gia hạn ngay
      </button>
    </ol-banner>
  \`,
})
export class BannerCtaDemoComponent {}`;

  readonly persistenceTs = `import { Component, signal } from '@angular/core';
import { OlBanner } from '@edmicro/olkit/banner'
import { OlButton } from '@edmicro/olkit/button';

@Component({
  selector: 'app-banner-persistence-demo',
  standalone: true,
  imports: [OlBanner, OlButton],
  template: \`
    @if (showBanner()) {
      <ol-banner
        variant="subtle"
        storageKey="maintenance-notice"
        [dismissible]="true"
        (onDismiss)="showBanner.set(false)">
        Banner này tự nhớ trạng thái đã đóng qua localStorage
      </ol-banner>
    }
  \`,
})
export class BannerPersistenceDemoComponent {
  readonly showBanner = signal(true);
}`;

  readonly nonDismissibleTs = `import { Component } from '@angular/core';
import { OlBanner } from '@edmicro/olkit/banner';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-banner-nondismissible-demo',
  standalone: true,
  imports: [OlBanner],
  template: \`
    <ol-banner variant="dark" position="inline" [dismissible]="false">
      🎉 Chúc mừng năm học mới 2024-2025!
    </ol-banner>
  \`,
})
export class BannerNonDismissibleDemoComponent {}`;

  // API Reference
  readonly bannerProperties: DocApiProperty[] = [
    {
      name: 'variant',
      type: "'brand' | 'gradient' | 'warning' | 'dark' | 'subtle'",
      default: "'brand'",
      description: 'Biến thể màu sắc của banner.',
    },
    {
      name: 'position',
      type: "'top-fixed' | 'top-sticky' | 'inline' | 'bottom-floating'",
      default: "'top-sticky'",
      description: 'Vị trí hiển thị của banner.',
    },
    {
      name: 'storageKey',
      type: 'string',
      default: "''",
      description: 'Key lưu localStorage để nhớ trạng thái dismiss.',
    },
    {
      name: 'dismissible',
      type: 'boolean',
      default: 'true',
      description: 'Hiển thị nút đóng banner.',
    },
    { name: 'showBadge', type: 'boolean', default: 'false', description: 'Hiển thị badge nhãn.' },
    {
      name: 'badgeText',
      type: 'string',
      default: "'Mới'",
      description: 'Nội dung text của badge.',
    },
    {
      name: 'icon',
      type: 'string',
      default: "''",
      description: 'Tên icon hiển thị (từ icon library).',
    },
  ];

  readonly bannerEvents: DocApiEvent[] = [
    {
      name: 'onDismiss',
      type: 'void',
      description: 'Sự kiện kích hoạt sau khi banner bị đóng (sau animation 300ms).',
    },
  ];
}
