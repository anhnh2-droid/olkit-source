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
import { OlDeviceMockup } from '@edmicro/olkit/device-mockup';
import { OlSkeleton } from '@edmicro/olkit/skeleton';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import { solar_monitor_linear } from '@edmicro/olkit-icons/solar';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

@Component({
  selector: 'app-device-mockup-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlDeviceMockup,
    OlIcon,
    OlButton,
    OlBadge,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
    OlSkeleton,
  ],
  templateUrl: './device-mockup-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info, solar_monitor_linear })],
})
export class DeviceMockupDocComponent {
  // API Properties Table
  readonly deviceApiProperties: DocApiProperty[] = [
    {
      name: 'device',
      type: "'browser' | 'iphone' | 'tablet'",
      default: "'browser'",
      description:
        'Loại khung thiết bị mô phỏng. Hỗ trợ: Trình duyệt Desktop (browser), iPhone (iphone), Máy tính bảng iPad (tablet).',
    },
    {
      name: 'url',
      type: 'input<string>',
      default: "'https://app.onluyen.vn'",
      description:
        'Đường dẫn URL hiển thị trên thanh địa chỉ của trình duyệt (chỉ áp dụng cho device="browser").',
    },
  ];

  // Code examples
  readonly browserHtmlCode = `<div class="max-w-2xl">
  <ol-device-mockup device="browser" url="https://app.onluyen.vn/exam/math-12">
    <div class="p-8 bg-neutral-secondary min-h-64 flex flex-col items-center justify-center text-center">
      <ol-icon name="square-academic-cap" size="xl" class="text-fg-brand mb-3"></ol-icon>
      <h4 class="font-bold text-base text-heading">Giao Diện Phòng Thi Trực Tuyến</h4>
      <p class="text-xs text-body-subtle mt-1 max-w-sm">
        Tự động chống gian lận, đảo câu hỏi thông minh và đồng bộ bài làm thời gian thực.
      </p>
      <div class="mt-4 flex items-center gap-2">
        <ol-button color="brand" size="xs">Bắt đầu thi</ol-button>
        <ol-button color="secondary" size="xs">Xem hướng dẫn</ol-button>
      </div>
    </div>
  </ol-device-mockup>
</div>`;

  readonly browserTsCode = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlDeviceMockup } from '@edmicro/olkit/device-mockup';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-browser-mockup-demo',
  standalone: true,
  imports: [OlDeviceMockup, OlIcon, OlButton],
  templateUrl: './browser-mockup-demo.component.html'
})
export class BrowserMockupDemoComponent {}`;

  readonly iphoneHtmlCode = `<div class="flex justify-center">
  <ol-device-mockup device="iphone">
    <div class="space-y-3 p-4 text-center">
      <div class="w-10 h-10 rounded-md bg-brand text-white flex items-center justify-center font-bold mx-auto">
        ÔL
      </div>
      <h5 class="text-xs font-bold text-heading">Ôn Luyện Mobile App</h5>
      <p class="text-2xs text-body-subtle">Luyện đề mọi lúc mọi nơi trên điện thoại</p>
      <div class="grid grid-cols-2 gap-2 mt-2">
        <div class="p-2 rounded-lg bg-brand-softer">
          <div class="text-sm font-bold text-fg-brand">1,247</div>
          <div class="text-2xs text-body-subtle">Câu đã làm</div>
        </div>
        <div class="p-2 rounded-lg bg-success-soft/50">
          <div class="text-sm font-bold text-fg-success">8.6</div>
          <div class="text-2xs text-body-subtle">Điểm TB</div>
        </div>
      </div>
    </div>
  </ol-device-mockup>
</div>`;

  readonly iphoneTsCode = `import { Component } from '@angular/core';
import { OlDeviceMockup } from '@edmicro/olkit/device-mockup';

@Component({
  selector: 'app-iphone-mockup-demo',
  standalone: true,
  imports: [OlDeviceMockup],
  templateUrl: './iphone-mockup-demo.component.html'
})
export class IPhoneMockupDemoComponent {}`;

  readonly tabletHtmlCode = `<div class="max-w-2xl">
  <ol-device-mockup device="tablet">
    <div class="p-6 space-y-3">
      <div class="flex items-center justify-between pb-3 border-b border-default">
        <div>
          <h4 class="text-sm font-bold text-heading">Bảng Điều Khiển Giáo Viên</h4>
          <p class="text-2xs text-body-subtle">Lớp 12A1 - Môn Toán</p>
        </div>
        <ol-badge color="green" size="xs">45 học sinh</ol-badge>
      </div>
      <div class="grid grid-cols-3 gap-2 text-center text-xs">
        <div class="p-2 rounded-lg bg-brand-softer">
          <div class="font-bold text-fg-brand">245</div>
          <div class="text-2xs text-body-subtle">Bài đã giao</div>
        </div>
        <div class="p-2 rounded-lg bg-success-soft/30">
          <div class="font-bold text-fg-success">92%</div>
          <div class="text-2xs text-body-subtle">Tỷ lệ xong</div>
        </div>
        <div class="p-2 rounded-lg bg-warning-soft/30">
          <div class="font-bold text-fg-warning">8.4</div>
          <div class="text-2xs text-body-subtle">Điểm TB lớp</div>
        </div>
      </div>
    </div>
  </ol-device-mockup>
</div>`;

  readonly tabletTsCode = `import { Component } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge'
import { OlDeviceMockup } from '@edmicro/olkit/device-mockup';
import { solar_monitor_linear } from '@edmicro/olkit-icons/solar';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-tablet-mockup-demo',
  standalone: true,
  imports: [OlDeviceMockup, OlBadge],
  templateUrl: './tablet-mockup-demo.component.html'
})
export class TabletMockupDemoComponent {}`;

  readonly emptyStateHtml = `<!-- Trạng thái RỖNG -->
<div class="max-w-md mx-auto flex flex-col items-center justify-center p-10 text-center bg-neutral-primary rounded-lg border border-default shadow-sm">
  <div class="w-14 h-14 mb-3 rounded-full bg-neutral-tertiary flex items-center justify-center">
    <ol-icon name="monitor" size="base" class="text-fg-disabled" />
  </div>
  <h3 class="text-base font-bold text-heading mb-1">Chưa có bản xem trước</h3>
  <p class="text-xs text-body-subtle mb-4">
    Khung thiết bị mô phỏng sẽ hiển thị khi bạn chọn nền tảng.
  </p>
  <ol-button color="brand" size="sm">Chọn thiết bị</ol-button>
</div>

<!-- Trạng thái ĐANG TẢI -->
<!-- Khung chờ: dùng thẻ ol-skeleton, KHÔNG dựng div + animate-pulse.
     Component có sẵn role="status" + aria-busy nên trình đọc màn hình biết
     nội dung đang tải; khối div thô thì im lặng. -->
<ol-skeleton type="card" width="100%" height="14rem" rounded="md" />`;

  // `skeletonStateHtml` đã GỘP vào `emptyStateHtml`: demo dựng CẢ HAI trạng thái
  // (rỗng + đang tải) nhưng `doc-example` nhận đúng MỘT `htmlCode`, nên
  // tách hai chuỗi thì nửa "đang tải" không bao giờ hiện cho người đọc.

  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'device',
      type: 'select',
      options: ['browser', 'iphone', 'tablet'],
      value: 'browser',
      default: 'browser',
    },
    { name: 'url', type: 'text', value: 'https://onluyen.vn', default: 'https://app.onluyen.vn' },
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
